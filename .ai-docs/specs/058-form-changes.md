# SPEC-058: Whole-document change report

- **State:** Accepted
- **Version:** 0.1.0

M60 extends the read surface of [SPEC-057](057-field-restoration.md) under [ADR-072](../adrs/072-form-changes.md) and [PLAN-062](../plans/062-form-changes.md). The owner approved this scope on develop. The addition is Public and Experimental. SPEC-001/002/003 dirty, M59 counts, subscriptions, validation and strict writes are unchanged.

## Inputs and result

Expose the same pure synchronous `getFormChanges({ definition, baselineValue, value })` from core, /runtime and /selection. Supply a valid normalized FormDefinition from compilation or loading and two complete immutable JSON object documents. No selection, runtime, raw schema or default baseline is implied. Compare own enumerable data, independent of presentation, enabled state, conditions, omitted fields and validation. Ignore object key order. Preserve Object.is scalar distinctions, missing versus null, empty string, false, zero, empty object and empty array. Ordered arrays preserve repetitions. No serialization or getter execution. Proxies and malformed definitions are outside the contract.

Return a frozen FormChanges report. `complete: true` means the six arrays below account for the differences and diagnostics is empty. Only a complete report with all six arrays empty can return `hasChanges: false`. On an invalid input or ambiguous match return `complete: false`, conservative `hasChanges: true`, a nonempty diagnostics list and no partial changes. A consumer must resolve the failure before using the report to save or merge. This is a comparison, never a validator.

A FormChange contains a frozen `path`, `before` and `after`. The latter two carry the JSON values or undefined for absence. They follow the caller's immutable data contract. Never freeze or modify caller-owned objects. A FormChangePath uses property strings and explicit `{ itemId: string }` segments at both identified levels. Never encode a path by joining keys or use an index as an identity. Preserve arbitrary JSON keys. Entries in each category follow deterministic traversal of the supplied records and arrays. Compare paths by segments.

## Classification

- `changedFields` records each changed managed leaf once, including inactive discriminated children. Structured values, maps, primitive arrays and unkeyed lists are atomic and compared by JSON content.
- `structuralChanges` records presence or kind transitions at declared object and identified array containers. For missing versus a present container also visit its children against absence. Empty containers are significant. An incompatible container prevents a reliable traversal and gives an incomplete report.
- `unmanagedChanges` records each changed extra member at its first undeclared key, including its whole before and after subtree. Compare the subtree by content. This applies at root, declared objects and matched items. A collection identity belongs to its item.
- `addedItems` and `removedItems` carry the whole unmatched row once, including any descendants. Validate child identities even inside unmatched rows. A new identity represents removal and addition. Match children only under the same parent.
- `reorderedCollections` reports a collection once if the relative sequence of common IDs changes. Include the full before and after ID sequences. Inserting or removing rows alone is not a reorder. Business ordering properties such as listOrder are ordinary fields.

Report the side, path and reason of the first failure. Check JSON and root shape for the baseline, then the current value, before checking managed containers and identities breadth first. A diagnostic path can include a numeric position during JSON inspection. Use identity rules from the existing collection scanner, including nonempty string IDs, uniqueness and diagnostic positions. Reject non-JSON documents, cycles, accessors and sparse lists. No positional fallback. Preserve valid shared subobjects. Do not retain inputs in global caches.

## Limits

Preserve producer 12, portable definitions, the package entry set and tree shaking. No new Angular API, UI, field filtering, reconciliation, operation generation, history, transaction, default application or inheritance. Compare the full documents even when the editor displays one selected item. Consumers own sorting policies, conflict resolution and persistence.
