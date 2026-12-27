// Offline only. All submitted programs here are trusted repository code.
const path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');
const { performance } = require('node:perf_hooks');
const { problems } = require('./inventory');
const { profiles } = require('./profiles');
const { families } = require('../../services/judgeFixtures');
const numeric = require('./registry');
const { pack, canonical, digest, validate } = require('../../services/sheetSuites');
const { suiteRows } = require('../../services/sheetJudge');
const runner = require('../../services/codeRunnerService');
const { languages } = require('../../services/execution/languageMapping');
const { helpers, bodies } = require('./listSolutions');
const { save, candidates } = require('./stage');
const root = path.resolve(__dirname, '../..'),
  dir = path.join(root, 'audit');
const pilot = require('../../audit/local.json');
const pilotRows = new Map(pilot.rows.map((row) => [row.id, row]));
const baseline = require('../../audit/judge.json').rows;
const metadata = new Map(baseline.map((r) => [r.id, r]));
const seed = 20261227;
const empty = new Map();
const stringify = (args) => args.map((x) => JSON.stringify(x)).join('\n');
const parse = (input) => input.split('\n').map(JSON.parse);
const clone = structuredClone;
function build(problem, method) {
  const { id } = problem;
  const p = numeric[id] || profiles.get(id) || families.get(id);
  const original = suiteRows(id, false, undefined, empty);
  const seen = new Set(original.map((t) => canonical(t.input)));
  const available = [],
    outputs = new Set();
  let compared = 0;
  if (numeric[id]) {
    const list = candidates([id]);
    const previous = pilotRows.get(id);
    if (
      !previous ||
      previous.survivors.length ||
      list.length !== previous.proposed.hidden - previous.baseline.hidden
    )
      throw Error('prior evidence');
    return { p, original, selected: list, compared: previous.referenceAgreement.generated };
  }
  if (p.construct) {
    // Randomize the interior order deterministically; always include both bounds.
    let x = seed + Number(id.slice(4));
    const counts = Array.from({ length: 30 }, (_, i) => i + 2);
    for (let i = counts.length - 1; i > 0; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const j = x % (i + 1);
      [counts[i], counts[j]] = [counts[j], counts[i]];
    }
    for (const t of [1, 32, ...counts]) {
      const [args, witness] = p.construct(t);
      const input = stringify(args);
      if (seen.has(input)) continue;
      seen.add(input);
      if (parse(input).length !== parse(original[0].input).length) throw Error('arguments');
      const expected = JSON.stringify(p.solve(...clone(args)));
      if (
        !method(expected, JSON.stringify(witness), id, input) ||
        !method(JSON.stringify(witness), expected, id, input)
      )
        throw Error('disagreement');
      compared++;
      const shape =
        witness === null
          ? 'null'
          : Array.isArray(witness)
            ? witness.length > 1
              ? 'many'
              : witness.length
            : typeof witness === 'boolean'
              ? witness
              : typeof witness === 'number'
                ? Math.sign(witness)
                : witness.length
                  ? 'text'
                  : 'empty';
      const category = t === 1 ? 'edge' : t === 32 ? 'boundary' : 'randomized';
      const candidate = {
        question: id,
        input,
        expected,
        category,
        priority: t === 1 ? 20 : t === 32 ? 38 : 23,
        constraints: 'A2Z statement ' + id,
      };
      if (!outputs.has(shape)) {
        outputs.add(shape);
        available.push(candidate);
      } else if (t === 32 && input.length > original[0].input.length * 2 && input.length > 120)
        available.push({ ...candidate, category: 'boundary', priority: 90 });
    }
  }
  return { p, original, selected: available, compared };
}
function jsProgram(problem, spec, starter) {
  if (problem.step === 7)
    return helpers + starter.replace('// Write your solution here.', bodies[problem.id.slice(4)]);
  return (
    'function ' +
    spec.method +
    '(...values){const answer=reference(...values);' +
    (spec.inplace ? 'values[0].splice(0,values[0].length,...answer);' : 'return answer;') +
    '}'
  );
}
function toArray(root) {
  const nodes = [root],
    out = [];
  for (const n of nodes) {
    out.push(n?.val ?? null);
    if (n) nodes.push(n.left, n.right);
  }
  while (out.length && out.at(-1) === null) out.pop();
  return out;
}
function execute(task, p, spec) {
  let lines = [];
  function reference(...args) {
    for (let i = 0; i < spec.trees; i++) args[i] = toArray(args[i]);
    return p.solve(...JSON.parse(JSON.stringify(args)));
  }
  const sandbox = {
    reference,
    console: { log: (value) => lines.push(String(value)) },
    require: (mod) => {
      if (mod !== 'fs') throw Error('module');
      return { readFileSync: (_, enc) => (enc ? task.input : Buffer.from(task.input)) };
    },
  };
  vm.runInNewContext(task.source, sandbox, { timeout: 15000 });
  return lines.join('\n');
}
function corrupt(text) {
  let x;
  try {
    x = JSON.parse(text);
  } catch {
    return text + '?';
  }
  if (Array.isArray(x)) return JSON.stringify(x.length ? x.slice(1) : [0]);
  if (typeof x === 'number') return String(x + 1);
  if (typeof x === 'boolean') return String(!x);
  return JSON.stringify(String(x) + '?');
}
// Run deliberately incomplete submissions through the real JS driver. Program
// failures count separately from WA. No fixture answers are embedded in source.
async function shortcuts(problem, method, starter, additions) {
  const variants = {
    first: 'return Array.isArray(x)||typeof x==="string" ? x[0] : x?.val ?? x;',
    last: 'return Array.isArray(x)||typeof x==="string" ? x[x.length-1] : x?.next ?? x;',
  };
  const verdicts = {};
  for (const [key, body] of Object.entries(variants)) {
    const list = problem.step === 7;
    const code = list
      ? starter.replace('// Write your solution here.', '{const x=arguments[0];' + body + '}')
      : 'function ' +
        method.method +
        '(x,...rest){' +
        (method.inplace ? (key === 'first' ? 'x.reverse();' : 'x.pop();') : body) +
        '}';
    const spec = runner.validate('sheet', {
      problem: problem.id,
      language: 'JavaScript',
      mode: list ? undefined : 'function',
      code,
    });
    const plan = await runner.prepare(spec, {}, new Date(0), additions);
    const results = [];
    for (const task of plan.tasks) {
      let raw;
      try {
        const stdout = execute(task, null, method);
        raw = { stdout, verdict: task.native && stdout.trim() !== task.expected.trim() ? 'WA' : 'AC' };
      } catch (e) {
        if (e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' || e.name === 'SyntaxError') throw e;
        raw = { verdict: 'RTE' };
      }
      const result = await runner.evaluate(spec, task, raw);
      results.push(result);
      if (!result.passed) break;
    }
    verdicts[key] = runner.summarize({ ...plan, results }).verdict;
  }
  return verdicts;
}
async function test(problem, proposal, modules) {
  const { id } = problem,
    { methodSpec, sheetStarter, matchesSample } = modules;
  const { p, original, selected, compared } = proposal;
  const additions = validate(pack(selected));
  const all = suiteRows(id, false, undefined, additions);
  const seen = new Set();
  for (const row of all) {
    const input = canonical(row.input);
    if (seen.has(input)) throw Error('duplicate');
    seen.add(input);
    const answer = p.solve(...parse(input));
    const candidate = p.text ? answer : JSON.stringify(answer);
    if (
      !matchesSample(candidate, row.expected, id, row.input) ||
      !matchesSample(row.expected, candidate, id, row.input)
    )
      throw Error('reference');
  }
  const method = methodSpec(problem, 'javascript'),
    plans = {};
  const isList = problem.step === 7;
  let job;
  for (const [language, { key }] of Object.entries(languages)) {
    const code =
      language === 'JavaScript'
        ? jsProgram(problem, method, sheetStarter(problem, 'javascript'))
        : methodSpec(problem, key).starter;
    const request = runner.validate('sheet', {
      problem: id,
      language,
      code,
      mode: isList && language === 'JavaScript' ? undefined : 'function',
    });
    const plan = await runner.prepare(request, {}, new Date(0), additions);
    if (plan.tasks.some((t) => !t.source || typeof t.expected !== 'string')) throw Error('driver');
    plans[language] = plan.tasks.length;
    if (language === 'JavaScript') job = plan;
  }
  if (new Set(Object.values(plans)).size !== 1) throw Error('driver');
  const { tasks, spec } = job,
    results = [];
  const first = tasks[0].expected;
  // Exercise an actual shortcut on serialized arguments, including linked lists.
  const memo = new Map(original.filter((t) => !t.hidden).map((t) => [canonical(t.input), t.expected]));
  const ordered = all
    .map((t, i) => ({
      key: canonical(t.input),
      priority: t.priority ?? (i === 0 ? 0 : t.hidden ? 40 : 50),
    }))
    .sort((a, b) => a.priority - b.priority);
  const lookup = (key) => memo.get(key) ?? '__unknown__';

  const mutations = { constant: [], publicLookup: [], damagedOutput: [] };
  let beforeLookup = true,
    beforeConstant = true;
  const elapsed = performance.now();
  for (const task of tasks) {
    const actual = execute(task, p, method);
    const compare = (stdout) =>
      runner.evaluate(spec, task, {
        verdict: task.native && stdout.trim() !== task.expected.trim() ? 'WA' : 'AC',
        stdout,
      });
    const correct = await compare(actual);
    if (!correct.passed) throw Error('driver answer');
    results.push(correct);
    const constant = await compare(first);
    // A memorizer returns the indexed public sample and no matching answer elsewhere.
    const replay = await compare(lookup(ordered[results.length - 1]?.key));
    mutations.constant.push(constant);
    mutations.publicLookup.push(replay);
    mutations.damagedOutput.push(await compare(corrupt(actual)));
    if (!task.caseId) {
      beforeLookup &&= replay.passed;
      beforeConstant &&= constant.passed;
    }
  }
  if (runner.summarize({ ...job, results }).verdict !== 'AC') throw Error('aggregate');
  const survivors = Object.keys(mutations).filter(
    (k) => runner.summarize({ ...job, results: mutations[k] }).verdict === 'AC',
  );
  const pilotRow = pilotRows.get(id),
    meta = metadata.get(id);
  const shortcutVerdicts = await shortcuts(
    problem,
    method,
    sheetStarter(problem, 'javascript'),
    additions,
  );
  const issues = [];
  if (Object.values(shortcutVerdicts).includes('AC')) issues.push('Executable shortcut survived');
  if (survivors.length) issues.push('Comparator mutation survived');
  if (!meta.constraints || !meta.statement) issues.push('Missing statement or constraints');
  if (['a2z-621', 'a2z-622', 'a2z-448', 'a2z-611'].includes(id))
    issues.push('Node identity depends on in-process checks');

  return {
    id,
    title: problem.title,
    generated: compared,
    referenceEvidence: pilotRow
      ? 'dual algorithms'
      : p.construct
        ? 'solver and constructed witnesses'
        : 'same private solver',
    nativeStressTasks: tasks.filter((t) => t.native).length,
    addedCategories: [...new Set(selected.map((t) => t.category))],
    public: original.filter((t) => !t.hidden).length,
    beforeHidden: tasks.filter((t) => t.hidden && !t.caseId).length,
    afterHidden: tasks.filter((t) => t.hidden).length,
    added: selected.length,
    driverCases: plans,
    jsPasses: results.length,
    runMs: Math.round(performance.now() - elapsed),
    shortcutVerdicts,
    priorAlgorithmMutants: pilotRow?.total || 0,
    priorSurvivors: pilotRow?.baselineSurvivors || [],
    outputMutants: Object.keys(mutations).length,
    survivors,
    baselineOutputSurvivors: [
      ...(beforeLookup ? ['publicLookup'] : []),
      ...(beforeConstant ? ['constant'] : []),
    ],
    audited: true,
    validated: true,
    integrationReady: !issues.length,
    productionVerified: false,
    issues,
  };
}
function signature() {
  const files = [
    'scripts/auditJudge.js',
    'scripts/localAudit/inventory.js',
    'services/execution/languageMapping.js',
    'scripts/localAudit/complete.js',
    'scripts/localAudit/listSolutions.js',
    'scripts/localAudit/profiles.js',
    'scripts/localAudit/registry.js',
    'scripts/localAudit/expanded.js',
    'scripts/localAudit/dynamic.js',
    'scripts/localAudit/check.js',
    'scripts/localAudit/stage.js',
    'services/sheetJudge.js',
    'services/sheetSuites.js',
    'services/codeRunnerService.js',
    'services/sheetMethod.js',
    'services/judgeFixtures.js',
    'services/mergeSortStress.js',
    'services/problemDriver.js',
    'shared/striver/striverCases.json',
    'shared/striver/sheetStarter.mjs',
    'shared/striver/linkedList.mjs',
    'shared/striver/matchesSample.mjs',
    'shared/striver/striverA2z.json',
  ];
  return digest([
    seed,
    process.version,
    digest(pilot),
    files.map((file) => digest(fs.readFileSync(path.join(root, file), 'utf8'))),
  ]);
}
function write(file, row) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(row, null, 2) + '\n');
  fs.renameSync(tmp, file);
}
function report(rows, fingerprint) {
  rows = rows.map(require('./qualify').qualify);
  const count = (fn) => rows.filter(fn).length,
    sum = (fn) => rows.reduce((a, r) => a + (fn(r) || 0), 0);
  const summary = {
    catalog: problems.length,
    processed: rows.length,
    remaining: problems.length - rows.length,
    validated: count((r) => r.validated),
    allLanguagesSolved: count((r) => r.allLanguagesSolved),
    integrationReady: count((r) => r.integrationReady),
    manualReview: count((r) => r.issues.length),
    quarantined: count((r) => !r.validated),
    productionVerified: 0,
    withPrivateBefore: count((r) => r.beforeHidden),
    withPrivateAfter: count((r) => r.afterHidden),
    additions: sum((r) => r.added),
    generatedChecks: sum((r) => r.generated),
    driverPasses: sum((r) => r.jsPasses),
    shortcutRuns: sum((r) => Object.keys(r.shortcutVerdicts || {}).length),
    shortcutSurvivors: sum(
      (r) => Object.values(r.shortcutVerdicts || {}).filter((v) => v === 'AC').length,
    ),
    historicalAlgorithmMutants: sum((r) => r.priorAlgorithmMutants),
    historicalSurvivors: sum((r) => r.priorSurvivors?.length),
    outputMutants: sum((r) => r.outputMutants),
    outputSurvivors: sum((r) => r.survivors?.length),
  };
  const doc = {
    summary,
    languageReport: 'a2z-runtime.json',
    baseline: 'local.json',
    seed,
    fingerprint,
    batchSize: 25,
    rows,
  };
  write(path.join(dir, 'a2z-progress.json'), doc);
  return doc;
}
async function main() {
  const modules = {
    ...(await import('../../shared/striver/sheetStarter.mjs')),
    ...(await import('../../shared/striver/matchesSample.mjs')),
  };
  const fingerprint = signature(),
    cache = path.join(dir, '.local-checkpoints', 'complete-' + fingerprint);
  fs.mkdirSync(cache, { recursive: true });
  const rows = [],
    selected = [];
  const order = [...problems].sort((a, b) => Number(pilotRows.has(b.id)) - Number(pilotRows.has(a.id)));
  let reused = 0;
  for (let offset = 0; offset < order.length; offset += 25) {
    for (const problem of order.slice(offset, offset + 25)) {
      const { id } = problem,
        file = path.join(cache, id + '.json');
      let row;
      try {
        const proposal = build(problem, modules.matchesSample);
        if (fs.existsSync(file)) {
          try {
            const prev = JSON.parse(fs.readFileSync(file));
            if (prev.id === id && prev.validated && prev.fingerprint === fingerprint) {
              row = prev;
              reused++;
            }
          } catch {}
        }
        if (!row) {
          row = await test(problem, proposal, modules);
          row.fingerprint = fingerprint;
          write(file, row);
        }
        selected.push(...proposal.selected);
      } catch (e) {
        const reasons = [
          'arguments',
          'disagreement',
          'prior evidence',
          'duplicate',
          'reference',
          'driver',
          'driver answer',
          'aggregate',
        ];
        const reason = reasons.includes(e.message)
          ? e.message
          : e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT'
            ? 'timeout'
            : 'execution';
        row = {
          id,
          title: problem.title,
          validated: false,
          audited: true,
          productionVerified: false,
          integrationReady: false,
          issues: [reason],
          beforeHidden: metadata.get(id).hiddenCount,
          afterHidden: metadata.get(id).hiddenCount,
        };
        fs.appendFileSync(
          path.join(dir, 'local-failures.log'),
          JSON.stringify({ id, reason, fingerprint }) + '\n',
        );
      }
      rows.push(row);
    }
    report(rows, fingerprint);
    console.log('Processed', rows.length, 'quarantined', rows.filter((r) => !r.validated).length);
  }
  const doc = report(rows, fingerprint),
    suite = pack(selected);
  if (process.argv.includes('--apply')) {
    if (rows.some((r) => !r.validated && numeric[r.id])) throw Error('pilot');
    const previous = require('../../services/sheetRegressions.json');
    const ids = new Set(suite.cases.map((c) => c.id));
    if (previous.cases.some((c) => !ids.has(c.id))) throw Error('removal');
    save(suite);
  }
  console.log(doc.summary, { reused });
  if (doc.summary.quarantined) process.exitCode = 1;
}
module.exports = { build, test, main, signature };
if (require.main === module)
  main().catch((e) => {
    console.error('Audit stopped', e.name, e.code);
    process.exitCode = 1;
  });
