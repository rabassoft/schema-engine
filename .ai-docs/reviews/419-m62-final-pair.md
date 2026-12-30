# Review 419 — Local 0.8.0 pair

2026-12-30 on develop at ac02910 with local changes. The owner authorized final packaging after [RC.2 acceptance](418-m62-rc2-integration.md). See the [local guide](../releases/0.8.0.md). This is consumer handoff evidence. Publication requires fresh evidence from protected main.

## Reproduction and parity

Two local packs and a third from a clean source copy with the frozen lockfile and offline dependencies produced identical archives using Node 22.23.1 and pnpm 10.28.2. The reference archives matched the SHA-256 values in [Review 417](417-m62-closure.md).

All paths and file modes match RC.2 across 219 core and 239 Angular entries. Of the 458 files, 454 match byte for byte, including all 88 sources, 352 distribution files, the CLI, reconstruction inputs, notices and licenses. Each README describes the final version. Each manifest changes the version, drops the private flag and declares public access under `next`. Angular pins both packed core references to 0.8.0. Source control retains `workspace:*`.

| File                                      |  Bytes | SHA-256                                                            |
| ----------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.8.0.tgz         | 617263 | `cb86b643b779e449980155a012c24f8d498dd16fe760731aef674e5dd1f3dd66` |
| rabassoft-schema-engine-angular-0.8.0.tgz | 245986 | `50d91f1c098dae5928d403c79e5aeb79396a60725cb03098e0e2a646fd63416e` |
| schema-engine-0.8.0.zip                   | 900458 | `d66a1b5d86cf4208b81511947790cfca7d2d98dac4c8d4ab747a4ab49b75c794` |

## Verification

- Two ZIP builds matched. All 23 files survived extraction unchanged. Offline strict peer installations from the extracted files on Angular 22.0.6 and 22.3.4 resolved one core each. Both passed explicit and negative installation checks, the probe, the stock scenario, a synthetic benchmark, strict template checks, 102 ZIP tests, a separate 321-test regression suite and 60 Chromium repetitions of four consecutive inputs. The suites overlap. Mixing 0.7.0 and 0.8.0 in either direction failed with ERESOLVE on Angular 22.3.4.
- In both installations the CLI checked and regenerated the same five producer-12 definitions byte for byte with 781, 154, 134, 98 and 93 records.
- Builds, lint, type checks, 2,076 workspace tests, package checks, isolated frozen source rebuilds, inventories, React foundation and artifact checks, reference boundaries, snippets, workflow checks, 65 release tooling tests and 25 public repository tests passed. The protected configuration still targets 0.7.0. Tests exercise M61 with version-specific manifests and verify rejection of the actual workspace and an unknown M62 selector.
- All 59 Chromium reference cases passed across Angular (31), Standard (19) and React (9). Angular retains its 160.70 kB initial budget warning, ignored bare imports and the Ajv CommonJS warning. Standard retains a chunk-size warning.

## Transfer measurements

All eight extracted esbuild measurements and all 21 Angular route model results matched RC.2. With the selection loader and item providers on all five routes, the selected route used 74,818 gzip bytes, 75,478 with inspection and 76,278 with inspection and change reporting. Combined totals were 161,683, 162,359 and 163,119 bytes. These models exclude application code and definitions. The integrated 83,936 and 84,214 bytes are RC.2 measurements. Consumer verification of the final files remains pending.

## Independent review

The full independent review closed with zero findings and no outstanding change requests. It covered the complete workspace diff, package parity and modes, all three packs, the ZIP and its hashes, documentation, installation verifier, test evidence and the M61 publication guard. The ZIP README commands also passed in two empty projects with Angular 22.0.6 and 22.3.4, and the local installation guide passed in the 22.3.4 consumer. No commit, push, registry operation or external delivery.
