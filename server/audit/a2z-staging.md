# A2Z review and controlled staging plan

**Local only. Production remains on hold.** The 402 IDs cover the canonical Striver catalog. Standalone and POTD evidence is separate. No live compiler job was requested in this review.

## Decision

| Gate | Questions |
|---|---:|
| Current official plans reconciled with the catalog | 402 |
| Candidates for staged suite integration | 398 |
| Correct solutions passed every required case in all four languages | 91 |
| Candidates that also passed that four-language gate | 87 |
| Remaining candidates needing more positive language evidence | 311 |
| Held for node identity or aliasing concerns | 4 |
| Production verified | 0 |

A candidate passed the existing JS driver, reference or witness checks, private coverage, output controls and executable shortcuts. This review additionally requires passing native runtime coverage, rejection of the new negative controls, a second oracle for inherited suites and full typed answers for the flagged contracts. A candidate can proceed to isolated staging evaluation. Restrict the first hosted positive tests to the 87 with complete local answer evidence. Each of the other 311 needs at least one more native reference solution before the same claim can be made.

[Per-question CSV](a2z-coverage.csv) has all 402 IDs, counts at three points, prior and remaining issues, language-specific correct case counts, negative verdicts and both gates. [Readable comparison](a2z-coverage.md) and [machine-readable progress](a2z-progress.json) give the same revised totals. Every ID was checked against the actual task builder.

## Why 179 were under review

[Exact IDs by original reason](a2z-review.json) and [frozen baseline](a2z-review-baseline.json) preserve overlapping flags. The disjoint groups are 168 oracle-only, one oracle plus identity, three identity-only, six typed contracts and one finite-domain question. Closed 175 of 179 reviews and retained all 223 previous candidates.

| Original flag | IDs | Disposition |
|---|---:|---|
| Independent private oracle pending | 169 | Independent Python solutions agreed on 1,348 actual driver tasks including stress. The identity review on 448 remains. |
| Typed contract review | 6 | 96, 106, 567, 573, 1027 and 1028 passed complete answer checks in all four languages. The operation-based starter interfaces remain supported. |
| Comparator mutation survived | 1 | Public-only memorization now fails on 111. |
| All valid inputs already public | 1 | Exhaustive server assessment on 111. Historical disclosure is permanent. |
| Identity checks inside the submission process | 4 | All four are held. |

The [independent oracle run](a2z-independent.json) uses Python on the generated drivers, separate from the JS fixture code. Examples include prefix state for subarray counts, bit-parallel LCS, bisection for gas stations, graphlib ordering, combinatorial counting, iterative tree traversal and direct node operations. During development the new pattern 15 oracle used increasing row lengths. Rechecking the descending pattern corrected the independent implementation. Stored answers were unchanged. Other suites still include the earlier 28 dual-algorithm and 205 bounded witness profiles. These have different evidence strength.

The [four remaining questions](a2z-node-solutions.json) are 448 (return the original middle node), 621 (shared tail intersection), 622 (cycle entry) and 611 (deep-copy ownership and random edges). Correct solutions passed 35 cases in each language. The driver checks object identity in the same process as untrusted code. An independently owned observer is needed to attest those properties. Keep the four off a graded release until an isolated evaluator can validate opaque node references, original membership, aliasing and edges under the existing semantics. Comparing values alone would weaken these problems.

## Finite domain and compatibility fixes

The two statement examples and three other existing examples remain public on 111. Four existing pairs moved out of the shared client fixture. Official submissions cover exactly all nine ordered pairs of traversal types, once each. The preview contains five. A test enumerated 30 labeled binary trees with three distinct values and checked which pairs of traversals distinguish all trees. Flipping any single truth-table cell failed. Previous clients may know the entire domain. A correct nine-entry table is a complete functional solution and cannot be distinguished from a mathematical rule by output testing.

| Scope | Visible | Private | Total |
|---|---:|---:|---:|
| Original pre-remediation | 2,562 | 217 | 2,779 |
| Start of this review | 2,562 | 490 | 3,052 |
| Revised | 2,558 | 494 | 3,052 |

