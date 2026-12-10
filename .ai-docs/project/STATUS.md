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

Use the Angular reference to evaluate nested edits and flat-control naming
conflicts before choosing a consumer integration.

## In progress

None.

## Latest completed work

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
- Integrated the reviewed configuration-editor study and M35 functional base
  into protected `develop` via PR 26 at `3a29bbd`. The catalog React cases
  passed CI independently. D-048 remains Deferred.
- The independent study review reproduced 13 compiler probes, an immutable
  edit after reordering and three rejections. Its second pass had zero findings.

## Exact next action

Before integrating a consumer, confirm whether its editing workflow requires
renaming a section or field key. The tested host policy protects both. A
consumer that needs renaming must define how to update name-based references
and handle pending edits.

## Blockers and conflicts

- No known functional-contract conflict at the M35 checkpoint.
- Dependency changes, releases and external operations have separate gates.
  Local M35 source capabilities exceed the published M23 package surface.

## Open questions

- How should a consumer address a third-level list without stable identities?
- Which development-time schema/type tool preserves the serializable
  consumer contract? The comparison is pending.

## Latest verification

- Angular reference passed 76 unit tests and 25 Chromium journeys, including
  two new browser regressions for live conflict reporting and recovery. The
  second independent review closed with zero findings. Workspace builds,
  typechecks, tests, package smoke checks, lint, formatting, documentation,
  reference boundaries and repository policy passed.
- The configuration-editor study and its independent review are archived from
  documentation commit `3328016`. M35 implementation evidence is recorded in
  review 352.

## Task document map

- [Reproduce a visual conflict](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#reproducir-la-colisión-en-el-inspector-visual), [consumer key comparison and host fixture](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#contraste-con-el-primer-consumidor-angular), [Angular two-inspector trial](./ANGULAR-NESTED-INSPECTOR-TRIAL.md), [configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent study review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
