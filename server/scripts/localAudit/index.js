const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Worker, isMainThread, parentPort } = require('node:worker_threads');
const registry = require('./registry');
const root = path.resolve(__dirname, '../..');

function signature(seed, count) {
  const hash = createHash('sha256').update(JSON.stringify([process.version, seed, count]));
  for (const file of [
    'shared/striver/striverA2z.json',
    'package-lock.json',
    'scripts/auditJudge.js',
    'scripts/localAudit/index.js',
    'scripts/localAudit/check.js',
    'scripts/localAudit/registry.js',
    'scripts/localAudit/expanded.js',
    'scripts/localAudit/dynamic.js',
    'scripts/localAudit/inventory.js',
    ...['services', 'services/execution', 'shared/striver'].flatMap((dir) =>
      fs
        .readdirSync(path.join(root, dir))
        .sort()
        .filter((f) => /\.(m?js|json)$/.test(f))
        .map((f) => dir + '/' + f),
    ),
  ])
    hash.update(file).update(fs.readFileSync(path.join(root, file)));
  return hash.digest('hex');
}

function write(file, data) {
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

// Each consumer owns a single worker. Reuse the loaded sheet catalog between jobs.
function createWorker() {
  let thread;
  function close() {
    const old = thread;
    thread = undefined;
    return old?.terminate();
  }
  function run(input) {
    thread ??= new Worker(__filename);
    const active = thread;
    return new Promise((resolve, reject) => {
      const finish = (row, error) => {
        clearTimeout(timer);
        active.off('message', receive);
        active.off('error', fail);
        active.off('exit', fail);
        if (error) {
          close();
          reject(error);
        } else resolve(row);
      };
      const receive = (row) => finish(row);
      const fail = () => finish(null, Error('worker'));
      const timer = setTimeout(() => finish(null, Error('timeout')), 120000);
      active.once('message', receive);
      active.once('error', fail);
      active.once('exit', fail);
      active.postMessage(input);
    });
  }
  return { run, close };
}

async function batch({ ids, seed, count, concurrency, dir, resume, entries }, execute) {
  if (
    ![seed, count, concurrency].every(Number.isSafeInteger) ||
    seed < 0 ||
    seed > 4294967295 ||
    count < 1 ||
    count > 10000 ||
    concurrency < 1 ||
    concurrency > 16 ||
    !ids.length ||
    ids.some((id) => !Object.hasOwn(registry, id))
  )
    throw Error('invalid options');
  const key = signature(seed, count);
  const cache = path.join(dir, '.local-checkpoints', key);
  fs.mkdirSync(cache, { recursive: true });
  const unique = [...new Set(ids)];
  const queue = unique.values(),
    results = new Map(),
    failures = [];
  let reused = 0;
  async function consume() {
    const worker = createWorker();
    try {
      for (const id of queue) {
        const file = path.join(cache, id + '.json');
        if (resume && fs.existsSync(file)) {
          try {
            const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
            if (saved.id === id && saved.key === key && saved.row.id === id) {
              results.set(id, saved.row);
              reused++;
              continue;
            }
          } catch {
            /* An interrupted or corrupt checkpoint is recomputed. */
          }
        }
        try {
          // A failed fresh attempt must not leave a stale success for --resume.
          if (fs.existsSync(file)) fs.unlinkSync(file);
          const result = await (execute || worker.run)({
            id,
            seed,
            count,
          });
          if (result.error || result.id !== id) throw Error(result.error || 'worker');
          write(file, JSON.stringify({ id, key, row: result }));
          results.set(id, result);
        } catch (error) {
          // Provider errors and assertion messages can contain private case data.
          const reason = ['timeout', 'reference disagreement', 'AssertionError', 'worker'].includes(
            error.message,
          )
            ? error.message
            : 'audit error';
          failures.push({ id, reason });
          fs.appendFileSync(
            path.join(dir, 'local-failures.log'),
            JSON.stringify({ time: new Date(), key, id, reason }) + '\n',
          );
        }
      }
    } finally {
      await worker.close();
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, unique.length) }, consume));
  const rows = unique.filter((id) => results.has(id)).map((id) => results.get(id));
  const { consolidate, inventoryLines } = require('./inventory');
  const inventory = entries ? consolidate(entries, rows) : undefined;
  const sum = (fn) => rows.reduce((v, row) => v + (fn(row) || 0), 0);
  const totals = {
    completed: rows.length,
    generated: sum((r) => r.referenceAgreement.generated),
    randomized: sum((r) => r.coverage.randomized),
    existingSurvivors: sum((r) => r.baselineSurvivors?.length),
    added: sum((r) => (r.baseline ? r.proposed.hidden - r.baseline.hidden : 0)),
    killed: sum((r) => r.killed),
    mutants: sum((r) => r.total),
  };
  const report = {
    totals,
    inventory,
    seed,
    randomDrawsPerProblem: count,
    fingerprint: key,
    rows,
    failures,
  };
  write(path.join(dir, 'local.json'), JSON.stringify(report, null, 2) + '\n');
  const lines = [
    '# CareerForge Striver A2Z validation',
    '',
    'JavaScript mutation tests. Seed ' +
      seed +
      ', ' +
      count +
      ' random draws per problem before deduplication. No live verification.',
    'Both references executed through the sheet submission builder. Proposed cases run locally. Native checking is simulated.',
    '',
    totals.completed +
      ' questions completed. Both references agreed on ' +
      totals.generated +
      ' generated inputs including ' +
      totals.randomized +
      ' randomized cases. ' +
      totals.existingSurvivors +
      ' incorrect submissions passed known baselines. ' +
      totals.added +
      ' proposed additions across known baselines. The proposed suites rejected ' +
      totals.killed +
      '/' +
      totals.mutants +
      ' selected incorrect solutions.',
    '',
    ...(inventory ? inventoryLines(inventory) : []),
    '## Mutation checks',
    '',
    '| Problem | Existing public / private | Generated edge / adversarial / random / stress | Reference matches (generated) | Existing survivors | Proposed kills | Remaining |',
    '|---|---|---|---|---|---|---|',
    ...rows.map(
      (r) =>
        '| ' +
        [
          r.title + ' (' + r.id + ')',
          r.baseline ? r.baseline.visible + ' / ' + r.baseline.hidden : 'unknown',
          Object.values(r.coverage).join(' / '),
          r.referenceAgreement.generated,
          r.baselineSurvivors === null ? 'unknown' : r.baselineSurvivors.join(', ') || 'none',
          r.killed + '/' + r.total,
          r.survivors.join(', ') || 'none',
        ].join(' | ') +
        ' |',
    ),
    '',
    ...rows.flatMap((r) => [
      '## ' + r.title,
      '',
      'Both references passed ' +
        r.referenceAgreement.driverCases +
        ' driver cases each. Largest generated array contains ' +
        r.stressElements +
        ' elements. Proposed suite has ' +
        r.proposed.visible +
        ' visible and ' +
        r.proposed.hidden +
        ' private cases.',
      '',
      ...r.mutants.map(
        (m) =>
          '- ' +
          m.name +
          ' — ' +
          (m.baseline ?? 'unknown') +
          ' → ' +
          m.proposed +
          ', ' +
          m.generatedFailures +
          ' generated failures excluding stress.',
      ),
      '',
    ]),
    'Failures logged in this run — ' + failures.length,
    ...failures.map((f) => '- ' + f.id + ' ' + f.reason),
  ];
  write(path.join(dir, 'local.md'), lines.join('\n') + '\n');
  return { ...report, reused };
}

