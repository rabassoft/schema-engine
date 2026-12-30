# Review 422 — Field location and optional Angular navigation

2026-12-30 on develop at 814ac3f with local M65 changes. [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md) and [PLAN-067](../plans/067-field-navigation.md) preceded implementation.

## Private candidate

0.10.0-rc.1 includes M63 and M64. Both earlier ZIPs retain their [review 421](421-private-input-controls.md) digests. Source versions and the protected target remain on 0.8.0. Separate packaging in temporary directories set private manifests, removed publishConfig and pinned the Angular peer to the exact candidate. Two builds of the archives matched byte for byte. Two ZIP assemblies also matched. The ZIP includes the archives, SHA256SUMS, instructions, a reviewer brief, probes, regression tests and Chromium scripts.

| File    | SHA-256                                                            |
| ------- | ------------------------------------------------------------------ |
| core    | `1810769a62d2c8379e1f4e36c35f573918c94356dbfe28428ed7f413b0f8fea2` |
| Angular | `5b5bf4a0674231b3eece1d96e78a171c8eafba9fd35dd0f076b73c05b54cc0c1` |
| ZIP     | `b9bdbf4ef3f46d60692dfdd9ab91691358247844dda0d9a9a5cc7be067d45a3b` |

## Independent review and regressions

1. An unresolved prepare callback delayed cancellation, a blur handler could switch the row during focus, and malformed JS arguments could resolve a string index or positional navigation target. Added abort-aware preparation, lifetime checks, selection cancellation, input guards and tests. Extended coverage to compact sections, grid cells and literal keys.
2. The second full pass detected a transient focus event on the replacement row and a newer request losing to the aborting caller. Finish blur before focus, recheck after rendering and reserve the request before aborting its predecessor. An additional regression covers aria-disabled changing on blur.
3. The next complete independent pass found zero outstanding issues. TestBed confirmed that the replacement row received zero focus events and remained untouched. The most recent request won even when started from an abort callback.

The package smoke tests initially expected the earlier exports. They now verify locateField on all three core entries and revealField on both Angular entries. The Chromium fixture now supplies the required validation issue parameters.

The full workspace passed 2,136 tests, including 21 new location and navigation cases. Type checks, lint, builds, package smoke, inventory, isolated source rebuilds and 31 Chromium reference cases passed. The documentation checker required the standard SPEC heading delimiter. The Angular reference retains initial bundle, bare import and Ajv warnings. Standard retains a chunk size warning.

The final independent review after the smoke test and documentation updates repeated the full scope and found zero issues or outstanding requests. It confirmed the inventory, both smoke tests, all 450 packaged source and dist files against the workspace, the ZIP contents, digests and recorded test results.

## Extracted ZIP

On each of Angular 22.0.6 and 22.3.4, strict peers resolved one core, strict compilation passed, 152 tests from the handoff and 321 overlapping regression tests passed. The installed CLI checked and reproduced five producer 12 definitions with 781, 154, 134, 98 and 93 records. The configuration probe checked producers 12 and 13. Chromium passed 60 four-input sequences, seven keyboard and blur cases, and two navigation cases through nested tabs and an accordion. The keyboard link to a validation issue opened and scrolled to its field. Returning to a parse error preserved its invalid text without an edit.

## Transfer

The five-route production model uses Angular 22.0.6, gzip level 9 and the selection loader with provideSchemaItemControls on both routes. Run scripts/measure-selection-routes.mjs against extracted packages with --changes --inspect and again with --navigate. The selected route includes Angular Forms and excludes application code and definitions.

| Selected route | Gzip bytes | Delta from M64 |
| -------------- | ---------: | -------------: |
| M64            |     77,029 |              0 |
| M65 unused     |     77,165 |           +136 |
| M65 imported   |     78,866 |         +1,837 |

Importing the helpers adds 1,701 bytes relative to the unused M65 route. The separate selection-basic measurement with Angular external and navigation unused is 61,331 bytes versus 61,456 in M64. The compiler stays out of that route. Only a fresh integrated measurement with the definition, filter, counter, explanation and Restore can determine whether rbTable fits in 85,000 bytes. Application panels must keep their outlets mounted and cooperate when opening. Other browser engines and assistive technology remain unverified.
