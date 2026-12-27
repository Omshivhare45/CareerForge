const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { suite, publicRows, solvers } = require('../services/standaloneSuites');
const { createQueue } = require('../services/execution/queue');
const { limits } = require('../services/execution/budget');
const { summarize, validate } = require('../services/codeRunnerService');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const Completion = require('../models/Dailycompletion');
const UserProgress = require('../models/UserProgress');
const publicCase = { input: '3\n3 2 1', expectedOutput: '1' };
const sample = { slug: 'third-maximum-number', visibleTestCases: [publicCase] };
test('Third Maximum separates preview, rejects contradictory outputs and checks distinct ranks', () => {
  assert.equal(solvers.thirdMax([9, 9, 1]), 9);
  assert.equal(solvers.thirdMax([-2147483648, 0, 1]), -2147483648);
  const doc = { ...sample, hiddenTestCases: [{ ...publicCase, input: '3 3 2 1' }] };
  const run = suite(doc, false),
    submit = suite(doc, true);
  assert.equal(run.hidden.length, 0);
  assert.ok(run.visible.some((t) => t.input.split(/\s+/).at(-1) !== t.expectedOutput));
  assert.deepEqual(run.visible, publicRows(doc));
  assert.ok(submit.hidden.length > 0);
  const rows = [...submit.visible, ...submit.hidden];
  assert.equal(new Set(rows.map((t) => t.input)).size, rows.length);
  assert.throws(() =>
    suite({ ...sample, hiddenTestCases: [{ ...publicCase, expectedOutput: '9' }] }, true),
  );
  assert.throws(() =>
    suite({ ...sample, hiddenTestCases: [{ input: '3 2', expectedOutput: '2' }] }, true),
  );
  assert.throws(() =>
    suite({ slug: 'two-sum', visibleTestCases: [{ input: '3 0 0 0 0', expectedOutput: '0 1' }] }, true),
  );
  assert.throws(() =>
    summarize({
      spec: { kind: 'submit' },
      tasks: [{ hidden: false }],
      results: [{ verdict: 'AC', passed: true }],
    }),
  );
  assert.throws(() =>
    validate('submit', { problemId: '0'.repeat(24), language: 'cpp', code: 'x', status: 'Accepted' }),
  );
});
test(
  'POTD uses the official queue, never rewards a public-only pass or a preview',
  { skip: !process.env.MONGOMS_SYSTEM_BINARY },
  async (t) => {
    const instance = await MongoMemoryServer.create({ instance: { storageEngine: 'wiredTiger' } });
    t.after(async () => {
      await mongoose.disconnect();
      await instance.stop();
    });
    await mongoose.connect(instance.getUri());
    const owner = new mongoose.Types.ObjectId();
    await User.collection.insertOne({
      _id: owner,
      fullName: 'Offline Test',
      provider: 'google',
      email: 'offline@example.test',
    });
    const domain = new mongoose.Types.ObjectId();
    const inserted = await Problem.collection.insertOne({
      ...sample,
      domain,
      topic: 'Arrays',
      difficulty: 'Easy',
      title: 'Third Maximum Number',
      problemType: 'Coding',
      isPublished: true,
      hiddenTestCases: [],
    });
    const account = { _id: owner },
      body = { problemId: String(inserted.insertedId), language: 'js', code: 'test', mode: 'function' };
    let calls = 0,
      fail = true;
    const q = createQueue(
      mongoose.connection.db,
      {
        configured: true,
        async execute(lang, tasks) {
          if (tasks.length > 1) {
            assert.ok(tasks.every((t) => !t.hidden));
            calls += tasks.length;
            return tasks.map((t) => ({ verdict: 'AC', stdout: t.expected }));
          }
          const [task] = tasks;
          calls++;
          if (task.hidden && fail)
            return [{ verdict: 'WA', stdout: 'private data', stderr: 'private diagnostic' }];
          return [{ verdict: 'AC', stdout: task.expected }];
        },
      },
      { ...limits(), minute: 500, perUser: 100 },
    );
    await q.init();
    async function finish(kind, payload) {
      calls = 0;
      const receipt = await q.enqueue(account, kind, payload);
      for (let i = 0; i < receipt.progress.totalCount; i++) {
        await q.step();
        const job = await q.find(owner, receipt._id);
        if (job.state === 'failed') assert.fail('queue failed on ' + kind);
        if (job.state === 'done') return job.response.data;
      }
      assert.fail('job not finalized');
    }
    const SheetAttempt = require('../models/SheetAttempt');
    const legacy = await SheetAttempt.create({
      user: owner,
      problem: 'a2z-111',
      status: 'solved',
      verdict: 'AC',
      language: 'JavaScript',
      day: '2024-01-01',
      code: 'historic',
    });
    const historic = await SheetAttempt.findById(legacy._id).lean();
    const sheet = await q.enqueue(account, 'sheet', { problem: 'a2z-111', language: 'js', code: 'x' });
    assert.equal(sheet.progress.totalCount, 9);
    for (let i = 0; i < 9; i++) await q.step();
    const sheetResult = (await q.find(owner, sheet._id)).response;
    assert.equal(sheetResult.verdict, 'WA');
    assert.equal(sheetResult.executedCount, 2);
    assert.equal(calls, 2);
    assert.equal(sheetResult.skippedCount, 7);
    assert.deepEqual(await SheetAttempt.findById(legacy._id).lean(), historic);
    const run = await finish('run', body);
    assert.equal(run.verdict, 'AC');
    assert.equal(await Submission.countDocuments(), 0);
    assert.equal(await Completion.countDocuments(), 0);
    const bad = await finish('submit', { ...body, customInput: '[1]' });
    assert.equal(bad.verdict, 'WA');
    assert.equal(calls, run.totalCount + 1);
    assert.ok(bad.skippedCount > 0);
    assert.equal(bad.testCaseResults.length, run.totalCount);
    assert.doesNotMatch(JSON.stringify(bad), /private data|private diagnostic/);
    assert.equal(await Completion.countDocuments(), 0);
    assert.equal(await UserProgress.countDocuments(), 0);
    fail = false;
    const accepted = await q.enqueue(account, 'sheet', {
      problem: 'a2z-111',
      language: 'js',
      code: 'correct',
    });
    for (let i = 0; i < 9; i++) await q.step();
    assert.equal((await q.find(owner, accepted._id)).response.verdict, 'AC');
    assert.equal(await SheetAttempt.countDocuments({ user: owner, status: 'solved' }), 2);
    const good = await finish('submit', { ...body, code: 'correct' });
    assert.equal(good.verdict, 'AC');
    assert.equal(good.passedCount, good.totalCount);
    assert.equal(good.skippedCount, 0);
    assert.equal(await Submission.countDocuments({ status: 'Accepted' }), 1);
    const first = await Submission.findOne({ status: 'Accepted' }).lean();
    const priorXP = (await User.findById(owner)).domainsProgress.dsa.xp;
    // A different standalone ID shares the same execution path but no daily award.
    const other = await Problem.collection.insertOne({
      domain,
      topic: 'Arrays',
      title: 'Two Sum',
      slug: 'two-sum',
      difficulty: 'Easy',
      problemType: 'Coding',
      isPublished: true,
      visibleTestCases: [{ input: '2 2 4 6', expectedOutput: '0 1' }],
      hiddenTestCases: [],
    });
    const standalone = { ...body, problemId: String(other.insertedId) };
    fail = true;
    const wrong = await finish('submit', standalone);
    assert.equal(wrong.verdict, 'WA');
    assert.equal(calls, 2);
    assert.equal(wrong.skippedCount, wrong.totalCount - 2);
    assert.equal((await User.findById(owner)).domainsProgress.dsa.xp, priorXP);
    fail = false;
    const solved = await finish('submit', { ...standalone, code: 'valid' });
    assert.equal(solved.verdict, 'AC');
    assert.equal(calls, solved.totalCount);
    const both = (await User.findById(owner)).domainsProgress.dsa.xp;
    assert.ok(both > priorXP);
    await finish('submit', { ...standalone, code: 'valid retry' });
    assert.equal((await User.findById(owner)).domainsProgress.dsa.xp, both);
    assert.deepEqual(await Submission.findById(first._id).lean(), first);
    assert.deepEqual(await SheetAttempt.findById(legacy._id).lean(), historic);
    assert.equal((await UserProgress.findOne({ user: owner })).solvedProblems.length, 2);
    assert.equal(await Completion.countDocuments({ userId: owner }), 1);
    assert.equal(
      await UserProgress.countDocuments({ user: owner, solvedProblems: inserted.insertedId }),
      1,
    );
  },
);
