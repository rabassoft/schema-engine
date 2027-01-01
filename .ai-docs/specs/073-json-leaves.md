# SPEC-073: Atomic JSON values in Angular editors

- **State:** Accepted
- **Version:** 0.1.0

M75 on develop. Owner-approved clarification of [SPEC-052](052-json-control-values.md) with [ADR-087](../adrs/087-json-leaves.md) and [PLAN-078](../plans/078-json-leaves.md). Preserve the public surface and the delivery rules of [SPEC-072](072-input-readiness.md).

## Contract

A mapped free or opaque JSON field represents one value in both Angular editors. Initial binding, external replacement, rejection, restoration and selection changes must tolerate ordinary JSON keys such as `hasOwnProperty` at any depth, dictionaries with a null prototype, frozen values and arrays of objects. Preserve the original data and all own JSON entries. Never attach tracking metadata to the owner's data or to an edit supplied by a control. Do not materialize child controls for the contents of a JSON leaf.

Keep `state.value()` owner-controlled. The writable `state.formField().value`, outlet controls and classic accessors must receive the actual value. Keep touch, disabled state, errors and reset behavior. Preserve opted-in absence versus null, empty string, false and zero, synchronous set/update and strict expectations. Preserve existing legacy clear semantics. Rebinding and rollback are silent. Only intentional edits and explicit restore can change a document. Keep selected row identity and full-form readiness.

## Acceptance

Reproduce the Angular 22.0.6 failure and pass the same cases on 22.3.4. Include permanent tests in the installed consumer bank under [SPEC-071](071-private-candidates.md), extending the required suite without removing existing identities. Preserve the five definitions, producers 12 and 13, peer range, candidate checks and both sets of transfer ceilings. No change to core, public API, other field semantics, release target or existing artifacts.
