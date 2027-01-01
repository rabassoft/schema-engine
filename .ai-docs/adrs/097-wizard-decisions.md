# ADR-097: Resolve navigation from the active wizard snapshot

- **State:** Accepted
- **Revision:** 0

[SPEC-083](../specs/083-wizard-decisions.md) extends the private reference owner under D-044. The Angular example returns early in Pending mode. The runtime correctly disables navigation, but the application only lists data operations. Switching modes cannot resolve a request that was already emitted.

Use the existing wizard snapshot as the sole source of outstanding navigation. Observe the live intention by signal, bind the UI to its identity, and use the exact request and target with the existing [wizard protocol](037-controlled-linear-declarative-wizard.md). A second queue could retain Next after invalidation. Numeric request IDs can repeat after remount. Keep the [operation history](082-reference-editing.md) independent. Derive action guards and [transition warnings](083-draft-transitions.md) from both kinds of work.

Respect the [refusal policy](096-wizard-refusals.md) when initiating movement. Do not reinterpret a refused input as a navigation rejection. Keep focus handling local to the example and defer confirmation focus to the existing renderer. No additional navigation, persistence, framework coordination or runtime API. D-012 remains deferred outside the accepted wizard contract.
