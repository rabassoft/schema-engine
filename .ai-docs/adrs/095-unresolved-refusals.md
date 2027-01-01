# ADR-095: Track explicit refusals for the lifetime of the editable draft

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/081-unresolved-refusals.md). In [review 451](../reviews/451-rc2-integration.md) the owner could save the earlier document while a refused value remained visible. A pending queue is empty once the application has decided. Validation describes the accepted data and parse errors. Neither observation can tell the application that the user is still editing the refused buffer.

Keep [ADR-079](079-pending-edits.md) and [ADR-086](086-input-readiness.md) intact. Track refusal separately in the full Angular adapter, using the active output token and the same live leaf lookup as ordered numeric delivery. Resolve the current path from the leaf. Reconcile only the affected control. Automatic rollback after the first digit would break continuous typing. Keep the existing repairs for [late refusals](081-pending-rejection.md) and [failed local acceptance](089-local-acceptance.md).

Require an opt-in for native text because an unanswered output can mean delayed adoption. Retain the numeric-only default. The [example owner](082-reference-editing.md) explicitly refuses either supported control and rechecks signals in the action handlers. Other controls with private drafts still need application guards. Promote only this observation and decision within D-011, D-024 and D-044. D-002, D-020 and D-032 remain deferred.
