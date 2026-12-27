const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createQueue } = require('../services/execution/queue');
const { limits } = require('../services/execution/budget');
const { validate, evaluate, summarize, prepare, record } = require('../services/codeRunnerService');
const { migrate, preflight } = require('../scripts/migrateA2Z');
const { pack, active } = require('../services/sheetSuites');
const SheetAttempt = require('../models/SheetAttempt');
const body = {
  problem: 'a2z-74',
  language: 'JavaScript',
  code: 'function bookAllocationProblem(values,n){return 0}',
  mode: 'function',
};
const user = () => ({ _id: new mongoose.Types.ObjectId() });
test('official suite order, privacy and rejection of incomplete results', async () => {
  const plan = await prepare(validate('sheet', body), user(), new Date());
  const preview = await prepare(validate('preview', body), user(), new Date());
  assert.equal(plan.tasks[0].hidden, false);
  assert.ok(plan.tasks[1].hidden);
  assert.ok(plan.tasks.every((t, i) => !i || t.priority >= plan.tasks[i - 1].priority));
  assert.deepEqual(
    plan.tasks.filter((t) => !t.hidden).map((t) => t.source),
    preview.tasks.map((t) => t.source),
  );
  assert.ok(preview.tasks.every((t) => !t.hidden && !t.caseId));
  const rows = [];
  for (const task of plan.tasks)
    rows.push(await evaluate(plan.spec, task, { verdict: 'AC', stdout: task.expected }));
  assert.equal(summarize({ ...plan, results: rows }).status, 'solved');
  for (const results of [
    [],
    rows.slice(0, -1),
    [...rows, ...rows],
    rows.map((r, i) => (i === 1 ? { ...r, hidden: false } : r)),
  ]) {
    assert.throws(() => summarize({ ...plan, results }));
  }
  for (const raw of [
    undefined,
    null,
    { verdict: 'AC' },
    { verdict: 'AC', stdout: 4 },
    { verdict: 'bogus' },
  ])
    await assert.rejects(evaluate(plan.spec, plan.tasks[0], raw));
  for (const key of ['status', 'verdict', 'executionId', 'passedCount', 'results'])
    assert.throws(() => validate('sheet', { ...body, [key]: 'AC' }));
  await assert.rejects(
    record({ ...preview, kind: 'sheet', results: rows, owner: user()._id, _id: user()._id }),
  );
});
test('overlay prevents duplicate, public collision, invalid ID and conflicting expected output', () => {
  const sample = require('../services/sheetRegressions.json').cases[0];
  assert.throws(() => preflight(pack([{ ...sample, expected: 'wrong' }])));
  assert.throws(() => pack([sample, { ...sample, expected: 'wrong' }]));
  assert.throws(() => pack([{ ...sample, question: 'a2z-99999' }]));
  assert.throws(() =>
    pack([
      { ...sample, input: require('../shared/striver/striverCases.json')[sample.question][0].input },
    ]),
  );
  assert.throws(() => preflight({ schema: 1, cases: [], version: 'stale' }));
});
test('semantic checkers accept alternatives and reject invalid witnesses', async () => {
  const { matchesSample: m } = await import('../shared/striver/matchesSample.mjs');
  for (const [n, input, answer, valid, invalid] of [
    [570, [[3, 1, 2]], [1, 2, 3], [1, 3, 2], [1, 1, 3]],
    [572, [[1, 2, 3]], [3, 1, 2], [3, 2, 1], [2, 3, 1]],
    [573, [[1, 2, 3], 0, 4], [2, 4, 3], [2, 3, 4], [1, 2, 3]],
    [603, [[1, 2, 3]], [1, 2], [3, 1], [2, 3]],
    [313, ['ab', 'ac'], 'abc', 'acb', 'bca'],
    [
      505,
      [
        3,
        [
          [2, 0],
          [2, 1],
        ],
      ],
      [0, 1, 2],
      [1, 0, 2],
      [2, 0, 1],
    ],
    [503, [2, 3, ['a', 'b']], 'abc', 'cab', 'bac'],
    [
      526,
      [
        3,
        3,
        [
          [1, 2, 1],
          [2, 3, 1],
          [1, 3, 2],
        ],
      ],
      [2, 1, 3],
      [2, 1, 2, 3],
      [2, 1, 2],
    ],
    [102, [[2, 1, 3], 2], [3, 1], [1, null, 3], [1, 3]],
    [
      497,
      [
        3,
        [
          [0, 1],
          [1, 2],
        ],
      ],
      [
        [0, 1],
        [1, 2],
      ],
      [
        [2, 1],
        [1, 0],
      ],
      [
        [0, 1],
        [0, 1],
      ],
    ],
  ]) {
    const check = (x) =>
      m(
        JSON.stringify(x),
        JSON.stringify(answer),
        'a2z-' + n,
        input.map((v) => JSON.stringify(v)).join('\n'),
      );
    assert.ok(check(valid), n + ' valid');
    assert.ok(!check(invalid), n + ' invalid');
    assert.ok(!check(null));
  }
});
test(
  'temporary MongoDB migration and authenticated official queue',
  { skip: !process.env.MONGOMS_SYSTEM_BINARY },
  async (t) => {
    const instance = await MongoMemoryServer.create({ instance: { storageEngine: 'wiredTiger' } });
    t.after(async () => {
      await mongoose.disconnect();
      await instance.stop();
    });
    await mongoose.connect(instance.getUri());
    const db = mongoose.connection.db;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'a2z-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    await t.test('migration dry-run, snapshot, compare-and-swap, rollback and replay', async () => {
      const plan = await migrate(db);
      assert.equal(await db.collection('a2zSuiteState').countDocuments(), 0);
      const opts = { apply: true, backupDir: dir, expected: plan.from };
      await assert.rejects(migrate(db, { ...opts, expected: 'stale' }));
      assert.ok((await migrate(db, opts)).applied);
      assert.equal((await migrate(db, opts)).changed, false);
      const rollback = { ...opts, rollback: plan.from, expected: plan.to };
      assert.ok((await migrate(db, rollback)).applied);
      assert.equal((await migrate(db, rollback)).changed, false);
      assert.equal((await migrate(db)).from, plan.from);
      assert.ok((await migrate(db, opts)).applied);
      assert.equal(await SheetAttempt.countDocuments(), 0);
    });
    let calls = 0,
      failAt,
      kind;
    const provider = {
      configured: true,
      async execute(lang, tasks) {
        assert.equal(tasks.length, 1);
        calls++;
        if (calls === failAt) {
          if (kind === 'missing') return [];
          if (kind === 'unavailable') throw Error('secret');
          if (kind === 'WA') return [{ verdict: 'AC', stdout: 'Accepted' }];
          return [{ verdict: kind, stderr: 'secret', compile_output: 'secret' }];
        }
        return [{ verdict: 'AC', stdout: tasks[0].expected }];
      },
    };
    const q = createQueue(db, provider, { ...limits(), minute: 500, perUser: 100 });
    await q.init();
    await t.test(
      'only owner can retrieve, preview cannot record, repeated requests are idempotent',
      async () => {
        const account = user();
        await assert.rejects(q.enqueue(null, 'sheet', body), { status: 401 });
        const preview = await q.enqueue(account, 'preview', body);
        for (let i = 0; i < preview.progress.totalCount; i++) await q.step();
        assert.equal(await SheetAttempt.countDocuments({ user: account._id }), 0);
        assert.equal(await q.find(user()._id, preview._id), null);
        const receipts = await Promise.all(range(4).map(() => q.enqueue(account, 'sheet', body)));
        assert.equal(new Set(receipts.map((r) => String(r._id))).size, 1);
        const receipt = receipts[0];
        assert.notEqual(String(receipt._id), String(preview._id));
        calls = 0;
        for (let i = 0; i < receipt.progress.totalCount; i++) await Promise.all([q.step(), q.step()]);
        const result = await q.find(account._id, receipt._id);
        assert.equal(result.response.verdict, 'AC');
        assert.equal(result.response.skippedCount, 0);
        assert.equal(calls, receipt.progress.totalCount);
        assert.equal(await SheetAttempt.countDocuments({ user: account._id, status: 'solved' }), 1);
      },
    );
    await t.test('third failure skips 47 of 50 required tasks', async () => {
      calls = 0;
      kind = 'WA';
      failAt = 3;
      const account = user(),
        receipt = await q.enqueue(account, 'sheet', body);
      const jobs = db.collection('executionJobs');
      const job = await jobs.findOne({ _id: receipt._id });
      await jobs.updateOne(
        { _id: receipt._id },
        {
          $set: {
            tasks: range(50).map((i) => job.tasks[i % job.tasks.length]),
            'progress.totalCount': 50,
          },
        },
      );
      for (let i = 0; i < 4; i++) await q.step();
      const { response } = await q.find(account._id, receipt._id);
      assert.equal(calls, 3);
      assert.deepEqual(
        [response.passedCount, response.failedCount, response.skippedCount, response.cancelledCount],
        [2, 1, 47, 0],
      );
    });
    for (const failure of ['WA', 'CE', 'RTE', 'TLE', 'MLE', 'missing', 'unavailable']) {
      await t.test('fail-fast ' + failure, async () => {
        calls = 0;
        kind = failure;
        failAt = 2;
        const account = user(),
          receipt = await q.enqueue(account, 'sheet', body);
        await q.step();
        await q.step();
        await q.step();
        const result = await q.find(account._id, receipt._id);
        assert.equal(calls, 2);
        assert.doesNotMatch(JSON.stringify(result), /secret/);
        if (['missing', 'unavailable'].includes(kind)) {
          assert.equal(result.state, 'failed');
          assert.equal(result.failure.verdict, 'IE');
          assert.equal(result.failure.counts.unknownCount, 1);
          assert.equal(result.failure.counts.passedCount, 1);
          assert.equal(result.failure.counts.skippedCount, receipt.progress.totalCount - 2);
          assert.equal(await SheetAttempt.countDocuments({ user: account._id }), 0);
        } else {
          assert.equal(result.response.verdict, failure);
          assert.equal(result.response.executedCount, 2);
          assert.equal(result.response.failedCount, 1);
          assert.equal(result.response.skippedCount, receipt.progress.totalCount - 2);
          assert.equal(result.response.cancelledCount, 0);
          assert.equal(result.response.results.length, 1);
          assert.equal(await SheetAttempt.countDocuments({ user: account._id, status: 'solved' }), 0);
        }
      });
    }
  },
);
function range(n) {
  return Array.from({ length: n }, (_, i) => i);
}
test('legacy archive ignores fabricated verdict and rejects A2Z or receipt reuse', async (t) => {
  const User = require('../models/User');
  const { submitCode } = require('../controllers/progressController');
  const account = {
    activeDomain: { slug: 'dsa' },
    domainsProgress: { dsa: { xp: 9 } },
    markModified() {},
    async save() {},
  };
  t.mock.method(User, 'findById', () => ({ populate: async () => account }));
  t.mock.method(require('../models/Topic'), 'exists', async () => true);
  const submit = (extra) =>
    submitCode(
      {
        user: user(),
        body: {
          topicId: String(user()._id),
          language: 'js',
          code: 'x',
          status: 'Accepted',
          passedCount: 8,
          totalCount: 8,
          ...extra,
        },
      },
      {
        status(n) {
          this.n = n;
          return this;
        },
        json(value) {
          this.value = value;
        },
      },
    );
  await submit({});
  await submit({ topicId: 'a2z-74' });
  await submit({ problem: 'a2z-74' });
  await submit({ executionId: 'preview' });
  const { xp, codeSubmissions: items } = account.domainsProgress.dsa;
  assert.equal(items.length, 1);
  assert.deepEqual(
    [items[0].status, items[0].passedCount, items[0].totalCount, xp],
    ['Pending', 0, 0, 9],
  );
});
test('independent checks of corrected public examples', () => {
  const samples = require('../shared/striver/striverCases.json');
  const find = (id, args) =>
    samples['a2z-' + id].find(
      (row) => JSON.stringify(row.input.split('\n').map(JSON.parse)) === JSON.stringify(args),
    );
  const a = [3, 1, 3];
  const sum = a.reduce((s, v, i) => s + v * (i === 1 ? 4 : 1), 0);
  assert.equal(JSON.parse(find(971, [a]).expected), sum);
  const digits = '111';
  const left = [...digits].sort()[0];
  assert.equal(JSON.parse(find(970, [digits, 2]).expected), left);
});

