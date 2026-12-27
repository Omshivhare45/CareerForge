// Local trusted programs only. Probe the actual method entry separately from
// full answer checks, including the graph-to-node adaptation on list/tree tasks.
const fs = require('fs'),
  path = require('path'),
  os = require('os');
const { checkBatch, run, languages, names } = require('./languages');
const typed = require('./typed');
const { problems } = require('./inventory');
const { sheetTasks, suiteRows } = require('../../services/sheetJudge');
const { digest } = require('../../services/sheetSuites');
const base = path.resolve(__dirname, '../../audit');
function probe(p, s, lang) {
  const name = s.names[0],
    node = s.trees || (p.step === 7 && name !== 'nums');
  const value = node
    ? lang === 'python'
      ? name + '.val if ' + name + ' else None'
      : lang === 'cpp'
        ? '(' + name + '?encode(' + name + '->val):string("null"))'
        : '(' + name + '==null?"null":encode(' + name + '.val))'
    : lang === 'python'
      ? name
      : 'encode(' + name + ')';
  return lang === 'cpp'
    ? 'throw ' + value + ';'
    : lang === 'java'
      ? 'throw new Probe(' + value + ');'
      : 'raise Probe(json.dumps(' + value + '))';
}
function first(p, input) {
  const [a, b] = input.split('\n').map(JSON.parse);
  if (p.step !== 7 || p.id === 'a2z-347') return a;
  if (['a2z-355', 'a2z-363'].includes(p.id)) return b;
  return (Array.isArray(a[0]) ? a[0][0] : a[0]) ?? null;
}
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const { matchesSample } = await import('../../shared/striver/matchesSample.mjs');
  fs.mkdirSync(path.join(base, '.local-checkpoints'), { recursive: true });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-language-')),
    report = {};
  try {
    for (const lang of ['cpp', 'java', 'python']) {
      const cmd =
        lang === 'python'
          ? [['py', '-3'], ['python3'], ['python']].find(
              (x) => run(dir, x[0], x.slice(1).concat('--version')).status === 0,
            )
          : null;
      if (lang === 'python' && !cmd) throw Error('missing Python');
      const all = [];
      for (const p of problems) {
        const n = Number(p.id.slice(4)),
          s = methodSpec(p, lang);
        const algorithm =
          require('./portable')[lang]?.[n] || typed[lang][n] || languages[lang][n === 79 ? 74 : n];
        const body = algorithm || probe(p, s, lang);
        const code =
          lang === 'python'
            ? s.starter.replace('        pass', '        ' + body.replaceAll('\n', '\n        '))
            : s.starter.replace('        \n', '        ' + body + '\n');
        const rows = suiteRows(p.id),
          tasks = await sheetTasks(p.id, names[lang], code, false, 'function');
        for (const [i, t] of tasks.entries()) {
          if (t.native) continue;
          const input = rows[i].input;
          const check = (out) => {
            if (out == null) return false;
            if (algorithm) return matchesSample(out, t.expected, p.id, input);
            try {
              let x = JSON.parse(out);
              const expected = s.trees
                ? (JSON.parse(input.split('\n')[0])?.[0] ?? null)
                : first(p, input);
              const same = (v, w) =>
                JSON.stringify(v) === JSON.stringify(w) ||
                (typeof v === 'string' && v === JSON.stringify(w)) ||
                (Array.isArray(w) &&
                  Array.isArray(v) &&
                  v.length === w.length &&
                  v.every((k, i) => same(k, w[i])));
              return same(x, expected);
            } catch {
              return false;
            }
          };
          all.push({
            id: p.id,
            source: t.source,
            execute: true,
            check,
            kind: algorithm ? 'solution' : 'argument',
            hidden: t.hidden,
            signature: digest([input, t.expected]),
          });
        }
      }
      const detail = [];
      for (let i = 0; i < all.length; i += 60) {
        const batch = all.slice(i, i + 60);
        const key = digest([
          lang,
          batch,
          fs.readFileSync(__filename, 'utf8'),
          fs.readFileSync(require.resolve('./languages'), 'utf8'),
        ]);
        const cache = path.join(base, '.local-checkpoints', 'runtime-' + key + '.json');
        const results = fs.existsSync(cache)
          ? JSON.parse(fs.readFileSync(cache))
          : checkBatch(lang, batch, dir, cmd);
        if (results.every((r) => r.stage === 'passed')) fs.writeFileSync(cache, JSON.stringify(results));
        detail.push(...results.map((r, i) => ({ ...r, kind: batch[i].kind, hidden: batch[i].hidden })));
      }
      const failures = detail.filter((x) => x.stage !== 'passed');
      report[lang] = {
        questions: new Set(detail.map((x) => x.id)).size,
        checks: detail.length,
        failures,
        detail,
      };
      console.log(
        lang,
        detail.length,
        failures.length,
        [...new Set(failures.map((x) => x.id))].slice(0, 30),
      );
      fs.writeFileSync(path.join(base, 'a2z-runtime.json'), JSON.stringify(report, null, 2) + '\n');
      if (failures.length) process.exitCode = 1;
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.log(
    e.name,
    e.code,
    e.stack?.split('\n').find((l) => l.includes('runtimeAudit')),
  );
  process.exitCode = 1;
});
