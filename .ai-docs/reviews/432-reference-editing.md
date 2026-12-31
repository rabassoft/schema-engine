# Review 432 — Controlled editing in the Angular reference application

[PLAN-073](../plans/073-reference-editing.md) on develop over 497fc7e. Application-only changes under [SPEC-068](../specs/068-reference-editing.md) and [ADR-082](../adrs/082-reference-editing.md).

## Reproduction and correction

In Controlled primitive fields, reject Age 40 immediately or after choosing Pending. Switch to Confirm and enter 41. Before the fix Chromium retained 37 even though the application reported zero pending decisions. Both regression cases failed and the other 32 checks passed.

The owner now answers the active output and retains the original operation for late refusal. Retiring the exact history entry before the late refusal allows a queued successor to appear without overwriting it. Reset discards pending input and invalidates earlier decisions even when the initial value and history ID repeat.

The shell and generated snippets separate application decisions, pending numeric fields and parse issues. Commit baseline checks the mounted editor, validation and pending work. Close also requires the accepted document to match its saved baseline. Reset and configuration replacement remain deliberate separate actions.

## Verification

The editing bank passed 240 keyboard and 63 lifecycle scenarios per Angular version on 22.0.6 and 22.3.4. The corrected RC.7 consumer verdict remains pending. [Review 431](./431-numeric-focus.md) identifies the handoffs.

## Independent review and corrections

The first independent review identified three issues. A service reply could settle a different request with the same ID after reset. The close check treated 0 and -0 as equal. Scenario controls remained available while the preview was unmounted. A separate failing test reproduced an old input reaching the owner between a reset and the next render.

The mock service now checks the original request object. The owner checks the editing generation, compares documents with getFormChanges and disables editing controls while closed. Regression checks cover recycled IDs after reset and scenario replacement, signed zero, input between renders and inserting a team member after reopening.

The package smoke tests, 11 artifact checks and isolated frozen source rebuilds passed. SHA-256 verified the two ZIPs and all four tarballs against the pre-M70 copies. No package sources, public contracts, fixtures or delivery archives changed. The reference build still warns about the initial bundle budget, skipped imports and Ajv CommonJS. The consumer template, browser engines other than Chromium and screen readers are outside this run.

An intermediate Chromium run caught a reset regression in Advanced static presentation. Remounting the preview closed an open accordion. Reset now calls discardPendingInput and invalidates previous outputs separately, preserving the existing tab and accordion state. The original smoke assertion is unchanged.

## Final pass

The complete independent review after the reset correction found zero issues and no unresolved change requests. The final application run passed all 37 Chromium checks, including the original open accordion and active tab assertions, and 97 Angular reference unit tests. Workspace totals were 2,325 tests including those 97, plus 12 fast editing checks. The browser editing matrix is separate.

Builds, type checks, all 12 generated snippets, reference boundaries, lint excluding ignored release extractions, formatting, documentation links, public repository policy and diff checks passed. The private Angular reference application reports a 1.47 MB initial bundle against its 1.30 MB warning threshold. This is a separate build from the consumer pilot measured in review 431.
