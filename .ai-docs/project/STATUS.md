# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-10 by Codex
- **Branch:** `codex/m35-configuration-editor-study`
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

Retain the reviewed configuration-editor research on the M35 functional base
for resumption after the owner completes the work already in progress.

## In progress

None. The inspector experiment is deferred by the owner.

## Latest completed work

- Integrated the reviewed study and the non-normative product purpose with
  the functional base `0cda685`. D-048 remains Deferred.
- The independent study review reproduced 13 compiler probes, an immutable
  edit after reordering and three rejections. Its second pass had zero findings.
- Angular, Standard and React reference integration examples were aligned.
- PLAN-037 closed all ten checkpoints for the first React adapter.

## Exact next action

Wait for the owner to resume the inspector work. Then start with the
[study's Angular demonstration](./CONFIGURATION-EDITOR-STUDY.md#0-probar-el-inspector-con-la-api-disponible):
select by stable identity, add an editable schema property, and compare two
composed inspectors on nested groups. Capture an intent's original target
and expectation, including when selection or order changes before confirmation.
Consider a new core contract only if the experiment demonstrates a concrete gap.

## Blockers and conflicts

- No known functional-contract conflict at the M35 checkpoint.
- Dependency changes, releases and external operations have separate gates.
  Local M35 source capabilities exceed the published M23 package surface.
- Known build environment caveats and prior verification are recorded in the
  work log. The optional offline restore previously lacked an Angular tarball.

## Open questions

- Can composed public inspectors preserve identity, baseline, error paths and
  sibling data with one generic host integration? Third-level lists without
  stable identities and host field-name uniqueness remain coverage limits.
- Which development-time schema/type tool preserves the serializable
  consumer contract? The comparison and integrated Angular tests are pending.
- General expressions, root/item alternatives and further dependency guidance
  remain deferred beyond the accepted condition and alternative contracts.

## Latest verification

- React reference tests pass locally (4 files, 25 tests) with each catalog
  scenario exercised independently. The reference application's typecheck passes.
- The configuration-editor study and its independent review are archived from
  documentation commit `3328016`. The functional baseline carries the prior
  Angular, Standard and React test evidence recorded in its work log.
- M35 documentation checks covered 487 Markdown files and 1,350 local links;
  the public-tree check covered 1,097 candidate files with zero findings.
  M35 implementation evidence is recorded in review 352.

## Task document map

- [Configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
