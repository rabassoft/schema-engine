# Review 460 — M88 order property sources

2027-01-01. Local develop over `028decb`. [SPEC-086](../specs/086-order-sources.md), [ADR-100](../adrs/100-order-sources.md) and [PLAN-091](../plans/091-order-sources.md).

## Result

In [Order columns](../../README.md), choose Group on Amount → Width and customize the inherited 158. The table still looks the same. The change summary counts one field, the row is marked, Modified and Own include Width, and saving is available. Send a snapshot, switch defaults and accept the reply. The width stays at 158. Currency and Decimals follow the new parent values. Undo now shows the group width of 190 and Restore returns to the saved role width of 158.

The [resolver](../../apps/reference-angular/src/app/order-sources.ts) indexes contributions by column identity and exact path. It overlays scalar leaves on the current parents and shares unaffected inherited rows. The [owner](../../apps/reference-angular/src/app/order-demo.component.ts) retains only role overrides and column order in history and simulated requests. It projects the saved and current role separately against the same parents. The form still validates and compares effective documents. A separate comparison counts changes in ownership even when those documents are identical. A temporary missing required value is a validation error. Only removing the entry restores inheritance.

## Regression and independent review

The initial browser test could not find a source on M87. The [unit cases](../../apps/reference-angular/test/order-sources.test.ts) exercise presence, immutability, new metadata, nested siblings, a smaller document and reordering. The [browser cases](../../apps/reference-angular/e2e/order-sources.spec.ts) cover equal values, focus, history, pending replies, reset, drafts, hidden errors, comparison off, stale events, both themes and narrow screens.

- The first independent review identified five problems. Returning to the original input after undoing a saved customization could create an unwanted role value. Restoring ownership alone could ignore a malformed draft. A reply followed immediately by Restore and another edit could apply the old baseline. A hard-coded list excluded new leaves. The inspector obscured signed zero and literal strings. Four browser cases reproduced the UI defects before correction. Writes now use metadata and a new test adds a nested suffix. The specification clarifies when typing back to an inherited value cancels an unsaved contribution.
- The second review found that an old button could clear an invalid property after a condition hid it. The regression test initially observed Save enabled. The frame now verifies visibility, filter membership or retention, enabled state and selection before acting. A source-only restore requires equal effective values. The third complete independent technical pass reported zero findings and no unresolved requests.
- In the existing keyboard test, extra rows placed Width below the viewport. Chromium scrolled on Home and the draft became 01584 instead of 0148. A layout comparison with M87 isolated the extra height. Placing the source beside each control restored the original editing behavior in three consecutive targeted runs. The test itself is unchanged.

The final independent review of the full change, contracts, documentation and evidence reported zero findings and no unresolved requests. The reviewer matched the 36 measurements to four logs, checked the measured build, test counts and all three candidate hashes without repeating the suites or benchmarks. Documentation, link, formatting, public tree and diff checks passed.

## Production measurements

Build each revision separately with `pnpm reference:build`. Retain each production browser directory and alternate M87 and M88 using `node scripts/benchmark-order-columns.mjs <browser-directory> --history`. The unmodified [M82 workload](450-order-interaction.md#reproduce) checks all picker entries, five complete preview rows, heading edits, moves, clean and dirty selection and history. Each size uses 20 measured keys after three warmups and ten moves per run. Aggregate comparison and validation remain enabled.

Chromium 149.0.7827.55 on macOS arm64 with Node 22.23.1 and Angular 22.0.6. Times in milliseconds for two alternating runs per build, including the layout check. The p95 is the nearest rank within a run. Other suites had finished.

| Columns | Version |  Median key |   Key p95 | Median move |
| ------: | :------ | ----------: | --------: | ----------: |
|      50 | M87     |  1.1 / 0.95 | 1.3 / 1.2 |  1.3 / 1.35 |
|      50 | M88     |   1.1 / 1.1 | 1.4 / 1.6 |   1.4 / 1.4 |
|     200 | M87     |  1.9 / 1.85 | 2.6 / 2.4 |   2.2 / 2.1 |
|     200 | M88     |  2.05 / 2.1 | 2.4 / 2.5 |  2.4 / 2.35 |
|    1000 | M87     | 5.75 / 6.15 | 7.1 / 7.3 |  6.8 / 7.55 |
|    1000 | M88     |     6 / 6.2 | 7.2 / 6.7 |  7.55 / 7.6 |

Both M88 runs at 1,000 columns met all three limits of 10 ms median per key, 13 ms p95 per key and 15 ms median per move. The default editor has the source buttons and collapsed source details. This measures heading edits and moves. It does not measure a large set of simultaneous overrides or expanded details. Two runs per version give limited evidence about small differences.

## Verification and limits

Workspace builds, strict types, 2,472 unit tests across nine projects (146 in the Angular example), 10 candidate and 21 controlled editing checks, package smoke checks and isolated offline source rebuilds passed. Existing build warnings include CommonJS Ajv, ignored side-effect imports and chunk sizes. The full Angular reference suite passed 103 scenarios in Chromium, including ten new ones. Lint, import boundaries, 12 generated snippets, 25 public repository tests and 72 release tooling tests passed.

A focused production exercise with 1,000 columns passed in Chromium 149.0.7827.55, Firefox 151.0 and WebKit 26.5. It covered a same-value pin, changing parents while saving, Undo, Restore, filtering, navigating from the last column to a hidden issue, draft retention and an independent edit. The private candidate ZIP and both archives matched [review 456](456-wizard-refusals.md#candidate-identity). There is no package source diff from `7022193`.

Only the private Angular example, tests and documentation change. There is no service, authorization integration, user layer, public inheritance API or command for removing a previously saved override. This synthetic exercise does not certify Safari, hardware input methods, screen readers or consumer bundle weight. No commit, push or publication.
