# Review 459 — M87 order property filtering

2027-01-01. Local develop over `43a800e`. [SPEC-085](../specs/085-order-filter.md), [ADR-099](../adrs/099-order-filter.md) and [PLAN-090](../plans/090-order-filter.md).

## Behavior

Open [Order columns](../../README.md) with 1,000 columns. Set Amount → Decimals to 1.5 and switch Display as to Text. Change the last column's heading. Search for `heading` and select Errors. Even with no matches, Review returns to Amount and focuses Display as. Switch back to Number and restore Decimals. The independent heading survives. A search for `display` with Errors active needs only the mode lifted to expose Display as.

The [filter](../../apps/reference-angular/src/app/order-filter.ts) shares signals between the toolbar and the [property frame](../../apps/reference-angular/src/app/order-controls.ts). Each mounted property supplies its live label, path, visibility, dirty and invalid state. The search uses the relative path. Draft retention and reveal use exact path segments. Empty sections disappear without tearing down the controls. Counts distinguish matches from rows kept for editing. A query or mode switch never changes the document. The picker, five preview records, history and global validation stay independent.

## Regression and independent review

- Before wiring the filter, the [browser case](../../apps/reference-angular/e2e/order-filter.spec.ts) failed to find a property count. The [Angular fixture](../../apps/reference-angular/test/order-filter.test.ts) reported zero of 60 generated fields. It now finds accented labels and technical keys and releases the rows on destruction.
- The first independent review reproduced a pointer failure in three engines. When a corrected heading disappeared on blur, the next restore button moved between press and release. A held click left Width at 180 instead of restoring 158. The filter keeps that row in place through activation and releases it on cancellation or loss of window focus. The reviewer also identified a baseline assertion that already had zero results before the reply. The test now checks the matching field before acknowledgement, its disappearance afterwards, the selected mode and Escape.
- The second complete independent technical pass reported zero findings and no unresolved requests. The reviewer checked both held clicks, a checkbox below a retained field and the transition from one modified match to zero on receiving a save reply in Chromium, Firefox and WebKit.

The final independent review of the complete change, contracts, documentation and evidence closed with zero findings and no unresolved requests. The reviewer compared all 36 measurements with the four run logs, matched the measured build to the workspace, checked the suite counts and verified the three candidate hashes. The reviewer did not repeat the benchmark.

## Production measurements

Build each revision separately and keep the two browser directories. Use the M87 [benchmark](../../scripts/benchmark-order-columns.mjs) with both builds. Its heading selector is scoped to the form so the search input cannot satisfy the timing check. The [M82 workload](450-order-interaction.md#reproduce) is unchanged. Run `node scripts/benchmark-order-columns.mjs <browser-directory> --history` alternating M86 and M87. Each size uses 20 measured heading keys after three warmups, ten moves, clean and dirty switches and history checks. Verify all picker buttons, five full rows and the expected heading or position with layout. The aggregate query stays enabled.

macOS arm64, Chromium 149.0.7827.55, Angular 22.0.6, Node 22.23.1. Milliseconds from input to the expected layout, two runs per build in run order. No other verification suites ran during the measurements. The p95 is the nearest rank within a run.

| Columns | Version | Median key |    Key p95 | Median move |
| ------: | :------ | ---------: | ---------: | ----------: |
|      50 | M86     |  1.2 / 1.3 |  1.5 / 1.5 |   1.4 / 1.5 |
|      50 | M87     | 1.35 / 1.5 |  1.7 / 1.7 |  1.55 / 1.4 |
|     200 | M86     | 2.25 / 2.2 |  2.7 / 2.5 | 2.25 / 2.25 |
|     200 | M87     |  2.1 / 2.1 |  2.6 / 2.4 |   2.3 / 2.3 |
|    1000 | M86     | 6.9 / 6.65 |  7.7 / 8.2 |  7.7 / 7.75 |
|    1000 | M87     | 7.25 / 6.4 | 10.2 / 7.6 | 7.75 / 7.65 |

Both M87 runs at 1,000 columns met all three M82 limits. The workload measures heading edits and moves with the toolbar present and default filters. It does not measure typing into search or rendering 1,000 simultaneous errors. Two runs per build give limited evidence about small differences.

## Verification and limits

- Workspace builds and strict types, 2,467 unit tests across nine projects (141 Angular example tests), 10 candidate and 21 controlled editing checks, package smoke checks and isolated offline source rebuilds passed. Existing build warnings include ignored side-effect imports, CommonJS Ajv and chunk sizes.
- Chromium passed all 93 reference scenarios. The six new scenarios include discovery and selection, history and save acknowledgement, focus and restore, draft preservation in both themes at 360 px, direct and indirect navigation and held or cancelled pointer interactions.
- Lint, import boundaries, 12 generated snippets, 25 public repository tests and 72 release tooling tests passed. After adding SPEC-085 to the root README version list, documentation checks passed. Formatting, public tree policy and diff checks passed.

The focused production check passed in Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5. It covered a hidden error 1,000 columns away, pointer restoration, malformed input, recovery and an independent edit. The private candidate ZIP and both tarballs passed inspection against [review 456](456-wizard-refusals.md#candidate-identity). ZIP SHA-256 remains `90cccb90527ce523385a11ba12e5e8dcaf677af5d08ab6c6c3d1e6837d39269f`.

Only the private Angular example, tests, workspace benchmark and documentation changed. No package changes, release actions, commit or push. This exercise uses synthetic orders. It does not measure consumer bundle size or certify Safari, a physical IME or screen reader behavior.
