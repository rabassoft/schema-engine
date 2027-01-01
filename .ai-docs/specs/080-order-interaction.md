# SPEC-080: Interactive performance in the order column example

- **State:** Accepted
- **Version:** 0.1.0

M82 on develop. [ADR-094](../adrs/094-order-interaction.md) and [PLAN-085](../plans/085-order-interaction.md). Preserve the [property editor](077-order-columns.md), [comparison workload](078-comparison-performance.md) and [history](079-order-history.md).

## Behavior

Apply edits immediately by identity. Keep full validation and the aggregate comparison enabled by default on the current document and acknowledged baseline. Retain the independent comparison-off benchmark. Show the correct changed and invalid markers, ordering, pin offsets, widths, current heading and all formatted cells for all five records. Preserve focus, keyboard selection, hidden errors, restoration, the 50-action history, undo and redo with pending saves and reversed replies.

Keep every visible column and all picker entries mounted. Preserve the same input sequence and observable results. No throttling, virtualization, deferred validation, synthetic early completion or changes to the measured endpoint. Confine work to the private example, workspace measurements, tests and documentation. No package changes, public APIs, dependencies or changes to either private archive.

## Evidence

Profile the current production interaction before selecting optimizations. Separate query, validation, owner projections, view updates and layout where observable. Report any unattributed or overlapping intervals. Keep instrumentation outside the normal timed comparison.

Compare uninstrumented builds with 50, 200 and 1,000 columns in alternating Chromium runs. At 1,000 with the aggregate query, target at most 10 ms median and 13 ms p95 per heading key and 15 ms median per move. Avoid material regression at smaller sizes. Report sample sizes, scheduling limits, misses and variability. Require functional parity even when a timing goal remains open. If the limiting change requires product work, document the evidence and defer it.
