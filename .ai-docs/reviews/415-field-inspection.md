# Review 415 — M62 field inspection

The owner authorized local changes on develop and a private 0.8.0-rc.1 pair. The baseline is d10e9d9. [SPEC-060](../specs/060-field-inspection.md), [ADR-074](../adrs/074-field-inspection.md) and [PLAN-064](../plans/064-field-inspection.md) preceded implementation. The published 0.7.0 pair, workspace versions, release workflow, producer 12 and consumer repository are unchanged.

## Independent review

The initial pass found two defects. A reduced runtime could label a child-row source editable, and inspecting the absent field of a structural issue could throw. Regression tests reproduced both. The runtime now records its write boundary with each snapshot and inspection accepts an absent field. The projection deliberately excludes placeholder fields outside the selected row. The full second pass closed with zero findings and zero outstanding requests. It included sparse data, shared and stale fields, both row levels, reordering, restricted edits, compact sections, tabs, accordions, grids and wizard navigation.

Additional tests cover fixed sources, copied handles with getters, changing failed predicates while a field remains hidden, omission, touch policy and the existing accessible summary. A probe used the existing stock definition with synthetic rows and an external integer issue. The selected decimal remained invalid at 1.5 after changing to text and reordering. The source was omitted. Returning to number made the error representable again.

## Private evidence

Two independent packs matched byte for byte. Both manifests are private without publishConfig. Angular pins core exactly. Two deterministic ZIPs matched. The ZIP includes the tarballs, checksums, examples, probes, tests and Spanish handoff.

| File                                           | SHA-256                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.8.0-rc.1.tgz         | `f757fba91bb078d4650c202fea9efdbe8b310d821293e5a5a586bf888df84065` |
| rabassoft-schema-engine-angular-0.8.0-rc.1.tgz | `493e38133f2f848d1d540993d54772ea65c1f437045aa83d66b962ac84796589` |
| schema-engine-0.8.0-rc.1.zip                   | `54e5af3b3f03590219066bfa319d453c9a6f1348e672134838ee73b9c001136d` |

Fresh offline installs from the extracted ZIP on Angular 22.0.6 and 22.3.4 resolved one core each with strict peers. Both passed the installation verifier and negative version check, probe and stock scripts, strict Angular compilation, 100 handoff tests, 321 regression tests and 60 four-input Chromium trials each. These suites overlap. The CLI checked and reproduced the five producer-12 outputs byte for byte with 781, 154, 134, 98 and 93 records.

## Transfer and cost

[Angular route model](../../scripts/measure-selection-routes.mjs), Angular 22.0.6 in production, gzip level 9 on each cold static dependency. Compared the extracted 0.7.0 rehearsal archives with the private pair, then used `--inspect` to retain both core queries explicitly. Angular Forms is included. The host, application code and compiled definition are excluded. The initial increase includes the structured selected summary. Numbers are bytes.

| Entry and scenario                             | 0.7.0 | RC.1 without explicit query | RC.1 with inspection | Total delta |
| ---------------------------------------------- | ----: | --------------------------: | -------------------: | ----------: |
| selection with item controls, one page         | 72690 |                       73029 |                73627 |        +937 |
| selection with item controls on both routes    | 75549 |                       75884 |                76505 |        +956 |
| selection with item controls and regular forms | 76516 |                       76835 |                77439 |        +923 |
| selection with regular controls                | 76444 |                       76764 |                77372 |        +928 |
| runtime with regular controls                  | 76554 |                       76915 |                77594 |       +1040 |

The selected route stays within the 1,000-byte target. The broader runtime route exceeds it by 40 bytes. The 85,000-byte integrated budget needs a separate rbTable measurement with its filter and counter. No compiler entered the selected route.

A local Node check used the stock definition and synthetic rows with one hidden decimal issue. Each of six alternating rounds used 50 warmup edits and 200 measured label edits in the last row, including application and refresh. Median milliseconds per edit at 50 rows were 0.135 for 0.7.0, 0.133 for RC.1 and 0.143 for RC.1 with both queries. At 1,000 rows they were 0.376, 0.365 and 0.378 respectively. This excludes browser rendering.

## Workspace checks

Build, types, 2,066 tests, package checks, isolated source rebuilds, artifact inventory, reference snippets and boundaries, workflow checks, 62 release tests, 25 policy tests, formatting, docs and diff checks passed. Lint covered the workspace excluding the ignored .release directory after its older extracted archives exhausted the default heap. The Angular build needed execution outside the sandbox. A concurrent rebuild interrupted an initial React run. All three final Chromium runs passed sequentially with 31 Angular, 19 Standard and nine React tests. Reference Angular still reports bare imports, Ajv CommonJS and an initial budget overrun of 163.47 kB. Standard retains a chunk-size warning.

## Final delivery review

A final independent full pass included the ZIP, both package manifests, source and compiled files, all three recorded hashes and the verification logs. Independent source probes passed again. The review closed with zero findings and zero unresolved requests. Only the external consumer evaluation remains.
