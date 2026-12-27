// Compare stored public-sample order, proposed private fixtures in append order,
// and actual fail-fast scheduling. Local JS VM only. No external connection.
const { Script } = require('node:vm');
const { performance } = require('node:perf_hooks');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const runner = require('../../services/codeRunnerService');
const registry = require('./registry');
const priority = require('../../audit/local.json').inventory.phase4.priority;
const { createProvider } = require('../../services/execution/onlineCompiler');
const { sheetTasks } = require('../../services/sheetJudge');
const round = (x) => Math.round(x * 100) / 100;
async function run(id, mode, incorrect) {
  const p = registry[id];
  const fn = incorrect
    ? p.mutations[require('../../audit/local.json').rows.find((r) => r.id === id).baselineSurvivors[0]]
    : p.solve;
  const code =
    p.solve.toString() + '\nfunction ' + p.name + '(...args){return (' + fn.toString() + ')(...args)}';
  const spec = runner.validate('sheet', { problem: id, code, language: 'JavaScript', mode: 'function' });
  const job = await runner.prepare(spec, {}, new Date(0), mode === 'old' ? new Map() : undefined);
  if (mode === 'append') job.tasks = await sheetTasks(id, 'JavaScript', code, false, 'function');
  let requests = 0,
    compileMs = 0,
    posts = 0;
  const api = createProvider({
    key: 'local',
    http: {
      async request({ method, data }) {
        requests++;
        if (method === 'GET')
          return {
            data: {
              monthly_limit: 100000,
              running_submissions: 4,
              submissions_per_minute: 60,
              pending_submissions: 32,
              remaining: 10000,
            },
          };
        posts++;
        const source = Buffer.from(data.source_code, 'base64').toString();
        const start = performance.now(),
          script = new Script(source);
        compileMs += performance.now() - start;
        const output = [];
        script.runInNewContext({ console: { log: (s) => output.push(s) } }, { timeout: 20000 });
        return {
          data: { status: { id: 3 }, stdout: Buffer.from(output.join('\n')).toString('base64') },
        };
      },
    },
  });
  const start = performance.now(),
    results = [];
  for (const task of job.tasks) {
    const [raw] = await api.execute('JavaScript', [task]);
    results.push(await runner.evaluate(spec, task, raw));
    if (!results.at(-1).passed) break;
  }
  const r = runner.summarize({ ...job, results });
  assert.equal(r.verdict, incorrect && mode !== 'old' ? 'WA' : 'AC');
  return {
    id,
    mode,
    incorrect,
    requests,
    posts,
    compileMs: round(compileMs),
    elapsedMs: round(performance.now() - start),
    skipped: r.skippedCount,
    total: r.totalCount,
    verdict: r.verdict,
  };
}
async function main() {
  const memory = process.memoryUsage().rss,
    cpu = process.cpuUsage(),
    measurements = [];
  for (const mode of ['old', 'append', 'ordered'])
    for (const incorrect of [true, false])
      for (const id of priority) measurements.push(await run(id, mode, incorrect));
  const start = performance.now();
  const concurrent = await Promise.all(priority.map((id) => run(id, 'ordered', true)));
  const summary = [];
  for (const mode of ['old', 'append', 'ordered'])
    for (const incorrect of [true, false]) {
      const a = measurements.filter((r) => r.mode === mode && r.incorrect === incorrect);
      const total = (field) => round(a.reduce((s, r) => s + r[field], 0));
      summary.push({
        mode,
        incorrect,
        submissions: a.length,
        jobs: total('posts'),
        mockHttp: total('requests'),
        skipped: total('skipped'),
        compileMs: total('compileMs'),
        elapsedMs: total('elapsedMs'),
      });
    }
  const usage = process.cpuUsage(cpu);
  const report = {
    summary,
    concurrent: {
      submissions: concurrent.length,
      ms: round(performance.now() - start),
      jobs: concurrent.reduce((s, r) => s + r.posts, 0),
    },
    process: {
      cpuMs: round((usage.user + usage.system) / 1000),
      initialRss: memory,
      peakRssKiB: process.resourceUsage().maxRSS,
    },
    measurements,
  };
  fs.writeFileSync(
    path.resolve(__dirname, '../../audit/a2z-benchmark.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  console.log(summary, report.concurrent, report.process);
}
main().catch((e) => {
  console.error('Benchmark failed', e.name, e.code);
  process.exitCode = 1;
});
