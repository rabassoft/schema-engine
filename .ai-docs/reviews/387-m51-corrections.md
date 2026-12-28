# Review 387 — M51 corrections and local RC.4

Scope follows [SPEC-049 v0.1.1](../specs/049-editor-stabilization.md), [ADR-063](../adrs/063-editor-stabilization.md), [PLAN-053 revision 1](../plans/053-editor-stabilization.md) and the [upgrade notes](../releases/0.5.0-rc.4.md). The working tree includes uncommitted M50. Compared the M51 source changes with the archived RC.2 and RC.3 packages.

## Findings and corrections

Five of six initial core regressions failed before correction. The CLI also accepted a referenced typo. An intermediate pass found two more reference cases, a duplicate when the same target was editable and a warning from an unused definition. Both have focused tests in the [eight-case suite](../../packages/core/test/m51-corrections.test.ts).

1. A conditional nested contribution could disappear, leaving an application requirement outside the managed catalog. Check the original declared children, item schemas, local references and nested combinations. Reject structural root cases and preserve recoverable opaque properties with atomic editing. Restrictions on existing children remain eligible.
2. Follow referenced validation schemas at their original locations, excluding data literals and unused definitions. Reuse the visited set on opaque retry and retain contextual diagnostics for editable references. The [CLI test](../../scripts/compile-definition.test.mjs) verifies failed generation leaves prior output intact.
3. Attach unsupported targets to the condition member, even for groups. Ignore declarations beneath incompatible fields and item options. Keep the existing warning. Preserve source and literal diagnostics, predicate indexes and loader checks.

## Final pass

Repeated the complete M51 review after correction. Zero open findings or change requests within scope.

- Compared external projection, strict composition, mixed branches, identity, validator input, conditions, omitted flags, descriptor checks, fingerprints and checked loads. Verified Ajv against both conditional directions and valid and invalid nested values. Rechecked a chain of 1,000 local references and its cyclic variant, stale v2 producers, v1 compatibility and original path reporting.
- Passed frozen installation, builds, types, lint, formatting, documentation, diff and repository checks. Passed 1,855 workspace tests, nine CLI and inventory tests, 42 release tooling tests, 24 public policy tests, package checks, snippets, reference boundaries, clean consumers, private React verification and isolated source rebuilds. Chromium passed 31 Angular, 19 Standard and nine React journeys, plus the installed Angular example with consecutive input and five installed control probes.
- Two independent packs matched byte for byte. Verified all 35 core and 42 Angular source files. Checked ZIP integrity and both tarball hashes. Installed the extracted pair offline with strict peers and Angular 22.0.6. Compiled the consumer and passed 131 tests. Checked the two table samples, the visual drafts and all three capability matrices. Rejected producers 3–6 before regeneration. All four editors preserved the records of .15 and RC.1–3. Stock preserved all 93 records with strict plus structured values.
- The packaged selected route is 78,593 gzip bytes plus 7,286 for the definition, totaling 85,879 against 85,000. The separate workspace size probe uses different paths. Template acceptance and integrated measurement remain pending. The Angular reference exceeds the initial warning budget by 160.49 kB and warns about Ajv CommonJS. Standard retains a chunk warning.

## Local SHA-256

- Core `d1551ef4f310379a0924ddabb1dada3e37822317786dc9f83c0b8c1f12918437`
- Angular `e92ce4b1d149e2e8fa1bdbe637e427bbce210435acc134de6ad814fe15eb31f8`
- ZIP `3c9d8d79a4ce7fd0d58ef1fb49d110b9108fddf0449edf215ec31e254abc40c4`

No publication, commit, push or template edit.
