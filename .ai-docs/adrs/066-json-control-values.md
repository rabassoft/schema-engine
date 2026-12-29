# ADR-066 — Preserve JSON presence in mapped Angular controls

Accepted revision 1 for M54 under [SPEC-052](../specs/052-json-control-values.md).

A missing property and a property whose value is null can have different meanings. The RC.8 bridge uses null for an empty selection and coalesces missing and null when comparing the editing buffer. A custom editor therefore cannot reliably create an explicit null, and clearing by empty string can remove valid data.

Opt in per control descriptor with `jsonValues: true`. Gate this behavior on normalized JSON shape even for custom names. Keep the existing defaults for components that already use null as a clear signal. Use undefined as the absence marker because it is outside JSON. Apply the same mapping at initialization, comparison, proposal and owner reconciliation. Retain the single Signal Forms buffer and existing renderer outputs. Never inspect raw schema metadata to decide how to write.

[ADR-053](053-item-editor.md) and [ADR-054](054-selected-item.md) still govern registration, acceptance and selection. Existing core operations already distinguish set from remove. This adapter change leaves compilation and fingerprints unchanged under [ADR-057](057-artifact-freshness.md). Retain the local release boundary of [ADR-062](062-release-candidate.md).

Revision 1 addresses the owner's pre-commit review. Seed a missing initial value explicitly in the Angular outlet because Signal Forms can skip an initial undefined binding. Keep later synchronization in FormField. Route functional updates through the guarded setter. Dispatch opted-in JSON proposals synchronously in both editors using the runtime snapshot under ADR-051. Preserve the existing full-form delivery policy for other controls.
