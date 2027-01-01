# 446 — Order column editor and browser baseline

2027-01-01. Local M79 on develop over `e7c9135`. [SPEC-077](../specs/077-order-columns.md), [ADR-091](../adrs/091-order-columns.md), [PLAN-082](../plans/082-order-columns.md).

## Try the example

Run `pnpm reference:dev` and choose **Order columns**. The app opens `http://127.0.0.1:4200/?orders` in another tab. The catalog and nested trial retain their providers and state. All five orders and all column settings are synthetic. Reload to start over.

1. Choose Amount. Change Decimal separator to Comma. The first amount becomes EUR 1240,50. Move the column and restore the separator. The move remains a document change. Open **Inspect schema and configuration** to compare the saved and current documents and see operations by field identity.
2. Enter 1.5 in Decimals and change Display as to Text. The value survives. Follow the warning to Display as, choose Number and restore Decimals. Validation covers other columns too. A nonnumeric draft blocks switching until corrected or reset.
3. Edit Heading and choose **Save snapshot**. Edit again and save again. Change the heading once more. Click **Reply #2** before **Reply #1**. The saved document contains the second heading and the editor still shows the third. **Reset to saved** cancels outstanding requests and restores the acknowledged snapshot. There is no server.
4. Pin a column and adjust its width. Pinned columns come first in the preview. If they would occupy more than half of the viewing area, they scroll with the other columns so keyboard users can reach every header.

## What the library supplies

[The schema and UI metadata](../../apps/reference-angular/src/app/order-columns.ts) compile in strict mode with structured values. The selected editor binds by field, leaves that identifier out of the layout, evaluates item conditions and supplies field restoration and issue locations. [The example controls](../../apps/reference-angular/src/app/order-controls.ts) include a named swatch using a configured palette. The [owner](../../apps/reference-angular/src/app/order-demo.component.ts) applies accepted rows immediately, validates the document, explains hidden errors and guards save replies. It tracks column order separately from field changes.

The [metadata test](../../apps/reference-angular/test/order-columns.test.ts) compiles both variants of the definition. Adding decimalSeparator introduces a conditional enum, validation and a stable change path without a dedicated control, event handler or restore branch. The example supplies the typed fixture and the formatter that interprets the setting. The [browser checks](../../apps/reference-angular/e2e/order-columns.spec.ts) exercise that field in the extended version.

## Measuring the production example

Run `pnpm reference:bench:orders` with the workspace Playwright Chromium installed. The [script](../../scripts/benchmark-order-columns.mjs) builds via the workspace command and serves local production assets through intercepted requests. For manual inspection use `?orders&size=1000` or `?orders&size=1000&changes=off`. Both variants retain row comparison, ordering, validation and a full preview of five records. Only the aggregate getFormChanges query and its count are switched off. The measurement includes Angular, the application and rendering work through a layout read. It does not isolate the cost of the core.

Each variant opens three times. The clock runs from navigation start to a populated editor and all preview headers. Later intervals start at a trusted click or input and end at the expected DOM change with a forced layout read. They exclude automation between actions and do not measure display paint. After four warm-up switches, alternate Customer and Amount ten times. Append 23 characters to the Amount heading, discarding the first three timings. Switch ten more times with that edit outstanding, then move up and down ten times. The script checks the expected identities, values and preview and fails on browser errors. It samples used JavaScript heap after forced garbage collection on both sides of 40 additional switches.

## Local measurements

One run on macOS arm64, Node v22.23.1, Angular 22.0.6, Chromium 149.0.7827.55, headless at 1440 × 940. Timing columns give medians in milliseconds except the input p95 (nearest rank). Heap values are MiB after collection.

| Columns | Query |   Open | Clean switch | Dirty switch | Heading input | Input p95 |  Move | Heap before | Heap after |
| ------: | :---- | -----: | -----------: | -----------: | ------------: | --------: | ----: | ----------: | ---------: |
|      50 | off   |  67.30 |         8.65 |         8.50 |          6.40 |      6.80 |  8.55 |       10.03 |      10.26 |
|      50 | on    |  66.90 |         8.60 |         8.50 |          6.55 |      6.90 |  8.30 |       10.13 |      10.37 |
|     200 | on    |  81.20 |         8.95 |         8.90 |          6.10 |      6.50 | 10.70 |       10.92 |      11.14 |
|     200 | off   |  76.70 |         9.05 |         9.00 |          6.20 |      6.50 |  9.50 |       10.81 |      11.02 |
|    1000 | off   | 121.40 |        10.70 |        11.40 |         12.30 |     13.30 | 14.05 |       14.54 |      14.76 |
|    1000 | on    | 127.60 |        10.70 |        11.40 |         12.55 |     13.50 | 18.00 |       14.95 |      15.17 |

At 1,000 columns, turning on aggregate comparison coincided with +0.25 ms for median input and +3.95 ms for median moves. The two switch medians were unchanged. The heap grew by about 0.22 MiB over 40 switches in each 1,000-column variant. These short sequential samples include scheduling, layout, browser caches and instrumentation. They establish neither a leak nor long-run memory stability. Repeat before attributing a difference to the library. There is no comparison with rbTable or a production service. This pass did not exercise other browsers, assistive technology or real data.

## Verification and independent review

The workspace passed 2,399 tests in nine projects and 29 tooling checks. The Angular reference suite passed 53 Chromium cases, including 11 new ones. Three new unit tests cover metadata extension, immutable operations and save ordering. Type checking, ESLint, builds, reference boundaries and package checks passed. The builds still warn about side-effect imports, CommonJS Ajv and large chunks. The unchanged private 0.11.0-rc.1 ZIP has SHA-256 `1c0c56778ee4f5de57ff6d87323c81ea2818ce9de4077e08cd6ae310445c68e6`. The built core and Angular directories match all 172 and 192 files in the respective archives byte for byte.

The first independent review identified three issues. The preview now falls back to the field identifier for blank headings, limits sticky widths on small screens and compares scalar properties with Object.is so the row marker agrees with the aggregate report on signed zero. Browser regressions cover all three. Checks also caught key insertion order after restoration, visibility of the selected list entry on small screens and the catalog theme test loading the order template. The app now loads the component and providers together only for the order view. The complete independent pass after correction reported zero findings.

The benchmark initially stopped on whitespace surrounding the rendered heading in production. It now trims template whitespace before matching the exact expected heading on each keystroke and move. All six workloads completed with the corrected checks.
