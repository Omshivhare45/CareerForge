// Disposable loopback HTTP proof. Only compile the two reviewed repository
// programs below. Never execute source supplied to the HTTP listener.
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const express = require('express');
const jwt = require('jsonwebtoken');
const { randomBytes } = require('crypto');
const fs = require('fs'),
  path = require('path'),
  os = require('os');
const { spawnSync } = require('child_process');
const assert = require('assert/strict');
const { languages } = require('./compatibility');
const { solutionDriver, contractFor } = require('../../services/problemDriver');
const suites = require('../../services/standaloneSuites');
const queueModule = require('../../services/execution/queue');
const { limits } = require('../../services/execution/budget');
const doc = require('../../audit/.local-checkpoints/standalone.private.json').docs.find(
  (d) => d.slug === 'third-maximum-number',
);
async function main() {
  if (!process.env.MONGOMS_SYSTEM_BINARY) throw Error('local binary required');
  const instance = await MongoMemoryServer.create({ instance: { storageEngine: 'wiredTiger' } });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-proof-'));
  let server;
  try {
    await mongoose.connect(instance.getUri());
    process.env.JWT_SECRET = randomBytes(48).toString('hex');
    const db = mongoose.connection.db;
    const Problem = require('../../models/Problem'),
      User = require('../../models/User'),
      Completion = require('../../models/Dailycompletion');
    const id = () => new mongoose.Types.ObjectId();
    await Problem.collection.insertOne({
      ...doc,
      _id: new mongoose.Types.ObjectId(doc._id),
      domain: id(),
      topic: 'Arrays',
      difficulty: 'Easy',
      problemType: 'Coding',
    });
    const binaries = new Map();
    for (const variant of ['correct', 'last']) {
      const source = solutionDriver('cpp', languages.cpp[variant], contractFor(doc));
      const exe = path.join(dir, variant + '.exe');
      fs.writeFileSync(path.join(dir, 'proof.cpp'), source);
      assert.equal(
        spawnSync('g++', ['-std=c++14', 'proof.cpp', '-o', exe], {
          cwd: dir,
          timeout: 30000,
          windowsHide: true,
        }).status,
        0,
      );
      binaries.set(source, exe);
    }
    const q = queueModule.createQueue(
      db,
      {
        configured: true,
        async execute(language, tasks) {
          return tasks.map((t) => {
            const exe = binaries.get(t.source);
            if (!exe || language !== 'C++') throw Error('unknown source');
            const r = spawnSync(exe, [], {
              cwd: dir,
              input: t.input,
              timeout: 5000,
              encoding: 'utf8',
              windowsHide: true,
            });
            if (r.status !== 0) throw Error('execution');
            return {
              verdict: r.stdout.trim() === t.expected.trim() ? 'AC' : 'WA',
              ...(!t.hidden && { stdout: r.stdout }),
            };
          });
        },
      },
      { ...limits(), perUser: 100, minute: 100 },
    );
    await q.init();
    queueModule.queue = () => q;
    const app = express();
    app.use(express.json());
    app.use('/api/code', require('../../routes/codeRoutes'));
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/api/code/';
    const active = suites.suite;
    const rows = [];
    for (const phase of ['before', 'after']) {
      suites.suite =
        phase === 'before'
          ? (p, official) => ({ visible: p.visibleTestCases, hidden: official ? p.hiddenTestCases : [] })
          : active;
      for (const variant of ['last', 'correct']) {
        const owner = id();
        await User.collection.insertOne({
          _id: owner,
          provider: 'google',
          username: 'u' + String(owner).slice(-12),
          email: owner + '@example.test',
          fullName: 'QA User',
        });
        const headers = {
          authorization:
            'Bearer ' + jwt.sign({ id: owner }, process.env.JWT_SECRET, { expiresIn: '2m' }),
          'content-type': 'application/json',
          Prefer: 'respond-async',
        };
        for (const action of ['run', 'submit']) {
          const post = await fetch(base + action, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              problemId: doc._id,
              language: 'cpp',
              mode: 'function',
              code: languages.cpp[variant],
            }),
          });
          assert.equal(post.status, 202);
          const { executionId, progress } = await post.json();
          for (let i = 0; i < progress.totalCount; i++) {
            await q.step();
            const job = await q.find(owner, executionId);
            if (job.state === 'done' || job.state === 'failed') break;
          }
          const res = await fetch(base + 'executions/' + executionId, { headers });
          assert.equal(res.status, 200);
          const { data } = await res.json();
          assert.equal(data.verdict, variant === 'last' && phase === 'after' ? 'WA' : 'AC');
          assert.ok(data.testCaseResults.length <= 3);
          const rewards = await Completion.countDocuments({ userId: owner });
          assert.equal(rewards, Number(action === 'submit' && data.verdict === 'AC'));
          rows.push({
            phase,
            variant,
            action,
            verdict: data.verdict,
            passed: data.passedCount,
            total: data.totalCount,
            skipped: data.skippedCount,
            dailyRewards: rewards,
          });
        }
      }
    }
    fs.writeFileSync(
      path.join(__dirname, '../../audit/third-http.json'),
      JSON.stringify(rows, null, 2) + '\n',
    );
    console.table(rows);
  } finally {
    server?.close();
    await mongoose.disconnect();
    await instance.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(
      e.name,
      e.code,
      e.stack?.split('\n').find((l) => l.includes('thirdHttp.js')),
    );
    process.exitCode = 1;
  });
