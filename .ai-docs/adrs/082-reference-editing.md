# ADR-082: Resolve numeric decisions in the Angular reference owner

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/068-reference-editing.md). [ADR-020](020-plataforma-referencia-multiframework.md) keeps the public example, operation history and document in the Angular application. Its original rejection example records a refusal without settling the numeric queue introduced later. The next valid number can be held behind that proposal even while history shows zero pending entries.

Use the synchronous acknowledgement and veto in the output callback and the [selective late veto](081-pending-rejection.md) with the original operation afterwards. Update history before a late veto to allow re-entry. A false numeric veto is expected for ordinary nonnumeric decisions. Retain the strict apply diagnostics. A global discard belongs to a deliberate reset.

Derive action availability from the editor and application signals following [ADR-079](079-pending-edits.md). A queue can hold more input than the application has received. A single decision can appear in both layers. Explain each layer independently. Preserve the whole-form baseline action as an in-memory checkpoint. Closing unmounts only the preview after the application has committed the document. Reopening retains the application state.

This is a private example under D-044. D-002, D-020 and D-032 remain deferred. No shared controller, persistence, browser workflow change or new public API. The example and tests remain outside package import graphs.
