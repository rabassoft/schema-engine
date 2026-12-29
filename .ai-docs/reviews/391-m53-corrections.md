# Review 391 — M53 corrections and local 0.5.0-rc.8

2026-12-29 on develop. Scope is the entire M53 diff against f503002, [SPEC-051 v0.1.1](../specs/051-editable-boundaries.md), [ADR-065](../adrs/065-editable-boundaries.md), [PLAN-055](../plans/055-editable-boundaries.md) and the [local release notes](../releases/0.5.0-rc.8.md).

## Findings and correction cycle

A fresh review after [Review 390](./390-editable-boundaries.md) found five cases. All five failed against the installed RC.7 and passed against the installed RC.8.

1. Direct dependencies and consequences on static wrappers bypassed the field check. Resolve their combined branch declarations at each use.
2. A structural failure under an opaque parent could reject the whole form. Recover properties before reporting remaining fixed uses. Preserve independent reference inspection and errors on live shared targets.
3. List elements with only delegated assertions rendered as JSON but still required declared children. Recognize the empty projected editor.
4. Skipping entire maps concealed missing fields inside typed records. Keep dynamic keys and check fixed value controls.
5. The position of definitions affected validation-only branch warnings. Determine eligibility from the source graph independently of the projection.

The first nine new tests failed before correction. Additional checks exposed pattern handling on dynamic keys and a parent that became opaque when a referenced child was recovered later. Follow typed map values and process reference targets before owners using the existing cycle traversal. Retain the single dialect retry.

## Complete repeat after the final correction

Zero open findings or change requests within M53 scope.

- Rechecked the [original M53 tests](../../packages/core/test/m53-editable-boundaries.test.ts) and [11 corrections](../../packages/core/test/m53-corrections.test.ts), strict mode, condition annotations, literal prohibitions, item identity, missing references, shared targets, delegated diagnostics and unchanged input. All 18 original whole-value cases passed. The CLI kept its previous output on four additional composition and map errors across both modes.
- Ran 168 additional installed checks covering static and referenced declarations, reversed order, map and list shapes, shared uses and special keys. Repeated 44 valid round trips, 39 rejected contributions, Ajv checks, chained references and cycles. The original ES example rejects an empty object and accepts the declared street and null.
- Producer 11 rejects v2 producers 1 through 10 and retains v1 reading. The five actual RC.7 artifacts failed freshness checks. Regenerated table, forms, alerts, signup and stock records matched all 781, 154, 134, 98 and 93 records respectively. The three matrices remained at 43, 6 and 10 of 45.
- Passed 1,921 workspace tests, 11 CLI and inventory tests, 42 release tooling tests and 24 public policy tests. Verified the frozen installation, types, builds, lint, formatting, docs, package inventories, public tree and diffs.
- Passed 31 Angular, 19 Standard and nine React Chromium journeys. Installed probes checked consecutive input, both editor routes and three wizard variants. Verified isolated source reconstruction and strict peer rejection of core 0.4.1. Both offline Angular consumer checks used 22.0.6.
- Two independent packs matched byte for byte. Compared all 35 core and 42 Angular source files. Reinstalled the extracted ZIP offline with strict peers. Both package hashes, strict ngc, 193 tests, pilot controls and the independent review scripts passed.

## Delivery limits

The installed split route excludes the compiler and measures 78,591 gzip bytes plus 7,286 for the definition. The 85,877 subtotal exceeds 85,000 by 877. Template integration and production measurement are pending. Angular exceeds its initial warning budget by 165.94 kB and warns about Ajv CommonJS. Standard retains a chunk warning. The existing public distribution configuration remains in place. Local use only. No commit, push or publication.

## SHA-256

```text
72180be63dcd3e72c7753fae94793356d7b33e26ee1a1b3c1cd6ddd6a585cd71  rabassoft-schema-engine-0.5.0-rc.8.tgz
acfc123cab22a5b5b5a1fa3e8a29d612e1c8dd0de776ca4303e491c24cd57723  rabassoft-schema-engine-angular-0.5.0-rc.8.tgz
0d57eb432715dabce3c57cdf9bcd5133c8eb9d411a14066632bfd35ad7f1a6da  schema-engine-0.5.0-rc.8.zip
```
