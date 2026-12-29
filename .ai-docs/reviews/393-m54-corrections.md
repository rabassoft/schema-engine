# Review 393 — M54 corrections and local RC.10

2026-12-29 on develop. Reviewed the full M54 change against d72a26c under [SPEC-052 v0.1.1](../specs/052-json-control-values.md), [ADR-066 revision 1](../adrs/066-json-control-values.md) and [PLAN-056 revision 1](../plans/056-json-control-values.md). [Review 392](392-json-control-values.md) covers the earlier RC.9 checkpoint.

## Findings and corrections

The pre-commit review found three defects. Twelve assertions across mounted controls, functional writes and consecutive intentions failed when first exercised against the RC.9 behavior.

1. A missing initial property could leave a control at its default, leave a required model uninitialized or skip the first classic write. The outlet seeds the model and asks FormField to initialize the value accessor when present. A follow-up reproduction caught a classic accessor that also declares a value input. Accessor detection now uses the Angular token.
2. Functional writes bypassed the direct writer. Both paths now check interactivity, selection and current presence before changing the immediate buffer. Disabled fields ignore both paths. Selected functional updates reach the same owner synchronously.
3. Full-form JSON writes could coalesce before the owner saw them. Opted-in edits now dispatch synchronously and read the last confirmed snapshot. An owner that accepts a proposal immediately calls `confirmOperation`. A rejected removal retains the accepted value, including null and an empty string. A subsequent functional write reads the confirmed value.

## Complete repeat

- Rechecked the entire descriptor, outlet and buffer change, including the normalized JSON guard, custom selectors, initialization, external replacement, identity, equality, selection, rejection, strict expectations, legacy defaults and non-JSON clearing. Core and compiler sources remain unchanged. The [Angular suite](../../packages/angular/test/json-control-values.test.ts) has 35 M54 cases, up from 24 in RC.9.
- Frozen lockfile, workspace builds and 1,956 tests passed. Type checks, lint, formatting, documentation, package checks, 11 CLI and inventory tests, 42 release tooling tests and 24 public policy tests passed. Chromium passed 31 Angular, 19 Standard and nine React journeys.
- Compared two independent packs, their 184 core and 219 Angular entries and all 77 source files with the workspace. Verified exact peers, offline frozen source rebuilds, declarations, exports, clean consumers and rejection of core 0.4.1. Both clean Angular bounds used the locally available 22.0.6.
- Installed the extracted ZIP with a frozen lockfile and strict peers. SHA-256, strict ngc and all 228 tests passed. A separate temporary harness passed 124 checks including compiled required and defaulted models, classic accessors and the lightweight entry. These checks overlap the installed suite. Chromium exercised full, selected and lightweight JSON writes, consecutive example input, visibility and wizard cases. Ajv checked the optional and required address.
- Five producer 11 definitions matched RC.8 byte for byte with 1,260 records. Earlier regression scripts and all three matrices matched at 43/45, 6/45 and 10/45. The [migration guide](../releases/0.5.0-rc.10.md) explains the owner contract and opt-in.

The complete repeat found zero unresolved M54 findings or change requests.

## Delivery limits

With identical layouts and esbuild 0.28.2, the selected route measured 78,924 gzip bytes without the compiler. Adding 7,286 for the definition gives 86,210 bytes, 333 above RC.8 and 1,210 above the target. Integrated RC.10 measurements and template tests remain external. Angular retains its 165.94 kB initial budget warning and Ajv CommonJS warning. Standard retains a chunk warning. No template edits, publication, commit or push.

## SHA-256

```text
da8f4770bc02fc0e06f6465ddbd0fba30f4999069f2422404647ff68051c4e74  rabassoft-schema-engine-0.5.0-rc.10.tgz
a4124aafe352cafc590f77f746a5832b85c41cde081be78e674f1dde2f109740  rabassoft-schema-engine-angular-0.5.0-rc.10.tgz
d6aa3254f1148c2fd0427391bba575888dfd984eb231d2310725da83e85ea0bb  schema-engine-0.5.0-rc.10.zip
```
