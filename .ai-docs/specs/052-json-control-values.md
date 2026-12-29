# SPEC-052: Explicit JSON values in Angular controls

- **State:** Accepted
- **Version:** 0.1.1

M54 extends point 5 of [SPEC-039](039-item-editor.md) under [ADR-066](../adrs/066-json-control-values.md) and [PLAN-056](../plans/056-json-control-values.md). The addition is Public, Experimental and Active.

A control registered with `provideSchemaControls` may set `jsonValues: true` on its `SchemaControl` descriptor. Apply this setting only to a normalized `structured-value` field with `shape.kind === 'json'`, including opaque fields and names chosen by the application. Omission and false keep the existing contract. Other shapes retain their existing semantics even if they reuse the same control.

For these opted-in fields, both the confirmed value and the synchronized Signal Forms buffer distinguish missing (undefined), null and the empty string. A user write of any JSON value, including null, the empty string, false or zero, proposes setting that value. Only undefined requests removal. Compare against presence before proposing a change. Removing a missing value and writing an unchanged primitive are silent. No writes on initialization, external replacement or selection change. Preserve explicit values on rejection and restore the owner value in the editor. Disabled or inactive controls cannot edit.

Keep the existing controlled operation and selected-item contracts of [SPEC-040](040-selected-item.md). Retain strict expectations, identity, synchronous selected-item writes, and external validation of the original document regardless of requiredness. Preserve selection clearing, empty choices, free text, nullable scalar fallback, built-in controls and model ownership. Do not infer schema validity from the editor.

Keep the compiler, portable format v2 and producer 11 unchanged. Prepare matching local core and Angular archives. No publication, Git delivery or consumer changes.

## Revision 0.1.1 — RC.10

An opted-in JSON control mounted through the outlet receives its initial value even when missing. This includes a required Angular model that accepts undefined, a model with a default and a classic value accessor. An external binding is never a user intention.

Mapped field value updates through `update` use the same interaction guards and write path as `set`. For opted-in JSON on the full form, deliver each distinct write synchronously. An owner that accepts before repaint uses `confirmOperation` under [SPEC-037](037-controlled-configuration-fields.md). Compare each new intention with the latest confirmed presence. Rejection must restore the last accepted value. Preserve synchronous selected items and existing behavior for other full-form controls. Prepare only the matching RC.10 pair.
