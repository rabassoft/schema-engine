# SPEC-067: Reject an outstanding numeric proposal

- **State:** Accepted
- **Version:** 0.1.0

M69 on develop, authorized by the owner. Experimental. [ADR-081](../adrs/081-pending-rejection.md) and [PLAN-072](../plans/072-pending-rejection.md). Supersedes only the exclusion of late numeric refusal in [SPEC-064](064-ordered-numeric-input.md) and [SPEC-065](065-pending-edits.md) for a live Angular full-form queue. Preserve strict operations, [input validity](061-input-validation.md), [selected decisions](053-item-acceptance.md) and [controlled editing](066-controlled-editing.md).

## Decision

Expose `SchemaFormDirective.rejectPendingOperation(operation: FormOperation): boolean`. Once the synchronous output has returned, the application may decline the exact emitted numeric operation while it is still the outstanding head of that editor and field. Return true exactly once on acceptance of this decision. Rejecting is synchronous and may immediately emit the next distinct operation. The application must stop any delayed callback for the rejected operation and must never publish its result. Decide before installing an accepted document. Use the existing rejectOperation and confirmOperation during dispatch. Refuse late decisions during operation dispatch on this editor to keep callbacks independent.

Return false without side effects for a copy, duplicate, foreign editor, unrelated programmatic request, settled operation or stale field. A reorder keeps a live operation bound to the same identity. An echo or replacement observed by the editor, removal, hiding, disabling, restore, discard, successful binding replacement or destruction terminates the corresponding right to reject. An unrelated edit or equal copy alone leaves it pending. The editor cannot observe host changes before they reach the binding. Field names, values and indices cannot authorize rejection.

## Reconciliation

Remove just the rejected head. Preserve later intents under the existing ordering and coalescing rules. Skip a successor already satisfied by the current confirmed presence. Produce each remaining operation against that presence, preserving absence, null and zero. Never retry a refused operation automatically. The application alone owns value and baseline. Keep the existing pendingEdits signal continuous across successors, settle it synchronously on queue exhaustion and re-evaluate wizard availability without advancing automatically.

With no later intent, reconcile valid displayed input with the accepted value by the next render, including while focused. Keep incomplete or invalid text and its parse error even on the same field. Preserve sibling drafts and pending operations. Refusal alone cannot create a validation error. Do not change global discard semantics.

## Verification and limits

Cover both renderers, rows, wizard controls, supersession, re-entry and stale attempts. Preserve the 240 keyboard and 24 lifecycle checks on Angular 22.0.6 and 22.3.4. No new selected-editor behavior or transfer growth against [RC.6](../reviews/428-refocus-candidate.md). Preserve core, producers 12 and 13, package versions and the private archives. No remote protocol, promise-returning API, persistence, deadlines, retries or general pending state for other field types.
