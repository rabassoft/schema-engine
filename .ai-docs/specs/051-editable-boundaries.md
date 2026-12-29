# SPEC-051: External rules at editable boundaries

- **State:** Accepted
- **Version:** 0.1.1

M53 on develop follows [ADR-065](../adrs/065-editable-boundaries.md) and [PLAN-055](../plans/055-editable-boundaries.md). It updates SPEC-045 and SPEC-048 through SPEC-050 only within the following Experimental external compilation scope. The application still validates the entire original document.

## Structural checks

Enforce declared names at fixed object controls, including roots, static compositions, discriminated catalogs, records with individual children and identified collection items. Retain the original path, name and opaque-owner recovery rules of SPEC-050. Unknown names that require an unavailable control still fail at unrecoverable boundaries. Keep catalog checks on individual list item records. Scalar controls never become open objects.

Stop the structural check at an opaque whole-value editor, an unconstrained JSON value or a dynamic map. A constraint on its contents must preserve that editor and its siblings. This includes nullable objects projected as JSON, unconstrained boolean schemas, maps of typed values, pattern-based objects projected as JSON, unconstrained lists and references to those declarations. Retain the original input and EXTERNAL_SCHEMA_VALIDATION at the delegated rule. Never derive new controls from a constraint. Keep inspecting reachable references, cycles and unknown keywords independently of the structural check.

Apply this boundary consistently to direct if/then/else, dependentSchemas, dependentRequired and validation-only allOf, including nested properties, required, items, contains and structured const and enum literals. A literal false in a properties constraint prohibits the name without requiring a control. This exemption never cancels a separate requirement or treats a false literal in data as a schema. Direct dependentRequired checks declared triggers and dependent names at the same locations as dependentSchemas. Identify a missing name by its authored trigger or array index and parameters.property. Do not infer unconditional requiredness or identity.

## Annotations and compatibility

Allow title, description and $comment strings and examples arrays in then and else objects of eligible validation-only allOf branches. Annotations add no fields or independent warnings. Treat examples as data. Keep the existing branch envelope and whole-array check, including rejection of malformed metadata. Other dialect limits, strict policy, operations, adapters and runtime APIs remain unchanged.

RC.7 used format v2 producer 10. Reject older v2 producers, preserve v1 reading and require regeneration from the original inputs. CLI failures preserve the previous file. Prepare only matching core and Angular archives. No publication, commit, push or template changes.

## Revision 0.1.1 — RC.8

Check dependencies and conditional consequences on static wrappers with the combined editable fields of their branches. A validation-only conjunction still needs direct properties. Recoverable objects may absorb structural failures only inside the replaced editor. A shared definition used outside it retains its checks. Independently inspect references, cycles and unknown keywords. Preserve the same delegated warning locations regardless of where definitions appear in the document.

Treat list elements projected to an empty JSON editor like unconstrained elements even when the source has delegated assertions. Dynamic map keys remain free. A typed value with individual child controls retains its own catalog, including when a constraint addresses a specific map key. Retain the original application validation contract.

Supersede RC.7 with local core and Angular 0.5.0-rc.8. Use format v2 producer 11 and require regeneration from original inputs.
