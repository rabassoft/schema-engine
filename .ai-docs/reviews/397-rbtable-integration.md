# Review 397 — M56 integration in rb-template

2026-12-29. The RC.13 template comparison completes the external check in [PLAN-058](../plans/058-selection-runtime.md) and [SPEC-054](../specs/054-selection-runtime.md). See [Review 396](396-selection-compatibility.md) for the local builds and [migration](../releases/0.5.0-rc.13.md) for the import change.

## Decision

Use `loadFormDefinition` from `@rabassoft/schema-engine/selection` with `provideSchemaControls` and `SchemaItemDirective` from `@rabassoft/schema-engine-angular/item`. Changing one import in the pilot's panel reduced the integrated editor from 97,751 to **81,799 bytes** (−15,952, or 16.32%). This clears the 85,000-byte budget by 3,201 bytes and the 83,000-byte engineering aim by 1,201 bytes. The local five-route import model measured 77,274 bytes and projected 82,813 integrated. The external result supersedes that projection.

## What was measured

The integrator compared production builds on the same machine in cold Chromium sessions with gzip level 9 per file. The editor budget counts the files unique to the editor relative to the JSON Forms route, including the definition and the application's panel and controls. The direct route also includes shared application files, excluding startup. The union counts each file once across the five routes.

| Editor variant                              | Full demo | rbTable alone |
| ------------------------------------------- | --------: | ------------: |
| RC.11                                       |    97,751 |        95,943 |
| RC.13 with the previous loader              |   100,478 |        79,530 |
| RC.13 with /selection and standard controls |    81,799 |        79,422 |
| Reduced provider in rbTable                 |    81,834 |        78,159 |
| Reduced provider in both item editors       |    80,925 |             — |

The optional provider adds 35 bytes when changed only in rbTable. Using it in both editors saves 874 bytes and requires custom renderers for tabs and accordions. Keep the standard provider for the mixed application.

| Editor files                      |  RC.11 | RC.13 with /selection |
| --------------------------------- | -----: | --------------------: |
| Engine, adapter and Angular Forms | 88,205 |                72,254 |
| Table definition                  |  7,303 |                 7,303 |
| Panel and registration            |  1,630 |                 1,628 |
| Text counter                      |    613 |                   614 |

The four measured builds keep the compiler out of the selected route. In the mixed demo the old loader retains runtime.js, operations.js and child-collection-operation.js. Switching loaders removes all three. The graph retains selection-runtime.js, collection-operation.js and nested-definition.js. Startup changed by about 15 bytes. The first edit triggered no additional download.

## Navigation costs in the full demo

| Gzip bytes excluding startup |   RC.11 | RC.13 with /selection |  Change |
| ---------------------------- | ------: | --------------------: | ------: |
| Five routes, unique files    | 340,512 |               342,787 |  +2,275 |
| rbTable direct               | 242,407 |               226,498 | −15,909 |
| Forms direct                 | 259,741 |               243,843 | −15,898 |
| Alerts direct                | 276,175 |               278,443 |  +2,268 |
| Signup direct                | 271,047 |               273,307 |  +2,260 |
| Product direct               | 218,490 |               220,753 |  +2,263 |
| Alerts after rbTable         |  85,197 |               103,380 | +18,183 |
| Signup after rbTable         |  80,069 |                98,244 | +18,175 |
| Product after rbTable        |  69,034 |                87,214 | +18,180 |
| Forms after rbTable          |  52,964 |                52,982 |     +18 |

The first full form after rbTable now loads the general runtime. Each transition above starts from rbTable. Adding the three transition deltas would count shared downloads repeatedly. For example, visiting rbTable then Alerts costs 329,878 bytes on RC.13 versus 327,604 on RC.11. The five-route increase is 0.67%.

The separate stock column editor dropped from 123,822 to 107,008 bytes relative to its listing. Its template needs the selection import, the matching TypeScript path alias and strict schema policy with structured values. The supplied patch was reviewed without applying it.

## Integrity and latency

The external report confirms the 267 ZIP tests, strict Angular compilation, declaration emit, five byte-identical producer 11 definitions, rejection of RC.6 artifacts and 8,816 additional combinations. It records 420 rejection checks each with and without a wizard, 34 native checks in each configuration, 338 null and empty-value checks plus 184 via /item, and 120 four-keystroke sequences without loss across Angular 22.0.6 and 22.3.4. Browser checks passed for rbTable (51), forms, alerts and signup (42 combined), stock (21) and the reduced provider (45).

Median scripting time per rbTable edit moved from 4.91 to 4.87 ms and local time to display from 494 to 490 ms over eleven runs. Alerts with 100 conditions remained at 10.1 ms per keystroke and core at 0.97 ms. Local timings used an unrestricted connection and do not estimate download latency on slower networks.

## Evidence and scope

The supplied archive `peso-rbtable-rc13.zip` has SHA-256 `2b1f95b3f06adb3039a54c0e801126512b3824b0ad0a9658cb3a3175abb788bf`. The repository review recalculated both editor totals and direct rbTable costs from the file CSVs, checked static imports in all four build statistics files, and inspected the method and stock patch. Final compressed sizes come from the file measurements. Module removal estimates are marginal and cannot be summed. Browser outcomes, timings and the other navigation totals come from the integrator's run.

The local repeat passed the build, type checks, 1,995 workspace tests, package tests and lint. Both rebuilt tarballs matched the SHA-256 values in Review 396. The complete review of the integration evidence and migration guidance found no outstanding M56 issues. The candidate remains local. Recheck the definitive pair, installation, checksums, consumer suite, clean example and integrated size before any release decision.
