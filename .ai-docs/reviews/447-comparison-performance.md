# 447 — Whole-document comparison and preview performance

2027-01-01. M80 on develop against `a3a35ba`. [SPEC-078](../specs/078-comparison-performance.md), [ADR-092](../adrs/092-comparison-performance.md) and [PLAN-083](../plans/083-comparison-performance.md).

## Result

At 1,000 columns, median query time fell from 4.36 to 2.19 ms after an edit, from 4.33 to 2.44 ms with a move and from 5.87 to 4.13 ms with a fully copied document. These met the 3.5 and 5 ms goals. In the production Angular example, a move with the aggregate count enabled fell from 18.1 to 15.0 ms, meeting its goal at the boundary. Heading input measured 12.3 ms against a 10 ms goal. The 0.2 ms difference from the baseline is too small to claim a material gain there.

The [query](../../packages/core/src/internal/form-changes.ts) reuses the normalized property lookup during one call. The JSON inspector still checks both documents and shares copied subtrees within that call. Identical records with no managed containers require no leaf comparison. With one container the query looks it up directly. With more than one, document order still decides the first defect. Unmatched rows follow the same checks. Separate scans keep the left key order, append only new keys and compare the relative order of common IDs. No state persists across calls.

The [Angular owner](../../apps/reference-angular/src/app/order-demo.component.ts) indexes the saved columns when the baseline changes. The table body uses OnPush and a pure formatting pipe. Header edits avoid refreshing all cells. Display type, format, tone, pinned offsets, visibility, selection and moves still update the preview. The records are fixed in the example. No rows were removed to improve timings.

## Reproduction

Use Node 22.23.1, the workspace dependencies and Playwright Chromium. In a separate checkout of M79 at `a3a35ba`, run `pnpm reference:build`. Keep that checkout unchanged. From the M80 root, set `BASE` to its absolute path and run the following.

```sh
pnpm reference:build
node scripts/compare-form-changes.mjs "$BASE/packages/core/dist"
node --experimental-strip-types scripts/benchmark-form-changes.mjs "$BASE/packages/core/dist"
node --experimental-strip-types scripts/benchmark-form-changes.mjs
node scripts/benchmark-order-columns.mjs "$BASE/dist/apps/reference-angular/browser"
node scripts/benchmark-order-columns.mjs
```

For current-only reruns, use `pnpm reference:bench:changes` and `pnpm reference:bench:orders`. Use trusted workspace builds. The [differential runner](../../scripts/compare-form-changes.mjs) compares all fields of 9,241 reports including malformed documents, nested identities, ordering, cycles, accessors and shared rows. The [fixed tests](../../packages/core/test/form-changes.test.ts) cover diagnostic order, fresh inspection and detached frozen results. The [browser checks](../../apps/reference-angular/e2e/order-columns.spec.ts) include all five amounts after editing the heading, changing number format, moving, changing type and resetting.

## Timing method

macOS arm64, Node 22.23.1, Angular 22.0.6, headless Chromium 149.0.7827.55. Each bank ran in separate processes in M79/M80, M80/M79, M79/M80 order. Tables show the median of three per-run medians in ms. For p95 columns take the median of the three run-level p95s. Synthetic columns repeat the same five field types with distinct identities. Each browser variant retains the complete preview, validation, row markers and order detection. No other test suite ran during the comparisons.

The [Node bank](../../scripts/benchmark-form-changes.mjs) uses the same Amount edit for each query, then adds a move and repeats it with a deep copy. The copy is prepared before timing. Each workload warms up ten calls and samples 51. A separate in-memory import marks the actual compiled phase boundaries for both versions, verifies every result against the uninstrumented build and fails on missing or ambiguous markers. The hook is removed after import. Only uninstrumented calls contribute to the total query timings. Phase medians include instrumentation overhead and cannot be summed to recover a total. Traversal includes matching and enqueuing children. Assembly covers final report construction and freezing. The separate formatting probe formats all five records without Angular or the DOM.

## Node results

M79 → M80. Each entry is a complete query.

| Columns | Edit        | Edit p95    | Move        | Move p95    | Copy        | Copy p95    |
| ------- | ----------- | ----------- | ----------- | ----------- | ----------- | ----------- |
| 50      | 0.26 → 0.16 | 0.39 → 0.38 | 0.24 → 0.13 | 0.35 → 0.24 | 0.24 → 0.20 | 0.37 → 0.44 |
| 200     | 0.81 → 0.46 | 1.01 → 0.67 | 0.78 → 0.46 | 1.00 → 0.67 | 0.97 → 0.74 | 1.22 → 0.94 |
| 1000    | 4.36 → 2.19 | 4.91 → 2.41 | 4.33 → 2.44 | 4.70 → 2.87 | 5.87 → 4.13 | 8.26 → 4.58 |

Phase timings at 1,000 columns. The clearest reduction is in managed traversal. JSON inspection remains the largest component in M80.

| Case | Build | Inspection | Identity | Ordering | Traversal | Assembly | Format alone |
| ---- | ----- | ---------- | -------- | -------- | --------- | -------- | ------------ |
| edit | M79   | 1.638      | 0.407    | 0.062    | 2.233     | 0.009    | 0.224        |
| edit | M80   | 1.559      | 0.406    | 0.036    | 0.167     | 0.005    | 0.225        |
| move | M79   | 1.612      | 0.408    | 0.063    | 2.151     | 0.126    | 0.232        |
| move | M80   | 1.575      | 0.394    | 0.038    | 0.165     | 0.116    | 0.224        |
| copy | M79   | 2.409      | 0.535    | 0.077    | 2.375     | 0.131    | 0.227        |
| copy | M80   | 2.562      | 0.469    | 0.051    | 0.799     | 0.118    | 0.227        |

