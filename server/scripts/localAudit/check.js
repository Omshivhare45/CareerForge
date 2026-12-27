const assert = require('node:assert/strict');
const vm = require('node:vm');
const runner = require('../../services/codeRunnerService');
const { sheetTasks } = require('../../services/sheetJudge');
const { createProvider } = require('../../services/execution/onlineCompiler');
const registry = require('./registry');

// Trusted repository solutions only. Never run submissions or database code here.
// Use the real provider adapter with an in-memory HTTP transport.
function localProvider() {
  function execute(source, input) {
    const lines = [];
    vm.runInNewContext(
      source,
      {
        console: { log: (value) => lines.push(String(value)) },
        require: (name) => {
          assert.equal(name, 'fs');
          return { readFileSync: () => input };
        },
      },
      { timeout: 30000 },
    );
    return lines.join('\n');
  }
  return createProvider({
    key: 'offline',
    http: {
      async request({ method, data }) {
        if (method === 'GET')
          return {
            data: {
              monthly_limit: 100000,
              remaining: 80000,
              submissions_per_minute: 60,
              pending_submissions: 32,
              running_submissions: 4,
            },
          };
        if (data.tests) {
          assert.equal(data.checker, 'trim');
          const tests = data.tests.map(({ input, expected_output, hidden }) => {
            const output = execute(data.code, input);
            return {
              output,
              hidden,
              verdict: output.trim() === expected_output.trim() ? 'accepted' : 'wrong_answer',
            };
          });
          const passed = tests.filter((t) => t.verdict === 'accepted').length;
          return {
            data: {
              tests,
              passed,
              total: tests.length,
              verdict: passed === tests.length ? 'accepted' : 'wrong_answer',
            },
          };
        }
        const decode = (value) => Buffer.from(value, 'base64').toString();
        const stdout = execute(decode(data.source_code), decode(data.stdin));
        return { data: { status: { id: 3 }, stdout: Buffer.from(stdout).toString('base64') } };
      },
    },
  });
}

function generate(id, seed, count) {
  const p = registry[id];
  let state = seed;
  for (const char of id) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  const random = (n) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
  const seen = new Set(),
    cases = [];
  for (const [category, inputs] of Object.entries({
    edge: p.edge,
    adversarial: p.adversarial,
    randomized: Array.from({ length: count }, () => p.random(random)),
    stress: [p.stress()],
  })) {
    for (const args of inputs) {
      const key = JSON.stringify(args);
      if (seen.has(key)) continue;
      seen.add(key);
      const expected = p.solve(...structuredClone(args));
      const oracle = (category === 'stress' && p.stressOracle) || p.oracle;
      if (!Number.isSafeInteger(expected) || expected !== oracle(...structuredClone(args)))
        throw Error('reference disagreement');
      cases.push({ category, args, expected: String(expected) });
    }
  }
  return cases;
}

// Greedy set cover. Keep the inputs in memory, never in reports or checkpoints.
function compact(p, cases, excluded) {
  const remaining = new Set(Object.keys(p.mutations));
  const pool = cases
    .filter((t) => t.category !== 'stress' && !excluded.has(JSON.stringify(t.args)))
    .map((t) => ({
      t,
      kills: Object.entries(p.mutations)
        .filter(([, fn]) => String(fn(...structuredClone(t.args))) !== t.expected)
        .map(([name]) => name),
    }));
  const selected = [];
  while (remaining.size) {
    const score = (row) => row.kills.filter((name) => remaining.has(name)).length;
    const best = pool.reduce((a, b) => (!a || score(b) > score(a) ? b : a), null);
    if (!best || !score(best)) break;
    selected.push(best.t);
    best.kills.forEach((name) => remaining.delete(name));
  }
  return selected;
}

async function audit(id, seed, count) {
  const inventory = require('./inventory').assertA2Z(id);
  const p = registry[id];
  const provider = localProvider();
  const cases = generate(id, seed, count);
  const existing = require('../../shared/striver/striverCases.json')[id].map((t) =>
    t.input.split('\n').map(JSON.parse),
  );
  const deterministic = compact(p, cases, new Set(existing.map((x) => JSON.stringify(x))));
  const language = 'JavaScript';
  async function run(fn, extend = false) {
    const code =
      p.solve.toString() + '\nfunction ' + p.name + '(...args){return (' + fn.toString() + ')(...args)}';
    const spec = runner.validate('sheet', {
      problem: id,
      language,
      code,
      mode: 'function',
    });
    const job = await runner.prepare(spec, {}, new Date(0), new Map());
    const { tasks } = job;
    if (extend) {
      const inputs = new Set(require('../../shared/striver/striverCases.json')[id].map((t) => t.input));
      for (const { args, expected } of deterministic) {
        const input = args.map((x) => JSON.stringify(x)).join('\n');
        if (inputs.has(input)) continue;
        const [task] = await sheetTasks(id, language, code, true, 'function', input);
        tasks.push({ ...task, expected, hidden: true });
      }
    }
    const results = [];
    for (const task of tasks) {
      const [raw] = await provider.execute(language, [task]);
      const result = await runner.evaluate(spec, task, raw);
      if (task.hidden)
        assert.deepEqual(Object.keys(result).sort(), ['hidden', 'passed', 'status', 'verdict']);
      results.push(result);
    }
    const response = runner.summarize({ ...job, results });
    const summary = response;
    const visible = tasks.filter((t) => !t.hidden).length;
    assert.equal((summary.results || summary.testCaseResults).length, visible);
    assert.equal(summary.verdict, results.every((r) => r.passed) ? 'AC' : 'WA');
    return { visible, hidden: tasks.length - visible, verdict: summary.verdict };
  }

  const baseline = await run(p.solve);
  const independent = await run(p.oracle);
  assert.equal(baseline.verdict, 'AC');
  assert.deepEqual(independent, baseline);
  const proposed = await run(p.solve, true);
  assert.equal(proposed.verdict, 'AC');
  assert.deepEqual(await run(p.oracle, true), proposed);
  const mutants = [];
  for (const [name, fn] of Object.entries(p.mutations)) {
    const current = await run(fn);
    const extended = await run(fn, true);
    const failures = cases.filter(
      (t) => t.category !== 'stress' && String(fn(...structuredClone(t.args))) !== t.expected,
    );
    mutants.push({
      name,
      baseline: current.verdict,
      proposed: extended.verdict,
      generatedFailures: failures.length,
      firstKill: failures[0]?.category || null,
    });
  }
  const survivors = mutants.filter((m) => m.proposed === 'AC').map((m) => m.name);
  return {
    id,
    title: inventory.title,
    collections: ['Striver A2Z'],
    status: 'Local JavaScript only',
    baseline,
    proposed,
    coverage: Object.fromEntries(
      ['edge', 'adversarial', 'randomized', 'stress'].map((key) => [
        key,
        cases.filter((t) => t.category === key).length,
      ]),
    ),
    stressElements:
      cases.at(-1).args.flat(Infinity).length -
      cases.at(-1).args.filter((x) => !Array.isArray(x)).length,
    referenceAgreement: { generated: cases.length, driverCases: baseline.visible + baseline.hidden },
    baselineSurvivors: mutants.filter((m) => m.baseline === 'AC').map((m) => m.name),
    killed: mutants.length - survivors.length,
    total: mutants.length,
    survivors,
    mutants,
  };
}
module.exports = { audit, generate, compact };
module.exports.localProvider=localProvider;
