# SPEC-023: Nullable String Enums

- **State:** Accepted
- **Version:** 0.1.0
- **Date:** 10 December 2026
- **Milestone:** M37, following completed M36
- **Architecture:** [ADR-040](../adrs/040-nullable-string-enums.md)
- **Plan:** [PLAN-039](../plans/039-nullable-string-enums.md)
- **Accepted baselines:** SPEC-001, SPEC-003, SPEC-004, SPEC-006, SPEC-010, SPEC-011, SPEC-015 through SPEC-019 and SPEC-021, at the versions recorded in STATUS.

## Authority and boundary

[ADR-040](../adrs/040-nullable-string-enums.md) and ADR-005 revision 13 promote the following exception to SPEC-006 for editable nullable string leaves and their manual definitions. The existing diagnostic precedence for protected combinations remains binding. SPEC-022 governs free primitive lists independently.

## Schema and normalized definition

At an already supported editable string leaf, including nested leaves, local reference targets and collection item-template descendants, admit an own `type` array exactly `['string', 'null']` or `['null', 'string']` and an own dense `enum` array containing at least one string and exactly one null. Strings are unique, compared exactly as in SPEC-001; their values and relative order are preserved, without coercion or normalization. The null member may occur anywhere. A standalone null enum, nullable numeric/boolean enum, general union, nullable collection/item root or identity remains unsupported. A string enum with scalar `type: 'string'` remains governed by SPEC-001 unchanged.

The compiler emits the existing `kind: 'string'`, `nullable: true`, and nonempty `choices: readonly StringChoiceDefinition[]` containing only string members. Null is expressed by the existing nullable capability, not a string choice; its original position is not retained. All output is copied and frozen under existing rules. The string-only `enumLabels` map remains keyed by literal string values, including `''`; it does not label null. Null uses existing localized `Set null` and `Null value` texts. Existing text resolver choice contexts retain their string type. A literal empty or blank string retains SPEC-001's visible JSON-literal fallback and is never absence or null.

This extension excludes an own `const` combined with this new enum form; do not extend the fixed/choices coherence rule by inference. The accepted standalone nullable `const` and non-nullable string `const`/enum combinations remain unchanged. Existing supported string constraints, formats, inert defaults and UI metadata apply as before. Discriminator definitions, enum-array item schemas, collection identities, general variants, maps and recursion gain no new forms.

## Inspection, precedence and diagnostics

Only a valid nullable string leaf with own `enum` and no own `const` enters the new enum inspector. The type-array inspection and its branch stopping precede it exactly as SPEC-006. If an own `const` exists (including an accessor), retain SPEC-006's `INCOMPATIBLE_SCHEMA_KEYWORD` at `enum` with `{ keyword: 'enum', fieldType: 'string' }` and its fallback; independently inspect `const` exactly as SPEC-011. The enum remains schema-blocked and its UI members are not traversed. Thus neither a previously blocked schema nor its `const` diagnostics silently become a new capability.

For the new inspector use the existing `INVALID_SCHEMA_KEYWORD_VALUE`, `severity: 'error'`, `source: 'schema'`, field data path, exact enum or indexed document path, and fallback `Schema keyword "enum" has an invalid value.` Parameters always contain `keyword: 'enum'`, `expected`, and the existing descriptor-safe `describeActualValue` metadata; missing or accessor descriptors instead have only `actualType: 'missing' | 'accessor'` besides keyword and expected. Collection descendants and references add the accepted `templatePath` and `referenceChain` provenance, with the same data/document paths as SPEC-006.

| Defect                                                     | Path relative to enum | `expected`                                   | Actual metadata                |
| ---------------------------------------------------------- | --------------------- | -------------------------------------------- | ------------------------------ |
| accessor or non-array exterior                             | `[]`                  | `array of unique strings and null`           | accessor or safe value         |
| empty array                                                | `[]`                  | `non-empty array of unique strings and null` | safe array description         |
| sparse/accessor index or non-string/non-null member        | `[index]`             | `string or null`                             | missing/accessor or safe value |
| repeated string                                            | `[index]`             | `unique string`                              | safe string                    |
| second or later null                                       | `[index]`             | `unique null`                                | safe null                      |
| no string or no null, after all members individually valid | `[]`                  | `at least one string and exactly one null`   | safe array description         |

Inspect own index descriptors in ascending order, as SPEC-001 does, collect every independent member error, and block the entire enum on any error; no count diagnostic is added when any member is invalid. Array descriptor/enumerability and extra non-index properties follow the existing string-enum inspection boundary; do not invoke getters, `Symbol.iterator`, coercion or custom array methods. Schema diagnostics precede UI diagnostics and use accepted sibling ordering. Independently invalid `enumLabels` exterior remains reportable; if enum is blocked, do not inspect UI label members or emit derived incompatibility diagnostics. For a valid enum, label traversal and diagnostics use only the retained string values. Freeze/copy all output and do not retain the input.

Manual definitions may combine `nullable: true` and a valid nonempty string `choices` array on editable string fields and templates without own `fixedValue`. Existing shape, nullable, format and choice validation and locators remain unchanged. If `nullable: true`, nonempty choices and an own `fixedValue` coexist, preserve the pre-existing `incompatible-field-capabilities` error with `members: ['nullable', 'choices']` at its existing precedence, regardless of fixed value validity. Runtime creation wraps this in the existing `INVALID_RUNTIME_OPTIONS` definition envelope with `definitionReason: 'incompatible-field-capabilities'` and `definitionMembers: ['nullable', 'choices']`; `applyFormOperation` uses existing `INVALID_FORM_DEFINITION` and the direct/template locator. Other fixed/choices checks remain SPEC-011's. Do not invoke the validator after a definition defect.

## Controlled behavior and validation

Missing, present null, present `''` and another string are distinct. Existing `set-value` / `set-item-value` with null requests present null; remove requests absence. Expectations, no-effect and stale handling, focus, subscriptions, dirty comparison and structural sharing are unchanged. Neither runtime nor operations enforce enum membership: externally supplied out-of-catalog strings and externally supplied incompatible values remain untouched, and validation remains replaceable. The validator receives the original schema and authoritative complete value; required, enum, pattern and other assertions remain external. No defaults, repairs or optimistic changes are introduced.

## Native projection

The existing string-enum select uses the existing opaque indexed string-choice tokens and disabled placeholder, so the literal empty string is selectable without colliding with missing or null. Add the common accessible null action/status from SPEC-006 to the enum renderer: Set null emits one existing set intention after focusing; confirmed null displays Null value and permits clear to missing. For missing, out-of-catalog or incompatible values the select uses its existing placeholder projection; projection never changes the domain value. Reconciliation, locale changes, render and focus/blur alone emit nothing. Respect disabled and incompatible-ancestor defenses and allow materialization of a missing ancestor as in SPEC-006. Use existing deterministic IDs, text resolution, accessible descriptions and clear behavior. Apply equivalent controlled semantics to the React native select and the Standard/DOM reference; retain each adapter's accepted accessibility and focus conventions.

## Conformance and required gates

Conformance covers direct, nested, referenced and collection item leaves; both type orders and null positions; literal empty and blank strings, explicit null, absence and legacy values; duplicate, sparse and accessor members; strict set/remove operations, rejection and stale expectations; locale, accessible labels and absence of spontaneous writes. [PLAN-039](../plans/039-nullable-string-enums.md) owns implementation and final review.
