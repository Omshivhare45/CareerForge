const fs = require('node:fs'),
  path = require('node:path');
const { generate, compact } = require('./check');
const { pack, validate } = require('../../services/sheetSuites');
const registry = require('./registry');
const evidence = require('../../audit/local.json');
const publicCases = require('../../shared/striver/striverCases.json');
const target = path.resolve(__dirname, '../../services/sheetRegressions.json');
const priority = evidence.inventory.phase4.priority;
function candidates(ids) {
  return ids.flatMap((id) => {
    const p = registry[id];
    const pool = generate(id, evidence.seed, evidence.randomDrawsPerProblem);
    const exclude = new Set(
      publicCases[id].map((r) => JSON.stringify(r.input.split('\n').map(JSON.parse))),
    );
    const selected = compact(p, pool, exclude);
    return selected.map(({ category, args, expected }) => {
      const kills = Object.values(p.mutations).filter(
        (fn) => String(fn(...structuredClone(args))) !== expected,
      ).length;
      const input = args.map((x) => JSON.stringify(x)).join('\n');
      return {
        question: id,
        input,
        expected,
        category,
        priority: Math.max(1, 15 - kills * 2) + Math.min(10, Math.floor(input.length / 100)),
        constraints: 'A2Z statement ' + id,
      };
    });
  });
}
async function verify(doc, ids) {
  const additions = validate(doc);
  const runner = require('../../services/codeRunnerService');
  const { localProvider } = require('./check');
  const provider = localProvider();
  for (const id of ids) {
    const p = registry[id];
    for (const [name, fn] of Object.entries({ solve: p.solve, oracle: p.oracle, ...p.mutations })) {
      const code =
        p.solve.toString() +
        '\nfunction ' +
        p.name +
        '(...args){return (' +
        fn.toString() +
        ')(...args)}';
      const spec = runner.validate('sheet', {
        problem: id,
        language: 'JavaScript',
        code,
        mode: 'function',
      });
      const job = await runner.prepare(spec, {}, new Date(0), additions);
      const results = [];
      for (const task of job.tasks) {
        const [raw] = await provider.execute(spec.language, [task]);
        results.push(await runner.evaluate(spec, task, raw));
        if (!results.at(-1).passed) break;
      }
      const verdict = runner.summarize({ ...job, results }).verdict;
      if (verdict !== (['solve', 'oracle'].includes(name) ? 'AC' : 'WA'))
        throw Error('Regression verification failed ' + id);
    }
  }
}
function save(doc) {
  validate(doc);
  const old = JSON.parse(fs.readFileSync(target));
  validate(old);
  if (old.version === doc.version) return;
  const dir = path.resolve(__dirname, '../../audit/.local-checkpoints/backups');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, old.version + '.json'), JSON.stringify(old), { mode: 0o600 });
  fs.writeFileSync(target + '.tmp', JSON.stringify(doc, null, 2) + '\n');
  fs.renameSync(target + '.tmp', target);
  validate(JSON.parse(fs.readFileSync(target)));
}
if (require.main === module)
  (async () => {
    const ids = process.argv.includes('--priority') ? priority : Object.keys(registry);
    const rows = candidates(ids);
    const doc = pack([...require(target).cases.filter((t) => !ids.includes(t.question)), ...rows]);
    await verify(doc, ids);
    if (process.argv.includes('--apply')) save(doc);
    console.log({
      questions: ids.length,
      checked: rows.length,
      applied: process.argv.includes('--apply'),
    });
  })().catch((e) => {
    console.error('Staging failed', e.name, e.code);
    process.exitCode = 1;
  });
module.exports = { candidates, verify, save };