All 402 now have private tasks. Only 111 changed counts in this review. Sparse trees on 129, 137 and 138 exposed native compilation failures because dense public arrays inferred integer-only transport types. Function-mode wrappers now build the original tree with every missing node preserved and omit nulls from the unused typed transport argument. The [special driver checks](a2z-special.json) executed real tree algorithms on all affected tasks. Heapify accepts both in-place programs and existing return-array drafts. The four mixed-operation tasks still use the repository's operation arrays, with JSON-encoded heterogeneous elements for typed languages. LCA uses the existing singleton result array. These tests check outputs, not prescribed internal data structures or asymptotic bounds.

| Language | IDs with complete correct-solution runs | Distinct correct case passes | Negative submissions rejected |
|---|---:|---:|---:|
| JavaScript | 402 | 3,052 | 804 |
| C++ | 91 | 743 | 402 |
| Java | 91 | 743 | 402 |
| Python | 187 | 1,484 | 402 |

The [runtime audit](a2z-runtime.json) executed all 3,038 non-stdin tasks per additional language. Where a solution was unavailable, the method reported the decoded first argument or node value through a controlled local probe. This establishes invocation and partial argument compatibility only. Fourteen separate stdin tasks ran through trusted stress solutions per language. The [native mutation run](a2z-native-mutants.json) exercised deliberately incomplete programs through generated drivers and the verdict pipeline. Each native language produced 399 WA and 3 runtime failures. No compilation failure counted as rejection. Batch compilation was restricted to reviewed trusted local sources. The local runs provide no hosted timing guarantees.

## Fail-fast and progress

The full backend test run passed **76/76**, with no skipped tests. On disposable databases, A2Z stopped at the third failure in a 50-case job with 47 skipped, and the finite-domain job stopped after two tasks on its first private failure. The standalone and daily routes share the official submit worker. Both stopped at the first private failure after public passes. The tests checked attempted versus solved state, owner isolation, public previews, no reward on failure, legitimate success, repeat solves without duplicate XP, one daily completion, and unchanged historical attempts and submissions. The [Third Maximum HTTP proof](third-http.json) provides separate loopback evidence from the preceding phase. Production learner data was never used for these tests.

## Execution accounting

The queue dispatches one official task at a time and reserves one execution unit per dispatch. For ordinary A2Z tasks each case uses one Judge0-compatible submission POST behind OnlineCompiler. Standalone and native stress tasks use a separate run-tests endpoint with one test per official request. Provider billing is unmeasured. Budget conservatively for one execution per case on both paths. Preview can batch native cases. Plan checks, status reads, throttling and retries can add HTTP requests. An ambiguous dispatch is never assumed cancelled or replayed automatically.

Compilation reuse is viable only with a trusted provider-supported compile artifact, isolated fresh processes per input, individual resource limits, server-controlled comparison and reliable per-case accounting. A shared user-code loop permits cross-case state, termination and forged results. A batch request can create multiple jobs. A dispatch window of B can waste up to B minus one already-scheduled tasks. Retain single dispatch for official work. Grouping trusted local test binaries provides no basis for grouping untrusted submissions.

## Proposed staging sequence

No stage below authorizes spending or deployment. Obtain separate approval for remote execution and any deployment.

