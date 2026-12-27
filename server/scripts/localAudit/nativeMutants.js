// Exercise real return types using deliberately incomplete solutions.
// No private answers are copied into source. Only trusted local code runs here.
const fs = require('fs'),
  path = require('path'),
  os = require('os');
const { problems } = require('./inventory');
const { checkBatch, run, names } = require('./languages');
const runner = require('../../services/codeRunnerService');
const { digest } = require('../../services/sheetSuites');
const base = path.resolve(__dirname, '../../audit');
function body(p, s, lang) {
  const t = s.start.trim(),
    cpp = lang === 'cpp';
  if (p.topic === 'Patterns')
    return lang === 'python' ? 'print("X")' : cpp ? 'cout<<"X";' : 'System.out.print("X");';
  if (s.inplace)
    return lang === 'python'
      ? 'nums.reverse()'
      : cpp
        ? 'reverse(nums.begin(),nums.end());'
        : 'Arrays.sort(nums);';
  if (lang === 'python') return 'return None';
  if (t === 'void') return 'return;';
  if (t.includes('ListNode')) return 'return ' + s.names[0] + ';';
  if (t === 'bool' || t === 'boolean') return 'return false;';
  if (t === 'int' || t === 'double') return 'return -999;';
  if (t === 'String' || t === 'string') return 'return "bad";';
  return cpp ? 'return {};' : 'return new ' + t + '{};';
}
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-mutants-'));
  const report = {};
  try {
    for (const lang of ['cpp', 'java', 'python']) {
      const cmd =
        lang === 'python'
          ? [['py', '-3'], ['python3'], ['python']].find(
              (x) => run(dir, x[0], x.slice(1).concat('--version')).status === 0,
            )
          : null;
      const jobs = [];
      for (const p of problems) {
        const spec = methodSpec(p, lang);
        let snippet = body(p, spec, lang);
        if (p.step === 7 && spec.start.includes('ListNode') && ![448, 621, 622].includes(+p.id.slice(4)))
          snippet = 'return ' + (lang === 'cpp' ? 'nullptr' : 'null') + ';';
        const code =
          lang === 'python'
            ? spec.starter.replace('        pass', '        ' + snippet)
            : spec.starter.replace('        \n', '        ' + snippet + '\n');
        const request = runner.validate('sheet', {
          problem: p.id,
          language: names[lang],
          mode: 'function',
          code,
        });
        const plan = await runner.prepare(request, {}, new Date());
        jobs.push({ ...plan, id: p.id, results: [] });
      }
      for (let i = 0; i < Math.max(...jobs.map((x) => x.tasks.length)); i++) {
        const pending = jobs.filter((j) => !j.verdict && j.tasks[i]);
        if (!pending.length) break;
        for (let j = 0; j < pending.length; j += 60) {
          const batch = pending.slice(j, j + 60),
            outputs = [];
          const rows = batch.map((job, k) => ({
            id: job.id,
            source:
              lang === 'python'
                ? 'try:\n ' +
                  job.tasks[i].source.replaceAll('\n', '\n ') +
                  '\nexcept (AssertionError, ValueError, TypeError): print("PROFILE_RUNTIME_FAILURE")'
                : lang === 'cpp'
                  ? job.tasks[i].source.replace('int main()', 'void negativeRun()') +
                    '\nint main(){try{negativeRun();}catch(...){cout<<"PROFILE_RUNTIME_FAILURE";}}'
                  : job.tasks[i].source,
            execute: true,
            check: (out) => {
              outputs[k] = out;
              return out !== undefined;
            },
          }));
          const cache = path.join(
            base,
            '.local-checkpoints',
            'negative-' +
              digest([
                lang,
                rows,
                fs.readFileSync(__filename, 'utf8'),
                fs.readFileSync(require.resolve('./languages'), 'utf8'),
                batch.map((job) => digest(job.tasks[i])),
              ]) +
              '.json',
          );
          let runs;
          if (fs.existsSync(cache)) runs = JSON.parse(fs.readFileSync(cache));
          else {
            const outcomes = checkBatch(lang, rows, dir, cmd);
            runs = [];
            for (const [k, job] of batch.entries()) {
              const stage = outcomes[k].stage;
              if (stage !== 'passed' && stage !== 'runtime failure') {
                runs.push('IE');
                continue;
              }
              const task = job.tasks[i];
              if (task.native) {
                runs.push('IE');
                continue;
              }
              const r = await runner.evaluate(
                job.spec,
                task,
                stage === 'passed' && outputs[k] !== 'PROFILE_RUNTIME_FAILURE'
                  ? { verdict: 'AC', stdout: outputs[k] }
                  : { verdict: 'RTE' },
              );
              runs.push(r.verdict);
            }
            if (!runs.includes('IE')) fs.writeFileSync(cache, JSON.stringify(runs));
          }
          batch.forEach((job, k) => {
            const verdict = runs[k];
            if (verdict === 'IE') {
              job.verdict = 'IE';
              return;
            }
            job.results.push({ hidden: job.tasks[i].hidden, passed: verdict === 'AC', verdict });
            if (verdict !== 'AC' || job.results.length === job.tasks.length)
              job.verdict = runner.summarize(job).verdict;
          });
        }
      }
      report[lang] = jobs.map(({ id, verdict, results }) => ({ id, verdict, executed: results.length }));
      console.log(
        lang,
        report[lang].reduce((a, r) => {
          a[r.verdict] = (a[r.verdict] || 0) + 1;
          return a;
        }, {}),
        report[lang]
          .filter((x) => !['WA', 'RTE'].includes(x.verdict))
          .map((x) => x.id)
          .slice(0, 24),
      );
      fs.writeFileSync(
        path.join(base, 'a2z-native-mutants.json'),
        JSON.stringify(report, null, 2) + '\n',
      );
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.log(
    e.name,
    e.code,
    e.stack?.split('\n').find((l) => l.includes('nativeMutants')),
  );
  process.exitCode = 1;
});
