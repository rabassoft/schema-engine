# Review 437 — Controlled editing and selection on develop

2026-12-31. [SPEC-070](../specs/070-input-selection.md), [ADR-084](../adrs/084-input-selection.md) and [PLAN-075](../plans/075-input-selection.md). Working tree over `1dbf942`. The [0.10.0 release](../releases/0.10.0.md#published-pair) remains the public baseline. Its documentation reached main in PR #57 at `0133c74`.

## Reproduction and corrections

The [consumer](434-rc7-integration.md) reported lost text selection and ten failures among 1,800 zero-pause cases. The new bank controls the order of the input, focus, application reply and render. On Angular 22.0.6 the first Chromium run failed 13 of 18 cases on the 0.10.0 implementation. For example, the returning text input held casa with [0, 4] selected. Confirmation painted casax and collapsed selection to [5, 5]. A backward range [1, 3] and caret [2, 2] also collapsed. A selected numeric input could display 5 with [0, 1] before the render and 12,5 with [4, 4] after it.

- The full form associates the renderer's dispatch target with the input it focused. A confirmed text replacement restores the caret or range if the same live input still has focus and the browser collapsed its selection. A different external text remains authoritative. Numeric resets can repaint synchronously. A later draft must take precedence.
- A selected row accepts a local value by identity before its renderer necessarily observes it. Discard must compare the next snapshot with that live value. Reset the transformed parse state before the last paint and keep the editing format while a native input catches up. Preserve the existing grouping behavior when explicitly discarding an already settled number. That explicit command can reposition the cursor during the call.
- Reuse the immutable addresses supplied by the presentation owner for dispatch and teardown. The initial prototype added 282 bytes over the internal selected-route limit. Keeping the full-form work in the full binding and removing duplicate address copies retained both limits.

## Independent review

The first pass exposed cross-field acknowledgement, blur before emission, empty text, grouped numeric input and selection during refusal. The second caught a newer draft after refusal, selection before discard and focus inside a shadow root. The third exposed deliberate cursor motion after discard and a second draft written before the accepted row painted. Each pass led to failing reproductions, corrections and a complete new review. The fourth independent code and test pass reported zero outstanding findings and independently ran all 54 cases in Chromium on Angular 22.0.6.

Repeated consumer tests then exposed a second timing window on immediate return before the first render. In one run on Angular 22.3.4, nine of 40 no-pause text cases failed. A native selected field could display the previous snapshot on blur, and a mapped full form could paint an intermediate value. Added same-turn input, blur, focus and selection checks for both bindings. Further independent review exposed the effect of shortening casax to casa or empty text temporarily. Losing the last character of a range and mistaking a prefix for a full selection both changed the next edit. The adapter now checks the temporary value, range, direction, focus and edit identity before reusing the original range. An intentional move takes precedence.

The independent reviewer checked the final adapter and selection cases with Angular 22.0.6 on Chromium. All 67 passed, plus 216 range combinations in both directions. After the wizard synchronization change, the final independent review of code, contracts, bank, documentation and ZIP found no outstanding issues. It checked the 43 ZIP entries and all 468 package files against both installed copies.

## Browser coverage

All 402 selection cases passed across Angular 22.0.6 and 22.3.4 (67 per engine and version). The new [selection cases](../../scripts/controlled-editing/selection.mjs) exercise real keyboard input and deterministic ordering of input, blur, focus, application reply and render. Chromium supplies the initial complete selection on keyboard return. Firefox and WebKit use explicit selection for the complete-range case because their keyboard conventions differ. Each engine also exercises caret, backwards range, pointer, Shadow DOM and immediate re-entry. On each version of Angular the retained Chromium bank passed 240 keyboard and 63 lifecycle cases. Six additional Chromium scripts passed 115 checks per version across keyboard and blur, navigation, decimals, ordering, wizard confirmation and refusal. The standalone Node bank in the ZIP passed all 10 tests per version.

During an intermediate concurrent run on Angular 22.0.6, the wizard test observed the pending signal before the button had repainted. It now checks the pending path immediately and waits for Angular stability before reading the button. The owner still withholds the reply until both the disabled state and the navigation refusal have been checked.

The retained consumer scripts passed 12 of 12 keyboard returns with a 400 ms reply and 48 of 48 rapid discards per Angular version in Chromium. A further 40 of 40 no-pause text returns passed per version across immediate and delayed replies. The retained pilot passed 89 of 89 in each disposable copy, with and without links. These are targeted reproductions. They do not cover the original 1,800-case workload in full, the entire latest template suite, production data, fresh per-key timing, a screen reader or Safari itself. WebKit is the Playwright engine. Remote replies for selected rows still require application ordering.

## Local delivery

The private tarballs carry `private: true`, no publish configuration and an exact Angular peer on the matching core. Core content outside the manifest matches 0.10.0 byte for byte. Angular changes six source files and their build products. The emitted full binding declaration now spells out its no-argument constructor and the existing inherited discard method. The string renderer declaration adds a private helper. No new public call, dependency, producer or release target.

| File                                            |   Bytes | SHA-256                                                            |
| ----------------------------------------------- | ------: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.1-rc.1.tgz         |  626423 | `b90d158b71a4bbf74b7ed2b66ab484b65ec1a69728921113f0aee3846164932f` |
| rabassoft-schema-engine-angular-0.10.1-rc.1.tgz |  279352 | `d489b3ef831b0777a3758b5030cf42bd78d6b467a9f3e3cc311ddbe165c03988` |
| schema-engine-0.10.1-rc.1.zip                   | 1008004 | `c17c2ae5c234da064dd8ea45633c4f713e135a0ca9e27ab69a9e03232cc00585` |

Both clean installations matched the archives file for file. The 43 ZIP entries matched their sources. Each installation used one core and passed strict Angular compilation, the installation and configuration probes and 370 bundled tests. The retained forms, alerts, signup, stock and pilot producer 12 definitions passed the CLI freshness check and regenerated byte for byte on both installations. The configured control probe exercised producer 13.

## Transfer

The five-route production model uses Angular 22.0.6 and gzip 9. The selected route measured 76,336 bytes without navigation and 78,099 with it, against the unchanged 76,350 and 78,117 limits. The product full form measured 163,665 bytes without navigation, up 737 from [review 435](435-final-010.md). The combined model measured 166,921, up 745.

Two disposable production builds of the retained rbTable pilot included the 7,286-byte definition. Restore measured 84,407 bytes against 85,000. Links with the issue list measured 86,340 against 87,000. These measurements do not establish the size of the latest template checkout.

## Workspace verification

Workspace tests passed (2,337 tests across nine projects plus 12 Node checks), as did builds, type checks, package smoke tests and isolated source rebuilds. The workspace checks use the normal project configuration with ignored local handoffs excluded from lint and formatting. An unfiltered lint attempt included historical files under the ignored `.release/` directory. All reported paths were in that directory. Use `pnpm lint --ignore-pattern '.release/**'` and `pnpm exec prettier --check . --ignore-path .gitignore --ignore-path .prettierignore`. The two archived 0.10.0 SHA-256 checks still pass. No commit, push or publication.
