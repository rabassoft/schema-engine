# SPEC-085: Filter the selected order column properties

- **State:** Accepted
- **Version:** 0.1.0

M87 on develop. Extend only the [Angular order example](077-order-columns.md) under [ADR-099](../adrs/099-order-filter.md) and [PLAN-090](../plans/090-order-filter.md). Preserve [runtime visibility](059-control-visibility.md), [history](079-order-history.md), [global error navigation](084-order-issues.md) and [performance](080-order-interaction.md).

## Behavior

Search the selected column's presented properties by label, technical name or relative dotted path. Ignore case, outer whitespace and diacritics. Combine the query with one of All, Modified or Errors. Include only effectively visible fields. Show a result count, an empty state and a keyboard-accessible way to clear both filters. Hide empty sections. Preserve the query and mode across column changes, moves and history. New metadata fields participate automatically, including nested properties.

Keep field instances mounted. While correcting the last error or restoring the last modification keep the active property available until focus leaves it. Restore must return focus to the restored control unless the user moved elsewhere. Keep a visible unparseable draft accessible even when it fails the filter. Distinguish such retained rows from matching results. Preserve guard behavior, native keyboard editing and the independent document summary, including hidden issues. Filters never alter data, history, validation, conditions or save state.

Reviewing an issue or following its warning removes only filters excluding the actual focus target. For a conditionally hidden field follow the existing route to its controlling field. Cancel superseded navigation. Keep the picker, table and other examples independent of search.

## Acceptance

Cover at least 50 synthetic properties and real keyboard, pointer, narrow layout and dark theme scenarios. Exercise errors, drafts, restore, baseline changes, undo, reorder and a hidden error 1,000 columns away. Retain the M82 production workload and limits, measuring Heading even when the search box precedes it. No packages, public API, dependencies, release changes or candidate rebuild.
