# SPEC-049: Editor stabilization for RC.4

- **State:** Accepted
- **Version:** 0.1.1

M51 on develop applies [ADR-063](../adrs/063-editor-stabilization.md) and [PLAN-053](../plans/053-editor-stabilization.md). It supersedes SPEC-014, 043–045 and 048 only for the following Experimental behavior.

## Validation-only conjunction

Under external policy, an ordinary object with explicit object type and direct properties can also carry a nonempty allOf of validation branches. Apply this at the root, nested objects and item objects. The complete array must qualify. Each branch contains only a unique string array required referring to declared fields, or an if schema with then and/or else, optionally with such a required. Consequences may be booleans or constraints on the same object using required and/or properties over existing names. Predicates remain application validation. Never derive new fields, visibility, default values, identity or unconditional requiredness from these clauses.

Delegate each direct branch keyword with EXTERNAL_SCHEMA_VALIDATION at its original path including the branch index. Preserve unknown-key diagnostics in delegated schemas, cycle detection, original validator input, metadata and strict operations. Structural branches, mixed arrays, malformed branch envelopes, references as branches and undeclared contributions do not qualify. Preserve prior rejection or explicit opaque fallback and the static composition dialect. Check consequence properties recursively against declared children and item schemas. Fail closed when structural contributions cannot be ruled out. Follow local references from delegated schemas and report unknown keywords once per original schema location, excluding data and unused targets. Strict policy is unchanged. No general evaluator.

## Conditions and options

Invalid extended conditions report INVALID_UI_FIELD_CONDITION at the authored member, including presentation and collection paths. Report unsupported-target-location at the condition member for unsupported targets, including the item wrapper. Skip ignored fields and item subtrees. Identify the predicate index within groups. For an unresolved source report reason unknown-source and the supplied sourcePath. Preserve literal-incompatible, warnings for ignored targets and unknown keys, and ignored layout behavior. Keep the loader's structural validation independent of authoring paths.

Accept own enumerable data properties set to undefined as omission for schemaPolicy, structuredValues and extendedConditions in TypeScript, compilation, metadata and checked loads. Preserve explicit false, inherited-member behavior, descriptor guards and rejection of external with structuredValues false. Invalid switches report INVALID_COMPILER_INPUT at the option. Effective options alone enter the fingerprint.

## Migration and boundaries

Use producer 7 with format v2. Reject earlier v2 producers, retain legacy v1 handling, and regenerate from original inputs. Document strict plus structured values for existing table and stock editors, default external for the other three editors, limits and application validation. Deliver matching local core and Angular 0.5.0-rc.4 only. Preserve previous archives. No dependency, renderer, template, registry, stable promotion or Git delivery changes.
