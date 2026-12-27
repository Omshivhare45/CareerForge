# Server-authoritative lesson submissions

## Original finding and impact

The protected POST /progress/submit-code handler in controllers/progressController.js accepts status, passedCount, totalCount, runtime, code and language from the browser. The DSA hook posts the result after its local decision. The controller appends those fields to domainsProgress.codeSubmissions. Authenticated users can therefore create inaccurate lesson history. Attempt timestamps also contribute to profile activity counts.

The handler does not itself grant XP or write the standalone Submission record. Topic completion runs separately and the client can initiate it before archiving history. The Third Maximum false acceptance reproduced through the official problem path independently of this endpoint.

## Proposed implementation

1. Define a stable exercise identity for each topic, difficulty, domain and exercise version. Map sheet aliases to the existing official sheet ID. Move authoritative lesson fixtures and the function contract into a server-only catalog. Until an exercise has an official suite, allow preview and report its submission as ungraded. Never promote a client-supplied test list or custom input into official evidence.
2. Reuse codeRunnerService.validate, prepare, evaluate and summarize with a lesson submission kind. Authenticate the learner, resolve the active domain and exercise on the server, and reject missing, mismatched or unpublished versions. Accept only exercise identity, source and language. Bind owner, domain, topic, source digest, exercise version and suite version to the immutable queued job. Preserve execution budget controls.
3. Extend the queue recording phase to persist the server verdict and counts once per job. Use one conditional atomic update keyed by user ID, domain and an absent job ID in the history array, or a unique job record with a retry-safe projection. The same job must never trigger another execution for archival. Return the previously recorded result on a valid retry. Reject partial, expired, unowned or preview evidence. Redact private inputs, expected outputs and diagnostics.
4. During migration, make /progress/submit-code accept a completed official job ID only. Verify owner, job kind, domain, topic and version. Read the stored result without accepting a caller verdict. Update the client hook to wait for the official result and preserve the current display. Gate any coding-dependent completion on server evidence separately. Preserve non-coding completion rules.
5. Keep historical submissions and XP untouched. Distinguish legacy history from new server-verified results. Roll out behind an exercise-level flag after parity testing. Roll back to ungraded history if evidence is unavailable. Do not restore client-authoritative writes.

## Acceptance tests

- Reject forged verdict fields, custom-case results, wrong-owner jobs, domain switches, stale exercises and lesson mismatches.
- Reject incomplete all-pass responses. Verify private WA, CE, RTE and timeout paths never expose case data.
- Race two archival requests and retry a recording job after a simulated interruption. Assert one history entry, no additional judge request and no extra XP.
- Confirm that official sheet aliases reuse existing evidence. Verify legitimate theory completion and historical learner records remain intact.
- Compare counters for queued, finalized, failed, duplicate and rejected jobs without logging source, private diagnostics or secrets.

The local patch now rejects sheet and receipt identifiers on lesson routes, checks active topic membership, and stores legacy archives as Pending with zero counts. The official sheet worker alone creates solved sheet attempts. Full lesson receipt binding and changes to lesson XP are still proposals outside A2Z. Existing records and UI are unchanged.
