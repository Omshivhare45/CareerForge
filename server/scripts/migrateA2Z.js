// A2Z uses file fixtures. This optional mirror stores immutable private overlays
// separately from historical attempts. The CLI never reads the app connection URI.
const fs = require('node:fs'),
  path = require('node:path');
const { MongoClient } = require('mongodb');
const { validate, pack, digest } = require('../services/sheetSuites');
const { suiteRows } = require('../services/sheetJudge');
const bundled = require('../services/sheetRegressions.json');
const catalog = require('../shared/striver/striverA2z.json').problems;
const empty = pack([]);
function preflight(doc) {
  const map = validate(doc);
  const { profiles } = require('./localAudit/profiles');
  const registry = require('./localAudit/registry');
  for (const row of doc.cases) {
    const model = registry[row.question] || profiles.get(row.question);
    const args = row.input.split('\n').map(JSON.parse);
    if (
      !model ||
      JSON.stringify(model.solve(...structuredClone(args))) !== row.expected ||
      (model.oracle && JSON.stringify(model.oracle(...args)) !== row.expected)
    )
      throw Error('Unverified expected output');
  }
  for (const { id } of catalog) {
    const rows = suiteRows(id, false, undefined, map);
    if (!rows.length || rows.length > 124) throw Error('Size limit');
  }
  return doc;
}
async function migrate(db, { apply = false, rollback, backupDir, expected, doc = bundled } = {}) {
  const col = db.collection('a2zSuiteState');
  const live = await col.findOne({ _id: 'active' });
  const old = preflight(live?.suite ?? empty);
  if (live && live.version !== old.version) throw Error('Invalid current version');
  if (rollback) {
    const snapshot = await col.findOne({ _id: 'snapshot:' + rollback });
    if (!snapshot || snapshot.suite?.version !== rollback) throw Error('No such snapshot');
    doc = snapshot.suite;
  }
  preflight(doc);
  const plan = {
    from: old.version,
    to: doc.version,
    cases: doc.cases.length,
    changed: doc.version !== old.version,
    applied: false,
  };
  if (!apply || !plan.changed) return plan;
  if (!backupDir || expected !== old.version) throw Error('Expected version or backup required');
  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
  const file = path.join(backupDir, old.version + '.json');
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(old), { flag: 'wx', mode: 0o600 });
  if (digest(JSON.parse(fs.readFileSync(file))) !== digest(old)) throw Error('Backup mismatch');
  const snapshotId = 'snapshot:' + old.version;
  await col.updateOne(
    { _id: snapshotId },
    { $setOnInsert: { suite: old, createdAt: new Date() } },
    { upsert: true },
  );
  const snapshot = await col.findOne({ _id: snapshotId });
  if (digest(snapshot.suite) !== digest(old)) throw Error('Snapshot mismatch');
  const update = await col.replaceOne(
    { _id: 'active', version: live ? live.version : { $exists: false } },
    { _id: 'active', version: doc.version, suite: doc, updatedAt: new Date() },
    { upsert: !live },
  );
  if (!update.matchedCount && !update.upsertedCount) throw Error('Concurrent change');
  const saved = await col.findOne({ _id: 'active' });
  if (saved.version !== doc.version || digest(preflight(saved.suite)) !== digest(doc))
    throw Error('Postcheck failed');
  return { ...plan, applied: true };
}
async function main() {
  const args = process.argv.slice(2);
  if (
    args.some((v) => !/^--(dry-run|apply|rollback=[0-9a-f]{64}|expect=[0-9a-f]{64})$/.test(v)) ||
    (args.includes('--apply') && args.includes('--dry-run'))
  )
    throw Error('Invalid options');
  const uri = process.env.A2Z_MIGRATION_URI;
  if (!uri) {
    if (args.some((v) => v !== '--dry-run')) throw Error('Missing migration target');
    return console.log({
      offline: true,
      questions: catalog.length,
      cases: preflight(bundled).cases.length,
      version: bundled.version,
    });
  }
  const apply = args.includes('--apply');
  if (
    apply &&
    (!['development', 'test', 'staging'].includes(process.env.NODE_ENV) ||
      !/^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/careerforge_a2z_(test|staging)$/.test(uri))
  )
    throw Error('Writes limited to dedicated local targets');
  const client = new MongoClient(uri, {
    retryWrites: false,
    serverSelectionTimeoutMS: 5000,
    directConnection: apply,
  });
  try {
    console.log(
      await migrate(client.db(), {
        apply,
        expected: args.find((x) => x.startsWith('--expect='))?.slice(9),
        rollback: args.find((x) => x.startsWith('--rollback='))?.slice(11),
        backupDir: path.resolve(__dirname, '../audit/.local-checkpoints/db-backups'),
      }),
    );
  } finally {
    await client.close();
  }
}
module.exports = { preflight, migrate };
if (require.main === module)
  main().catch((e) => {
    console.error('Migration stopped', e.name, e.code);
    process.exitCode = 1;
  });
