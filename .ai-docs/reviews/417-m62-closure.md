# Review 417 — M62 closure and private 0.8.0-rc.2

The owner approved a local closure on develop at fa53216 after the [RC.1 integration report](416-m62-integration.md). [SPEC-060 v0.1.1](../specs/060-field-inspection.md), [ADR-074 revision 1](../adrs/074-field-inspection.md) and [PLAN-064 revision 1](../plans/064-field-inspection.md) precede the change. The published 0.7.0 pair, release configuration, source versions, producer 12 and template stay unchanged.

## Decisions and independent review

Both item adapters keep the polite list until the owner explicitly delegates it through `issueSummary: 'application'`. Host rendering must include every unrepresented issue, even a row error without a field. Switching mode keeps the control, focus, invalid state and reactive signals. Both core subpaths re-export FormRuntimeSnapshot as a type. The initial focused failures covered summary duplication, missing types and full validation methods retained on the selected route.

Moved full-form projection and validation actions into the full binding and kept listener, wizard and forced-scope state with its owner. The selected runtime no longer materializes static descendant sets for every node. Inactive alternatives still resolve in full scopes. Validation and execution share static indexes and validated predicates. Fresh manual definitions remain isolated. Path reads still use own data descriptors.

The initial independent review found a lost protected Angular action hook, a shared field/predicate object that could break explanations, and a measurement guard that rejected historical pairs. Restored runBoundAction and its dispatch, tested subclass compilation and interception, and added an explicit baseline mode. A second review reproduced an inconsistent group with customized key enumeration, unrelated field metadata interpreted as root rules and a portable alias that bypassed rejection. Discarded the proposed change to definition capture. Instead the evaluator and explanation read the same validated static predicates. A valid manual condition sharing a field object now applies even where RC.1 ignored it. The portable loader still rejects unmanaged data. Regression cases cover both runtimes, the group, the shared object with metadata and the portable record.

## Production route model

[Angular route model](../../scripts/measure-selection-routes.mjs) on Angular 22.0.6. For each extracted pair measure the default, `--inspect` and `--inspect --changes` configurations. Each cell counts gzip level 9 bytes for the initial static JavaScript graph including Angular Forms, excluding the application and its definition. The last two columns include both inspection and getFormChanges. The delta compares like-for-like inspection runs.

| Selected route                             |  RC.1 |  RC.2 | Inspect RC.1 | Inspect RC.2 | Delta | Both RC.1 | Both RC.2 |
| ------------------------------------------ | ----: | ----: | -----------: | -----------: | ----: | --------: | --------: |
| runtime, regular controls, one page        | 74475 | 73485 |        75143 |        74176 |  -967 |     75920 |     74937 |
| selection, regular controls, one page      | 74437 | 73407 |        75011 |        74029 |  -982 |     75765 |     74773 |
| selection, item controls, one page         | 73029 | 72005 |        73627 |        72627 | -1000 |     74398 |     73364 |
| runtime, regular controls                  | 76915 | 75861 |        77594 |        76544 | -1050 |     78311 |     77331 |
| selection, regular controls                | 76764 | 75704 |        77372 |        76349 | -1023 |     78117 |     77162 |
| selection, item controls and regular forms | 76835 | 75778 |        77439 |        76424 | -1015 |     78186 |     77227 |
| selection, item controls on both routes    | 75884 | 74818 |        76505 |        75478 | -1027 |     77231 |     76278 |

With item controls on both routes the [0.7.0 baseline](415-field-inspection.md) was 75,549 bytes without inspection. RC.2 with inspection is 71 bytes below that reference. [Selected editor check](../../scripts/measure-selected-editor.mjs) uses `--baseline <RC.1 directory>` for the older archive and `<RC.2 directory>` for the candidate. The selected basic split fell from 61,743 to 60716 bytes. The candidate must exclude full-form validation actions, compiler and structural operation modules. The baseline exemption applies only to the new method guard.

The consumer must measure the actual explanation and optional restore action in rbTable. Goals are 84,000 and 84,500 bytes respectively, with an 85,000-byte ceiling. A local graph delta cannot establish those totals or screen-reader behavior.

## Private evidence

Two independent packs matched byte for byte. The manifests are private without publishConfig. Angular pins core exactly. Two deterministic ZIPs matched and their extracted contents were checked.

| File                                           | SHA-256                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.8.0-rc.2.tgz         | `e56bbb3f1fff3f8f87d621aee0e6f08277ff278aa715dc244ca314ebb47f9f88` |
| rabassoft-schema-engine-angular-0.8.0-rc.2.tgz | `f6122286fc6a56dc5e0db2515f2bdd3f4f8d483dc8fc3efd97889dd7d697c304` |
| schema-engine-0.8.0-rc.2.zip                   | `7d39564fd1427e1bd13566e28be7996364a67b7096c6f0b50c638472338b2d99` |

Clean offline installs of the extracted final ZIP under Angular 22.0.6 and 22.3.4 resolved a single core with strict peers. Both passed positive and negative installation checks, the probe and stock scripts, strict Angular compilation, 102 handoff tests, 321 earlier regression cases and 60 Chromium trials of four consecutive inputs each. These suites overlap. The CLI checked and reproduced five unchanged producer-12 outputs with 781, 154, 134, 98 and 93 records.

The Node check used the stock definition and synthetic rows with one hidden decimal issue. Six alternating rounds used 50 warmup edits and 200 measured label edits in the last row, including application and refresh. With both queries, median milliseconds per edit at 50 rows were 0.136 on RC.1 and 0.133 on RC.2. At 1,000 rows they were 0.377 and 0.374 respectively. Without the queries the respective pairs were 0.126 and 0.122, then 0.365 and 0.368. This excludes browser rendering and does not establish a speed change.

## Verification and convergence

The third full independent code review reported zero findings and zero unresolved requests, including all six earlier cases and 15 transitions compared with RC.1. The final repack after removing a redundant type assertion changed only the affected TypeScript source and its source map inside core. The JavaScript and declarations match the measured pair byte for byte. Angular is unchanged. The final pair passed the selected split check again.

Workspace builds, type checks, 2,076 tests, package checks, isolated source builds, artifact inventory, reference snippets and boundaries, workflow checks, 62 release tests, 25 policy tests and lint passed. Lint excluded ignored local .release archives. Chromium passed 31 Angular, 19 Standard and nine React cases. The separate Angular reference still warns about ignored imports, Ajv CommonJS and a 160.70 kB initial budget overrun. Standard retains a chunk-size warning.

The final independent delivery pass closed with zero findings and zero unresolved requests. It repeated the full review against fa53216 including the project state, both new reports, all 49 transfer figures, the six prior cases, 15 transitions and the final ZIP. The 88 source files and 352 distribution files in the two packages match the workspace. Documentation, formatting, public repository policy and diff checks passed. Integrated size, consumer timing and screen-reader testing remain for rb-template.
