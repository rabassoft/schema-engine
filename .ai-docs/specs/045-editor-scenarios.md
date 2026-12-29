# SPEC-045: Application editors and step validation

- **State:** Accepted
- **Version:** 0.1.1

M47 extends SPEC-001, 012, 016, 018–020 and 037–044 only as specified here under [ADR-059](../adrs/059-editor-scenarios.md) and [PLAN-049](../plans/049-editor-scenarios.md). All other limits remain in force.

1. Compilation remains strict by default. With `schemaPolicy: 'external'` the application validates the full original JSON. Delegate unsupported validation constraints with path warnings. Represent unsupported property shapes as opaque structured JSON with detached original schema metadata, addressable by a custom renderer. Never execute metadata. Do not recover invalid identities, broken layout, recursive references or excessive collection depth. Preserve checked artifact correspondence including the new option. Verify all three application schemas, including boolean edits of a heterogeneous property.
2. In a wizard a synchronously valid current step without global errors permits asynchronous validation even with future synchronous errors. Supply the entire controlled value. Preserve synchronous errors and reject stale responses. Pending or failed validation blocks advance and completion. Project pending state and step issues. When a remote issue blocks the current step, expose its validation even in touched mode and disable the relevant forward action. Recheck when selecting a different step on an incomplete document. Other forms keep whole-document eligibility.
3. Angular local text covers wizard headings, navigation, status, progress and collection actions with positions. Retain fallback and reactive locale changes without recompilation.
4. Registered controls receive enablement and enum array options. Support application wrappers for objects, lists and rows, tabs, accordion, wizard and step headings with library-owned contents and actions. Applications own insertion values and IDs. Keep native defaults.
5. With `extendedConditions: true`, extend UI conditions for fields, objects, lists and sections with conjunction, disjunction, inequality, membership, filled tests and explicit item or document lookup. Recompute from controlled values. Hidden or disabled descendants cannot be edited. Hide empty headings. Preserve stored values.
6. Control context supplies reactive read-only sibling lookup within the same parent including the selected collection item.
7. Only the explicit `inactiveAlternative: 'remove'` operation option may remove outgoing alternative properties during an accepted discriminator switch. Preserve unrelated and shared properties, the input document and strict conflict checks. Default behavior retains inactive values.

### Integration corrections in 0.1.1

Check reachable local reference cycles before delegation. Preserve detached fragments within structured lists and maps. Apply SPEC-041's literal-first resolution to all condition targets. Owner-local fallback discards the rejected layout's conditions. An invisible object or collection cannot represent an issue in the selected summary. Empty headings depend on the visibility of the complete nested layout.

A cleanup proposal must match both the discriminator and the presence and value of each outgoing key. Preserve the immutable source for a runtime proposal. A copied, transported or manually constructed proposal needs the caller's original `expectedDocument` for deletion. Missing evidence and mismatches fail atomically with `STALE_OPERATION`. Ignore unrelated changes.

Under [ADR-057](../adrs/057-artifact-freshness.md), replace the producer revision in SPEC-044 with 3. Earlier producers may contain misdirected rules or incomplete metadata. Keep the v2 format, v1 compatibility and existing mismatch semantics. Regenerate v2 artifacts from source.

No application persistence, new list depth, recursive compilation, public release or template edits.
