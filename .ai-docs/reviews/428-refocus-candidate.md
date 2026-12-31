# Review 428 — Private 0.10.0-rc.6

Develop at 16a17ee with local changes. [Review 427](427-controlled-editing.md) covers M68. This handoff keeps the [selected acceptance](../specs/053-item-acceptance.md), [ordering](../specs/064-ordered-numeric-input.md), [pending edits](../specs/065-pending-edits.md) and [editing checks](../specs/066-controlled-editing.md) contracts.

## RC.5 consumer report

The consumer cleared RC.5 at a2aaf81. Both tested Angular versions passed 293 packaged tests, 34 rejection checks, 16 close checks and 240 keyboard cases each. The pilot passed 89 cases with and without links. Angular 22.3.4 passed 270 template tests and 94 rbTable checks. Five producer 12 definitions matched. Typing cost was comparable to RC.3. The consumer repeated affected browser checks separately after a Chromium path failure. Of 282 historical checks, 204 were unavailable, 77 passed and one expected a superseded rule. These results apply to RC.5 only.

## Findings and changes

- The consumer reported an early read in the handoff's rejection.cjs. It now waits for Angular stability before refocusing and before the final comparison. Separate browser tests force a render between selecting and typing, without an intervening wait before refocusing.
- The initial M68 build also had a real lost selection. After rejection of 1, replacing the whole value with 8 could append it to the restored 5 and save 58. Independent review found the same risk on resuming a pending 57 and after explicit discard. Each new pair of regression tests failed before its respective correction.
- Synchronize the numeric frame locally across a changed buffer. Let Angular observe the intermediate model so an identical retry still emits. Finish the reset before a new selection. Keep the active draft on ordered echoes, and clear touch state on row reuse through the existing parser identity check. The core, public contracts, validation policy and producer numbers are unchanged.
- For G and H, the adapter README and handoff now recommend applying an accepted row locally by identity in itemChange before starting asynchronous persistence. The [owner example](../../scripts/controlled-editing/owner.mjs) ignores stale acknowledgements. Server ordering still belongs to the application. An intentionally delayed local echo is a compatibility stress case. Numeric refusal remains synchronous. Discarding abandoned work remains editor-wide, and pendingEdits covers only full-form numeric operations.

## Transfer

The five-route production model uses the unpacked private pair, Angular 22.0.6, the selection loader, item controls, changes and inspection. The model includes Angular Forms and excludes application code and definitions. The unchanged [transfer check](../../scripts/controlled-editing/transfer.mjs) accepted both readings.

| Gzip 9 bytes       |   RC.5 |   RC.6 | Change |
| ------------------ | -----: | -----: | -----: |
| Without navigation | 76,363 | 76,350 |    −13 |
| With navigation    | 78,140 | 78,117 |    −23 |

The consumer measured 84,429 bytes with Restore and 86,342 with links and the issue list on RC.5. Remeasure RC.6 with the definition and application against 85,000 and 87,000 bytes respectively. Integrated typing cost, other browsers, assistive technology and the full consumer suite remain unverified here.

## Private handoff

Two separate builds produced identical archives. All 450 source and distribution files match the workspace. Each local manifest is private and omits publishConfig. The Angular peer pins the exact core. Two ZIP assemblies matched and all 42 entries were checked after extraction. The retained RC.5 ZIP and archives still match [review 426](426-numeric-rejection.md).

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0-rc.6.tgz         | `dde8deebf51609c06466f96fa6fd0b6a148a00565ca34600f0a40835ba512e4f` |
| rabassoft-schema-engine-angular-0.10.0-rc.6.tgz | `ab370d078a5c218dea5b5f195382ee8f251f43846911e31d438657817d960789` |
| schema-engine-0.10.0-rc.6.zip                   | `b4a9e8ffc770e7b0d4918578c9239d3dafb8d0b0df352aa8dc192ca46d1b26d0` |

## Verification

- Node 22.23.1. Clean, strict peer installation of each private pair with one shared core. Angular 22.0.6 and 22.3.4 each passed strict ngc, both probes, the stock check, 309 candidate tests, 293 RC.5 tests and 120 additional consumer checks from four suites including the 28 RC.5 checks. The five producer 12 definitions passed CLI checks and byte comparisons with both installations. The configured definition uses 13.
- On both versions, each installation passed 10 packaged Node checks, 240 keyboard scenarios and 24 lifecycle scenarios in Chromium. The six other browser scripts passed. The ten rejection checks passed three more consecutive runs per version. A separate instrumented probe ran 28 immediate refocus attempts per version and recorded no mismatch between the first read, final read and stored 8.
- H reproduced in the RC.5 comparison on Angular 22.0.6. All 32 delayed transformed bursts failed under 16 ms synchronous work per character and a 20 ms echo. The corrected pair passed all 32 on each version and the consumer's broader 96-case burst matrix on each. The new browser cases check integer and decimal input, the next keystroke, stored values and blur. These stress runs do not establish an ordering guarantee for external writes.
- A temporary consumer copy based on 1bdb8dc with its existing numeric input patch passed 270 unit tests on Angular 22.3.4. The product form spec matched the original. No consumer repository edits.
- The workspace passed 2,257 tests including 500 Angular tests, 12 fast checks and 31 Chromium reference tests. Type checks, builds, package smoke, 11 artifact checks, isolated source rebuilds and lint passed. Lint excluded historical extractions in the ignored release directory. The reference build still warns about initial size, the Ajv CommonJS dependency and a bare Angular core import skipped during bundling.
- Repeated the documented setup from separate ZIP extractions with npm and local test dependencies. Both passed the installation check, probes, strict compilation, 309 tests and rejection.cjs. Angular 22.3.4 also repeated the packaged Node and browser matrix from this clean installation. The local npm cache initially lacked the Playwright core archive. Installing the pinned tooling completed the run.

## Independent review

After correcting the pending-value and discard variants, the independent reviewer repeated the full implementation review, then reviewed the complete handoff. The final pass covered the adapter, tests, documentation, recorded checks, private manifests, package contents, transfer results, original RC.5 and delivered ZIP. Zero findings and no unresolved change requests.
