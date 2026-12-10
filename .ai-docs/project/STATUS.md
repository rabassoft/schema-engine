# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-10 by Codex
- **Branch:** `codex/angular-nested-inspector-trial`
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

Decide whether an identified consumer can use the demonstrated Angular host
composition for its configuration editor, within the M35 public API.

## In progress

None.

## Latest completed work

- Demonstrated editing two identified collection levels with two Angular
  inspectors and the existing public API. The host owns rebasing,
  confirmation, baseline and document validation paths. The third independent
  review pass found zero outstanding issues within the trial's scope.
- Integrated the reviewed configuration-editor study and M35 functional base
  into protected `develop` via PR 26 at `3a29bbd`. The catalog React cases
  passed CI independently. D-048 remains Deferred.
- The independent study review reproduced 13 compiler probes, an immutable
  edit after reordering and three rejections. Its second pass had zero findings.
- PLAN-037 closed all ten checkpoints for the first React adapter.

## Exact next action

Use the [trial evidence](./ANGULAR-NESTED-INSPECTOR-TRIAL.md) to decide whether
the first consumer's two lists have stable identities at both levels and which
cross-group validation rules its host must enforce. A concrete unsupported
operation would justify a separate contract discussion.

## Blockers and conflicts

- No known functional-contract conflict at the M35 checkpoint.
- Dependency changes, releases and external operations have separate gates.
  Local M35 source capabilities exceed the published M23 package surface.

## Open questions

- How should a consumer address a third-level list without stable identities
  and diagnose duplicate business field names across groups?
- Which development-time schema/type tool preserves the serializable
  consumer contract? The comparison is pending.

## Latest verification

- Angular reference passed 49 unit tests and 23 Chromium journeys, including
  15 unit cases and three browser journeys for this trial. Workspace builds,
  typechecks, tests, package smoke checks, lint, formatting, documentation,
  reference boundaries and repository policy passed.
- The configuration-editor study and its independent review are archived from
  documentation commit `3328016`. M35 implementation evidence is recorded in
  review 352.

## Task document map

- [Angular two-inspector trial](./ANGULAR-NESTED-INSPECTOR-TRIAL.md), [configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent study review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
