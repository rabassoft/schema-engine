# Review 390 — M53 editable boundaries and 0.5.0-rc.7

2026-12-29 on develop. Scope is [SPEC-051](../specs/051-editable-boundaries.md), [ADR-065](../adrs/065-editable-boundaries.md), [PLAN-055](../plans/055-editable-boundaries.md) and the [local pair](../releases/0.5.0-rc.7.md).

## First pass

The first implementation passed the direct cases but still checked a referenced fixed catalog reached exclusively through a whole-value editor. An inline equivalent compiled. Reproduced the difference with an object-or-null declaration and a missing dependent key inside the referenced definition. Rebuilt the effective catalogs after projection, retaining fixed uses of a shared target and independent pointer inspection. Added a failing regression before correction.

## Complete repeat after correction

Zero open findings or change requests within scope.

- Reviewed the projection, single retry, path diagnostics, strict profile, source retention, local references and the compiler and CLI regressions. Rechecked M50 through M53. The [21 new core tests](../../packages/core/test/m53-editable-boundaries.test.ts) include nested sibling preservation, map and whole-value rules, structured literals, typed annotations, fixed records, item dependencies and shared targets. The CLI retains prior output on errors.
- The expanded reproduction passed 18 of 18 versus 3 of 18 with RC.6. The original nullable address compiles. With ES, Ajv rejects the empty object and accepts a valid street and null. With FR it accepts the empty object. Additional installed checks covered 44 valid round trips, 39 rejected contributions, Ajv discrimination, a chain of 1,000 pointers and a cycle.
- Format v2 producer 10 rejects producers 1 through 9. Legacy v1 handling remains unchanged. Rejected five actual RC.6 definitions and regenerated from original inputs. The 781 table, 154 forms, 134 alerts, 98 signup and 93 stock records match RC.6. The matrices stayed at 43, 6 and 10 of 45.
- Frozen install, builds, types, lint, formatting, docs, package checks, public tree and diffs passed. Passed 1,909 workspace tests, 11 CLI and inventory tests, 42 release tooling tests and 24 public policy tests.
- Passed 31 Angular, 19 Standard and nine React Chromium journeys. Installed probes exercised consecutive inputs, both editor paths and three wizard variants. Verified isolated source reconstruction and strict peer rejection of core 0.4.1. Both offline Angular consumer checks used 22.0.6.
- Two independent packs matched byte for byte. Verified 35 core and 42 Angular sources. Reinstalled the extracted ZIP offline with strict peers. Both checksums, strict ngc, 182 tests, both pilot tables and the separate review scripts passed.

## Delivery limits

The installed split route excludes the compiler and measures 78,593 gzip bytes plus 7,286 for the definition. The 85,879 subtotal exceeds 85,000 by 879. Template integration and production measurement are pending. Angular exceeds its initial warning budget by 165.40 kB and warns about Ajv CommonJS. Standard retains a chunk warning. The existing public distribution configuration remains in place. Local use only. No commit, push or publication.

## SHA-256

```text
1f165325166691080b154fb651bcdb275efbf2a0111bb6838a3adf399fa3f410  rabassoft-schema-engine-0.5.0-rc.7.tgz
3d5f641511a0fc2b9261d62b0a7849829abb46a77bd7e85a46817e2853da433a  rabassoft-schema-engine-angular-0.5.0-rc.7.tgz
23671f1bc9efbb9376846ce0bcf04f24bead324d5eb8566564d9ee9305169790  schema-engine-0.5.0-rc.7.zip
```
