# Review 426 — M67 explicit rejection and pending edits

2026-12-31. Private 0.10.0-rc.5 on develop over cc9b793. [SPEC-065](../specs/065-pending-edits.md) v0.1.1, [ADR-079](../adrs/079-pending-edits.md) and [PLAN-070](../plans/070-pending-edits.md) revision 1. Includes the [RC.4 work](425-pending-edits.md). No commit, push, publication or external delivery.

## Consumer feedback and corrections

The owner reported that RC.3 passed the ordered input cases, the five unchanged definitions and the integrated budgets of 85,000 and 87,000 gzip bytes, measured at 84,398 and 86,299. The same review identified two full-form problems.

- E. An ignored operation blocked later writes without feedback. The full form now accepts rejectOperation once for the exact numeric output in its synchronous callback. This releases only that proposal. A later intent uses the actual document. If an unanswered proposal holds another edit at blur, PENDING_CONFIRMATION warns with action blur and the field path. A single unanswered proposal stays visible in pendingEdits. Slow replies never trigger automatic replay or cancellation.
- F. The existing M67 signal covers the whole interval through the final confirmation. The example guards both submission and dialog closure. A valid intermediate value can still be outstanding. Destroying the editor discards unsent work.
- G remains outside this correction. The selected owner must apply accepted updates in order and use acceptItemChange for a veto. The adapter cannot determine which external document is authoritative.

Six focused checks initially failed for E. Both close checks already passed for F. A separate failing case showed that an incomplete mapped decimal suppressed the warning. The control now checks retained edits while preserving invalid text. Independent review then reproduced a programmatic correction from a diagnostic that could consume the numeric decision. Two regressions failed on the same and a sibling path. The binding now closes that dispatch before forwarding the diagnostics. A complete independent repeat found zero remaining code or contract issues. The isolated review passed 1,316 core and 484 Angular tests plus focused reproductions.

## Verification

- 2,241 tests across nine workspace projects, 31 Chromium reference cases and 11 artifact checks passed. Type checking, package validation, source rebuilds, formatting, documentation, public tree and diff checks passed. ESLint passed excluding the ignored historical extractions in .release. The handoff adds 14 input tests relative to RC.4.
- The private pair installed with strict peers and one core on Angular 22.0.6 and 22.3.4. On each installation strict ngc, package probes, 293 bundled tests, 219 RC.3 tests and 17 consumer cases passed. Groups overlap and some consumer cases record observations.
- Chromium on both versions passed the original 240/240 combinations per version. The matrix covers return to 5, deletion and Spanish 12,5 with 30, 60, 110 and 200 ms key intervals and 0, 100, 150, 250 and 400 ms replies. Each installation also passed 10 rejection and close scenarios, 40 wizard cases, 40 ordered input cases, 7 keyboard and blur cases, 2 navigation cases and 16 decimal cases.
- Both CLIs checked and regenerated the same producer 12 bytes for rbTable (781 records), forms (154), alerts (134), signup (98) and stock (93). Configured definitions passed the producer 13 probe. The core source and distribution match RC.4 byte for byte.
- The isolated template fixture at 1bdb8dc with its existing input integration patch passed 270/270 Angular tests in 59 files, including the unchanged product form test. No consumer checkout was edited.

## Transfer

| Production gzip 9 bytes                      |    RC.4 |    RC.5 | Difference |
| -------------------------------------------- | ------: | ------: | ---------: |
| Five-route model with changes and inspection |  76,332 |  76,363 |        +31 |
| Same model with navigation                   |  78,106 |  78,140 |        +34 |
| Stock setup after the stock page             | 111,455 | 111,477 |        +22 |

The model uses Angular 22.0.6 with the selection loader and provideSchemaItemControls, excluding application code and definitions. The separate Angular 22.3.4 stock comparison sums 17 additional static JavaScript dependencies including the embedded definition. The template's initial bundle exceeded its 900 kB warning threshold on both builds. These local comparisons cannot certify the two integrated rbTable limits. The exact pilot variants were unavailable. Both limits and per-key timings remain consumer checks. Firefox, Safari, assistive technology and the full consumer workspace gate were outside this run.

## Handoff identity

Two package builds and two ZIP assemblies matched byte for byte. Verified all 450 packaged source and distribution files, the private manifests with exact Angular peer on core, the 35 ZIP entries and the extracted checksum list. The ZIP includes the brief, both archives and rejection.cjs. The final independent pass covered the full delta, contracts, packaged code, checksums, test records, documentation and handoff instructions with zero findings.

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0-rc.5.tgz         | `5b260c2806f4fb023035b9b72c4c80e90f02b26da68823bb972b66a471842cff` |
| rabassoft-schema-engine-angular-0.10.0-rc.5.tgz | `14b6850f2987cc667becb21fc3e1be8df8f39c3cf9551d445581b2aacd71fd81` |
| schema-engine-0.10.0-rc.5.zip                   | `39c0cf38c2fd08ce80db3bb6671c6c4262e28af63b927b492f182c72c72fc3e0` |
