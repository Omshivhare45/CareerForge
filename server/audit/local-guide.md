# Historical 28-question pilot

This is a historical baseline. See the [current A2Z qualification and staging plan](a2z-staging.md) for the revised review counts and restored submission support on 111.

See [the remediation report](a2z-remediation.md) for current coverage, full-catalog commands and release gates.

The allowlist is the 402 distinct question IDs in shared/striver/striverA2z.json. Only exact catalog IDs qualify. The inventory rejects extra, duplicate or missing IDs. A POTD reference may annotate an existing ID once. No matching A2Z reference was present in the last read-only inventory. These commands do not query daily assignments.

## Run from server

```sh
node scripts/auditJudge.js
node scripts/auditJudge.js --local --resume
node --test tests/localAudit.test.js tests/sheet.test.js
```

The first command writes judge.json and judge.md for all 402 questions. It checks driver construction and run versus submit isolation in four languages, checks public comparisons and reuses matching historical probe evidence. The liveProbes field counts prior evidence. No new provider probes are sent.

The second command writes local.json and local.md under .local-checkpoints/pilot-reruns to preserve the original baseline. The full catalog is scanned before running the registered JavaScript adapters. Both --refresh and --inventory remain valid offline aliases. Use --seed=20261227, --count=500 and --concurrency=2 to reproduce the defaults. A selected --ids run replaces the local reports with that batch's evidence. Rerun the full command with --resume to restore consolidated coverage.

The inventory denominator always remains 402. Public reference checks, private task presence and mutation coverage measure different things. Do not add these counts. A structural pass cannot establish output correctness. The harness executes reviewed repository solutions only. Node vm is unsuitable for untrusted source. Local native checking simulates the provider and does not verify live limits or timing.

Checkpoints store sanitized evidence under .local-checkpoints by ID and run fingerprint. A changed seed, draw count, runtime, fixture or relevant source invalidates previous results. The batch accepts 1 to 16 workers. Each worker has a two-minute timeout. Resume retries failed jobs. Review local-failures.log for sanitized errors. Use only one coordinator per report directory.

## Original Phase 4 review procedure

1. Start with inventory.phase4.priority in local.json. These IDs have incorrect programs accepted by the existing builder. For each, compare baselineSurvivors and proposed verdicts. Require both independent references to pass before considering any candidate.
2. Reproduce the compact private candidates in memory with the report seed and registry. The greedy selector excludes existing public inputs. Before integration, compare with the private generators too, remove redundant cases, and confirm input constraints and output equivalence. Keep raw cases out of reports and client bundles.
3. Review the remaining proposed additions separately. Prioritize the pending list by fewest private cases, then fewest public cases. Add independent references and specific faulty solutions in small batches. Keep unsupported questions pending.
4. After explicit integration approval, work only in server-side sheet fixtures. Rebuild preview and submission plans in all four languages, verify unchanged public samples and IDs, and run negative tests for hidden-result redaction. Compare observed provider cost and limits only with separate permission for remote runs.
5. Retain the prior fixture revision for rollback. Do not recalculate learner history. Never promote local evidence to full verification without further execution evidence.
