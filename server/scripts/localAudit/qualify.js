// Combine only current, complete evidence. UI-facing paths never import audit data.
const fs = require('fs'),
  path = require('path');
const { digest } = require('../../services/sheetSuites');
const dir = path.resolve(__dirname, '../../audit');
const baseline = require('../../audit/a2z-review-baseline.json');
const previous = new Map(baseline.map((r) => [r.id, r]));
const read = (name) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, name)));
  } catch {
    return null;
  }
};
function driverKey() {
  return digest(
    [
      './runtimeAudit',
      './typed',
      './portable',
      './languages',
      './inventory',
      '../../services/sheetJudge',
      '../../services/sheetSuites',
      '../../services/sheetRegressions.json',
      '../../services/judgeFixtures',
      '../../services/sheetMethod',
      '../../shared/striver/sheetStarter.mjs',
      '../../shared/striver/linkedList.mjs',
      '../../shared/striver/striverCases.json',
      '../../shared/striver/striverA2z.json',
      '../../shared/striver/matchesSample.mjs',
    ].map((s) => fs.readFileSync(require.resolve(s), 'utf8')),
  );
}
const key = driverKey();
const native = read('a2z-runtime.json');
const special = read('a2z-special.json'),
  second = read('a2z-independent.json');
const independent =
  second?.fingerprint === require('./independent').key()
    ? new Map(second.rows.map((x) => [x.id, x]))
    : new Map();
const extra = special?.fingerprint === require('./specialDrivers').fingerprint() ? special.results : [];
const nodes = read('a2z-node-solutions.json');
if (nodes?.fingerprint === digest([key, fs.readFileSync(require.resolve('./nodeReferences'), 'utf8')]))
  extra.push(...nodes.results);
const negative = read('a2z-native-mutants.json');
const negativeKey = digest([
  key,
  ...['./nativeMutants', '../../services/codeRunnerService'].map((f) =>
    fs.readFileSync(require.resolve(f), 'utf8'),
  ),
]);
const nativeReady = native?.fingerprint === key;
const langs = ['cpp', 'java', 'python'];
const checked = new Map();
if (nativeReady)
  for (const lang of langs)
    for (const t of native[lang]?.detail || []) {
      const id = t.id + lang;
      if (!checked.has(id)) checked.set(id, []);
      checked.get(id).push(t);
    }
function qualify(row) {
  const { id } = row,
    prior = previous.get(id);
  if (!prior) throw Error('Unexpected review ID');
  const nativeRejections = {};
  const issues = [...row.issues],
    answers = { javascript: row.jsPasses || 0 },
    probes = {};
  const total = row.jsPasses || 0,
    other = independent.get(id);
  const confirmed =
    other?.verdict === 'AC' && other.passed === total && other.private === row.afterHidden;
  const hasIdentity = prior.issues.some((x) => x.includes('identity'));
  if (hasIdentity && !issues.some((x) => x.includes('identity')))
    issues.push('Node identity depends on in-process checks');
  if (prior.issues.includes('Independent private oracle pending') && !confirmed)
    issues.push('Independent private oracle pending');
  const typed = prior.issues.includes('Review typed language contract') || id === 'a2z-111';
  for (const lang of langs) {
    const rejection =
      negative?.fingerprint === negativeKey ? negative[lang]?.find((r) => r.id === id)?.verdict : null;
    nativeRejections[lang] = rejection;
    if (!['WA', 'RTE'].includes(rejection)) issues.push(lang + ' negative control incomplete');
    const items = checked.get(id + lang) || [];
    const probe = items.filter((x) => x.kind === 'argument' && x.stage === 'passed').length;
    const solved = items.filter((x) => x.kind === 'solution' && x.stage === 'passed').length;
    const special = extra.find((x) => x.id === id && x.lang === lang);
    const specialOK = special && special.required === special.passed && special.passed > 0;
    const stress = row.nativeStressTasks || 0;
    const stressPassed =
      specialOK && (special.required === stress || special.required === total) ? stress : 0;
    if (
      items.length !== total - stress ||
      solved + probe + stressPassed !== total ||
      items.filter((x) => x.hidden).length + stress !== row.afterHidden
    )
      issues.push(lang + ' runtime coverage incomplete');
    if ((stress || ['a2z-137', 'a2z-129', 'a2z-138', 'a2z-573'].includes(id)) && !specialOK)
      issues.push(lang + ' additional driver check pending');
    answers[lang] =
      (lang === 'python' && confirmed) || (specialOK && special.required === total)
        ? total
        : solved + stressPassed;
    probes[lang] = probe;
    if (typed && solved !== total) issues.push(lang + ' typed solution pending');
  }
  if (!row.afterHidden) issues.push('No private tests');
  return {
    ...row,
    originalPublic: prior.originalPublic,
    beforeHidden: prior.originalHidden,
    existingPublic: prior.existingPublic,
    existingHidden: prior.existingHidden,
    revisedPublic: row.public,
    revisedHidden: row.afterHidden,
    previousIssues: prior.issues,
    referenceEvidence: confirmed ? 'JS and independent Python' : row.referenceEvidence,
    answers,
    argumentProbes: probes,
    nativeRejections,
    allLanguagesSolved: !!total && langs.every((l) => answers[l] === total),
    issues,
    integrationReady: row.validated && issues.length === 0,
  };
}
module.exports = { qualify, driverKey };
if (require.main === module) {
  // The runtime CLI checks caches against generated sources, input and expected values.
  const { spawnSync } = require('node:child_process');
  const r = spawnSync(process.execPath, [require.resolve('./runtimeAudit')], {
    stdio: 'inherit',
    windowsHide: true,
  });
  if (r.status !== 0 || key !== driverKey())
    throw Error('Driver evidence incomplete or sources changed');
  const report = read('a2z-runtime.json');
  if (!langs.every((l) => report[l]?.questions === 402 && report[l].failures.length === 0))
    throw Error('Incomplete runtime set');
  const negativeRun = spawnSync(process.execPath, [require.resolve('./nativeMutants')], {
    stdio: 'inherit',
    windowsHide: true,
  });
  const controls = read('a2z-native-mutants.json');
  if (
    negativeRun.status !== 0 ||
    !langs.every(
      (lang) =>
        controls[lang]?.length === 402 && controls[lang].every((r) => ['WA', 'RTE'].includes(r.verdict)),
    )
  )
    throw Error('Negative controls incomplete');
  controls.fingerprint = negativeKey;
  fs.writeFileSync(path.join(dir, 'a2z-native-mutants.json'), JSON.stringify(controls, null, 2) + '\n');
  report.fingerprint = key;
  fs.writeFileSync(path.join(dir, 'a2z-runtime.json'), JSON.stringify(report, null, 2) + '\n');
}
