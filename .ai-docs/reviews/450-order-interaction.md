# 450 — Editing and moving columns in the Angular order example

2027-01-01. M82 on develop over `3c43fda`. [SPEC-080](../specs/080-order-interaction.md), [ADR-094](../adrs/094-order-interaction.md) and [PLAN-085](../plans/085-order-interaction.md).

## What changed

The [owner](../../apps/reference-angular/src/app/order-demo.component.ts) still applies an accepted row by identity in `itemChange`. The [form](../../apps/reference-angular/src/app/order-demo.component.html) now refreshes its local Angular view when the event reaches the form, after the control handler has finished. Text and numeric inputs use `input`. Checkboxes and selects use `change`. This avoids waiting for the scheduled check and avoids processing both events from a single choice. A successful move refreshes the same view after recording the action and updating the activity log.

Selection changes the active identity immediately. One microtask refreshes the form with the latest selection if the owner is still alive. Events for the previous binding can finish in the current stack, but cannot update the new column or force an early rebind. The [property frame and custom controls](../../apps/reference-angular/src/app/order-controls.ts) reconcile checkboxes, numeric drafts and selectors with the accepted value even when an edit is refused and both rows have the same value.

Before changing the app, a diagnostic run on the original production build showed about 2 ms in the aggregate query, 0.3 ms in the preview projection and 2.3 ms in the layout read for a 1,000-column edit. The gap between the owner update and the view varied by several milliseconds. Local experiments with immediate and microtask refreshes both shortened the wait. There was no reason to introduce another cache, weaken validation or change the runtime. Angular may still run scheduled work after the measured DOM update. These timings describe responsiveness to the first correct layout, not total CPU cost or paint.

## Reproduce

Build the original app at `3c43fda` separately with `pnpm reference:build`. Set BASE to the root of that checkout. Run these commands from the M82 checkout with the same dependencies and Chromium. Each command launches a fresh browser. Keep the four timed runs sequential and separate from profiling.

```sh
pnpm reference:build
before="$BASE/dist/apps/reference-angular/browser"
after=dist/apps/reference-angular/browser
for build in "$before" "$after" "$after" "$before"; do
  node scripts/benchmark-order-columns.mjs "$build" --history
done
node scripts/benchmark-order-columns.mjs "$before" --profile
node scripts/benchmark-order-columns.mjs "$after" --profile
```

