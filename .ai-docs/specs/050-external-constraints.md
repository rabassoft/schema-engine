# SPEC-050: Consistent external constraints

- **State:** Accepted
- **Version:** 0.1.1

M52 on develop follows [ADR-064](../adrs/064-external-constraints.md) and [PLAN-054](../plans/054-external-constraints.md). It updates SPEC-045, 048 and 049 only for the following Experimental external compilation behavior. The application validates the complete original input. Strict policy, static composition, field identity, operations, renderers and UI rules are unchanged.

## Editable properties

On ordinary objects with explicit object type and direct properties, check the consequences of direct if/then/else, dependentSchemas and the validation-only allOf subset against the same declared catalog. Apply this at the root, nested objects and item objects. Predicates do not declare controls. Keep the existing branch envelope and whole-array check. Permit optional string $comment and description on each branch alongside its assertion. Ignore these annotations for delegation warnings. Neither annotation alone qualifies a branch.

Follow constraints on existing children, local references and array items. Check each object key in a const or enum value, including nested objects and arrays, against the corresponding declaration. Literal keys are data even if named like schema keywords. Keep scalar constraints and valid existing paths. This check covers declared shape, never general satisfiability.

If a constraint introduces an undeclared name, reject an unrepresentable root or item with INCOMPATIBLE_SCHEMA_COMPOSITION at the offending schema location. Include the missing name in parameters, also for required indexes. Prefer the property location when both properties and required introduce that name. For a recoverable property retain the original schema as an atomic opaque value, with EXTERNAL_SCHEMA_VALIDATION identifying the offending location and opaque owner. Never derive new fields or silently discard arbitrary branches.

### Corrections in 0.1.1

Check the editable names of each use of a static composition or discriminated object, including properties from sibling branches, common fields and referenced contributions. The existing dialect still governs eligibility and conflicts. Never collect names from a predicate, consequence or validation-only branch. A definition used exclusively for validation stays outside the editable catalog even when nested. Scalar restrictions may target boolean declarations. A nested then or else contributes constraints only when its own object has an if. Continue inspecting delegated references independently of this rule.

## References and artifacts

Check reachable local JSON Pointer references in delegated schema positions, including predicates and opaque fragments. Reuse the document pointer decoder and existing INVALID_SCHEMA_REFERENCE and UNRESOLVED_SCHEMA_REFERENCE diagnostics at the authored $ref. Report the resolution reason and reference. Preserve cycle checks and ordinary editable-reference diagnostics. Skip unused definitions and literal data. No network lookup or new vocabulary for anchors, external resources or dynamic resolution.

Retain the original metadata for fingerprints and validation. Advance the v2 producer to 9, reject earlier v2 output and keep legacy v1 handling. CLI errors must preserve previous output. Prepare only the matched local core and Angular 0.5.0-rc.6 archives. No publication, commit, push or template edits.
