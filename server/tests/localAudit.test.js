const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { batch } = require('../scripts/localAudit');
const { generate } = require('../scripts/localAudit/check');
const registry = require('../scripts/localAudit/registry');
const { validate, evaluate, summarize } = require('../services/codeRunnerService');

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerforge-audit-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('seeded cases are reproducible, unique, and reject disagreement', () => {
  const id = 'a2z-74';
  const keys = (seed) => generate(id, seed, 25).map((t) => JSON.stringify(t.args));
  const first = keys(19);
  assert.deepEqual(first, keys(19));
  assert.notDeepEqual(first, keys(20));
  assert.equal(new Set(first).size, first.length);
  const saved = registry[id].oracle;
  try {
    registry[id].oracle = () => NaN;
    assert.throws(() => generate(id, 19, 25), /reference disagreement/);
  } finally {
    registry[id].oracle = saved;
  }
});

test('A2Z batch executes generated JavaScript drivers, replays false passes and resumes', async (t) => {
  const dir = temp(t);
  const options = {
    dir,
    seed: 123,
    count: 24,
    concurrency: 2,
    ids: [...Object.keys(registry), 'a2z-74'],
  };
  const report = await batch(options);
  assert.deepEqual(report.failures, []);
  assert.equal(report.rows.length, Object.keys(registry).length);
  const [books, cows, ones, kadane] = report.rows;
  assert.deepEqual(books.baselineSurvivors, ['merge']);
  assert.deepEqual(cows.baselineSurvivors, ['capped']);
  assert.deepEqual(ones.baselineSurvivors, ['capped']);
  assert.deepEqual(kadane.baselineSurvivors, []);
  for (const row of report.rows) {
    assert.equal(row.proposed.verdict, 'AC');
    assert.equal(row.killed, row.total);
    assert.equal(row.coverage.stress, 1);
    assert.ok(row.mutants.every((m) => m.generatedFailures > 0));
    assert.equal(
      Object.values(row.coverage).reduce((a, b) => a + b),
      row.referenceAgreement.generated,
    );
  }
  const resumed = await batch({ ...options, resume: true }, () => {
    throw Error('unexpected rerun');
  });
  assert.equal(resumed.reused, Object.keys(registry).length);
  assert.deepEqual(resumed.rows, report.rows);
  assert.doesNotMatch(
    fs.readFileSync(path.join(dir, 'local.json'), 'utf8'),
    /"(args|source|expected|input|stdout|stderr)":/,
  );
});

test('partial failures are redacted, retried and invalidated by configuration changes', async (t) => {
  const dir = temp(t);
  const options = { dir, seed: 1, count: 3, concurrency: 1, ids: ['a2z-74', 'a2z-73'], resume: true };
  const example = (id) => ({
    id,
    baseline: null,
    baselineSurvivors: null,
    coverage: {},
    referenceAgreement: {},
    proposed: {},
    mutants: [],
    survivors: [],
  });
  const result = await batch(options, ({ id }) => {
    if (id === 'a2z-73') throw Error('private diagnostics');
    return example(id);
  });
  assert.equal(result.failures.length, 1);
  assert.doesNotMatch(
    fs.readFileSync(path.join(dir, 'local-failures.log'), 'utf8'),
    /private diagnostics/,
  );
  const retry = await batch(options, ({ id }) => example(id));
  assert.equal(retry.reused, 1);
  assert.equal(retry.rows.length, 2);
  assert.equal((await batch({ ...options, seed: 2 }, ({ id }) => example(id))).reused, 0);
  await assert.rejects(batch({ ...options, concurrency: 0 }));
  await assert.rejects(batch({ ...options, ids: ['unknown'] }));
});

test('official submissions ignore client tests, custom inputs and verdicts', () => {
  for (const kind of ['sheet']) {
    assert.throws(()=>validate(kind,{language:'JavaScript',problem:'a2z-74',code:'x',status:'Accepted'}),{status:400});
    const spec = validate(kind, {
      language: 'JavaScript',
      problem: 'a2z-74',
      code: 'function solve(){}',
      customInput: 'private',
      testCases: [{}],
    });
    for (const field of ['status', 'custom', 'tests']) assert.equal(Object.hasOwn(spec, field), false);
  }
});

test('aggregation rejects missing passes and keeps private diagnostics out of responses', async () => {
  for (const spec of [{ kind: 'sheet', problem: 'a2z-74' }]) {
    const tasks = [
      { hidden: false, expected: '1', input: 'public' },
      { hidden: true, input: 'secret-in', expected: 'secret-out' },
    ];
    const results = [await evaluate(spec, tasks[0], { verdict: 'AC', stdout: '1' })];
    const job = { spec, tasks, results, meta: {} };
    assert.throws(() => summarize(job));
    for (const verdict of ['AC', 'RTE', 'CE']) {
      results[1] = await evaluate(spec, tasks[1], {
        verdict,
        stdout: 'secret-wrong',
        stderr: 'secret-error',
        compile_output: 'secret-build',
      });
      const response = summarize(job);
      const summary = response.data || response;
      assert.equal(summary.verdict, verdict === 'AC' ? 'WA' : verdict);
      assert.equal(summary.hiddenFailure, true);
      assert.doesNotMatch(JSON.stringify(response), /secret/);
    }
  }
});

test('the canonical catalog bounds coverage and POTD cannot add questions', async (t) => {
  const { problems, consolidate, assertA2Z } = require('../scripts/localAudit/inventory');
  assert.equal(problems.length, 402);
  const entries = problems.map(({ id }) => ({ id, issues: [], hiddenCount: 0, publicCount: 1 }));
  const result = consolidate(entries, [], ['a2z-74', 'a2z-74', 'outside', 'a2z-999999']);
  assert.equal(result.entries.length, 402);
  assert.equal(result.summary.potdAliases, 1);
  assert.equal(result.summary.remaining, 402);
  assert.deepEqual(result.entries.find((x) => x.id === 'a2z-74').collections, ['Striver A2Z', 'POTD']);
  assert.throws(() => assertA2Z('a2z-999999'));
  assert.throws(() => consolidate(entries.slice(1), []));
  assert.throws(() => consolidate([...entries, entries[0]], []));
  assert.throws(() => consolidate(entries, [{ id: 'outside' }]));
  for (const id of Object.keys(registry)) assert.equal(assertA2Z(id).id, id);
  await assert.rejects(batch({ dir: temp(t), ids: ['outside'], count: 1, concurrency: 1, seed: 2 }));
});
