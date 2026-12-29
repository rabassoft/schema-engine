# SPEC-057: Individual field restoration

- **State:** Accepted
- **Version:** 0.1.1

M59 extends SPEC-001/002/003, SPEC-037, SPEC-039/040, SPEC-047 and SPEC-052–054 under [ADR-071](../adrs/071-field-restoration.md) and [PLAN-061](../plans/061-field-restoration.md). The owner approved the bounded change on develop. The following additions are Public, Experimental and Active in the workspace.

## Saved state

Core root, /runtime and /selection expose getFieldChange(field), getChangedFields(snapshot) and requestFieldRestore(runtime, field). A field is an actual FieldRuntimeSnapshot. The first call returns immutable information with dirty, baselinePresence (FieldPresence or undefined) and canRestore. Use the existing immutable input contract for referenced values. No matching saved row, ambiguous identity or unknown snapshot means unavailable, never a request to remove. A missing property of a matched row is a real saved absence. Keep the existing default baseline semantics in selected editors. Supply baselineValue explicitly to retain a saved reference over external updates.

The inspector compares managed leaf presence, treating a missing ancestor as absence for that leaf. Incompatible ancestors prevent restoration. Preserve all distinctions between missing, null, empty string, false, zero and empty containers. Compare scalar values with Object.is, ordered primitive arrays as before, and compatible structured JSON by content (object order irrelevant, array order and repetitions significant). Invalid saved values cannot be written. Keep the existing snapshot dirty flags, structural ownership, strict operation expectations and validation unchanged. Inspector dirty may therefore differ from legacy dirty for blocked leaves and detached equal JSON.

The summary is a frozen array of the changed field snapshots in snapshot.fields order. Its length is the count. Include changed hidden, disabled and unlisted leaves but exclude structural changes, unmanaged members and rows without a baseline match. Selected Angular summaries are limited to the selected item. Contained changes in a structured value count once. Compare per immutable snapshot, preserve unrelated identities and reflect baseline-only replacements even if dirty stays true.

## Restore

Use the current runtime's exact field snapshot. Foreign or stale handles, clean, unavailable, inactive, disabled and incompatible targets emit nothing. Return the existing RuntimeActionResult for dispatched requests and undefined when skipped. A restore requests one ordinary strict set for a saved value or remove for a saved absence. Preserve identity and relative paths at both identified levels in full forms. Selection supports the existing first-level item leaves. Never address a write by index. Do not remove empty parents or synthesize missing rows. Restoring a saved value may recreate missing object ancestors. A missing parent and an empty parent remain distinct in structural dirty state.

Preserve synchronous confirmation, veto, operation expectations, data ownership, validation, field interactions, selection isolation and consecutive intents. Never commit a baseline, auto-save, change selection, replay rejected data or emit on initial binding, reorder, external refresh or baseline replacement. An owner that accepts a request still supplies immutable values as before.

## Angular and boundaries

Expose dirty(), baselinePresence(), canRestore() and restore() on injected SCHEMA_CONTROL in both entries for mapped controls. The application frame owns the accessible button, label and styling. Restore must bypass ordinary empty-input coercion. Expose changedFields() on form and item bindings. Both public [schemaItem] components export the existing instance as schemaItem. A captured restore command uses the latest binding consumed by Angular. A pending owner input change alone cannot invalidate that command. Once a different selection is bound the command expires, including on return to the same identity. Never redirect a retained command to a new row. Preserve existing control registrations and directive inputs/outputs. No mandatory UI or design system dependency. Retain the lightweight selection graph, current schema dialect, portable v2 producer 12 and core independence. No inheritance, applying defaults, history, global reset, transactions, collection editing extensions, changes to the template or remote actions. Review 364 remains separate.

Verify the private pair locally, measure the loaded selection path separately and give the consumer a reproducible check for the integrated 85,000-byte gzip budget. Only the real template production build can establish that result.
