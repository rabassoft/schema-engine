# SPEC-043: Modular editor isolation and definition freshness

- **State:** Accepted
- **Version:** 0.1.0

M45 extends [SPEC-042](./042-modular-item.md) under [ADR-057](../adrs/057-artifact-freshness.md) and [PLAN-047](../plans/047-artifact-freshness.md). The following additions are Public, Experimental and Active on develop.

## Distribution

A production-style split ESM build containing both a root form with browser compilation and a precompiled selected editor must keep compiler code, native field renderers, wizard and list views out of the selected entry and its transitive static chunks. Measure each reachable chunk once with gzip level 9 and verify that the compiler remains available on the full page. Retain the single-entry measurements and the isolated 85,000-byte limit for the loaded editor. The consumer target includes application integration and transferred metadata. Keep package names, root behavior, Angular inputs, outputs, text, section, identity and strict ownership unchanged.

## Producer and loader

For plain JSON compilation metadata, serializeFormDefinition emits a frozen v2 FormDefinitionArtifact. Preserve the v1 records representation and add a producer revision independent of the wire format, a schema fingerprint and one for the full input. Capture the fingerprints at successful compilation before returning control. Never retain the caller's inputs or infer source metadata from normalized nodes. Include schema, uiSchema, collectionPolicies and structuredValues with a fixed top-level ordering. Treat omitted options as defaults. Preserve nested enumeration order, array positions, types and signed zero. Ignore unrelated input wrapper members. This check detects accidental drift. The caller still controls origin.

loadFormDefinition accepts the parsed artifact and optionally a FormDefinitionExpectation. Use {schema} to check only the current schema or {input} to check the complete compilation request. Both require compatible v2 metadata. An omitted expectation permits v1 loading and checks producer compatibility on v2. A loaded definition keeps its original metadata on serialization. Definitions from legacy v1 or successful non-JSON compiler inputs remain serializable as v1. Explicit verification of those artifacts must fail. Preserve the earlier compiler's input behavior and never evaluate getters for fingerprinting.

A missing fingerprint on v1, a different producer revision, or a mismatch returns an immutable STALE_DEFINITION_ARTIFACT diagnostic with an actionable reason. Malformed formats, fingerprints, references, records or expectations yield INVALID_DEFINITION_ARTIFACT. Return no partial definition or supplied metadata. Retain the structural checks, bounded expansion, detachment, deep immutability and admission rules of SPEC-042. Never trust an artifact solely on its fingerprint. No memoization of mutable input.

## Build and verification

Provide deterministic generation and a read-only check mode for the pilot. Verify fresh compilation with zero warnings, checked load and exact artifact equivalence. Missing, stale, invalid and manually changed output must block the check without rewriting the file. Generation must avoid leaving a partial destination. Keep Node file operations outside core. Compare loading and compilation with the previous pair under the same conditions. Preserve existing behavior and validation before seeking lower latency. No schema, layout, application, registry or competitor changes.