1. Freeze the reviewed release and checksums. Take a restricted snapshot of the staging database, fixture overlay and prior application artifact. Validate the rollback artifact before changing anything. Use separate staging credentials, database, queue and disposable learners. Disable outbound compiler access initially. Confirm the staging workers cannot reach production data.
2. Drain existing workers before replacement. Queued jobs contain their original test plans. Preserve receipts and finish reconciliation of ambiguous leases without resending them. Deploy a matching server and client build to staging only. The shared public fixture changed, so invalidate stale client assets. No UI or schema change is required. No production migration is proposed.
3. With the local adapter, replay the finite domain, sparse trees, heapify, historical progress, preview and reward tests. Check the learner response and client bundle for private fixture exposure. Preserve a pre-test and post-test history comparison. Ensure the four held IDs are outside the selected cohort. Do not enable broad enrollment.
4. After specific provider approval, start with JS on 74, 111, 137 and 573 plus Third Maximum, Two Sum and Maximum Subarray. Use one correct and one deliberately wrong submission per ID. Simulate the selected daily assignment only in staging. Test the real daily route using that same ID. Repeat in C++, Java and Python only after the JS canary passes.
5. Capture jobs reserved, provider-reported usage delta, HTTP calls, queue wait, compile and execution duration where available, end-to-end p50/p95, skipped tasks, IE, timeouts, duplicate receipts and reward deltas. Log only sanitized identifiers and aggregate metrics. Stop on any false verdict, leaked case, owner mismatch, reward error, unresolved IE, unexpected usage delta or exhaustion of the approved budget.
6. Expand only by reviewed batch. Require correct solutions for every proposed language, verified failure controls, successful rollback rehearsal and explicit release review. Production remains a separate decision.

### Estimated job and latency budget

| Scope | Correct-only jobs | With one incorrect program per ID and language, worst case |
|---|---:|---:|
| Seven-ID JS canary | 57 | 114 |
| Same canary in four languages including JS | 228 | 456 |
| 87 fully exercised staging candidates and three standalone IDs in four languages | 2,940 | 5,880 |
| All 402 A2Z IDs in four languages, theoretical only | 12,208 | 24,416 |

Estimates exclude preview calls, retries and usage checks. The rows are alternative scopes, not additive. Confirm live quotas before any run. Repository defaults are 55 executions/minute across four worker slots and 32/minute per user. At 55/minute, 228 and 456 jobs represent about 4.1 and 8.3 minutes of steady-state quota usage with multiple test owners. At 32/minute with one owner, allow about 7.1 and 14.3 minutes. As a planning sensitivity, 1–3 seconds per provider task gives 6–30 seconds of serial provider time for the selected 6–10 case suites before queueing. These are assumptions. Use measured canary latency and the slower of throughput or rate limits to revise the schedule. The prior local VM timings are not provider benchmarks.

### Rollback

Stop new staging admission, disable dispatch, preserve outstanding job states and reconcile provider receipts. Restore the matching previous server, client bundle and private fixture artifact. Invalidate cached assets, restart only the isolated staging workers and rerun preview, owner, fail-fast and historical-progress checks. If reverting to a build that blocks 111, explicitly record that restriction. Use the staging snapshot only for a disposable test environment. Do not overwrite user history, replay uncertain sends or recalculate rewards. Keep production unchanged.

## Reproduce locally from server

Use installed compilers, Python with graphlib, Node and the local MongoDB test binary. Set MONGOMS_SYSTEM_BINARY before the backend test run. The commands below use the offline test paths. Keep the local audit cache and compiler outputs private.

~~~sh
node scripts/auditJudge.js
node scripts/localAudit/independent.js
node scripts/localAudit/specialDrivers.js
node scripts/localAudit/nodeReferences.js
node scripts/localAudit/qualify.js
node scripts/localAudit/complete.js
node scripts/localAudit/reviewReport.js
node --test --test-concurrency=1
~~~

Qualification binds evidence to source and suite fingerprints. Use a fresh private checkpoint directory after changing native toolchains. The complete pass resumes per ID. The final rerun reused all 402 checkpoints. The CSV exporter checks counts against fresh task plans.

Changed runtime files are services/sheetJudge.js, services/sheetMethod.js and shared/striver/striverCases.json. The auditor extends complete.js and languages.js with independent.js, independent.py, typed.js, portable.js, runtimeAudit.js, nativeMutants.js, nodeReferences.js, specialDrivers.js, qualify.js and reviewReport.js under scripts/localAudit. Test updates are in tests/a2zIntegration.test.js and tests/standaloneJudge.test.js. The review baseline, per-ID reports, structural inventory, progress and execution evidence are in audit/.
