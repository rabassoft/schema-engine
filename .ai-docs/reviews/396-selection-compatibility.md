# Review 396 — M56 selection compatibility and RC.13

2026-12-29 on develop against b021a3c. Scope covers [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md). RC.12 was reviewed internally. Compare RC.13 directly with RC.11.

## Corrections and regression evidence

Before editing the implementation, both root entry tests failed with INVALID_WIZARD_STATE while the item entry worked. The declaration fixture reported TS2883 for both inferred exports, TS2341 on protected access and three unused negative type assertions. The root wizard limitation also affected RC.11.

- Bind both Angular item entry points to SelectedForm. The selected editor receives a row projection and has no step to supply. Exercise a real input event, the emitted row and diagnostics for standard, reduced and native controls inside a wizard. The full form continues to own navigation and asynchronous validation.
- Export CreateSelectionRuntimeResult from /selection so inferred wrappers can emit portable declarations. Exercise the generated declarations through the public package entry with TypeScript 6.0.2.
- Preserve the protected runtime reference and the full form type for SchemaFormDirective subclasses. Use a declaration without initializing the field again.
- Exclude wizard state, asynchronous validators and wizard confirmations with explicit negative properties on selected options and updates. An omitted key alone permits variables with extra properties. Keep runtime checks for JavaScript. Use SelectionRuntimeOptions when declaring a wrapper instead of the broad full form options.
- Remove the obsolete script instructions and the RC.11 installation directive from the new handoff. Retain the RC.11 measurement baseline.

## Full repeat

The complete follow-up review found zero outstanding issues in scope. Rechecked the runtime split against the committed implementation, full and projected admission, validation and wizard hooks, snapshot updates, disposal, identity and strict operation checks, provider registration, issue fallback, synchronous confirmation, declaration emit, export lists and migration. All prior method names are represented. The selected graph excludes the general dispatcher, full runtime and wizard views. Reviewed the ZIP after extraction and reproduced the included graph outputs. No template changes, publication or commit.

- Frozen lock check, workspace build, types, lint, package smoke and 1,995 workspace tests. Chromium passed 31 Angular, 19 Standard and 9 React journeys. Angular reports 167.71 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk warning.
- 11 CLI and inventory tests, 42 release tooling tests, 24 public repository tests and reference boundaries. Two identical packs, 37 core and 45 Angular sources compared with the workspace, frozen source reconstruction, clean installs with Angular 22.0.6 and rejection of core 0.4.1.
- SHA-256, strict ngc, declaration emit and 267 ZIP tests on each of Angular 22.0.6 and 22.3.4. Installed Chromium checks covered consecutive edits, rejected edits, JSON, hidden issues and wizard state. Five producer 11 definitions matched RC.11 on check and byte comparison (1,260 records). Matrices stayed at 43, 6 and 10 of 45.
- Five alternating Node 22.23.1 runs per pair at 1, 30, 100 and 1,000 items. Median wall milliseconds per selected edit were 0.181, 0.172, 0.189, 0.426 for RC.11 and 0.167, 0.172, 0.185, 0.437 for RC.13. Real browser latency remains an integration check.

## Production model

Installed isolated ESM on esbuild 0.28.1 measured 64,334 gzip bytes with the standard provider and 63,394 reduced, excluding Angular. Angular 22.3.4 production including Angular Forms, gzip level 9 per static file, gave 90,804 to 74,495 for a single route. The five-route measurements below exclude application code, shared framework startup and the definition.

| Bytes                                      | Selected |   Forms | Alerts or signup | Product |   Union |
| ------------------------------------------ | -------: | ------: | ---------------: | ------: | ------: |
| RC.11                                      |   92,212 | 132,191 |          155,799 | 155,768 | 158,643 |
| RC.13 old loader                           |   96,084 | 117,472 |          159,565 | 159,541 | 162,464 |
| RC.13 selection                            |   77,274 | 117,187 |          158,731 | 158,705 | 161,618 |
| RC.13 reduced provider in selection        |   77,341 | 117,255 |          158,752 | 158,725 | 161,689 |
| RC.13 reduced provider in both item routes |   76,312 | 116,215 |          158,782 | 158,756 | 161,706 |

Changing the loader alone saves 14,938 bytes on the selected route. The union increases by 2,975. Subtracting that route saving from the external 97,751-byte RC.11 reference gives a projection of 82,813. Only the integrated cold rbTable route can establish compliance with 85,000.

## Local SHA-256

```text
757ffedb7f68d5dd4373490d154d8e123e1d3ab7cbda1d4bd4612560ccfe8a8e  rabassoft-schema-engine-0.5.0-rc.13.tgz
438737ccaf5bc9683d4ce5bbced3c5574aeebe9688c809fa818906731a88decc  rabassoft-schema-engine-angular-0.5.0-rc.13.tgz
a969ac56ff87ffa3bca4586f1604137af5421a6d18afa5c588f0fdc0d63fbe99  schema-engine-0.5.0-rc.13.zip
```
