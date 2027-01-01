# SPEC-084: Global error navigation in the order column example

- **State:** Accepted
- **Version:** 0.1.0

M86 on develop. Extend only the [private Angular example](077-order-columns.md) under [ADR-098](../adrs/098-order-issues.md) and [PLAN-089](../plans/089-order-issues.md). Preserve [history](079-order-history.md), [interaction performance](080-order-interaction.md) and the existing [field navigation contract](063-field-navigation.md).

## Behavior

Show a compact summary of all current document validation errors whenever saving is blocked by those errors. Count errors separately from affected columns. Group by column in document order, retaining the validator order within a column. Show a meaningful property name and message, distinguish duplicate column headings and keep document, row and unknown issues readable even without a control. Preserve the separate local parse warning.

Provide a direct keyboard-operable action per issue with a column, and previous and next actions cycling through column issues. Indicate the current issue. Navigating to a visible editable property selects the column by field identity, scrolls the picker to it and focuses the property in one action. For a hidden property explain the condition in the selected editor and focus the controlling field when available. For unavailable, omitted or non-focusable targets provide accessible feedback. Never change a value to reveal a property. Never navigate to an unrelated control.

Derive the list from current validation on edit, restore, move, undo, redo and reset. Resolve the current issue against the selected editor after binding. Ignore stale actions and cancel superseded focus, including on manual selection, removal of an issue or a deliberate focus move. A parse error blocks navigation without discarding the draft. Preserve existing save guards, baselines, simulated replies and history. No automatic focus when an error appears or disappears.

## Acceptance

Cover visible and hidden errors, multiple errors per column, missing controls and document errors, races, ordinary keyboard use and recovery from 1,000 columns away. Retain all picker entries and preview cells. Repeat the M82 production workload at 50, 200 and 1,000 columns. At 1,000 target at most 10 ms median and 13 ms p95 per key and 15 ms median per move. No package, dependency, public contract, release or candidate changes.
