# Review 392 — M54 explicit JSON values and local RC.9

2026-12-29 on develop. Reviewed the M54 changes against d72a26c under [SPEC-052](../specs/052-json-control-values.md), [ADR-066](../adrs/066-json-control-values.md) and [PLAN-056](../plans/056-json-control-values.md).

## Findings and complete repeat

The initial RC.8 reproduction failed 18 Angular cases. Four compatibility checks passed. A mounted-control test initially relied on JIT model metadata incompatible with strict Angular compilation. Changed the fixture to declared input and output bindings. The first size comparison used different extraction paths. Repeated it with identical dependency layouts, reproducing the RC.8 measurements. Corrected the historical labels for freshly generated results in the delivery guide.

The final pass found zero open findings or change requests within M54 scope.

- Reviewed the descriptor, normalized JSON guard, absence mapping, equality checks, set/remove outputs and rejection recovery. Both full and selected editors retain their existing owner, identity and interaction checks. Compiler and runtime sources have no changes.
- The [24 TestBed regressions](../../packages/angular/test/json-control-values.test.ts) exercise optional and required data, existing and absent properties, explicit removal, repeated and rapid writes, external replacement, rejection, disabled controls, selection changes, custom names, previous clearing rules and mounted components. Verified the original nullable address with Ajv.
- Frozen lockfile, workspace builds and 1,945 tests passed. Type checks, lint, formatting, package checks, 11 CLI and inventory tests, 42 release tooling tests and 24 public policy tests passed. Angular's reference draft validation timed out once with seven workers. A complete repeat with two workers passed 31 Angular, 19 Standard and nine React Chromium journeys.
- Verified identical independent packs, exact peer versions, all 77 packaged source files, isolated frozen source reconstruction, clean offline consumers and rejection of core 0.4.1. Both clean Angular bounds used 22.0.6. Verified SHA-256, strict ngc and 217 tests on the extracted ZIP. Chromium exercised JSON writes and removal through the form, selected item and lightweight entry, consecutive example input, issue visibility and wizard probes.
- All five producer 11 definitions passed CLI checks and reproduced all 1,260 records byte for byte. Checked prior regressions, delegated paths and the 43/45, 6/45 and 10/45 matrices. The application must still validate the complete original input.

## Delivery limits

With esbuild 0.28.2 and equal package layouts the separate selected route measured 78,685 gzip bytes, excluding the compiler. The definition added 7,286. The subtotal exceeds 85,000 by 971 bytes. The RC.8 template measured 97,330 bytes. Integrated RC.9 size and template browser tests remain external. Angular retains its 165.94 kB initial budget warning and Ajv CommonJS warning. Standard retains a chunk warning. The [migration guide](../releases/0.5.0-rc.9.md) covers the opt-in. No commit, push or publication.

## SHA-256

```text
a3ebf418590680bc3f1400ec8870ca5da237b36b7ef6d39c58636fc222ebff4d  rabassoft-schema-engine-0.5.0-rc.9.tgz
ecdbf03a2086e630dc46198bd09d9e04b129fd9be55148da9899dceca6781d60  rabassoft-schema-engine-angular-0.5.0-rc.9.tgz
8c417713420eedddce6370b7b8bb92d8bbedd0b02fff62f72d36ba0ddd7e4bd6  schema-engine-0.5.0-rc.9.zip
```
