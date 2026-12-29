# ADR-040: Nullable String Enums with Separate Null Intention

- **State:** Accepted revision 0
- **Date:** 10 December 2026
- **Scope:** bounded D-008 / D-009 intersection
- **Specification:** [SPEC-023](../specs/023-nullable-string-enums.md)
- **Milestone:** M37, following completed M36
- **Coordination:** ADR-005 revision 13

## Context

The configuration-editor study identifies a consumer field whose finite string domain includes null, including use as a collection column. SPEC-006 supports nullable primitive leaves but deliberately blocks string enums on them. SPEC-001 string choices and their text resolver contexts require string values. The runtime already distinguishes missing from present null and accepts null for nullable leaves; an application controls every confirmation.

## Decision

Accept only a nullable string type array with a finite enum containing one null and at least one distinct string, at existing editable leaf locations including item-template descendants and accepted local references. Represent the strings using the existing immutable string choices and represent the explicit null option using `nullable: true`. Use the existing common Set null action and Null value status next to the select, with clear requesting absence. Preserve empty string as a selectable literal, controlled invalid external values, external validation and existing operations. String member order is retained; null's source-array position is intentionally not exposed. The existing string-only UI label map does not label null. No public type widening, operation or new text member is needed.

This decision changes public compiler/manual-definition behavior and the native projections, despite keeping type shapes. Treat it as Experimental and review package compatibility and migration under ADR-009/010 before any release. Do not infer publication authorization. `const` with the newly admitted enum is outside this proposal; existing fixed-value combinations retain accepted behavior. Scalar enum arrays, discriminators, non-string enums, nullable containers, general unions, maps and recursion are not promoted.

## Alternatives

1. **Null as a choice with a `string | null` value.** Preserves full schema order in the select, but widens the shared choice and text resolver contracts used by string enum arrays and discriminators; it would need a larger compatibility and text design. Reject for this increment.
2. **Host-owned reversible string encoding.** Avoids a core change, but does not support the original schema directly and requires a consumer-specific mapping of null and strings. Reject for the identified reusable need.
3. **Separate null action (selected).** Reuses the existing nullable contract, prevents sentinel collisions, and keeps string-only contracts intact. It does not preserve the position of null among strings and gives null a shared action label rather than a per-enum label.

## Delivery

[PLAN-039](../plans/039-nullable-string-enums.md) covers implementation, tests and a separate final review.
