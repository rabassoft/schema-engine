# ADR-083: Decide destructive transitions in the Angular reference owner

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/069-draft-transitions.md). [ADR-020](020-plataforma-referencia-multiframework.md) assigns scenario loading to the application. [ADR-082](082-reference-editing.md) protects saving and closing. The earlier Apply guard considered only dirty data and operation history. A number that cannot be parsed emits no operation. Switching scenarios also replaces both configuration texts.

Derive the work at risk from signals in the Angular shell. Compare with the scenario seed when deciding whether switching loses work, since a demonstration may open with an intentionally different baseline. Keep deliberate reset separate. Retain the existing Apply confirmation for history, and allow clean switches and configuration-only Apply without interruption.

Keep one pending transition with its original target, trigger and context. Bind the decision to the exact request and invalidate stale requests instead of carrying approval to a newer destination. Keep the source selector value until installation. Use an inline alert dialog near the relevant controls so collapsed configuration panels cannot hide scenario decisions. Preserve the existing mount and edit generations, original-operation checks and mock service correlation.

D-044 covers this private example. D-002, D-020 and D-032 remain deferred. No adapter or compiler change.
