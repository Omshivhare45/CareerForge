// Offline-only coordinator. No app connection, assignment writes or judge HTTP.
const fs = require('fs'),
  path = require('path');
const { languages, exercise, plan } = require('./compatibility');
const { contractFor, normalizeInput } = require('../../services/problemDriver');
const suites = require('../../services/standaloneSuites');
const { digest } = require('../../services/sheetSuites');
const dir = path.resolve(__dirname, '../../audit'),
  cache = path.join(dir, '.local-checkpoints');
const { docs, dailyIds } = require(path.join(cache, 'standalone.private.json'));
const seed = 20261227;
const { pair, maximum } = require('./standalonePrograms');
const oracles = {
  maxSubArray(a) {
    let prefix = 0,
      smallest = 0,
      best = -Infinity;
    for (const x of a) {
      prefix += x;
      best = Math.max(best, prefix - smallest);
      smallest = Math.min(smallest, prefix);
    }
    return best;
  },
  twoSum(a, k) {
    const sorted = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]);
    let i = 0,
      j = a.length - 1;
    while (i < j) {
      const sum = sorted[i][0] + sorted[j][0];
      if (sum === k) return [sorted[i][1], sorted[j][1]].sort((x, y) => x - y).join(' ');
      if (sum < k) i++;
      else j--;
    }
    throw Error('reference');
  },
  thirdMax(a) {
    const b = Array.from(new Set(a)).sort((x, y) => y - x);
    return b[2] ?? b[0];
  },
};
function validate(name, args) {
  const [a, target] = args,
    limit = name === 'thirdMax' ? 2147483648 : name === 'twoSum' ? 1e9 : 10000;
  if (
    a.length < (name === 'twoSum' ? 2 : 1) ||
    a.length > (name === 'thirdMax' ? 10000 : 100000) ||
    a.some((x) => !Number.isInteger(x) || x < -limit || x > limit - Number(name === 'thirdMax')) ||
    (name === 'twoSum' && (!Number.isInteger(target) || Math.abs(target) > limit))
  )
    throw Error('constraints');
  const answer = String(oracles[name](...structuredClone(args)));
  if (String(suites.solvers[name](...structuredClone(args))) !== answer) throw Error('reference');
  return answer;
}
function generated(name) {
  let x = seed;
  const rand = (n) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x % n;
  };
  for (let i = 0; i < 500; i++) {
    const a = Array.from({ length: 1 + rand(72) }, () => rand(41) - 20);
    if (name === 'twoSum') {
      const b = a.map((x) => 2 * x);
      const i = rand(b.length + 1);
      b.splice(i, 0, 1001);
      b.splice(rand(b.length + 1), 0, -1000);
      validate(name, [b, 1]);
    } else validate(name, [a]);
  }
  return 500;
}
function verifyRows(doc, rows) {
  const contract = contractFor(doc),
    seen = new Set();
  let duplicates = 0,
    incorrect = 0;
  for (const t of rows) {
    const input = normalizeInput(t.input, contract);
    if (seen.has(input)) duplicates++;
    seen.add(input);
    const nums = input.split(/\s+/).map(Number),
      n = nums.shift(),
      a = nums.splice(0, n);
    if (validate(contract.name, [a, ...nums]) !== t.expectedOutput.trim()) incorrect++;
  }
  return { duplicates, incorrect, checked: rows.length };
}
function programs(name, lang) {
  if (name === 'twoSum') return pair[lang];
  if (name === 'maxSubArray') return maximum[lang];
  const { correct, last } = languages[lang];
  return {
    correct,
    last,
    ...(lang === 'javascript'
      ? {
          duplicateRank: 'function thirdMax(a){a.sort((x,y)=>y-x);return a[2]??a[0]}',
          noFallback: 'function thirdMax(a){return [...new Set(a)].sort((x,y)=>y-x)[2]??0}',
        }
      : {}),
  };
}
async function audit(doc) {
  const name = contractFor(doc)?.name;
  if (!oracles[name]) throw Error('unsupported');
  const stored = verifyRows(doc, [...doc.visibleTestCases, ...doc.hiddenTestCases]);
  const { tasks } = await plan(doc, 'submit', 'javascript', programs(name, 'javascript').correct);
  const after = verifyRows(
    doc,
    tasks.map((t) => ({ input: t.input, expectedOutput: t.expected })),
  );
  if (after.incorrect || after.duplicates) throw Error('suite');
  const row = {
    id: doc._id,
    slug: doc.slug,
    potd: dailyIds.includes(doc._id),
    stored,
    after,
    publicBefore: doc.visibleTestCases.length,
    privateBefore: doc.hiddenTestCases.length,
    publicAfter: tasks.filter((t) => !t.hidden).length,
    privateAfter: tasks.filter((t) => t.hidden).length,
    randomized: generated(name),
    results: {},
  };
  for (const lang of Object.keys(languages)) {
    const results = (row.results[lang] = {});
    for (const [variant, code] of Object.entries(programs(name, lang))) {
      const active = suites.suite;
      try {
        // Simulate original DB-only selection. This override exists only in this single-threaded CLI.
        suites.suite = (p, official) => ({
          visible: p.visibleTestCases,
          hidden: official ? p.hiddenTestCases : [],
        });
        const before = await exercise(doc, lang, code);
        suites.suite = active;
        const current = await exercise(doc, lang, code);
        results[variant] = { before, current };
        if (
          current.submit.verdict !== (variant === 'correct' ? 'AC' : 'WA') ||
          (variant === 'correct' && current.run.verdict !== 'AC') ||
          (name === 'thirdMax' && variant === 'last' && current.run.verdict !== 'WA')
        )
          throw Error('verdict');
      } finally {
        suites.suite = active;
      }
    }
    console.log(doc.slug, lang, 'checked');
  }
  return row;
}
function write(file, r) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(r, null, 2) + '\n');
  fs.renameSync(file + '.tmp', file);
}
async function main() {
  const order = [...docs].sort(
    (a, b) => Number(b.slug === 'third-maximum-number') - Number(a.slug === 'third-maximum-number'),
  );
  const rows = [],
    failures = [];
  const ids = new Set(docs.map((d) => d._id));
  if (ids.size !== docs.length) throw Error('duplicate');
  for (let offset = 0; offset < order.length; offset += 25) {
    for (const doc of order.slice(offset, offset + 25)) {
      if (process.argv.includes('--third') && doc.slug !== 'third-maximum-number') continue;
      const fingerprint = digest([
        process.version,
        doc,
        dailyIds,
        seed,
        ...[
          __filename,
          require.resolve('./compatibility'),
          require.resolve('./standalonePrograms'),
          ...['standaloneSuites', 'problemDriver', 'codeRunnerService', 'execution/onlineCompiler'].map(
            (f) => require.resolve('../../services/' + f),
          ),
        ].map((f) => fs.readFileSync(f, 'utf8')),
      ]);
      const file = path.join(cache, 'standalone-' + fingerprint + '.json');
      try {
        let row;
        try {
          row = JSON.parse(fs.readFileSync(file));
          if (row.id !== doc._id || row.fingerprint !== fingerprint) row = null;
        } catch {}
        if (!row) {
          row = await audit(doc);
          row.fingerprint = fingerprint;
          write(file, row);
        } else console.log('resumed', doc.slug);
        rows.push(row);
      } catch (e) {
        const reason = [
          'constraints',
          'reference',
          'unsupported',
          'suite',
          'verdict',
          'interpreter',
          'compiler',
          'process',
        ].includes(e.message)
          ? e.message
          : 'execution';
        failures.push({ id: doc._id, reason });
        console.log(doc.slug, reason);
      }
      const summary = {
        catalog: ids.size,
        distinctDaily: dailyIds.length,
        unmappedDaily: dailyIds.filter((id) => !ids.has(id)).length,
        batchSize: 25,
        validated: rows.length,
        remaining: ids.size - rows.length,
        productionVerified: 0,
      };
      write(
        path.join(dir, process.argv.includes('--third') ? 'third-maximum.json' : 'standalone.json'),
        { summary, rows, failures, seed },
      );
    }
  }
  if (failures.length) process.exitCode = 1;
}
if (require.main === module)
  main().catch((e) => {
    console.error(e.name, e.code);
    process.exitCode = 1;
  });
module.exports = { validate, verifyRows, generated };
