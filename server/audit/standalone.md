# Phase 4 standalone and POTD judge remediation

This is a historical baseline. See the [current A2Z qualification and staging plan](a2z-staging.md) for the revised review counts and restored submission support on 111.

**Local verification passed for the three stored coding IDs. Hold production.** A read-only query of problems with problemType Coding and the distinct dailyproblems.problemId values found three shared IDs and zero unmatched daily IDs. The initial snapshot contained two visible and two hidden cases per ID. No duplicate input, missing private suite, conflicting answer or incorrect stored answer was found among those twelve cases. Coverage was insufficient for Third Maximum.

## Third Maximum Number

The authenticated loopback [HTTP proof](third-http.json) used the stored snapshot, Express code routes, a disposable MongoDB instance, a fresh test learner per program and phase, and local C++ binaries compiled only from reviewed sources. The baseline selected the original database cases. The revised run used the server overlay. No live API, learner account or original submission was used.

| C++ program | Original Run | Original Submit | Revised Run | Revised Submit |
|---|---|---|---|---|
| Return the last element | AC 2/2 | AC 4/4 | WA 2/3 | WA 2/10, seven skipped |
| Distinct ordered set | AC 2/2 | AC 4/4 | AC 3/3 | AC 10/10 |

The faulty program received one simulated daily reward before remediation and none after. Correct submissions received one daily completion per test user. Run never earned a reward. Every original expected answer happened to equal the last element. The private cases were selected and compared. The distinguishing cases were missing.

## Execution trace

1. CodingProblem.jsx maps visible samples into Ide.jsx. The IDE chooses the typed function or legacy driver, then sends the MongoDB ID, language, mode and source through codeApi.js. Run may supply custom stdin. The sheet branch uses separate preview and attempt endpoints.
2. The protected code routes enqueue owner-scoped jobs. The server loads the canonical published Problem. POTD assignment references that same ID. Submit cannot replace the official suite with custom input. The learner serializer includes the new public example and strips hidden data.
3. problemDriver.js constructs a language-specific wrapper. The typed array driver consumes the length and values, then the target when required. Native output goes through the provider trim checker separately from program source. The compatibility audit exercised the real provider adapter using local processes as the transport. The loopback proof replaced the provider with a restricted C++ executor.
4. The official queue dispatches one task at a time. The first terminal failure ends scheduling. The summary requires every task for AC. Admission and recording require private coverage for official sheet and standalone jobs. The worker suppresses hidden diagnostics. Run and sheet preview do not record official results. The admin manual import endpoint also rejects coding verdicts.
5. Accepted standalone receipts drive progress and eligible POTD settlement. The integration tests covered a public pass followed by private failure, no rewards, and successful all-pass settlement. The A2Z question a2z-111 has an exhausted public input domain. Official queue admission now blocks that ID until a distinct private assessment is available. Its existing history and preview remain available.

## Effective coverage

| Problem | Public before / after | Private before / after | Official total before / after | Reference comparison |
|---|---:|---:|---:|---|
| Third Maximum Number | 2 / 3 | 2 / 7 | 4 / 10 | Three distinct ranks and sorted unique values |
| Two Sum | 2 / 2 | 2 / 6 | 4 / 8 | Complement map and sorted two pointers |
| Maximum Subarray | 2 / 2 | 3 / 7 | 5 / 9 | Kadane and minimum prefix sum |
| Total | 6 / 7 | 7 / 20 | 13 / 27 | All matched |

Maximum Subarray already had one generated stress case outside MongoDB. The additional 13 private cases and one public diagnostic are applied in the server process. No database migration is required. Each suite includes a maximum-size local stress execution. New coverage addresses distinct ranks, fallback maxima, signed limits, duplicate values, distinct indices, ascending index order, negative targets, interior optima and all-negative arrays. Each pair of independent algorithms also agreed on 500 seeded generated arrays per question. These 1,500 comparisons were offline oracle checks.

## Functional results

[Full per-language evidence](standalone.json) and [Third Maximum focus](third-maximum.json) contain only counts, identifiers and verdicts.

| Language | Correct official submissions | Correct official cases | Faulty submissions rejected |
|---|---:|---:|---:|
| C++ | 3/3 | 27/27 | 3/3 |
| Java | 3/3 | 27/27 | 3/3 |
| Python | 3/3 | 27/27 | 3/3 |
| JavaScript | 3/3 | 27/27 | 9/9 |

All four last-element implementations went from AC to WA on both paths. Official rejection improved from 14/18 to 18/18 across selected mutants. Five revised programs passed every public case and failed privately. Additional faults included counting duplicate ranks, omitting the fallback, returning the first pair, reusing an index, reversing indices, allowing an empty subarray, summing positives and keeping only a suffix. The test suite passed 74/74 with no skips under disposable MongoDB. All 402 A2Z reference checks were rerun successfully and 402 checkpoints reused on repeat. The [A2Z review backlog](a2z-progress.json) remains 179 questions.

## Reproduce from server

Use the existing configured read-only database access for the first command. Private snapshot and checkpoints stay in the ignored audit/.local-checkpoints directory. Keep it off public servers. The remaining commands use local processes only. Set MONGOMS_SYSTEM_BINARY to an installed mongod executable for the HTTP proof and full integration suite.

~~~sh
node scripts/localAudit/database.js
node scripts/localAudit/standalone.js --third
node scripts/localAudit/standalone.js
node scripts/localAudit/thirdHttp.js
node --test --test-concurrency=1
node scripts/localAudit/complete.js
~~~

The coordinator orders Third Maximum first and processes up to 25 IDs per batch. It atomically saves successful rows after each ID and records sanitized failures. Repeat the same command to resume. All three checkpoints were reused in a second run. Refresh the snapshot after database changes. Invalidate private standalone checkpoints before qualification on a different compiler toolchain.

## Scope of changes and release gates

- services/standaloneSuites.js supplies server-only fixtures, canonicalization, input deduplication and expected-answer checks.
- services/codeRunnerService.js and services/execution/queue.js enforce private admission and recording, native task selection and stress ordering.
- controllers/problemController.js exposes the additional public sample to learners. controllers/submissionController.js closes manual coding verdict imports.
- scripts/localAudit/database.js and compatibility.js handle inventory and local execution. standalone.js, standalonePrograms.js and thirdHttp.js provide resumable checks, reviewed mutants and HTTP verification.
- tests/standaloneJudge.test.js covers suite integrity, preview isolation, fail-fast, progress and POTD. Reports include this file, standalone.json, third-maximum.json and third-http.json. The A2Z progress report was refreshed.

The three standalone IDs are candidates for controlled staging. Local tests cannot establish hosted payload limits, remote sandbox behavior, billing, compilation latency or provider timeouts. Verify those with separately approved provider access before deployment. Drain pre-change jobs before switching workers because queued plans retain their original fixtures. Refresh running backend processes to load the new server files. No production changes or paid requests were made. No historical rewards were recalculated.
