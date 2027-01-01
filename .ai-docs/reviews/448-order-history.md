# 448 — Order history in the Angular reference app

2027-01-01. Local M81 over `0bf77fc`. [SPEC-079](../specs/079-order-history.md), [ADR-093](../adrs/093-order-history.md) and [PLAN-084](../plans/084-order-history.md).

## Try the editor

Run `pnpm reference:dev` and open **Order columns** at `http://127.0.0.1:4200/?orders`. Use the synthetic Amount column.

1. Replace Heading with Total, then leave the field. Undo reverts the entire typing session. Redo returns to Total.
2. Restore Heading, move Amount up and select Customer. Undo twice to recover the previous order and Total while Customer stays selected.
3. Select Amount and save the snapshot. Undo to Amount before replying. Reply to the save. The saved heading is Total, the current heading is Amount and saving is available. Redo returns to the saved value.
4. Type a malformed number in Decimals. Correct it or explicitly reset before traversing history. A parsed 1.5 instead enters the document and fails validation. Switch Display as to Text, undo and redo to see the issue move between the property and its explanation.

The [private history helper](../../apps/reference-angular/src/app/order-history.ts) keeps up to 50 actions across both directions. Each entry refers to an immutable document. A changed row shares the other rows. A move shares every row. The [owner](../../apps/reference-angular/src/app/order-demo.component.ts) records only confirmed changes. Its approval callback checks identity without side effects. The [row comparison](../../apps/reference-angular/src/app/order-columns.ts) describes one scalar at the top level or inside format, as used in this example. The [frame](../../apps/reference-angular/src/app/order-controls.ts) identifies the focused input path and marks field restoration separately. Native input undo shortcuts remain browser-owned.

The saved baseline and in-flight requests have independent lifetimes. An old request waiting for a simulated reply cannot prevent resubmission after a newer acknowledgment. A new accepted edit after undo clears redo. Reset discards drafts, cancels simulated saves and clears the history. Reloading starts a new session. No real persistence or collaboration is implied.

## Measurement method

Build the [M80 reference](447-comparison-performance.md) in a separate checkout at `0bf77fc` with `pnpm reference:build`. Set BASE to its absolute path. Use the same Node, Angular and Chromium versions for both builds. From M81 run the following commands, then repeat the measurements in reverse order.

```sh
pnpm reference:build
node scripts/benchmark-order-columns.mjs "$BASE/dist/apps/reference-angular/browser" --baseline
node scripts/benchmark-order-columns.mjs dist/apps/reference-angular/browser --history
```

The [benchmark](../../scripts/benchmark-order-columns.mjs) uses local production assets and the same aggregate comparison, validation and five-row preview in both builds. Per size, each run times 20 heading keystrokes after three warmup keys. It then measures ten moves. The interval ends on the expected DOM update and layout read, before paint. The memory sequence starts after a reset. It edits and blurs the heading 100 times, verifying each result. Measurements use the whole JavaScript heap after forced garbage collection. They include framework caches, the activity log and the browser harness. The short run cannot establish leak freedom.

## Results

macOS arm64, Node 22.23.1, Angular 22.0.6, Chromium 149.0.7827.55, 1440 × 940. The order was M80, M81, M81, M80 in separate processes. Each entry is the median of two run-level measurements. The p95 is calculated per run. Heap sizes are in bytes.

| Columns | Build | Input ms | Input p95 ms | Move ms | Initial reset | 50 edits   | 100 edits  | Final reset |
| ------- | ----- | -------- | ------------ | ------- | ------------- | ---------- | ---------- | ----------- |
| 50      | M80   | 6.600    | 7.050        | 8.900   | 10,835,286    | 11,045,996 | 11,187,706 | 11,187,888  |
| 50      | M81   | 6.525    | 7.100        | 8.775   | 10,878,190    | 11,110,860 | 11,269,784 | 11,233,992  |
| 200     | M80   | 6.400    | 7.000        | 9.600   | 11,593,192    | 11,775,330 | 11,924,264 | 11,923,598  |
| 200     | M81   | 6.450    | 6.800        | 9.900   | 11,633,476    | 11,860,268 | 12,036,772 | 11,985,360  |
| 1000    | M80   | 12.700   | 13.550       | 14.975  | 15,120,196    | 15,288,932 | 15,012,384 | 14,990,532  |
| 1000    | M81   | 12.350   | 13.700       | 14.475  | 15,161,016    | 15,536,122 | 15,276,954 | 15,037,940  |

