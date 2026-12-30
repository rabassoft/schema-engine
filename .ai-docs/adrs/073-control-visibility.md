# ADR-073 — Reuse projected field visibility and reduce selected editor transfer

Accepted revision 0 for M61 under [SPEC-059](../specs/059-control-visibility.md).

The template prototype already implements accent-insensitive search, changed and invalid modes, and focus retention. A hidden match still suppresses its empty message. Expose the boolean already projected by core through the shared mapped Angular field in both entries. Keep the distinction between hidden, disabled and invalid. Neither the engine nor the control inspects the DOM to decide which fields match. Keep mounted controls and their existing data lifetime as described in [ADR-055](055-compact-sections.md), [ADR-059](059-editor-scenarios.md) and [ADR-071](071-field-restoration.md).

Follow [ADR-056](056-modular-item.md) and [ADR-068](068-selection-runtime.md). Prefer removing duplication and isolating full-form responsibilities identified by measured retained code. Preserve portable validation in every environment. Keep the runtime independent of Angular. Reject savings from dropping supported shapes, loosening identity or stale checks, changing portable data or moving bytes into other startup chunks. Measure with and without the optional query.

[ADR-072](072-form-changes.md) still governs reporting. Keep concurrent merging and all presentation filters in the application. D-011, D-020, D-031, D-033 and D-048 remain deferred beyond existing boundaries. No new package, dependency, template modifications or registry operation.
