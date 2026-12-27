const path = require('node:path');
const { MongoClient } = require('mongodb');
const { contractFor, normalizeInput } = require('../../services/problemDriver');
const { solvers } = require('../../services/standaloneSuites');

function inspect(doc) {
  const id = String(doc._id),
    contract = contractFor(doc);
  const seen = new Map();
  const row = {
    id,
    title: doc.title,
    collections: ['MongoDB', ...(doc.isPublished ? ['POTD eligible'] : [])],
    publicCount: (doc.visibleTestCases || []).length,
    hiddenCount: (doc.hiddenTestCases || []).length,
    hiddenDuplicates: 0,
    conflicts: 0,
    invalid: 0,
    incorrect: 0,
    checked: 0,
    issues: [],
  };
  for (const hidden of [false, true]) {
    for (const test of (hidden ? doc.hiddenTestCases : doc.visibleTestCases) || []) {
      try {
        if (!contract) continue;
        const input = normalizeInput(test.input, contract);

        const expected = test.expectedOutput.trim();
        if (seen.has(input)) {
          if (hidden) row.hiddenDuplicates++;
          if (seen.get(input) !== expected) row.conflicts++;
        }
        seen.set(input, expected);
        const a = input.split(/\s+/).map(Number).slice(1);
        const args = contract.name === 'twoSum' ? [a, a.pop()] : [a];
        const valid = String(solvers[contract.name](...args)) === expected;
        row.checked++;
        if (!valid) row.incorrect++;
      } catch {
        row.invalid++;
      }
    }
  }
  if (!row.hiddenCount) row.issues.push('No private tests found');
  for (const key of ['hiddenDuplicates', 'conflicts', 'invalid', 'incorrect'])
    if (row[key]) row.issues.push(key);
  return row;
}

async function read() {
  const config =
    require('dotenv').config({
      path: path.resolve(__dirname, '../../.env'),
      quiet: true,
      processEnv: {},
    }).parsed || {};
  const client = new MongoClient(
    process.env.MONGODB_URI || process.env.MONGO_URI || config.MONGODB_URI || config.MONGO_URI,
    { serverSelectionTimeoutMS: 8000, retryWrites: false },
  );
  try {
    const db = client.db();
    const docs = await db
      .collection('problems')
      .find(
        { problemType: 'Coding' },
        {
          projection: {
            title: 1,
            slug: 1,
            constraints: 1,
            outputFormat: 1,
            driverKey: 1,
            isPublished: 1,
            timeLimitSeconds: 1,
            memoryLimitMB: 1,
            'visibleTestCases.input': 1,
            'visibleTestCases.expectedOutput': 1,
            'hiddenTestCases.input': 1,
            'hiddenTestCases.expectedOutput': 1,
          },
        },
      )
      .toArray();
    const daily = await db.collection('dailyproblems').distinct('problemId');
    const ids = new Set(daily.map(String));
    const inventory = docs.map(inspect);
    for (const row of inventory) if (ids.has(row.id)) row.collections.push('POTD assigned');
    const third = docs.find((d) => contractFor(d)?.name === 'thirdMax');
    if (!third) throw Error('missing');
    return {
      third: { ...third, _id: String(third._id) },
      docs,
      dailyIds: [...ids],
      inventory,
      unmappedDaily: [...ids].filter((id) => !inventory.some((r) => r.id === id)).length,
    };
  } finally {
    await client.close();
  }
}
module.exports = { read, inspect };

if (require.main === module)
  read()
    .then(({ docs, dailyIds, third }) => {
      const fs = require('fs'),
        dir = path.resolve(__dirname, '../../audit/.local-checkpoints');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'standalone.private.json'), JSON.stringify({ docs, dailyIds }), {
        mode: 0o600,
      });
      console.log({
        third: third._id,
        visible: third.visibleTestCases.length,
        private: third.hiddenTestCases.length,
        questions: docs.length,
        daily: dailyIds.length,
        unsupported: docs.filter((x) => !contractFor(x)).length,
      });
    })
    .catch((e) => {
      console.error(e.name, e.code);
      process.exitCode = 1;
    });
