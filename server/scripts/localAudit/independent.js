const fs = require('node:fs'),
  path = require('node:path'),
  { spawnSync } = require('node:child_process');
const { families } = require('../../services/judgeFixtures');
const { problems } = require('./inventory');
const { digest } = require('../../services/sheetSuites');
const runner = require('../../services/codeRunnerService');
const dir = path.resolve(__dirname, '../../audit');
const py = path.join(__dirname, 'independent.py');
const key = () =>
  digest(
    [
      __filename,
      py,
      require.resolve('../../services/sheetJudge'),
      require.resolve('../../services/sheetMethod'),
      require.resolve('../../services/judgeFixtures'),
      require.resolve('../../services/mergeSortStress'),
      require.resolve('../../services/codeRunnerService'),
      require.resolve('../../shared/striver/linkedList.mjs'),
      require.resolve('../../shared/striver/striverCases.json'),
      require.resolve('../../shared/striver/sheetStarter.mjs'),
      require.resolve('../../shared/striver/matchesSample.mjs'),
    ].map((f) => fs.readFileSync(f, 'utf8')),
  );
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const rows = [];
  const cmd = [['py', '-3'], ['python3'], ['python']].find(
    ([bin, ...args]) => spawnSync(bin, [...args, '--version'], { windowsHide: true }).status === 0,
  );
  if (!cmd) throw Error('python unavailable');
  const group = problems.filter((p) => families.has(p.id));
  for (let i = 0; i < group.length; i += 25) {
    const batch = [];
    for (const p of group.slice(i, i + 25)) {
      const s = methodSpec(p, 'python'),
        n = p.id.slice(4);
      const call =
        (p.step === 7 ? 'linked(' + n + ',ListNode' : (s.trees ? 'tree' : 'solve') + '(' + n) +
        ',' +
        s.names.join(',') +
        ')';
      const code = s.starter.replace('        pass', '        return ' + call);
      const spec = runner.validate('sheet', {
        problem: p.id,
        language: 'Python',
        code,
        mode: 'function',
      });
      const job = await runner.prepare(spec, {}, new Date(0));
      batch.push({ id: p.id, job });
    }
    const tasks = batch.flatMap((x) => x.job.tasks);
    const proc = spawnSync(cmd[0], [...cmd.slice(1), py], {
      input: JSON.stringify(tasks.map((t) => [t.source, t.input])),
      encoding: 'utf8',
      windowsHide: true,
      maxBuffer: 32000000,
      timeout: 120000,
    });
    if (proc.status !== 0) throw Error('reference execution');
    const outputs = JSON.parse(proc.stdout);
    if (outputs.length !== tasks.length) throw Error('truncated');
    let index = 0;
    for (const { id, job } of batch) {
      const results = [],
        errors = [];
      for (const task of job.tasks) {
        const out = outputs[index++];
        const result = await runner.evaluate(
          job.spec,
          task,
          typeof out === 'string'
            ? { stdout: out, verdict: task.native && out !== task.expected ? 'WA' : 'AC' }
            : { verdict: 'RTE' },
        );
        if (!result.passed) errors.push(out?.error || 'disagreement');
        results.push(result);
      }
      const verdict = runner.summarize({ ...job, results }).verdict;
      rows.push({
        id,
        verdict,
        passed: results.filter((r) => r.passed).length,
        required: results.length,
        private: job.tasks.filter((t) => t.hidden).length,
        errors: [...new Set(errors)],
      });
    }
  }
  const failures = rows.filter((r) => r.verdict !== 'AC');
  console.log(
    'independent',
    rows.length,
    'failed',
    failures.length,
    failures.map((r) => [r.id, r.errors]),
  );
  fs.writeFileSync(
    path.join(dir, 'a2z-independent.json'),
    JSON.stringify({ fingerprint: key(), rows }, null, 2) + '\n',
  );
  if (failures.length) process.exitCode = 1;
}
module.exports = { key };
if (require.main === module)
  main().catch((e) => {
    console.error(e.name, e.message === 'python unavailable' ? 'python unavailable' : e.code);
    process.exitCode = 1;
  });