async function main(args, inventory) {
  const options = {
    seed: 20261227,
    count: 500,
    concurrency: 2,
    ids: Object.keys(registry),
    // Keep the seeded baseline immutable even for partial or custom-seed runs.
    dir: path.join(root, 'audit', '.local-checkpoints', 'pilot-reruns'),
  };
  for (const arg of args) {
    const [name, value] = arg.split('=');
    if (arg === '--refresh' || arg === '--inventory') continue;
    else if (arg === '--resume') options.resume = true;
    else if (name === '--ids') options.ids = value.split(',');
    else if (['--seed', '--count', '--concurrency'].includes(name))
      options[name.slice(2)] = Number(value);
    else throw Error('invalid options');
  }
  if (!Number.isSafeInteger(options.count) || options.count < 1 || options.count > 10000)
    throw Error('invalid count');
  options.entries = await inventory();
  const { rows, failures, reused } = await batch(options);
  console.log({
    completed: rows.length,
    reused,
    failures,
    mutations: rows.map((r) => [r.id, r.killed, r.total]),
  });
  if (failures.length || rows.some((r) => r.survivors.length)) process.exitCode = 1;
}

if (!isMainThread && require.main === module) {
  parentPort.on('message', ({ id, seed, count }) =>
    require('./check')
      .audit(id, seed, count)
      .then((row) => parentPort.postMessage(row))
      .catch((e) =>
        parentPort.postMessage({ error: e.message === 'reference disagreement' ? e.message : e.name }),
      ),
  );
}
module.exports = { batch, main };
