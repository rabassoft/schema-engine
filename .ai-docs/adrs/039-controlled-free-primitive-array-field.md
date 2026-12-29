# ADR-039: Controlled Free Primitive Array Field

- **State:** Accepted, revision 0
- **Date:** 2026-12-10
- **Milestone:** M36
- **Review:** Complete independent design review passed with zero findings on 2026-12-10.
- **Specification:** [SPEC-022](../specs/022-controlled-primitive-array-field.md)
- **Plan:** [PLAN-038](../plans/038-controlled-free-primitive-array-field.md)

## Context and decision

The configuration editor needs ordered free string and finite number lists, including duplicates. SPEC-017's closed string selection cannot express them; M10 collections require stable object identities that primitive values do not have. Promote only this bounded D-006 slice as one `primitive-array` atomic field with `itemType: 'string' | 'number'`, outside item templates. It is controlled by the application and uses existing whole-value set/remove operations with reference-exact expectations and ordered value comparison. SPEC-022 specifies exact grammar and behavior and explicitly supersedes ADR-005 only for this slice.

## Alternatives

A structural collection with generated identities would introduce non-domain identity and concurrency semantics. Extending the string-enum multiselect would conflate closed choices and freely editable duplicate values. An atomic field is the smallest contract that preserves order and duplicates and uses existing controlled-state semantics. No per-item public address or operation is added.

## Consequences

The Public Experimental field union and native renderers expand; numeric values must be finite and schema assertions remain validator-owned. Equal arrays compare by ordered items for dirty and effective no-op; expectations remain reference-exact. Invalid externally supplied values must not be silently lost. This decision does not promote array assertions, item templates, numeric integer arrays, nullable lists, maps, general variants, recursion, dependencies, releases or external actions. Complete review and approval of the accompanying SPEC and plan are required before implementation.
