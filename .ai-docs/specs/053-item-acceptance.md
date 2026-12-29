# SPEC-053: Synchronous approval of selected item edits

- **State:** Accepted
- **Version:** 0.1.0

M55 extends [SPEC-040](040-selected-item.md) and [SPEC-052](052-json-control-values.md) only for the two Angular selected editors. Approved on develop under [ADR-067](../adrs/067-item-acceptance.md) and [PLAN-057](../plans/057-item-acceptance.md). The addition is Public, Experimental and Active.

## Decision and ordering

SchemaItemConfig optionally accepts `acceptItemChange: (operation: SetItemValueOperation | RemoveItemValueOperation) => boolean`. Omission or undefined retains delegated synchronous acceptance. With the callback, ask the owner once about the exact strict operation after successful application to the session document and before confirmation. It includes the collection, actual identity, relative path, expectation and proposed set value or removal. Only literal true permits confirmation. False is an ordinary rejection. Exceptions, invalid callbacks and non-boolean results reject with an ITEM_DECISION_FAILED diagnostic at the relative path. No asynchronous decision, retries or implicit persistence.

The decision is synchronous and side-effect free. It must not re-enter editing or change the selection. Do not confirm a superseded decision. Only successful confirmation advances the selected session and emits itemChange once. The owner replaces the matching row immutably in this output. Ignoring the output never vetoes the edit. Preserve external replacement, identity, conflict checks, baseline and selection isolation. No decision for unchanged or failed operations.

## Rejection

Keep the previous confirmed document and projection. Never include a rejected edit in another proposal, even on a different field before render. Preserve prior accepted changes. Restore bound controls automatically on synchronization without writing again or having to supply a new document. Preserve focus and unrelated drafts. Custom renderers must honor external bindings. Cover text, JSON null and empty strings, removals, structured replacements and direct and functional writes. Keep the existing schemaForm API, compiler, portable format v2 and producer 11 unchanged.
