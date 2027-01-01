# ADR-091: Keep the order preview and save simulation in the application

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/077-order-columns.md). The reference catalog and nested trial use full forms. A working selected editor should expose the ownership decisions behind [ADR-054](054-selected-item.md) and [ADR-090](090-editing-context.md) without a template checkout.

Use a separate view of the existing private Angular app with its own provider scope and public package roots. Keep the editable schema, immutable document, validator, synthetic records, preview formatting and simulated persistence local to this example. Compile once per demo and identify rows by field. Let the normalized definitions generate controls. Deliver the accepted row immediately. A monotonically increasing request number guards whole-document acknowledgements. Manual completion makes reverse order repeatable. Keep pending input errors distinct from document validation. Preserve the existing controls and draft semantics of the other views.

Measure the built app externally with Playwright, using synthetic scale fixtures and a switch for the aggregate changes query. Avoid shipping measurement code in the packages. The existing Node benchmark excludes Angular rendering. Cold transfer and browser interaction are separate evidence.

No new table engine, general inspector product, application transport, server permission model or shared multi-view grammar. D-020, D-032, D-033 and D-048 remain deferred. No new dependencies, package changes, release or change to the RC.1 handoff.
