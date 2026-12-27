const { createHash } = require('node:crypto');
const catalog = new Set(require('../shared/striver/striverA2z.json').problems.map((p) => p.id));
const visible = require('../shared/striver/striverCases.json');
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function canonical(input) {
  return input
    .split('\n')
    .map((line) => JSON.stringify(JSON.parse(line)))
    .join('\n');
}
function validate(doc) {
  if (doc?.schema !== 1 || !Array.isArray(doc.cases) || doc.version !== digest(doc.cases))
    throw Error('Invalid suite version');
  const byId = new Map(),
    seen = new Set();
  for (const t of doc.cases) {
    if (
      !catalog.has(t.question) ||
      typeof t.input !== 'string' ||
      typeof t.expected !== 'string' ||
      !t.expected.trim() ||
      t.visibility !== 'hidden' ||
      t.validation !== 'validated' ||
      !['normal', 'edge', 'adversarial', 'boundary', 'randomized', 'stress'].includes(t.category) ||
      !Number.isInteger(t.priority) ||
      t.priority < 1 ||
      t.priority > 99 ||
      !t.constraints ||
      Buffer.byteLength(t.input) > 65000 ||
      Buffer.byteLength(t.expected) > 65000
    )
      throw Error('Invalid private case');
    const input = canonical(t.input),
      key = digest([t.question, input]);
    const samples = visible[t.question];
    if (
      t.id !== key ||
      seen.has(key) ||
      input.split('\n').length !== samples[0].input.split('\n').length ||
      samples.some((row) => canonical(row.input) === input)
    )
      throw Error('Duplicate or invalid case');
    seen.add(key);
    if (!byId.has(t.question)) byId.set(t.question, []);
    byId.get(t.question).push({ ...t, hidden: true, suiteVersion: doc.version });
  }
  return byId;
}
function pack(rows) {
  const cases = rows
    .map((t) => ({
      ...t,
      id: digest([t.question, canonical(t.input)]),
      visibility: 'hidden',
      validation: 'validated',
    }))
    .sort(
      (a, b) =>
        a.question.localeCompare(b.question) || a.priority - b.priority || a.id.localeCompare(b.id),
    );
  const doc = { schema: 1, version: digest(cases), cases };
  validate(doc);
  return doc;
}
const active = validate(require('./sheetRegressions.json'));
function append(id, tests, additions = active) {
  const seen = new Map(tests.map((t) => [canonical(t.input), t.expected]));
  for (const row of additions.get(id) || []) {
    const key = canonical(row.input);
    if (seen.has(key)) throw Error('Existing case collision');
    tests.push(row);
    seen.set(key, row.expected);
  }
}
module.exports = { active, append, pack, validate, digest, canonical };
