# SPEC-079: Undo and redo in the order column example

- **State:** Accepted
- **Version:** 0.1.0

M81 extends [SPEC-077](077-order-columns.md) in the private Angular reference application under [ADR-093](../adrs/093-order-history.md) and [PLAN-084](../plans/084-order-history.md). D-019 is active only for this example. Preserve the selected editor, [field restoration](057-field-restoration.md), [comparison](058-form-changes.md) and [performance workload](078-comparison-performance.md).

## Behavior

Provide keyboard-accessible Undo and Redo buttons with availability and feedback. Keep native input shortcuts and focus behavior. The owner applies the accepted column immediately. Record a step only for a changed document. Rejects, unchanged values, selection, sending and receiving replies create no steps. A new accepted edit after undo clears redo. Limit the combined history to 50 actions, evicting the oldest first. Start empty on a new demo instance.

Group consecutive typing in one text or numeric property of the same column during one focus session. Close the group on leaving the input, changing column, saving or navigating history. Returning to the initial value within a group leaves no empty step. Each choice, toggle, field restoration and successful move is an individual action. Keep the current selection by field identity across undo and redo, including moves and changes to other columns. Recompute the preview, comparison and validation from the resulting document.

Keep unparseable input outside history. Block history navigation while such a draft is present and explain how to proceed. Accepted data that fails document validation, including a hidden field, can be undone and redone. Preserve the existing save guard. Reset to saved explicitly discards drafts, cancels simulated saves and clears both directions even when only history remains.

## Saving

Only a successful newer reply advances the baseline. Traversal preserves the pending requests, their identities and the baseline. Saving B after changing A to B, undoing to A and receiving the reply for B leaves A modified against B. Redo to B is then clean. A stale reply must never rewind a newer save. An obsolete request must not block sending a value restored by history. Keep history available after a save, including when the document is clean.

## Evidence

Cover branching, capacity, identity, draft, grouping, restore, reset, invalid data and outstanding saves in unit and Chromium checks. Retain the 54 existing Angular browser scenarios. Compare production input time and retained heap at 50, 200 and 1,000 columns against M80. Record limitations and any missed timing goal. Keep published package inputs and compiled distributions unchanged and preserve the private RC.1.
