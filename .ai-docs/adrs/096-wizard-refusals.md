# ADR-096: Share the refusal policy across Angular wizard controls and requests

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/082-wizard-refusals.md). M83 leaves a refused but editable value visible until reconciliation. At that point a valid document with an empty delivery queue can still contain 5 while the input shows 57. On both Angular versions, Next and Complete could emit an intention in that interval.

Use the full adapter's [live refusal paths](095-unresolved-refusals.md) and the existing [step membership and projection](079-pending-edits.md). A single action policy checks only applicable blockers, before control projection and again at request time. Reuse the runtime's existing restriction flags solely to project unavailable controls and preserve snapshot inspection. Keep the actual cause in the adapter diagnostic. The [delivery signal](086-input-readiness.md) and validation continue to describe their own domains. No new core flag, timer, optimistic navigation, automatic retry or selected-editor dependency.

In the private reference owner, check the same live refusal signal before a [destructive transition](083-draft-transitions.md). Showing a confirmation would transfer focus and reconcile the field before the user chose whether to proceed. Preserve explicit reset and allow a fresh request after normal reconciliation.

Promote this narrow use of D-011, D-012, D-024 and D-044. Leave persistence, deferred text decisions and remote response ordering with the application. Follow [ADR-085](085-private-candidates.md) for a private ZIP identified by its hash. No release workflow changes.
