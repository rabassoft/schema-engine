# SPEC-044: Definition CLI and schema equivalence

- **State:** Accepted
- **Version:** 0.1.0

M46 extends [SPEC-043](./043-artifact-freshness.md) under [ADR-058](../adrs/058-definition-cli.md) and [PLAN-048](../plans/048-definition-cli.md). The executable and revised semantics are Public, Experimental and Active on develop.

## Schema equivalence and migration

Replace the order rule in SPEC-043 for the schema fingerprint alone. Compare JSON objects by their own string keys in deterministic UTF-16 order at every depth, including objects inside arrays. Keep array order, key names, types, finite values and signed zero significant. Never sort or modify caller metadata or reorder normalized output. Keep previous descriptor, alias, depth, cycle, non-JSON and structural guards.

A schema-only expectation accepts a reordered schema and retains the compiled presentation. A complete input expectation still compares original nested order, including schema properties, UI, policies and structured values with SPEC-043 defaults. Different schema content yields schema-mismatch. Equivalent schemas with different input order or changed build options yield input-mismatch for a complete check. Preserve all API signatures.

Use the existing wire format v2 with producer revision 2. A revision 1 artifact from .8 fails with STALE_DEFINITION_ARTIFACT and producer-mismatch even without an expectation. Regenerate from sources with the matching pair. Preserve legacy v1 read and explicit-check behavior from SPEC-043. No revision relabeling or automatic conversion.

## Packaged generation

Install the Node command `schema-engine compile input.json [--out file | --check file]` from the core package. Accept a complete JSON compilation request. For separate inputs the command alone also accepts schemaFile or uiSchemaFile in place of its respective inline member, relative to the request file. Read only local JSON. Reject ambiguous inputs, unknown request keys, invalid arguments and diagnostics including warnings. Resolve output and check targets from the working directory. Keep filesystem dependencies and process handling outside all library entry graphs. No extra package or runtime dependencies.

Emit only deterministic compact JSON to stdout without a mode. Verify a fresh compilation, checked load and structural equality before writing. Protect the input and referenced files including aliases. Replace output atomically only on success. Check mode compares the existing output including exact bytes without writing. Missing, stale, malformed or edited output fails. Report errors to stderr with nonzero exit status. Preserve existing library export maps and all editor behavior. Keep the M45 mixed route checks and validation. No new UI, template edits, weight optimization or registry release.
