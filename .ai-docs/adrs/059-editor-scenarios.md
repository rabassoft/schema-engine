# ADR-059 — Application-owned validation and visual composition

Accepted revision 0 for M47 on develop under [SPEC-045](../specs/045-editor-scenarios.md). Extends ADR-007–009, 029, 033, 035–037 and 051–058 within the seven scenarios.

Keep strict compilation as the compatibility boundary. Use an opt-in projection of JSON metadata, retain original source correspondence and report every delegation. The application supplies validation and chooses an opaque control. Descriptors are data, never renderer instructions. Compile conditions once and compute interaction from immutable snapshots. Keep asynchronous work in the existing generation and cancellation lifecycle. In wizards change eligibility to include the active step to avoid advancing past an unresolved identity check.

Use injected Angular wrappers around owned outlets, so application templates can place insertion actions and labels without CSS selectors. Keep sibling access local and read-only. Make cleanup a per-operation policy at the immutable update boundary. Reject implicit cleanup during rendering, navigation, external replacement or validation. Existing private deliveries remain frozen.