The [benchmark](../../scripts/benchmark-order-columns.mjs) uses trusted input and click events and the [M81 workload](448-order-history.md#measurement-method). It waits for the expected heading or the correct position in both the picker and header, then reads table geometry. It checks the moved body cell, five full rows, changed marker and history separately. The comparison stays on. Each build and size has two runs, each with 20 timed keys after three warmup keys, ten moves, ten switches before and ten after editing, 40 further switches, 100 edits in separate focus sessions and reset checks. Run-level p95 uses nearest rank. Three page visits per run give limited evidence about startup.

## Results

macOS arm64, Node 22.23.1, Angular 22.0.6, headless Chromium 149.0.7827.55, 1440 × 940. The table shows the median of the two run-level measurements in ms. Clean and dirty refer to changing the selected column. No other test or build ran during these measurements.

| Columns | Build | Key   | Key p95 | Move   | Move p95 | Clean | Dirty | Open   |
| ------- | ----- | ----- | ------- | ------ | -------- | ----- | ----- | ------ |
| 50      | M81   | 6.175 | 8.3     | 8.375  | 9.85     | 8.425 | 8.75  | 66.9   |
| 50      | M82   | 1.05  | 1.2     | 1.35   | 1.6      | 1.35  | 1.3   | 90.5   |
| 200     | M81   | 6.175 | 7.8     | 9.775  | 12       | 9.225 | 9.6   | 78.3   |
| 200     | M82   | 1.85  | 2.25    | 2.225  | 2.7      | 1.6   | 1.475 | 78.35  |
| 1000    | M81   | 12.05 | 14.35   | 15.425 | 16.65    | 8.925 | 9.425 | 118.55 |
| 1000    | M82   | 5.7   | 6.65    | 6.925  | 8.4      | 2.575 | 2.65  | 117.25 |

At 1,000 columns, the individual runs in execution order were as follows.

| Build | Key  | Key p95 | Move  | Move p95 |
| ----- | ---- | ------- | ----- | -------- |
| M81   | 11.2 | 13.9    | 15.35 | 16.6     |
| M82   | 5.6  | 6.6     | 6.95  | 8.6      |
| M82   | 5.8  | 6.7     | 6.9   | 8.2      |
| M81   | 12.9 | 14.8    | 15.5  | 16.7     |

Both M82 runs meet all three goals individually (10 ms median and 13 ms p95 per key, 15 ms median per move). The 50- and 200-column interaction medians also improved. The original build’s input median was 7.9 ms across two other runs while evaluating an intermediate design, which illustrates scheduling variability. The intermediate design left selection on the scheduled path and took 8.9 ms to switch after an edit at 1,000 columns. The final version measured 2.65 ms there.

The 50-column opening measurement rose from 66.9 to 90.5 ms. M82's two three-visit medians were 112.9 and 68.1 ms. A separate opening-only check repeated the same navigation and heading-count check in one Chromium process, using ten pairs of fresh pages, reversing the build order on each pair and loading three times per page. The median of the ten page medians was 63.55 ms for M81 and 64.10 ms for M82. The larger difference did not repeat. Its cause is unknown. This additional check does not measure browser startup.

Retained JavaScript heap in bytes at 1,000 columns, after garbage collection. These figures cover the entire page, Angular and the harness. Short comparisons cannot establish leak freedom.

| Build | Before 40 switches | After 40   | Initial reset | 50 edits   | 100 edits  | Final reset |
| ----- | ------------------ | ---------- | ------------- | ---------- | ---------- | ----------- |
| M81   | 14,916,278         | 15,146,162 | 15,159,302    | 15,537,802 | 15,277,940 | 15,038,156  |
| M82   | 14,918,986         | 15,151,954 | 15,164,466    | 15,541,728 | 15,280,602 | 15,042,426  |

## Where time goes

The diagnostic [profile](../../scripts/order-interaction-profile.mjs) modifies only JavaScript responses in an isolated Playwright page. It exposes the example instance using a constructor marker in the local production build. A changed minifier may require reviewing this hook. The two timed builds, package outputs and files on disk are never instrumented. The [unit checks](../../scripts/controlled-editing/order-interaction-profile.test.mjs) cover ambiguous markers, phase boundaries, repeated signal reads and duplicate edits.

The following medians in ms come from one separate run per build with comparison off and on. They are useful for attribution, not acceptance. Delivery ends at entry to the owner edit method. Owner to view ends at the first invalid-column lookup in the template. That interval includes the edit itself and any wait. The measured getters can be cached. Angular may pull dependencies before a direct getter read. A zero does not mean validation was skipped. The remainder includes issue indexing, unobserved dependency work, template reconciliation, mutation observer delivery and result checks. Layout includes the table lookup and geometry read. Medians need not add to the total.

| Build | Query | Total | Delivery | Owner to view | Validation | Changes | Dirty | Order | Preview | Remainder | Layout |
| ----- | ----- | ----- | -------- | ------------- | ---------- | ------- | ----- | ----- | ------- | --------- | ------ |
| M81   | off   | 4.95  | 0.5      | 1.15          | 0          | 0       | 0     | 0     | 0.3     | 1.2       | 1.7    |
| M81   | on    | 12.35 | 0.5      | 6.9           | 0          | 1.6     | 0     | 0     | 0.3     | 1.3       | 1.75   |
| M82   | off   | 3.95  | 0.5      | 0.1           | 0          | 0       | 0     | 0     | 0.3     | 1.2       | 1.9    |
| M82   | on    | 6.2   | 0.5      | 0.1           | 0          | 1.8     | 0.05  | 0     | 0.3     | 1.3       | 1.9    |

With comparison enabled, the interval from edit entry to the beginning of the view fell from 6.9 to 0.1 ms in the diagnostic runs. Direct query reads stayed around 2 ms. Neither the absolute scheduling gap nor the timing difference between independent comparison-on and comparison-off runs measures the cost of the query.

## Regression and review notes

The [new scenarios](../../apps/reference-angular/e2e/order-columns.spec.ts) retain all 1,000 picker entries and 5,000 cells. They cover rapid heading input, the changed marker, a validation error, undo, focus and same-turn interaction. The original [history suite](../../apps/reference-angular/e2e/order-history.spec.ts) remains unchanged.

- The original build and an early microtask-only prototype could leave Pin to left checked after an immediate reset. Projecting the change at the form event boundary fixes both the preview and the control.
- Independent review flagged reentrancy in a prototype that refreshed inside the edit handler. In Chromium, editing the middle of `0158` produced `01481` instead of `0141`. Waiting for the numeric handler to finish preserves the leading zero and cursor position. The review also corrected the attribution of issue indexing.
- The next review identified a stale input risk in a synchronous selection prototype. The original M81 test reproduced it. An old Amount event wrote “Wrong column” into Customer. The current binding rejects the old events, then a new edit changes only Customer. A second check covers discarded native choices when both columns started with the same value.
- A later review found that a move within the same selection stack could still rebind the input early. Chromium reproduced this case and a stale swatch that displayed Teal with Default in the document. Selection now gates all local view refreshes and refuses edits until the rebind. Additional regressions interleave a move, undo or reset with selection and test the swatch and numeric draft alongside native choices.

## Verification

The workspace passed 2,409 tests across nine projects plus ten candidate and 21 controlled editing checks. The release tooling passed 69 tests and the public repository suite passed 25. The two private archives still match the [RC.1 and RC.2 SHA-256 receipts](449-private-011-rc2.md). No package inputs changed. No claim is made about transfer size, other browsers or performance in the consumer application. Claude's RC.2 review remains separate.

The original 70 Angular reference scenarios and eight new ones passed in each of two complete Chromium runs with two workers. An earlier run overlapped a source edit and a Vite error overlay interrupted two tests. Both complete reruns used the corrected source. Production builds, package smoke checks, isolated source rebuilds, import boundaries and the 12 reference snippets passed. Existing build warnings about side-effect imports, CommonJS Ajv and chunk sizes remain. The SHA-256 manifests for 172 core and 192 Angular distribution files match the pre-change baseline.

The final independent review of M82 reported zero remaining findings. It recalculated all 110 timing and memory entries in the four tables, verified the supplementary opening measurements and distribution hashes, and checked the Chromium results. Type checks, lint, formatting, documentation, public tree policy and diff checks passed. No commit, push or publication.
