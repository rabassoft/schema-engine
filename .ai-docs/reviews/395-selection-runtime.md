# Review 395 — M56 selected execution and RC.12

2026-12-29 on develop against b021a3c. [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.12.md).

## Scope and review

The first pass exposed a full-form dependency in option validation. An enclosing wizard required a step even when opening only one row. Moved step and async validation into full-only checks and added a regression exercising both factories. Shared control registration was separated from the reduced provider to preserve the standard graph. A zero producer revision was an invalid fixture for a stale artifact, so the stale case uses producer 10. Corrected type-only imports, test element types and README formatting.

The complete repeat produced zero open findings. Compared pre-split functions and methods with the two implementations using TypeScript syntax trees. All previous names remain represented. Reviewed the changed bodies for construction, update, snapshot, disposal and option validation, including listener order and wizard and async lifecycles. Checked the typed selection subset, both adapters, item target narrowing before strict collection application, external document confirmation, provider registration, issue fallback, packaging, entry maps and migration. No bypass of portable record validation or managed membership. All five definitions still use producer 11.

## Verification

- Workspace build and 1,992 tests. Angular 31, Standard 19 and React 9 Chromium journeys. The Angular initial size warning is 167.74 kB over budget, with the existing Ajv CommonJS warning. Standard retains its chunk warning.
- Frozen lock, types, package smoke, 11 CLI and inventory tests, 42 release tooling tests and 24 public-repository tests. Exact packed inventories and rebuilds from isolated sources. Both clean install bounds used Angular 22.0.6. A separate extraction of both tarballs with Angular 22.3.4 also passed strict ngc and all 264 ZIP tests.
- Double pack matched. Verified 37 core and 45 Angular sources against the tarballs. Checked the extracted ZIP, SHA-256, strict ngc, 264 tests and Chromium probes for consecutive edits, acceptance, JSON, hidden errors and wizard behavior. Five definitions matched RC.11 on check and regeneration, with 1,260 records. Matrices stayed at 43, 6 and 10 of 45.
- Isolated installed ESM, esbuild 0.28.1 and gzip level 9, measured 64,333 bytes for the selection loader and standard provider, 63,392 for the reduced provider. The definition separately measured 7,286 locally. The isolated bank excludes Angular.
- Five alternating runs per installed pair of the selected benchmark on Node 22.23.1. Median wall milliseconds per selected edit at 1, 30, 100 and 1,000 items were 0.175, 0.165, 0.184, 0.424 on RC.11 and 0.184, 0.175, 0.189, 0.428 on RC.12. Browser CPU with the actual controls remains an external check.

## Angular production model

Ran the single and five-route import sets with Angular 22.3.4 and Angular Forms included. Each static file counts once per route, gzip level 9. The union counts shared files once. Framework startup, app controls and the payload are outside this model. Reference CLI 22.0.6 also passed graph checks with warnings for unused external Angular imports.

| Five routes, bytes                         | Selected |   Forms | Alerts or signup | Product |   Union |
| ------------------------------------------ | -------: | ------: | ---------------: | ------: | ------: |
| RC.11                                      |   92,212 | 132,191 |          155,799 | 155,768 | 158,643 |
| RC.12 old loader                           |   96,084 | 117,472 |          159,571 | 159,547 | 162,474 |
| RC.12 selection                            |   77,274 | 117,187 |          158,732 | 158,706 | 161,617 |
| RC.12 reduced provider in selection        |   77,341 | 117,255 |          158,755 | 158,726 | 161,692 |
| RC.12 reduced provider in both item routes |   76,312 | 116,215 |          158,785 | 158,759 | 161,711 |

The single-route comparison with standard controls was 90,804 to 74,495. Start with the dedicated loader and keep both providers unchanged. Selection saves 14,938 in the five-route bank while the union grows 2,974. The projected integrated figure of 82,813 uses the prior measured 97,751 from the template. Confirm separately against 85,000 on that same machine with the real definition. No publication or changes to the pilot.

## Local SHA-256

```text
bddd2af02e4f0328f64b891b009abd21d30ed8b06ca99cb79e0f063346a549b5  rabassoft-schema-engine-0.5.0-rc.12.tgz
8762c1a07e041a1f944aab936c83677fe9c8167d9b81ce87181f5850338b5354  rabassoft-schema-engine-angular-0.5.0-rc.12.tgz
7b916803efbb2b5d7cfb04c63e58e17845226f4781aa28cdd1207b5733216bbb  schema-engine-0.5.0-rc.12.zip
```
