// Reconcile per-ID reports with official plans, never exporting case contents.
const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');
const { problems } = require('./inventory');
const { suiteRows, sheetTasks } = require('../../services/sheetJudge');
const { summary, rows } = require('../../audit/a2z-progress.json');
const base = path.resolve(__dirname, '../../audit');
const { qualify } = require('./qualify');
const csv = (value) => '"' + String(value).replaceAll('"', '""') + '"';
const lines = [
  [
    'ID',
    'Title',
    'Pre-remediation public',
    'Pre-remediation hidden',
    'Existing public',
    'Existing hidden',
    'Revised public',
    'Revised hidden',
    'Total',
    'Prior reasons',
    'Current reasons',
    'Reference evidence',
    'JS answer passes',
    'C++ answer passes',
    'Java answer passes',
    'Python answer passes',
    'C++ negative',
    'Java negative',
    'Python negative',
    'Staging candidate',
    'All four correct',
    'Production verified',
  ],
];
async function main() {
  assert.equal(rows.length, 402);
  const index = new Map(rows.map((x) => [x.id, x]));
  const issues = new Map();
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const table = [
    '# A2Z suite counts by question',
    '',
    'Existing counts refer to the start of this review. Revised counts include native stress tasks. The CSV also provides the original pre-remediation counts, review reasons and language evidence.',
    '',
    '| ID | Problem | Existing public | Existing hidden | Revised public | Revised hidden | Staging | Four correct languages |',
    '|---|---|---:|---:|---:|---:|---|---|',
  ];
  for (const p of problems) {
    const r = index.get(p.id);
    assert.ok(r && r.validated && !r.productionVerified);
    const current = qualify({ ...r, issues: [] });
    assert.deepEqual(current.issues, r.issues);
    assert.deepEqual(current.answers, r.answers);
    const tasks = await sheetTasks(
      p.id,
      'JavaScript',
      methodSpec(p, 'javascript').starter,
      false,
      'function',
    );
    assert.equal(suiteRows(p.id, true).length, r.revisedPublic);
    assert.equal(tasks.filter((x) => x.hidden).length, r.revisedHidden);
    assert.equal(tasks.length, r.jsPasses);
    assert.ok(r.revisedHidden > 0);
    for (const reason of r.previousIssues) {
      if (!issues.has(reason)) issues.set(reason, []);
      issues.get(reason).push(p.id);
    }
    const flags = [r.integrationReady ? 'Candidate' : 'Hold', r.allLanguagesSolved ? 'Yes' : 'Partial'];
    const counts = [r.existingPublic, r.existingHidden, r.revisedPublic, r.revisedHidden];
    table.push('| ' + [p.id, p.title.replaceAll('|', '/'), ...counts, ...flags].join(' | ') + ' |');
    lines.push([
      r.id,
      r.title,
      r.originalPublic,
      r.beforeHidden,
      ...counts,
      r.jsPasses,
      r.previousIssues.join(' / '),
      r.issues.join(' / '),
      r.referenceEvidence,
      ...['javascript', 'cpp', 'java', 'python'].map((l) => r.answers[l]),
      ...['cpp', 'java', 'python'].map((l) => r.nativeRejections[l]),
      ...flags,
      'No',
    ]);
  }
  assert.equal(index.size, 402);
  const prior = rows.filter((r) => r.previousIssues.length);
  assert.equal(prior.length, 179);
  assert.equal(rows.filter((x) => x.integrationReady).length, summary.integrationReady);
  const result = {
    prior: prior.length,
    resolved: prior.filter((x) => x.integrationReady).length,
    reasons: Object.fromEntries(issues),
    remaining: rows.filter((r) => !r.integrationReady).map((r) => ({ id: r.id, reasons: r.issues })),
    stagingWithFourLanguages: rows.filter((r) => r.integrationReady && r.allLanguagesSolved).length,
  };
  fs.writeFileSync(path.join(base, 'a2z-review.json'), JSON.stringify(result, null, 2) + '\n');
  fs.writeFileSync(
    path.join(base, 'a2z-coverage.csv'),
    lines.map((cols) => cols.map(csv).join(',')).join('\r\n') + '\r\n',
  );
  fs.writeFileSync(path.join(base, 'a2z-coverage.md'), table.join('\n') + '\n');
  console.log({
    questions: lines.length - 1,
    closed: result.resolved,
    ready: summary.integrationReady,
    stagingWithFourLanguages: result.stagingWithFourLanguages,
  });
}
main().catch((e) => {
  console.error(e.name, e.code);
  process.exitCode = 1;
});