## Chromium results

M79 → M80. The [browser bank](../../scripts/benchmark-order-columns.mjs) follows the [M79 workload](446-order-columns.md#measuring-the-production-example) at 1440 × 940. Each run uses three navigations, ten clean switches, twenty measured keystrokes, ten dirty switches and ten moves per variant. The runner also checks the moved cells, total cell count and restored position outside the measured interval. Timing includes scheduling up to the expected DOM update and a forced layout read. It excludes paint and network transfer.

| Columns | Query | Open            | Clean switch | Dirty switch  | Input         | Input p95     | Move          |
| ------- | ----- | --------------- | ------------ | ------------- | ------------- | ------------- | ------------- |
| 50      | off   | 67.00 → 64.80   | 8.50 → 8.70  | 8.70 → 8.55   | 6.65 → 6.65   | 7.20 → 7.10   | 8.60 → 8.40   |
| 50      | on    | 70.10 → 66.00   | 8.85 → 8.65  | 8.50 → 8.60   | 6.25 → 6.45   | 7.20 → 7.20   | 8.85 → 8.70   |
| 200     | off   | 74.00 → 72.80   | 9.35 → 9.15  | 9.40 → 8.95   | 6.25 → 6.35   | 6.80 → 7.00   | 9.55 → 9.25   |
| 200     | on    | 74.60 → 73.30   | 9.20 → 8.85  | 9.15 → 8.90   | 6.30 → 6.20   | 6.80 → 6.90   | 10.25 → 9.65  |
| 1000    | off   | 117.40 → 110.70 | 11.40 → 9.95 | 11.15 → 10.00 | 12.35 → 5.40  | 13.20 → 11.80 | 14.15 → 13.05 |
| 1000    | on    | 125.50 → 119.70 | 11.25 → 9.90 | 11.00 → 9.90  | 12.50 → 12.30 | 13.40 → 13.30 | 18.10 → 15.00 |

Used JavaScript heap in MiB after forced collection on either side of forty further switches. These short runs do not establish memory stability.

| Columns | Query | Before switches | After switches |
| ------- | ----- | --------------- | -------------- |
| 50      | off   | 10.04 → 10.00   | 10.27 → 10.24  |
| 50      | on    | 10.14 → 10.06   | 10.37 → 10.29  |
| 200     | off   | 10.82 → 10.71   | 11.04 → 10.95  |
| 200     | on    | 10.90 → 10.80   | 11.12 → 11.04  |
| 1000    | off   | 14.68 → 14.05   | 14.89 → 14.27  |
| 1000    | on    | 14.65 → 14.15   | 14.87 → 14.36  |

The input goal remains open. The interaction also includes Angular delivery, browser scheduling and table layout. The aggregate query adds work that is absent from the disabled variant. A local exploration of CSS containment on the list, scroller and heading buttons did not get below 10 ms with the query enabled. No exploratory style was retained. The observed end-to-end difference cannot be attributed entirely to the query. These results do not cover other browsers or the current consumer application.

## Compatibility and scope

The retained integration uses separate copies of the RC.1 pilot with the newly built core distribution. No consumer source changes are necessary. Under the same production gzip accounting as [M77](443-local-acceptance.md), the Restore variant went from 82,781 to 82,981 bytes and the variant with links and issues went from 84,703 to 84,860. This costs 200 and 157 bytes and leaves 2,019 and 2,140 bytes below the respective limits. Keep these numbers separate from selected-route model measurements.

The archive under external review remains 0.11.0-rc.1 from `dae0d44`. M80 changes shipped core code on develop. Its results require separate consumer verification before including it in a release.

The five-route model measured 74,899 and 76,615 bytes with the query enabled, up 180 and 151 bytes from M79. These are below its 76,350 and 78,117 limits, although above the older M76 optimization targets of 74,840 and 76,597. Public declarations match M79. Only the internal form-changes module and its two compiler maps changed in the core distribution. No Angular package files changed.

## Verification

The full workspace passed 2,403 tests and 29 tooling checks. All 54 Angular reference scenarios passed in Chromium. Type checks, production builds, import boundaries, package smoke checks and frozen source rebuilds passed. Existing build warnings about side-effect imports, Ajv CommonJS and chunk size remain.

In temporary copies of the installed Angular 22.0.6 and 22.3.4 consumers, the current distributions passed producer 12 and 13 probes, strict compilation, 466 identified consumer tests and ten editing checks each. All five saved definitions passed the CLI check and regenerated byte for byte on both lanes, with existing external validation notices. The ZIP retained SHA-256 `1c0c56778ee4f5de57ff6d87323c81ea2818ce9de4077e08cd6ae310445c68e6`.

The first independent review identified a profiling gap in the standalone estimates. The runner now instruments the actual phases only in the second module instance. A subsequent review found two double-rounded values in the tables. Regeneration from full precision corrected them. A complete independent pass found zero remaining issues and checked all 168 table values against the raw logs.

Both retained pilot variants passed 89/89 Chromium cases. A comparison caught that the first pilot build contained pre-formatting compiler output. Rebuilding both variants with the exact final distributions reproduced the same sizes. The archive, template checkout and release workflow are unchanged. This verification covers local copies only.
