# SPEC-063: Locate and reveal a field

- **State:** Accepted
- **Version:** 0.1.0

M65, authorized on develop. Public and Experimental. Extends [SPEC-060](060-field-inspection.md) and [SPEC-061](061-input-validation.md) under [ADR-077](../adrs/077-field-navigation.md) and [PLAN-067](../plans/067-field-navigation.md). Retain [SPEC-001](001-controlled-form-runtime.md) section 13 and the controlled wizard.

## Location

Core, /runtime and /selection expose locateField(snapshot, target). Accept a current field snapshot, its current concrete DataPath (including a parse error path), or an earlier FieldLocation from the same definition and projection. Return undefined for unknown, inactive, removed or foreign targets. Numeric positions are meaningful only in their source snapshot. Capture a location there before waiting. A saved location follows stable item identities across reorder, including two list levels. Owners must invalidate references when identities are recycled.

Return immutable path, stablePath with itemId segments, visible, enabled, presented and containers in outer to inner order. Include sections, grids with cell index, tabs and accordions with panelId, wizard with stepId. Honor compact layouts and projected item boundaries, local index zero and literal dotted keys. Omission gives an empty route. Describe declared placement independently of current panel selection, CSS or application filters. No changes to getUnrepresentedIssues, inspectFieldState, parseErrors or the portable formats.

## Angular

Both public entries expose an optional standalone revealField(editor, target, options?) for form and item bindings. Use a current field or captured location. Return a promise of a typed result with status and the current location where available. Only focused denotes confirmed DOM focus. Report unavailable, omitted, hidden, disabled, inactive-step, not-rendered, not-focusable, cancelled or failed as appropriate. Omission precedes hiding. Never force a condition, enable a disabled control, navigate a wizard, emit a write or simulate clicks. Use inspectFieldState to choose a controlling field explicitly. Preserve ordinary DOM focus and blur semantics.

Support an optional preparation callback for external filters, an optional open callback on panel outlets for application renderers, and a focus target inside the field renderer for custom controls. Open mounted native panels idempotently from outside in. Await rendering before scrolling and focusing. Recheck current identity, state and editor lifetime across waits. A superseding request or deliberate focus move cancels stale navigation. Destroyed or missing destinations must never redirect focus to a different row. No persistence or global selector by field name.

## Acceptance

Cover full and selected editors, repeated identities under different parents, reorder, disappearance, nested layouts, custom and native controls, errors from both sources, inaccessible fields, controlled steps and focus races. Exercise real Chromium keyboard interaction. No required edits to existing controls. Producers 12 and 13 remain unchanged. Compare the unused selected route to M64 and record used cost separately. Only the complete consumer pilot can establish the 85,000-byte gzip ceiling.
