# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-10 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0 and SPEC-021 v0.1.0
- **Last implementation plan:** PLAN-037 revision 0, Completed
- **Last completed implementation plan:** PLAN-037 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-038 revision 0
- **Implemented capability:** M1–M35 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Prepare the first Angular consumer integration using protected section and
field keys and the existing two-inspector API.

## In progress

None.

## Latest completed work

- Traced the first consumer's conditional mount. Updating a preview control
  keeps the field definition. Switching to its fallback withdraws the shared
  definition and requires the inspector to end its editing session.
- Recorded the protected-key decision for the first Angular consumer. The
  neutral inspector rejects drafts after a field key is recycled, restores
  the accepted label on cancellation and accepts a fresh edit of the replacement.
  Reordering the same fields preserves their pending edits.
- Added the neutral flat-control host to the visual inspector. A pending
  conflict shows both owning locations and their origins. Rejection retains
  the accepted document, baseline and preview form, including entered values.
- Documented the first consumer comparison and tested the neutral flat-form
  host's key policy for loading and confirming edits. Its two collection
  identities are protected. Explicit and generated control names share one
  form-wide namespace. The independent review closed with zero findings.
- Demonstrated editing two identified collection levels with two Angular
  inspectors and the existing public API. The host owns rebasing,
  confirmation, baseline and document validation paths. The third independent
  review pass found zero outstanding issues within the trial's scope.

## Exact next action

Before wiring the real consumer, trace one editable label from the rendered
definition back to its source configuration. Identify the document that owns
the edit and verify that preparing the view again preserves the confirmed label.

## Blockers and conflicts

- No known functional-contract conflict at the M35 checkpoint.
- Dependency changes, releases and external operations have separate gates.
  Local M35 source capabilities exceed the published M23 package surface.

## Open questions

- How should a consumer address a third-level list without stable identities?
- Which development-time schema/type tool preserves the serializable
  consumer contract? The comparison is pending.

## Latest verification

- All 86 Angular reference unit tests passed. The new host regression covers
  preview value changes, session closure and reopening with the same definition.
  The independent review found no outstanding issues.
- The previous inspector verification covered all 25 Chromium journeys.
- The configuration-editor study and its independent review are archived from
  documentation commit `3328016`. M35 implementation evidence is recorded in
  review 352.

## Task document map

- [Protected keys and draft lifetime](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#qué-ocurre-si-otro-campo-reutiliza-una-clave), [reproduce a visual conflict](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#reproducir-la-colisión-en-el-inspector-visual), [consumer key comparison and host fixture](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#contraste-con-el-primer-consumidor-angular), [configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent study review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
