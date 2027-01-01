# ADR-093: Keep bounded document history in the order editor owner

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/079-order-history.md). The order editor already owns immutable configurations, row identity and a separate save queue under [ADR-091](091-order-columns.md). Its activity log has no undo semantics. The [change report](072-form-changes.md) can contain overlapping differences and cannot reliably reconstruct an inverse operation.

Use a private TypeScript helper independent of Angular and the DOM. Keep at most 50 transitions by retaining immutable document references and sharing unchanged columns. The Angular owner uses signals to expose availability and current state. Record at the applied item or move boundary. A proposal alone cannot establish a history entry. Group by input session and property, never by a timer. The activity log, DOM, validation, selection and save queue remain outside the stored documents. Replies only affect the existing saved baseline. Use explicit buttons without intercepting native undo.

This is a private exercise of D-019. Public commands, batch or transactional APIs (D-021), collaboration (D-020), persistence (D-032) and a general property inspector (D-033) remain deferred. No package API, dependency, cache in the comparator, serialized history, release or change to the RC.1 archive.