test('finite traversal domain accepts precisely the required truth table and keeps preview separate', async () => {
  const { suiteRows } = require('../services/sheetJudge');
  const { methodSpec } = await import('../shared/striver/sheetStarter.mjs');
  const p = require('../scripts/localAudit/inventory').problems.find((x) => x.id === 'a2z-111');
  const rows = suiteRows(p.id),
    pub = suiteRows(p.id, true);
  assert.equal(rows.length, 9);
  assert.equal(pub.length, 5);
  assert.deepEqual(
    rows.filter((t) => !t.hidden).map((t) => t.input),
    pub.map((t) => t.input),
  );
  // Independently enumerate all shapes and labelings of three distinct nodes.
  function trees(labels) {
    if (!labels.length) return [null];
    return labels.flatMap((v) => {
      const rest = labels.filter((x) => x !== v),
        out = [];
      for (let mask = 0; mask < 1 << rest.length; mask++) {
        for (const left of trees(rest.filter((_, i) => mask & (1 << i))))
          for (const right of trees(rest.filter((_, i) => !(mask & (1 << i)))))
            out.push({ v, left, right });
      }
      return out;
    });
  }
  const shapes = trees([1, 2, 3]);
  assert.equal(shapes.length, 30);
  function traversal(t, k) {
    if (!t) return '';
    const a = traversal(t.left, k),
      b = traversal(t.right, k);
    return k === 1 ? t.v + a + b : k === 2 ? a + t.v + b : a + b + t.v;
  }
  const spec = validate('sheet', {
    problem: p.id,
    language: 'js',
    mode: 'function',
    code: 'function ' + methodSpec(p, 'javascript').method + '(a,b){return (a===2)!==(b===2)}',
  });
  const plan = await prepare(spec);
  const good = [];
  for (const task of plan.tasks) {
    let stdout;
    require('node:vm').runInNewContext(task.source, { console: { log: (x) => (stdout = x) } });
    good.push(await evaluate(spec, task, { verdict: 'AC', stdout }));
  }
  assert.equal(summarize({ ...plan, results: good }).verdict, 'AC');
  for (let i = 0; i < 9; i++) {
    const [a, b] = rows[i].input.split('\n').map(Number);
    const keys = shapes.map((t) => traversal(t, a) + '/' + traversal(t, b));
    assert.equal(rows[i].expected, String(new Set(keys).size === shapes.length));
    const wrong = await evaluate(spec, plan.tasks[i], {
      verdict: 'AC',
      stdout: String(plan.tasks[i].expected !== 'true'),
    });
    assert.equal(summarize({ ...plan, results: [...good.slice(0, i), wrong] }).verdict, 'WA');
  }
});
test('heapify accepts both in-place solutions and array-returning saved drafts', async () => {
  for (const suffix of ['', 'return values;']) {
    const spec = validate('sheet', {
      problem: 'a2z-573',
      language: 'js',
      mode: 'function',
      code: 'function heapifyAlgorithm(values,i,x){values[i]=x;values.sort((a,b)=>a-b);' + suffix + '}',
    });
    const job = await prepare(spec),
      results = [];
    for (const task of job.tasks) {
      let stdout;
      require('node:vm').runInNewContext(task.source, { console: { log: (x) => (stdout = x) } });
      results.push(await evaluate(spec, task, { verdict: 'AC', stdout }));
    }
    assert.equal(summarize({ ...job, results }).verdict, 'AC');
  }
});
