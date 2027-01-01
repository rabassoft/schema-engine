# 455 — Explicit refusals while editing a full form

2027-01-01. M83 on develop over `c4ef7be`. [SPEC-081](../specs/081-unresolved-refusals.md), [ADR-095](../adrs/095-unresolved-refusals.md) and [PLAN-086](../plans/086-unresolved-refusals.md).

## Decision and reproduction

[Review 451](451-rc2-integration.md) documented a save window after a refusal. In the [reference application](../../apps/reference-angular/src/app/reference-form.component.ts), open Controlled primitive fields, select Reject, change Age from 37 to 40 and press Enter. The accepted document still contains 37. The live status now identifies the refused field and explains how to recover. Commit baseline and Close editor are unavailable until reconciliation. The reference app has no implicit save on Enter. Its submit listener still prevents navigation. The [browser fixture](../../scripts/controlled-editing/refusals.mjs) exercises an actual guarded submit and retry.

A decision ends the wait for confirmation. A refused draft can still be editable. The Angular full form exposes its live paths via `unresolvedRefusals()` separately from pending operations, parse errors and validation. Rejecting 1 must allow continued editing to 12 and 123. A native text decision requires the original operation and `{ nativeText: true }`. Owners remain responsible for deferred text, private buffers, unsupported decisions and outstanding external requests. See the [usage example](../../packages/angular/README.md#explicit-refusal-guard).

## Verification

The original focused tests failed before implementation. Both new reference scenarios initially reported readiness after refusal. The regression suites now include immediate submit and close, repeated edits, sibling changes, current row indices, replacement, cancellation, focus, recovery and no replay.

In isolated copies of the 0.11.0 consumer fixtures, replace Angular dist with the workspace build and refresh the two changed test files using package imports. On both Angular 22.0.6 and 22.3.4, strict compilation, functional probes and 497/497 tests passed. All 470 original case identities remain. The local verifier checks the new inventory and rejects skipped, repeated or renamed tests. CLI checks and byte comparisons passed for alerts, columns, forms, pilot and signup on each version. The producer probes covered 12 and 13. Core sources are unchanged.

Run the [workspace browser checks](../../scripts/controlled-editing/README.md#refused-drafts) against the build. With each Angular version, native numbers, transformed numbers and native text passed the Enter, focus, blur, retry and close checks on Chromium, Firefox and WebKit.

The production rbTable pilot used isolated copies of the retained consumer configurations with the current Angular build and the saved definition. The restore route measured 82,983 gzip bytes (limit 85,000) and the route with links and the issue list measured 84,862 (limit 87,000). Each includes 7,286 bytes for the definition. These are local measurements of the selected editor. They do not measure adoption in a new template checkout or the cost of the full form.

`pnpm test` passed all 2,437 workspace unit cases across nine projects plus the tooling suites. The project build, type checks, package checks, source rebuild, lint, formatting, snippet generation check, import boundaries, public tree policy and release tooling passed. `pnpm size:editing` measured 74,905 and 76,615 bytes in its five-route model. `pnpm size:item` measured 57,118 bytes for the isolated preloaded item entry. Both models have different boundaries from rbTable.

All 80 Angular reference browser tests passed. The selection suite passed 120 cases in each of Chromium, Firefox and WebKit on each Angular version (720/720). The Chromium editing bank passed 240 keyboard and 63 lifecycle checks per Angular version. All 17 required context cases passed on each version. The separate delayed row experiments varied with timing. In the post-correction context run, 3 of 10 delayed cases on 22.0.6 and 2 of 10 on 22.3.4 differed from immediate adoption. Both showed deviations in the native held cases. The 22.0.6 run also differed on a zero-delay timer around reordering. The runner records another 24 observations per version. Apply each accepted row immediately and defer persistence separately.

## Independent review

Initial review led to regression tests for consecutive refusals, a nested native text decision, explicit discard in the callback, a queued successor after blur, restore with an unchanged baseline and native action buttons. The next passes covered returning to the accepted text without a new output, refocusing in the same handler, losing focus before a transformed correction renders and receiving another incomplete number during a delayed repair. A refusal must survive while the field is editable. A stale refusal must never revive a reconciled draft. A correction that writes the same transformed number still needs a decision.

A complete independent technical pass found no further issues. The reviewer ran the focused 253 tests plus 66 isolated checks, including a nested programmatic request from a removed row's diagnostic.

The final independent review of the implementation, tests, tooling and documentation against the base commit concluded with zero findings and no unresolved change requests. The final selection rerun and closure checks were verified separately. The last compiler output matched the build in the isolated consumer. The published package onboarding check passed after the README distinguished availability in the published pair from the new API.

## Boundaries

The selected editor retains its existing ownership rules. The delayed local adoption experiments are observations outside the supported immediate row decision. Browser engines do not establish native Safari, assistive technology or physical IME coverage. No new consumer ZIP, npm version, producer or publication target. The original 0.11.0 ZIP still has SHA-256 `35ce37b6c6b083f5115aa90695dcda2879c9f88d00b140abf7d53f9644b1e91e`.
