# Review 421 — Separate local input and control candidates

2026-12-30 on develop at e472944 with uncommitted changes. The 0.8.0 documentation reached develop via [PR 52](https://github.com/rabassoft/schema-engine/pull/52). [PR 53](https://github.com/rabassoft/schema-engine/pull/53) was open at the time of this review after [CI 52820183056](https://github.com/rabassoft/schema-engine/actions/runs/52820183056). Neither private milestone is in that PR. No npm changes.

## Handoffs

[PLAN-065](../plans/065-input-validation.md) produced 0.9.0-rc.1 before [PLAN-066](../plans/066-control-config.md) added metadata in 0.9.0-rc.2. Each ZIP contains the paired private archives, SHA256SUMS, instructions, a message for the reviewer, probes and regression tests. Each manifest is private, with no publishConfig. The Angular archive requires the matching core. Source manifests and the protected target remain on 0.8.0.

| Candidate | File    | SHA-256                                                            |
| --------- | ------- | ------------------------------------------------------------------ |
| rc.1      | core    | `442586e559ab6218debc951660fe2b7b4aa45babc0ef3bf4e1cc19d0b9d2f205` |
| rc.1      | Angular | `2453db5b1b7ad3f675c79f7b9dec3aac903894d03fb7052f99f6e2bbcc036046` |
| rc.1      | ZIP     | `ac778854e480600be375f5c3a0163d9943818f7ea571a45a0cba52949ade51a6` |
| rc.2      | core    | `0df5619fd5662b2f3da49a8ffccd1d4450263f194c7c3a92321f63d4ef2b3329` |
| rc.2      | Angular | `655fa32870c41040ac4823f2acaff7cbfce7bad3838dc0e2eca3c7a5e29cab2d` |
| rc.2      | ZIP     | `ba44e78b48d5bfa1ee6c4617731d0402fc9767ca115397efc68edaf30d9a9c01` |

## Tests

- Both local packs reproduced byte for byte per candidate. Two ZIP builds matched per candidate. Strict peer installations with Angular 22.0.6 and 22.3.4 resolved one core and passed strict template compilation. On each version 124 ZIP tests passed for rc.1 and 131 for rc.2, plus a separate overlapping suite of 321 per candidate.
- Chromium exercised seven Spanish input sequences with keyboard and blur, including decimals with the wrong separator, incomplete numbers, invalid letters and valid decimal comma. Both versions also passed 60 repetitions of four consecutive inputs per candidate. TestBed covers mapped transformed values, native controls, equal replacements, sibling edits, wizard guards and row identity.
- Five existing CLI artifacts passed check and byte comparisons with 781, 154, 134, 98 and 93 records on both candidates and Angular versions. The 0.8.0 loader accepted plain producer 12 and reported producer-mismatch for both a control-only and a presentation-only producer 13 artifact. Tampering, nested metadata, frozen copies, missing control fallback and section and panel rendering have regression coverage.
- The combined workspace passed type checks, 2,115 tests, lint, packaging, inventory and isolated source rebuilds. The Angular reference still warns about initial size, ignored imports and Ajv. Standard retains a chunk warning.

## Transfer

Gzip level 9 on extracted packages. The production route runs `scripts/measure-selection-routes.mjs --changes --inspect` on Angular 22.0.6 with the selection loader and item providers across five routes. The [0.8.0 reference](419-m62-final-pair.md) uses the same model. The isolated JS result uses `scripts/measure-selected-editor.mjs`, selection-basic, with Angular external.

| Measurement in bytes                   |  0.8.0 |   rc.1 |   rc.2 |
| -------------------------------------- | -----: | -----: | -----: |
| Selected route including Angular Forms | 76,278 | 76,876 | 77,029 |
| Change from previous column            |        |   +598 |   +153 |
| Isolated JS                            | 60,716 | 61,320 | 61,456 |

Application code and definitions are excluded. Compare the integrated pilot with the owner's 84,207-byte baseline and 85,000-byte target on the same consumer machine. Local deltas cannot certify that target. The pilot with Restore was unavailable here. No template changes.

## Review

The regression pass corrected the wizard fixture, strict compilation of the transformed test component, invalid control member paths and legacy serialization of unstamped configured definitions. M64 moved full-form actions and positional lookups out of the selected entry. An import guard exercises this boundary without relaxing integrity checks.

The repeated local review covered both complete plans, the code and regression fixtures, UI and artifact paths, the full and selected dispatch split, documentation, measured imports, and both extracted pairs. All 31 Angular reference browser tests passed. The documentation check initially required explicit accepted versions in the onboarding index. After that correction the full pass found no outstanding implementation or documentation requests. Consumer integration and integrated size remain separate checks.
