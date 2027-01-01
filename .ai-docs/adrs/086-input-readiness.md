# ADR-086: Observe delivery before owner actions

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/072-input-readiness.md). A mapped Signal Forms write can precede its schemaOperation by one render. A valid snapshot and empty numeric queue can therefore describe the previous text. A host busy flag cannot cover time before the output. Forcing every keystroke through immediately would require every owner to advance the strict expectation synchronously between same-turn writes. Owners updating a bound value on render currently receive the final coalesced edit.

Keep that delivery policy. Observe only the gap the adapter owns with signals. Combine it with [numeric pending work](079-pending-edits.md) for action availability, leaving numeric decisions and document validation independent. Keep the aggregate in the full-form adapter. Use live field identity and clear canceled work. The owner checks readiness in the action handler and tracks deferred decisions from dispatch onwards. Do not capture DOM submit, synthesize blur, start a timer, replay actions or create an optimistic document. Selected owners continue applying rows locally by identity.

An added public signal belongs in a future minor release. Keep the [RC.2 handoff](../reviews/439-text-end-selection.md) and the protected release target unchanged.
