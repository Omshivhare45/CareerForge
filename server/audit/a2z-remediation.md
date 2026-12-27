# A2Z local remediation and release assessment

This is a historical baseline. See the [current A2Z qualification and staging plan](a2z-staging.md) for the revised review counts and restored submission support on 111.

**Hold production.** All 402 canonical questions completed local execution. The repository overlay is active locally. No deployment, production write, live compiler request, learner record update or UI work was performed. Third Maximum Number was excluded from this A2Z baseline. See the [subsequent standalone remediation](standalone.md) for its local fix and current A2Z admission policy. Exact A2Z IDs are the only allowed inventory keys. Daily aliases cannot increase the denominator.

## Coverage

| Measure | Before | Local candidate |
|---|---:|---:|
| Structurally reviewed | 402 | 402 |
| At least one private task | 173 (43.0%) | 401 (99.8%) |
| Private tasks | 217 | 490 |
| Questions accepting a public-answer map | 229 | 1 |
| Known algorithm mutants accepted across the pilot | 7 of 64 | 0 of 64 |
| Production verified | 0 | 0 |

The overlay adds 273 distinct cases across 232 IDs. It contains 189 edge, 48 boundary, 27 adversarial and 9 randomized cases. New fixtures stay outside shared client resources. Two existing public answers changed after independent checks on a2z-970 (digit removal) and a2z-971 (subarray minima). The latter checks enumeration against the minimum contribution of each element. The former checks stack deletion against exhaustive choices for the disputed example.

[Per-question progress](a2z-progress.json) records 17 batches of up to 25. Repeating the audit reused 402 validated checkpoints. Generated counts refer to comparisons before compaction. Audited means reviewed by the offline pipeline. Validated means local reference execution and configured checks passed. Integration-ready means eligible for further staging review under the current checks. Production verification requires separate qualification.

| Evidence | IDs | Limit |
|---|---:|---|
| Two pilot algorithms, seeded generation and targeted faults | 28 | 13,337 generated checks |
| Solver checked against constructed witnesses | 205 | 5,845 comparisons over bounded constructions, no second general solver |
| Inherited generator and reference share logic | 169 | Private answers still need independent checking |

All 3,052 JS reference tasks passed through the generated drivers and comparator. All 402 have actual shortcut executions. The 804 shortcuts produced 786 WA and 18 runtime failures. They try first or last elements, node shortcuts or incorrect in-place operations. Stronger algorithm-specific mutants are still needed beyond the pilot. Of 1,206 separate comparator controls (constant, public lookup and damaged output), 1,205 were rejected. On a2z-111 the nine public inputs exhaust the specified domain, so lookup is equivalent on that domain. No duplicates or invalid inputs were invented to inflate coverage.

**223 staging candidates, 179 manual reviews, zero execution quarantines.** Reasons overlap. Filter rows by issues for the exact backlog. Besides the 169 shared oracles, review in-process node identity for 621, 622, 448 and 611, typed contracts for 1027, 1028, 96, 567, 106 and 573, plus 111 above. Only four IDs have native stress tasks. Large-scale complexity, full statement constraints and realistic wrong algorithms remain open across the catalog. Seeded shuffling of constructed sizes gives repeatability but limited input diversity. A successful local run alone cannot settle these gaps.

## Root cause and priority regression evidence

The previous judge accepted submissions matching every scheduled expectation. Weak suites could not distinguish shortcuts. Seven original faulty algorithms returned AC through the local execution adapter. Adding nine private cases changed all seven to WA. Both pilot references still passed. See [baseline](local.json) and [measured reruns](a2z-benchmark.json).

| ID | Problem | Fault | New cases |
|---|---|---|---:|
| 74 | Book Allocation | merge heuristic | 1 |
| 73 | Aggressive Cows | capped search | 2 |
| 42 | Maximum Consecutive Ones | capped run | 2 |
| 79 | Split Array Largest Sum | reordered input | 1 |
| 67 | Matrix Median | middle row | 1 |
| 926 | Fruit Into Baskets | globally frequent pair | 1 |
| 290 | House Robber | always skip first | 1 |

## Judge and security

An authenticated request resolves the catalog entry. Public fixtures, private generators, versioned regressions and optional native stress drivers form the official plan. Preview receives public or custom input only. The queue leases a job, reserves capacity and dispatches a single official case. Previously, ordinary cases already ran sequentially but native batches could spend extra jobs. The new ordering starts with a basic public example, promotes compact pilot cases by mutant kills, then additional edge cases, inherited private and regular public examples, with expensive drivers last.

The OnlineCompiler adapter uses the Judge0-compatible endpoint with encoded source and stdin, a default two-second CPU limit and three seconds additional wall allowance. Native tests use the provider checker and configured time and memory limits (default 512 MB). Ordinary outputs are checked server-side, including semantic witnesses for nonunique answers. Native expected output goes to the checker separately from source. No verdict printed by user code is authoritative. The provider, sandbox isolation and native checker remain trust boundaries. Submitted code necessarily receives its current arguments. Never provide other private inputs or expected answers to that program. Driver-local node checks share a process with untrusted code and need further isolation.

Official WA, CE, RTE, TLE, MLE and output-limit results stop scheduling. Missing or malformed results fail closed as IE. Unknown remote outcomes are counted separately when available. Expired ambiguous leases fail without replay. No cancellation is assumed. AC requires every scheduled task. Only public diagnostics are returned. Result lookup uses the owner, queue responses omit job internals, and hidden rows omit output and diagnostics. The sheet worker recomputes the summary before an idempotent attempt upsert. Solved status comes from official AC. This sheet path awards no new XP. Legacy lesson archives discard client verdicts and counts and record Pending. Active topic membership is checked. Full binding of lesson rewards to a trusted submission remains separate in the [lesson plan](lesson-verdict-plan.md).

