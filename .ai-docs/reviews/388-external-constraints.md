# Review 388 — M52 external constraints and local RC.5

Reviewed the develop changes against [SPEC-050](../specs/050-external-constraints.md), [ADR-064](../adrs/064-external-constraints.md), [PLAN-054](../plans/054-external-constraints.md) and the [upgrade notes](../releases/0.5.0-rc.5.md). Reproduced the five template findings on archived RC.4. The initial 16 core cases and one CLI regression failed before implementation.

## Findings and corrections

1. Direct consequences, dependent schemas and eligible allOf branches now check the same declared catalog. Existing street restrictions retain the control. An undeclared zip rejects the root or item. A recoverable property retains the original schema for atomic editing.
2. Walk object and array literals in const and enum separately from schema positions. Keys that resemble schema keywords remain data.
3. Diagnose missing delegated local pointers at the authored reference. The [CLI test](../../scripts/compile-definition.test.mjs) verifies failed generation preserves existing output.
4. Locate the offending property, including under referenced declarations. A required-only mismatch identifies both index and name.
5. Accept string $comment and description on eligible branches. Verify malformed, mixed and annotation-only branches remain ineligible.

An intermediate review found that a valid boolean reference target could be rejected and a definition used only by a predicate could be treated as an editor declaration. Corrected both and covered the opaque retry in the [19-case suite](../../packages/core/test/m52-external-constraints.test.ts).

## Final pass

Repeated the full M52 review after correction. Zero open findings or requested changes within scope.

- Verified strict behavior, conditional controls, diagnostic paths, opaque preservation, ignored literals, unused definitions, Ajv validation, a chain of 1,000 references and cycle detection. Format v2 uses producer 8. Legacy v1 handling remains unchanged.
- Frozen install, builds, type checks, lint, formatting, documentation, public tree, package checks and diff checks passed. Passed 1,875 workspace tests, ten CLI and inventory tests, 42 release tooling tests and 24 public policy tests.
- Passed 31 Angular, 19 Standard and nine React Chromium journeys. Installed probes exercised consecutive inputs, both selected editor paths and three wizard variants. Verified isolated source reconstruction and strict peer rejection of core 0.4.1. Both offline Angular consumer checks used 22.0.6.
- Verified identical independent packs and compared 35 core and 42 Angular source files. Reinstalled the extracted ZIP offline with strict peers. Both checksums, strict ngc, 150 tests, both pilot tables and the five findings passed. Matrices stayed at 43, 6 and 10 of 45.
- Rejected historical v2 output including the five original RC.4 files. Regenerated and checked 781 table, 154 forms, 134 alerts, 98 signup and 93 stock records, identical to RC.4. Strict structured stock retained both numeric constraints.
- The installed split route excludes the compiler and measures 78,595 gzip bytes plus 7,286 for the definition. The 85,881 subtotal exceeds the 85,000 target. Template integration and production measurement are pending. Angular exceeds its initial warning budget by 163.48 kB and warns about Ajv CommonJS. Standard retains a chunk warning.

## Local SHA-256

- Core `86d5e3181349e3a4f12ee75ad364166faafb2930c73e42f961f3870cd71401fe`
- Angular `e20589eaf85b488e75528759e4e5db08e13e9abd87cea87f4bc9b54f06b3456e`
- ZIP `75c876d65bb9cb006bac05bdc5e2d3c534e435f6c9bf5f8830e94ea562f60842`

No publication, commit, push or template edit.
