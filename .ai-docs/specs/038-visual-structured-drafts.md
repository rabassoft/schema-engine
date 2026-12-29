# SPEC-038: Visual structured drafts

- **State:** Accepted
- **Version:** 0.1.0

[ADR-052](../adrs/052-visual-structured-drafts.md) and [PLAN-042](../plans/042-visual-structured-drafts.md) implement the M40 scope. This replaces only the JSON text projection in [SPEC-037](./037-controlled-configuration-fields.md). Its opt-in grammar, immutable operations, identity, validator and acknowledgment rules continue to apply.

## Neutral editor

The core root exports createStructuredDraft, StructuredDraft, StructuredDraftNode and StructuredDraftAction. Pass a normalized structured field shape and an optional existing JSON value. Omission initializes an explicit new draft. Reject incompatible captures without reading accessors or mutating input. An immutable draft exposes value, changed, conflictsWith(presence), node(path) and edit(path, action). Paths are relative arrays of exact strings or numeric list indices. Invalid targets and edits return undefined. Changed compares against the captured original including presence and exact scalar types. Editing copies ancestors only. A node describes its declared shape, selected shape, value and available type alternatives. A free JSON object behaves as a map and an array as a list.

- Set a compatible scalar, including finite numbers and exact enum choices. Preserve existing out-of-enum values until changed. Select a union branch in authored order or any JSON kind explicitly. Switching to a different kind starts a fresh value. Never coerce between kinds.
- Initialize new values with empty containers, required children only, first choice or empty string, zero, false, first union branch or null for unrestricted JSON. Preserve existing missing properties. Add missing declared properties and remove optional ones. Unknown record members survive untouched. Open records also allow editing extra keys. Never create undeclared members of closed records.
- Add, rename and delete literal map keys including empty and prototype-like names. Reject collisions, including absent declared names. Append, duplicate, move and delete list elements. A duplicate can be edited independently. Positions never become domain identities.

## Angular projection

The existing native structured renderer recursively composes named controls, grouping records and rows, exposing optional fields and type choices, and displaying short summaries when closed. No JSON serialization is needed for editing. All actions are keyboard accessible. Invalid numbers or unfinished key changes prevent accidental confirmation. Show local problems at their controls. Continue showing the validator's issues on the owning field. A type-incompatible original must never be silently replaced. Clear remains an explicit owner operation.

The Angular root exports provideStructuredControls, StructuredControlContext, StructuredControlPresentation and StructuredScalarControl. A scoped resolver receives the owning normalized field, relative path, selected shape and label. It can supply label, keyLabel, labelProperty for list headings and a scalar component. A component receives context and scalar value and emits valueChange. Reject incompatible outputs. Resolve controls without reading schema or changing ordinary renderer testers. No provider is required.

Cancel drops the draft. Confirm proposes at most one typed replacement through the existing field outlet, only on change. Never apply the draft to baseline, automatically retry, or write a stale draft over an external replacement. Keep an externally conflicted draft until cancellation. Use the owning identity after reordering. Disable writes on noninteractive fields. Existing owner rejection and synchronous confirmation behavior is unchanged.

All additions are Public, Experimental and Active. No advanced UI Schema syntax, framework validation bridges, drag and drop, history, schema recursion or other native framework projection is introduced.

## Conformance details

- JSON type selection uses string, number, boolean, null, map and list in that order. Use the indices of node.alternatives. The command set edits scalars. The command select chooses a type index. Add, remove and rename address a map or record. Append, duplicate, delete and move address a list. A move uses a final zero-based index. Reordering two entries of a dictionary alone does not count as a data change.
- View-only row tokens survive moves. Resolve every enclosing list index again at event time, even before Angular repaints. Reject deleted tokens. Keep tokens out of the committed value. Deep groups from the fifth relative segment open on demand.
- Validate the original external presence at confirmation, including the owner's reference. A missing ancestor may be materialized through existing operations. A blocked incompatible ancestor cannot be edited. Existing out-of-schema types require explicit clearing or correction by the owner. Never manufacture a repair when opening the editor.
- Tests must cover nested maps, arbitrary values, creation from missing, required and optional children, lists of records and alternatives. Exercise custom scalar controls and fallback, duplicate keys, unchanged confirmation, cancellation, stale external replacements, rapid row events and identified-parent moves.
