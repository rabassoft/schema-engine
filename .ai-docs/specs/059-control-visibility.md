# SPEC-059: Mapped control visibility and selected transfer

- **State:** Accepted
- **Version:** 0.1.0

M61 extends [SPEC-039](039-item-editor.md), [SPEC-045](045-editor-scenarios.md), [SPEC-054](054-selection-runtime.md) and [SPEC-057](057-field-restoration.md) under [ADR-073](../adrs/073-control-visibility.md) and [PLAN-063](../plans/063-control-visibility.md). The owner approved this bounded addition on develop. Public and Experimental.

## Control visibility

The Angular root and /item expose a required readonly `Signal<boolean>` named `visible` on `SchemaControlState` injected through `SCHEMA_CONTROL`. For a mounted mapped field it reflects effective visibility in the bound runtime snapshot, including inherited editor conditions on objects, sections and collections. Update when the controlling value, external document or bound item changes. Respect item identity after reordering. A visible disabled field stays visible. Reading the signal never emits operations, changes validation or focus, or discards data. Existing dirty and changedFields include hidden changes as before.

Do not infer visibility from CSS, focus, application filters, active tabs or viewport position. An omitted control need not be mounted. The template owns search, message text, counts, focus retention during filtering and navigation to errors hidden by its own filters. Test doubles implementing SchemaControlState must supply the new signal. No new input, filter callback, component, core behavior, operation or schema option.

## Distribution and compatibility

Retain the public entry points, Angular Signal Forms, producer 12, v1/v2 admission, reference and identity checks, strict writes, diagnostics, wizard and discriminated-object support, full forms and loaded/dynamic selection. Preserve the existing M60 first-failure contract under [SPEC-058](058-form-changes.md). A diagnostic describes one failure. Neither side is certified valid by the comparison. Validate independently.

Measure gzip level 9 on cold static dependencies, including the split route totals and full pages. Aim to save 2,000 bytes relative to the private RC.1 on the same rbTable route, with 3,000 as a stretch target. The integrated budget stays 85,000 bytes. Smaller measured wins are acceptable when further savings would weaken checks or add disproportionate complexity. Report local models and real consumer measurements separately. No shift to startup, new loading protocol, definition rewrite or unchecked fast path.
