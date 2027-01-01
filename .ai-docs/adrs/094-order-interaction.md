# ADR-094: Measure and isolate order editor view updates

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/080-order-interaction.md). [M80](../reviews/447-comparison-performance.md) shortened the query in Node but a browser interaction includes scheduling, delivery, application work and layout. [M81](../reviews/448-order-history.md) retained the input gap. Subtracting separate benchmark medians cannot locate that cost.

Use the production Angular example as the boundary. Profile input to the expected DOM state and forced layout, taking separate diagnostic samples. Retain the original external benchmark as the acceptance measure. Prefer narrow, dependency-aware projections and stable immutable references when measurement supports them. Reuse shared metadata only where its interpretation is invariant. Preserve [owner authority](091-order-columns.md), [query-local reuse](092-comparison-performance.md) and [bounded history](093-order-history.md).

Refresh the local view after a control handles input, outside the acceptance callback. A numeric control may still be updating its raw text during emission. Bind a new selection after the current stack so old events cannot write to reused controls under another identity. Keep these timing choices local to the example.

A cache across mutable caller documents, partial validation, timers or a hidden subset of the table would change correctness or workload. D-004, public D-019, D-020, D-032, D-033 and D-048 remain deferred. No release changes.
