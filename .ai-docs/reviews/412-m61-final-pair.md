# Review 412 — Local 0.7.0 pair

2026-12-30 on develop at c64ce4f with local changes under [PLAN-063](../plans/063-control-visibility.md). The [consumer verdict](411-m61-integration.md) covers RC.2. The [migration guide](../releases/0.7.0.md) covers the final files. No consumer repository edits or remote actions.

## Reproduction and compatibility

Two workspace packs and an independent offline installation from a clean source copy with the frozen lockfile produced identical archives with Node 22.23.1 and pnpm 10.28.2. Compare with [Review 410](410-control-visibility.md) for the RC.2 reference. All 214 core and 239 Angular package paths and modes match RC.2. Only the two README files and two manifests differ. Each manifest replaces the private prerelease with version 0.7.0 and public access under next. Both packed Angular core references are exactly 0.7.0. All JavaScript, CLI files, type declarations, sources, build inputs and licenses are unchanged.

The wizard regression in the generic control suite checks the original mapped control instances while navigating forward and back. The two regions switch hidden state. An ordinary field in the inactive region remains conditionally visible and a field hidden by its own condition stays hidden with the original value. This test is also included in the ZIP.

Publication remains separate. M59 still targets 0.6.0. The release tooling tests exercise the historical descriptors with version-specific manifests and verify that the real 0.7.0 workspace is rejected by the M59 loader. There is no M61 publication selector. The verifier retains the default 0.5.0 and explicit 0.6.0 checks and adds explicit 0.7.0.

| File                                      |  Bytes | SHA-256                                                            |
| ----------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.7.0.tgz         | 610350 | `0adae21e6e14e6593bfbb545f2e7e308233b66bc61e64eb5173b3339e10668f4` |
| rabassoft-schema-engine-angular-0.7.0.tgz | 245937 | `2915771c640f3c322f852423f51240f13d26d351af37cd8ef312543836b14be0` |
| schema-engine-0.7.0.zip                   | 884575 | `34976d901c5219cd6a328ab4533023277e7b1e1640d55252da60165554ecbc05` |

## Verification

- The extracted ZIP matched all 19 files. Offline strict peer installations on Angular 22.0.6 and 22.3.4 resolved one shared core each. Both passed the installation verifier and negative version check, probe, strict template compilation, 78 ZIP tests, a separate 321-test regression suite and 60 Chromium repetitions of four consecutive inputs. The suites overlap.
- Both installations checked five producer-12 definitions before regeneration and reproduced their bytes with 781, 154, 134, 98 and 93 records.
- Builds, lint, types, 2,058 workspace tests, package checks, isolated frozen source rebuilds, artifact inventories, React foundation and package checks, reference boundaries, snippets, workflow policy, 61 release tooling tests and 25 public repository tests passed. The reference Angular build retains its 162.68 kB initial budget warning, ignored bare imports and the Ajv CommonJS warning. Standard retains a chunk warning.
- The extracted selection graph measured 62,530 gzip bytes without getFormChanges and 63,333 with it. The five-route Angular 22.0.6 model with /selection and regular providers measured 76,444 and 77,186 bytes for the selected route. The combined totals were 161,961 and 162,709 bytes. These match RC.2. Application code and the definition are excluded. The real 83,117-byte editor with both features remains an RC.2 measurement.
- All 59 Chromium reference cases passed (31 Angular, 19 Standard and nine React). Both extracted installations also ran the synthetic benchmark. The template's integrated size, performance and application-specific error handling await a separate check on the final pair.

## Independent review

The complete independent pass on the local 0.7.0 pair closed with zero findings and zero outstanding requests. It checked the regression, the RC.2 consumer verdict, all three archive hashes, the comparison across three packs and against RC.2, the release boundary and the workspace and Chromium results. Documentation, links, formatting, public tree policy and diff checks passed. No commit, push, publication or external delivery.