With 1,000 columns, the final M81 input medians were 12.45 and 12.25 ms. The 10 ms input goal remains open. The median move met the 15 ms target at 14.475 ms in this comparison. An intermediate M81 build measured 15.05 ms for moves. We repeated both sides after correcting the owner. Two runs on one machine cannot establish a general speedup or slowdown. The final M81 heap was 264,570 bytes above M80 after 100 edits and 47,408 bytes above it after resetting the 1,000-column document.

## Review and verification

[Unit fixtures](../../apps/reference-angular/test/order-history.test.ts) exercise branching, shared references, field presence, signed zero, grouping, rejection of duplicate requests and eviction. [Chromium scenarios](../../apps/reference-angular/e2e/order-history.spec.ts) include navigation, focus, selection, restoring while focus stays on a text field, validation, ordered and reversed acknowledgments, stale input and 51 sessions followed by exactly 50 undo actions.

The first independent review identified a stale pending request veto, grouping an unrelated toggle when a text input retained focus, missing browser coverage at capacity and unchanged status text across repeated actions. The owner now checks the newest request against the accepted revision and groups only a matching input path. It logs the actual accepted leaf after delivery, keeping the decision callback pure under [SPEC-053](../specs/053-item-acceptance.md). The status includes the remaining counts. Chromium reproduced the stale save, toggle and repeated announcement problems before correction.

The next review found that an edit to another property in the same JavaScript turn as Undo could resurrect the old row. Chromium reproduced this with the color selector. After undo, redo or a reset the owner immediately projects the replacement document. The three regressions check the final heading and color and then undo the change of color. A move after undo also clears the obsolete status counts. The ADR index and timing report were corrected in the same pass.

A browser trace showed the test filling Buyer while the bound input still displayed Amount. The [existing hidden-issue scenario](../../apps/reference-angular/e2e/order-columns.spec.ts) now checks the selected heading before filling and the updated row afterward. A separate same-turn case verifies that stale input cannot cross identities or erase a redo branch. The browser checks verify DOM behavior and status updates. No screen reader or real IME was exercised.

The third complete independent review reported zero remaining M81 findings. It also checked the 42 data cells above against the final logs. The workspace passed 2,409 tests across nine projects and 29 tooling checks. The 54 existing and 16 new Angular reference scenarios passed in Chromium. Production builds, type checks, lint, formatting, reference boundaries, package smoke checks, isolated source rebuilds, the public tree check and 25 public repository tests passed. Existing build warnings about side-effect imports, CommonJS Ajv and chunk sizes remain.

The SHA-256 manifests for all 172 core and 192 Angular distribution files match M80. No package inputs changed. The 0.11.0-rc.1 ZIP retained SHA-256 `1c0c56778ee4f5de57ff6d87323c81ea2818ce9de4077e08cd6ae310445c68e6`. The outstanding consumer review still covers the original archive built from `dae0d44`.

## Separate release check remains open

`pnpm test:release:tooling` passed 68 of 69 checks on both this tree and an isolated export of the original M80 commit using the workspace dependencies. The [release test](../../scripts/release-pair.test.mjs) for npm onboarding rejects “On develop” in the [Angular README](../../packages/angular/README.md) at lines 107, 228 and 629. Both files match M80. This is a CI blocker before integration. Keep the existing release check intact and reconcile the installation documentation with the intended package version before pushing. No release was attempted.
