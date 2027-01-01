# ADR-092: Bound comparison reuse to the current query

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/078-comparison-performance.md). [ADR-072](072-form-changes.md) requires full inspection and explicit row identities. [M79](../reviews/446-order-columns.md) observes the complete interaction and cannot by itself locate the cost of the query.

Keep getFormChanges synchronous and stateless. Use normalized definitions and local indexes, share work for identical references within a call and avoid unnecessary temporary sets and paths. Equality permits skipping a difference calculation only where no diagnostics are lost. Preserve the shared JSON and identity rules. Reuse preview formatting within the Angular example when its actual inputs are unchanged. Keep measurement code in workspace tools and avoid retaining earlier documents in product code.

Measure against the same builds under [ADR-088](088-route-transfer.md) and [ADR-091](091-order-columns.md). Reject shortcuts that change the workload, weaken inspection or require the application to maintain a change journal. D-004, D-019, D-020, D-033 and D-048 remain deferred. No incremental session, global cache, transport or new model.
