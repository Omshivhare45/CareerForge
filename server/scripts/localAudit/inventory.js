const { problems } = require('../../shared/striver/striverA2z.json');
const catalog = new Map(problems.map((p) => [p.id, p]));
if (
  catalog.size !== 402 ||
  catalog.size !== problems.length ||
  problems.some((p) => !/^a2z-\d+$/.test(p.id))
)
  throw Error('Unexpected A2Z catalog');
function assertA2Z(id) {
  const item = catalog.get(id);
  if (!item) throw Error('Outside Striver A2Z');
  return item;
}

// A daily reference can annotate a sheet row, never add a second question.
function consolidate(entries, results, dailyIds = []) {
  const ids = new Set(entries.map((r) => r.id));
  if (ids.size !== catalog.size || entries.length !== catalog.size)
    throw Error('Incomplete or duplicate A2Z inventory');
  const daily = new Set(dailyIds.filter((id) => catalog.has(id)));
  const byId = new Map(results.map((row) => [assertA2Z(row.id).id, row]));
  if (byId.size !== results.length) throw Error('Duplicate execution evidence');
  const inventory = entries.map((entry) => {
    const { id, title } = assertA2Z(entry.id);
    const result = byId.get(id);
    const issues = [...entry.issues];
    if (result?.baselineSurvivors.length) issues.push('Incorrect solution accepted');
    return {
      id,
      title,
      collections: ['Striver A2Z', ...(daily.has(id) ? ['POTD'] : [])],
      publicCount: entry.publicCount,
      hiddenCount: entry.hiddenCount,
      hiddenDuplicates: entry.hiddenDuplicates,
      conflicts: entry.conflicts,
      issues,
      baselineSurvivors: result?.baselineSurvivors ?? null,
      proposedAdditions: result ? result.proposed.hidden - result.baseline.hidden : null,
      validation: result ? 'Local JavaScript mutation tests' : 'Awaiting mutation tests',
    };
  });
  const priority = inventory.filter((r) => r.baselineSurvivors?.length).map((r) => r.id);
  const pending = inventory
    .filter((r) => !byId.has(r.id))
    .sort((a, b) => a.hiddenCount - b.hiddenCount || a.publicCount - b.publicCount)
    .map((r) => r.id);
  const summary = {
    questions: inventory.length,
    withoutHidden: inventory.filter((r) => !r.hiddenCount).length,
    withDuplicateHidden: inventory.filter((r) => r.hiddenDuplicates).length,
    conflictingOutputs: inventory.filter((r) => r.conflicts).length,
    structuralFailures: inventory.filter((r) => r.issues.some((i) => /failed|mismatch/i.test(i))).length,
    mutationTested: results.length,
    remaining: pending.length,
    mutationCoveragePercent: Number(((100 * results.length) / catalog.size).toFixed(2)),
    withSurvivors: priority.length,
    potdAliases: daily.size,
    withoutHiddenAfterProposal: inventory.filter((r) => !r.hiddenCount && !r.proposedAdditions).length,
    fullyVerified: 0,
  };
  return { summary, phase4: { priority, pending }, entries: inventory };
}
function inventoryLines({ summary: s, phase4, entries }) {
  return [
    '## A2Z coverage',
    '',
    s.mutationTested +
      ' of ' +
      s.questions +
      ' questions have local mutation evidence (' +
      s.mutationCoveragePercent +
      '%). ' +
      s.remaining +
      ' await mutation testing. No questions are fully verified.',
    '',
    s.withoutHidden +
      ' questions have no private cases. The proposed additions would reduce that count to ' +
      s.withoutHiddenAfterProposal +
      '.',
    '',
    s.structuralFailures +
      ' structural failures, ' +
      s.withDuplicateHidden +
      ' duplicate private task findings and ' +
      s.conflictingOutputs +
      ' conflicting output findings. Exact comparisons cannot establish correctness of unchecked answers.',
    '',
    '## Phase 4 review queue',
    '',
    ...entries
      .filter((r) => phase4.priority.includes(r.id))
      .map(
        (r) =>
          '- ' +
          r.id +
          ' ' +
          r.title +
          ' — ' +
          r.baselineSurvivors.join(', ') +
          ' passed. Proposed additions — ' +
          r.proposedAdditions +
          '.',
      ),
    '',
    'Next pending IDs by fewest private cases, then fewest public cases — ' +
      phase4.pending.slice(0, 10).join(', ') +
      '.',
    '',
    'All changes are local candidates. No production fixtures were modified.',
    '',
  ];
}
module.exports = { problems, assertA2Z, consolidate, inventoryLines };
