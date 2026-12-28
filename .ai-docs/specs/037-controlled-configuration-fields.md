# SPEC-037: Controlled configuration fields

- **State:** Accepted
- **Version:** 0.1.0

Implemented by [PLAN-041](../plans/041-controlled-configuration-fields.md) under [ADR-051](../adrs/051-controlled-configuration-fields.md). This bounded extension supersedes the corresponding exclusions in SPEC-001, SPEC-003 and ADR-005. All other limits remain in force.

## Confirmation

During schemaOperation the application may call Angular SchemaFormDirective.confirmOperation(operation, value) once with the exact emitted object and its accepted immutable root. Reject stale, duplicate, nested superseded and foreign replies. Report failures through the result and diagnostic output. Update only value through updateExternalState. Never update the baseline, retry a rejected write, project a speculative value or emit another operation. The normal bound value remains authoritative. The next intention must see the confirmed value even before change detection.

## Opt-in compiler

With structuredValues set to true, ordinary objects and identified item roots accept boolean additionalProperties. Extra members are preserved and validation of closed objects stays with the original validator. Use normal object paths for declared properties and normal array policies for identified collections. Use the existing nullable string choices for a plain two-branch anyOf of null and a string enum. At direct and nested fields and first-level item leaves, compile typed dictionaries, unkeyed object lists, lists of unrestricted JSON and disjoint two-branch anyOf (number/string, string/string-list, object/object-list) as structured-value fields. Unkeyed lists are replaced atomically. Never infer identity. No relaxation for identity fields, third collection levels, arbitrary applicators or references inside structured values.

Normalized shapes describe finite JSON, strings with optional choices, numbers, booleans, object children with required flags, map values, lists and alternatives. The finite inline grammar excludes unknown assertions. Reject malformed, cyclic and ambiguous shapes. Inspect own data descriptors without invoking getters. Definitions and emitted replacement values are immutable. Reuse set/remove leaf operations, item identity, strict presence and Object.is expectations, including object reference changes. The value must be JSON and type-compatible. Required properties, enum membership and business validation remain external. One owner holds interaction, baseline and dirty state for each atomic value.

## Projection and conformance

Angular supplies an overridable editor for structured values with explicit confirmation and cancellation, retaining type distinctions and rejecting stale drafts. Existing primitive controls remain in use. The original validator receives the unchanged schema and entire external document. Cover consecutive input, rejection and conflicts, both branch orders, missing/null, maps, list edits, untouched siblings and reordering. Other frameworks do not acquire a new native editor in this increment.

## Exact surface and limits

The existing root entry points expose `StructuredValueFieldDefinition`, `StructuredShape`, `StructuredJsonValue`, `inspectStructuredValue`, the widened field unions and the Angular `SchemaStructuredValueRendererComponent`. The inspection helper accepts a normalized field shape and an unknown value. It returns an immutable JSON copy inside a success result or undefined for invalid shape or value. No deep imports or extra dependencies are needed.

The opt-in must be a boolean own enumerable data property. A malformed option returns `INVALID_COMPILER_INPUT`. An unsupported structured candidate returns `UNSUPPORTED_STRUCTURED_SCHEMA` with its document path and any enclosing template path. Inline shape depth is bounded to 32 edges. Accept only the specified type, properties, required, additionalProperties, items, string enum and anyOf members in their corresponding roles. Empty schemas within the structured tree allow any finite JSON value. Maps have typed additional properties and no declared properties. A record's required names must be distinct declared children. A record/list pair can contain different record shapes. Neither a runtime schema change nor the schema-default helper is part of this increment.

Atomic maps and lists use a JSON text draft in the native Angular editor. Scalar unions have a type selector, string or number input and choice select where applicable. Structured controls have English fallback text and may be overridden by the application. An unconfirmed operation follows ordinary controlled behavior. Late or mismatched acknowledgments return `STALE_CONFIRMATION`.
