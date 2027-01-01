# Review 458 — M86 global error navigation in the Angular order example

2027-01-01. Local changes on develop over `850d826`. [SPEC-084](../specs/084-order-issues.md), [ADR-098](../adrs/098-order-issues.md) and [PLAN-089](../plans/089-order-issues.md).

## Reproduction and behavior

Open [Order columns](../../README.md) with 1,000 columns. Set Amount → Decimals to 1.5, set Display as to Text, then change the heading of the last column. On M85 saving is blocked and the marker is outside the visible picker. The only hint is a count. Finding Amount manually, selecting Number and restoring Decimals leaves one valid edit to save.

M86 lists every document error and groups the column errors in document order. **Review** on Decimals selects Amount and focuses Display as. The panel explains how to show Decimals. No value is changed by navigation. Restoring Decimals after showing it again leaves the new heading intact. **Previous error** and **Next error** wrap through column issues. **Back to errors** returns keyboard focus to the summary without traversing the entire table.

The [index](../../apps/reference-angular/src/app/order-issues.ts) derives identities from the same document the validator inspected. It uses field identity, relative path, code and occurrence. The [owner](../../apps/reference-angular/src/app/order-demo.component.ts) waits for the selected item to bind, then uses the current location and the existing warning for the condition. Missing targets get feedback. Document errors remain readable without a target. Unparseable drafts keep their own warning and block navigation.

## Regression and independent review

The initial [browser test](../../apps/reference-angular/e2e/order-issues.spec.ts) failed to find a summary. The [unit cases](../../apps/reference-angular/test/order-issues.test.ts) exercise grouping, repeated errors, moves, unknown and non-column paths. The browser cases exercise direct and sequential keyboard use, correction, reorder, undo, redo, reset, disabled targets, selection and focus races, narrow layouts and both themes.

- The first technical review found that a lazily evaluated cursor could reappear after correcting the final error. Chromium reproduced it by changing Width from 40 to 180 and then 50. The template now observes the empty list. A mixed document and column report also omitted the column total. A failing unit test led to separate counts. Adding a keyboard return and testing Tab from Reset to saved covers the route in both directions.
- The second review found that an unknown path ending in title could acquire the Heading label. The regression failed for extra.title. Labels now use the exact relative path, including the distinction between nested and literal dotted keys.
- The third complete technical review reported zero findings and no unresolved change requests.

The final independent review of the complete change, contracts, documentation and evidence closed with zero findings and no unresolved change requests. The reviewer matched all 36 table values to the original runs, checked the measured build against the workspace, confirmed the suite counts from the logs and verified the three hashes against review 456. The reviewer did not repeat builds or suites.

## Production measurements

Use [the M82 workload](450-order-interaction.md#reproduce) with the unchanged [benchmark](../../scripts/benchmark-order-columns.mjs). Build M85 and M86 separately with `pnpm reference:build` and preserve each browser directory. For each run, execute `node scripts/benchmark-order-columns.mjs <browser-directory> --history`. The aggregate comparison stays enabled. Each size uses 20 measured keys after three warmups and ten moves. The timer stops at the expected DOM state and a layout read. The benchmark checks the full picker, preview and history. It measures the editing workload, not time to find an error or the cost of rendering 1,000 simultaneous errors.

macOS arm64, Chromium 149.0.7827.55, Angular 22.0.6, Node 22.23.1. The M85 baseline was measured twice. Between those runs we measured an intermediate build. After correcting label lookup, we repeated the two M86 runs with the final production files verified against the workspace build. No other suite ran during the final measurements. The table shows both results in milliseconds in run order. Key p95 uses nearest rank within a run. With only two samples of each run-level statistic, small differences should be treated cautiously.

| Columns | Version |  Median key |   Key p95 | Median move |
| ------: | :------ | ----------: | --------: | ----------: |
|      50 | M85     |   1.5 / 1.5 | 1.6 / 1.7 |   1.4 / 1.5 |
|      50 | M86     |   1.3 / 1.3 | 1.6 / 1.7 |  1.4 / 1.35 |
|     200 | M85     |   2.2 / 2.3 | 2.5 / 2.5 |  2.2 / 2.35 |
|     200 | M86     |  2.25 / 2.1 | 2.6 / 2.4 | 2.25 / 2.25 |
|    1000 | M85     |    6.45 / 6 | 8.1 / 7.2 |   7.8 / 7.6 |
|    1000 | M86     | 6.45 / 6.45 | 7.2 / 7.7 |  7.4 / 7.65 |

Both M86 runs at 1,000 columns meet the limits of 10 ms median and 13 ms p95 per key, and 15 ms median per move.

## Verification and limits

- Workspace builds and strict types, 2,466 unit tests across nine projects (140 Angular example tests), 10 candidate and 21 controlled editing checks, package smoke checks and offline source rebuilds passed. Existing build warnings include ignored side-effect imports, CommonJS Ajv and chunk sizes.
- Chromium passed all 87 reference scenarios, including six new ones. The focused set also passed 26/26. Separate production checks in Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5 exercised the 1,000-column hidden error, focused the controlling field, restored Decimals and confirmed the independent heading survived.
- Lint, import boundaries, 12 generated snippets, 25 public repository tests and 72 release tooling tests passed. Documentation, public tree policy, formatting and diff checks passed.

The [review 456](456-wizard-refusals.md#candidate-identity) private 0.12.0-rc.1 ZIP and both tarballs passed checksum and candidate inspection. ZIP SHA-256 remains `90cccb90527ce523385a11ba12e5e8dcaf677af5d08ab6c6c3d1e6837d39269f`. No changes to the packages, dependencies, release workflow or handoff. No commit, push or publication.

This example uses synthetic orders. No consumer integration, Safari, physical IME or screen reader assessment is claimed.
