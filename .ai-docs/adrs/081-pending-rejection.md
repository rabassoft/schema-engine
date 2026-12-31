# ADR-081: Bind a late refusal to the outstanding numeric operation

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/067-pending-rejection.md). A product owner can decline a price after the output returns. Global discard also erases another field's incomplete decimal. An unchanged document cannot distinguish refusal from delay.

Keep [ADR-079](079-pending-edits.md) synchronous dispatch and [ADR-078](078-ordered-numeric-input.md) ordered intent. Extend them only with explicit refusal after dispatch in the Angular full form. Index the active head by exact object within one editor. Retire that association before advancing or cancelling the queue. Resolve the live field through the existing identity lookup. Reuse the current queue, parser and pending signal. The control restores its accepted display when there is no newer input to protect. Maintain the [M68 boundary](080-controlled-editing.md) for selected rows.

A path can be reused, and matching a value can select a later edit. Neither is sufficient authority. Changing the synchronous method would silently change its stale-call result. A timer would confuse slow acceptance with refusal. The host cancels obsolete callbacks and owns all transport and persistence. D-011 and D-024 gain only this explicit local decision. D-002, D-020 and D-032 remain deferred.
