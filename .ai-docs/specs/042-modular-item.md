# SPEC-042: Modular selected editor and portable definitions

- **State:** Accepted
- **Version:** 0.1.0

M44 on develop under [ADR-056](../adrs/056-modular-item.md) and [PLAN-046](../plans/046-modular-item.md). These additions are Public, Experimental and Active. They extend SPEC-001, SPEC-039, SPEC-040 and SPEC-041 within these boundaries.

## Selected editor

When a selection change forces blur, keep the block on departing writes. For each actual departing leaf proposal blocked by this guard, report one runtime warning ITEM_EDIT_DISCARDED via schemaDiagnostics with the departing itemId, collection path and relative field dataPath. Never forward the attempted value, report ordinary focus changes as loss, apply the old write to the new item or replay it later. The application remains responsible for cancelling delayed callbacks.

Surface external issues with no displayed field in the selected summary. Identify the relative path and fallback message or code. Keep owner issues, avoid duplicating issues displayed by fields, respect nested and compact presentations, omit and live visibility, and remove old messages on issue or identity changes. Preserve relative and document issue modes. No change to schemaItem, itemChange, text, section or confirmation ownership.

## Portable compiled form

Core and its compiler entry support dynamic compilation. serializeFormDefinition accepts a compiler-produced or successfully loaded definition and returns a versioned JSON artifact. Reject unsupported producer inputs. loadFormDefinition accepts the parsed artifact as unknown and returns a CompileFormResult. Reject wrong versions, malformed records, invalid references, cycles and invalid definitions with an immutable INVALID_DEFINITION_ARTIFACT error, never a partial definition. No getters or mutation of borrowed data. Preserve field, template and presentation identity, order, supported scalar values including negative zero, and actual paths. Detach and deeply freeze the reconstructed graph. Perform structural validation before registering the new definition for shared preparation and selected editing. Ordinary manual definitions keep their existing validation rules. The payload represents static normalized metadata only. The caller supplies matching schema and runtime inputs and controls origin, transport and updates.

## Distribution

Preserve the two package roots, native fallback and controlled form behavior. Add explicit core /compiler and /runtime and Angular /item subpaths. Keep unsupported deep imports blocked. The Angular lightweight entry exposes the same selected directive contract and application controls with section registration. The application supplies the required controls. No implicit native field set, wizard view, list management views or reorder buttons in this bundle. Missing renderers or unsupported structural collections must be observable. Use the full root for full forms and built-in renderers. Reuse shared state, control and presentation semantics. No new framework dependency in core. Strict full-document identity, conflict checks, validation and typed edits apply to both distribution modes.

## Verification

Record reproducible minified gzip bytes for the selected imports, including browser compilation and artifact loading. Check actual retained modules and measure the artifact separately. Aim for at most 85,000 bytes gzip in the built consumer editor, including application integration. Report the isolated figure separately from the external template result. Retain the previous integrity, changes and CPU comparison protocol. No changes to the pilot schema, layout, template or competitor. No registry publication.