## Cost and compatibility

Measured on seven submissions in each row using the real adapter and a local VM transport. HTTP totals include a simulated plan check per submission. Times are summed local milliseconds. They do not estimate provider latency, billing, queue wait or native compilation.

| Strategy | Submissions | Jobs | Mock HTTP | Skipped | VM compile ms | Elapsed ms |
|---|---|---:|---:|---:|---:|---:|
| Old | incorrect | 45 | 52 | 0 | 2.67 | 41.92 |
| Append | incorrect | 53 | 60 | 1 | 1.08 | 51.39 |
| Ordered | incorrect | 15 | 22 | 39 | 0.22 | 10.96 |
| Old | correct | 45 | 52 | 0 | 2.83 | 37.09 |
| Append | correct | 54 | 61 | 0 | 1.25 | 39.58 |
| Ordered | correct | 54 | 61 | 0 | 0.64 | 39.36 |

Ordering saved 38 of 53 jobs (71.7%) against append for these seven faults. Correct submissions cost nine more jobs than the weaker baseline. Seven overlapping local runs took 13.76 ms and 15 jobs. Whole benchmark CPU was 219 ms, peak RSS 135,028 KiB. Timings are sensitive to caching and run order. A bounded batch of width B may waste up to B minus one jobs on first failure. A batch request may still bill each job. Compile-once would require trusted isolated execution per input with independent limits and outputs. Grouped untrusted drivers risk shared state, early exit and forged results. Neither alternative was used for official submissions.

[Language results](a2z-languages.json) cover 713 driver checks per native language across all IDs. C++, Java and Python each ran 54 correct cases on the seven priority questions with zero failures. Remaining probes used compilation or syntax checks with throwing stubs. Grouped compilation was restricted to trusted local code. Execute real solutions for the other 395 IDs per language before qualification.

## Reproduction and rollback

Run from server with installed dependencies. Supply the local mongod executable through MONGOMS_SYSTEM_BINARY for the disposable database tests. Full backend run passed 72 tests, zero skipped and zero failed in 14.64 seconds. Tests include 50 tasks stopping after the third fails with 47 skipped, owner isolation, concurrent admission, retry safety, malformed provider data, migration replay and rollback.

~~~sh
node --test --test-concurrency=1
node scripts/auditJudge.js
node scripts/auditJudge.js --local --resume
node scripts/localAudit/stage.js
node scripts/localAudit/complete.js
node scripts/localAudit/languages.js
node scripts/localAudit/benchmark.js
node scripts/migrateA2Z.js --dry-run
~~~

The structural report can reuse historical probes. No fresh remote runs occurred. The original pilot remains immutable. A fresh pilot writes under audit/.local-checkpoints/pilot-reruns. The complete command rebuilds proposals and resumes by source fingerprint. Use --apply on complete.js only in a local workspace to replace the file overlay after validation. Keep checkpoints, backups, generated compiler files and server fixtures private. Never serve the repository root.

The runtime reads services/sheetRegressions.json. The optional MongoDB mirror does not switch the runtime. For file rollback, stop local workers, back up the current overlay securely, restore the approved prior version from audit/.local-checkpoints/backups/<version>.json, run the offline preflight and restart workers. Restore matching application and public fixture revisions as a unit for a full release rollback. Keep existing attempts and learner data unchanged.

The migration CLI defaults to offline validation without A2Z_MIGRATION_URI. It checked 402 IDs and 273 additions. For a disposable mirror use a dedicated loopback database named careerforge_a2z_test or careerforge_a2z_staging and set NODE_ENV to test or staging. Dry-run produces from/to versions. With the reviewed local target, pass --apply --expect=<from> to snapshot and compare-and-swap the active version. Backups live in audit/.local-checkpoints/db-backups and versioned a2zSuiteState snapshots. Preview rollback with --dry-run --rollback=<from>, then use --apply --rollback=<from> --expect=<to> and repeat the dry run to verify. Off-host writes are blocked. Production migration and deployment require separate review and approval.

## Changed files

- Root .gitignore protects local checkpoints.
- controllers/codeController.js and progressController.js handle safe IE responses, lesson archive integrity and topic checks.
- services/codeRunnerService.js, execution/queue.js and execution/onlineCompiler.js handle task ordering, result validation, scheduling and recording.
- services/sheetJudge.js, sheetSuites.js and private sheetRegressions.json assemble and validate fixtures.
- shared/striver/matchesSample.mjs and striverCases.json contain comparator logic and corrected public examples.
- scripts/auditJudge.js and scripts/localAudit/{inventory,index,registry,expanded,dynamic,check,stage,profiles,complete,listSolutions,languages,benchmark}.js cover inventory, generation, execution, checkpoints and measurement. The standalone pipeline uses database.js and compatibility.js separately.
- scripts/migrateA2Z.js provides offline and optional local mirror operations.
- tests/{a2zIntegration,localAudit,execution,executionQueue,functionJudge,sheet}.test.js cover execution and audit regressions.
- audit/{judge,local}.{md,json}, local-guide.md, lesson-verdict-plan.md, a2z-progress.json, a2z-languages.json, a2z-benchmark.json and this report contain sanitized evidence and procedures.
