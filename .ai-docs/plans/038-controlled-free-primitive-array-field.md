# PLAN-038: Controlled Free Primitive Array Field

- **State:** Completed, revision 0
- **Date:** 2026-12-10
- **Milestone:** M36
- **Review:** Complete independent design review passed with zero findings on 2026-12-10.
- **Authority:** [ADR-039](../adrs/039-controlled-free-primitive-array-field.md), [SPEC-022](../specs/022-controlled-primitive-array-field.md)

[Final implementation review](../reviews/353-ordered-primitive-lists.md).

## Delivery

1. Review the complete ADR, SPEC and plan together; correct and repeat all applicable review areas to zero findings before approval or code.
2. Add failing conformance tests, then implement core compiler classification, normalized contracts, descriptor-safe definition/data checks, controlled whole-list requests and operations, ordered no-op/dirty and issue routing. Preserve SPEC-017 and M10 behaviors.
3. Implement independent native projections in Angular, Standard and React as applicable to the currently active adapters, with keyboard accessible ordered add/edit/remove/move, invalid-data protection and controlled confirmation. Add shared scenario and target-level tests.
4. Verify workspace formatting, lint, type checks, all tests and builds, package checks, documentation and diff checks. Run full independent implementation review; correct and repeat complete review until zero findings. Record outcome and compact current state according to AGENTS.md.

## Boundaries

No item templates, item operations, list assertions, additional item types, defaults, dependencies, versions, release, publication, commit, push or external operation. Preserve the existing pilot and paused work. Stop for an accepted-document conflict or any scope/contract change beyond the approved documents.
