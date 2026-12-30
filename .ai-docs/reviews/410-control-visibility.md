# Review 410 — M61 effective visibility and selected transfer

2026-12-30 on develop at a21f03d with local changes under [PLAN-063](../plans/063-control-visibility.md), [SPEC-059](../specs/059-control-visibility.md) and [ADR-073](../adrs/073-control-visibility.md). See [Review 409](409-m60-integration.md) for the consumer's M60 results and prototype.

## Decisions and regression evidence

- The two selected-editor regressions failed before the new signal existed. Both Angular entries now read the projected field, including ancestor conditions. The tests exercise an externally refreshed row, a reorder, a selection change, a visible disabled control and a hidden dirty match. A full-form test keeps the same mounted frame through a conditional section change and checks that validation survives it. Owner updates restore the owner's issue visibility policy. The template owns filtering, focus and issue navigation. Test doubles must add the new signal.
- The selected session already admits only set and remove of individual values. It now shares strict parsing, definition and identity checks, preconditions and immutable writes with the general dispatcher without importing structural list edits. The latter supplies both the parser and the application logic for insertion, deletion and moves. The full form provides one text projector shared by fields, list views and the wizard. Selected editors keep field projection without the full-form text methods.
- Definition checks for wizards and discriminated objects remain in the portable loader. Removing them could admit malformed inputs. Keep producer 12 and Angular Forms. Instead, share descriptor reads and project diagnostic parameters from an explicit list. A temporary comparison against the extracted RC.1 functions matched 675 synthetic diagnostic outputs across runtime options, root and collection operations, including property order, aliases, optional details, false, zero, explicit undefined and literal incompatibility. Both measurement scripts check the selected graph for accidental full-form imports.
- M60 still reports the first encountered failure. A new test and the installed probe exercise two malformed documents. Validate the draft independently and retain the application comparator for key-by-key merges.

## Transfer measurements

Compare the two extracted private pairs in the same workspace with Node 22.23.1. Run `node scripts/measure-selected-editor.mjs <pair>` and `node scripts/measure-selection-routes.mjs <pair>` with the latter repeated with `--changes`. Each directory contains core and angular extracted without the package prefix. Values are cold gzip level 9 bytes for the selection loader, excluding application code and definition. Angular 22.0.6 includes Forms. esbuild 0.28.1 externalizes Angular. The split build has five routes and the combined figure counts shared chunks once.

| Model                               |    RC.1 |    RC.2 | Saved | RC.1 with query | RC.2 with query | Saved with query |
| ----------------------------------- | ------: | ------: | ----: | --------------: | --------------: | ---------------: |
| esbuild                             |  64,486 |  62,530 | 1,956 |          65,298 |          63,333 |            1,965 |
| Angular selected only, regular      |  76,224 |  74,081 | 2,143 |          76,968 |          74,853 |            2,115 |
| Angular selected only, light        |  74,813 |  72,690 | 2,123 |          75,582 |          73,445 |            2,137 |
| Split, regular providers            |  78,535 |  76,444 | 2,091 |          79,354 |          77,186 |            2,168 |
| Split, light selected provider only |  78,606 |  76,516 | 2,090 |          79,426 |          77,260 |            2,166 |
| Split, both light providers         |  77,656 |  75,549 | 2,107 |          78,461 |          76,323 |            2,138 |
| Combined, regular providers         | 162,758 | 161,961 |   797 |         163,623 |         162,709 |              914 |

In the split regular build without the query, forms went from 118,454 to 116,295, alerts and signup from 159,725 to 158,935 each and product from 159,699 to 158,908. With the query they went from 119,274 to 117,036, 160,570 to 159,665 each and 160,543 to 159,638. The compiler stays out of the selected route. The real rbTable delta, total below 85,000 bytes with the definition, filter and report, actual focus behavior and per-key cost still need consumer measurements.

## Private handoff

The two final packs match byte for byte. Temporary copies use private manifests without publishConfig and an exact Angular peer on core 0.7.0-rc.2. Workspace versions remain 0.6.0. The earlier 0.6.0 and 0.7.0-rc.1 deliveries retain their checksums. No registry change, external delivery, template edit, commit or push.

| File                                           |  Bytes | SHA-256                                                            |
| ---------------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.7.0-rc.2.tgz         | 610422 | `e2e53b6063a0352de1c6d36bd03f550c80235495a9d71748c2621d97930bf6dd` |
| rabassoft-schema-engine-angular-0.7.0-rc.2.tgz | 245962 | `dd25fc070eba790689248fb64e9bda05891582d80b64399bcb735d2b6235f043` |
| schema-engine-0.7.0-rc.2.zip                   | 884534 | `58c6d771fab48f6beaa25714124a0c0277566daad73b571fa9fd5916cb648c16` |

Both fresh offline strict-peer installations from the final ZIP, Angular 22.0.6 and 22.3.4, resolved one core each. Both passed the installation verifier and negative version check, probe, strict template builds, 77 archive tests, a 320-test regression run and 60 Chromium repetitions of four consecutive inputs. The suites overlap. CLI checks and byte comparisons preserved all five producer-12 outputs with 781, 154, 134, 98 and 93 records.

## Verification and independent review

The first independent code pass found no defects. The workspace passed builds, types, 2,057 tests, package checks, isolated source builds, artifact inventories and 59 Chromium checks (31 Angular, 19 Standard and nine React). Lint flagged an unsafe array spread after Array.isArray narrowing. The explicit readonly unknown array type removed that warning. Only the TypeScript source and its source map changed in the packed tree. Lint, workflow checks, 59 release tooling tests, reference boundaries and snippets passed. The packages, ZIP and measurements were rebuilt and checked again. Reference Angular still reports an initial budget warning of 162.68 kB, bare imports and Ajv CommonJS. Standard retains a chunk warning.

## Additional checks and closure

A separate selected-session probe passed 16 checks of dirty field visibility after owner refresh and reorder, with a root condition on the section or the collection, using both compiled and reloaded definitions.

The synthetic ZIP benchmark compared the same single label change on the two extracted core packages. One exploratory RC.2 run during browser checks reached 5.46 ms for 1,000 detached rows. After the builds and browser checks, six runs per candidate alternated the starting version by pair. Each run used 20 warmups and the median of 60 queries. Medians of the six results in milliseconds follow.

|  Rows | RC.1 shared | RC.2 shared | RC.1 detached | RC.2 detached |
| ----: | ----------: | ----------: | ------------: | ------------: |
|    50 |       0.217 |       0.221 |         0.204 |         0.250 |
| 1,000 |       3.455 |       3.544 |         4.599 |         4.589 |

The six RC.2 medians for detached 1,000-row inputs ranged from 4.245 to 5.024 ms. The aggregate meets the 5 ms target with limited headroom. It is not a per-run guarantee or an integrated measurement.

The complete independent pass on the final candidate reviewed all code, contracts, regressions, documentation, measurements and the private archives. It closed with zero findings and zero outstanding requests. The repeated workspace suite including all three Chromium runs passed. The owner retains the ZIP and message locally.
