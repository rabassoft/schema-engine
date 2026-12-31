# Review 425 — M67 pending numeric edits

2026-12-31. Local develop changes over `cc9b793`. [SPEC-065](../specs/065-pending-edits.md), [ADR-079](../adrs/079-pending-edits.md) and [PLAN-070](../plans/070-pending-edits.md). Private 0.10.0-rc.4. No commit, push, publication or external delivery.

## Behavior and review

The RC.3 wizard could emit Next or Complete with 57 accepted and a return to 5 still outstanding. One core projection test and 14 Angular cases failed before implementation. The full form now exposes one immutable path per outstanding numeric field. The adapter checks both current step membership and the complete form, and the neutral snapshot projection preserves document validity and inspection. The host checks pendingEdits, validity and its own writes on submit. A silent refusal still requires cancelling old callbacks and explicitly discarding drafts. The selected session retains synchronous decisions.

Independent review found two defects in the initial implementation.

- An owner could confirm a sibling operation and reorder or delete a row in the same turn. The pending path still addressed the old index. Four failing cases reproduced it. Resolve paths from the live snapshot by identity and omit removed or noninteractive leaves. Tests cover both renderers before and after the next render.
- During an incompatible integer write, a diagnostic listener could discard the queue and submit a correction. The initial dispatch could remove the new proposal and re-enable Next. A failing regression reproduced it. Discard replaces the active queue and the obsolete dispatch returns before consuming a successor.

A complete repeat review found zero remaining issues. The independent copy passed 1,316 core tests and 470 Angular tests, plus 116 partly overlapping checks. After the test-only DOM type cleanup a final full review included the archives, instructions, browser probe and 108 input tests with zero findings.

## Verification

- 2,227 tests across nine workspace projects, typecheck, package checks, 11 artifact checks, source checks and 31 Chromium reference cases passed. ESLint passed excluding ignored historical extractions under `.release/**`. The two unsafe DOM query sites in the new tests were typed before the final clean run.
- Each of Angular 22.0.6 and 22.3.4 installed the pair from local archives with strict peers and one core. Strict Angular compilation, installation and configuration probes, the 279 included tests, 219 RC.3 tests and 17 consumer cases passed per version. These groups overlap. Some consumer cases are observations. In both renderers the observed 12.5 wizard edit stayed on the current step until confirmed.
- Chromium on both versions passed 40/40 pending wizard scenarios and 40/40 ordered editing scenarios per version. The wizard probe checks the disabled buttons, projected state, in-handler requests, diagnostics, absence of replay and successful retry, with native and transformed fields and 0, 100, 150, 250 and 400 ms timers. Vitest separately checks synchronous confirmation. Keyboard and blur 7/7, navigation 2/2 and decimal 16/16 passed per version.
- RC.4 CLI freshness checks and regenerations matched the RC.3 compiler byte for byte for rbTable (781 records), forms (154), alerts (134), signup (98) and stock (93) on each installation. The rbTable input used the original table schema, existing layout and strict profile. The stock output also matched its stored definition. Producer 12 remains valid. Configured metadata passed the producer 13 probe.
- An isolated template fixture at 1bdb8dc with the existing input integration patch passed 270/270 Angular tests in 59 files, including the unchanged product form test. No consumer checkout was modified.

## Transfer and limits

| Production gzip 9 comparison in bytes        |    RC.3 |    RC.4 | Difference |
| -------------------------------------------- | ------: | ------: | ---------: |
| Five-route model with changes and inspection |  76,313 |  76,332 |        +19 |
| Same model with navigation                   |  78,090 |  78,106 |        +16 |
| Stock setup after the stock page             | 111,450 | 111,455 |         +5 |

The model uses Angular 22.0.6 and the selection loader with provideSchemaItemControls. It excludes application code and definitions. The stock measurement uses Angular 22.3.4 production,rbtable builds and sums the gzip sizes of the 17 static JavaScript dependencies of the setup route absent from the stock page dependency graph, including its embedded definition. Both builds warned about the template's 900 kB initial bundle budget.

The two original integrated pilot variants were unavailable in this run. [Review 424](424-ordered-numeric-input.md) records RC.3 at 84,403 and 86,312 bytes. The RC.4 checks against 85,000 with Restore and 87,000 with links and warnings remain for the consumer, along with per-key timing. No estimate certifies these gates. Firefox, Safari, screen readers and the full consumer workspace gate were outside the local run.

## Handoff identity

Two package builds and two ZIP assemblies matched byte for byte. Verified all 450 packaged source and build files, the private manifests, the exact Angular peer, the 34 ZIP entries and the extracted checksum list. The local ZIP includes README.md, PARA-CLAUDE.md, SHA256SUMS, both archives and the tests including pending.cjs.

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0-rc.4.tgz         | `ca17eae86bb0b42a66f37640c97da382b0e007009eda71154e450ac581fa0562` |
| rabassoft-schema-engine-angular-0.10.0-rc.4.tgz | `0cacf3b98c83bcfb3ceddb39c30db4cba52b717318a1f1249449c155d5373371` |
| schema-engine-0.10.0-rc.4.zip                   | `d13f4f470b07ba680b1b75465c0e7aa8a40da9f61010516c3dfa21382376fffb` |
