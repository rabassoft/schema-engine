# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2027-01-01 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1, SPEC-063 v0.1.0, SPEC-064 v0.1.0, SPEC-065 v0.1.1, SPEC-066 v0.1.0, SPEC-067 v0.1.0, SPEC-068 v0.1.0, SPEC-069 v0.1.0, SPEC-070 v0.1.0, SPEC-071 v0.1.0, SPEC-072 v0.1.0, SPEC-073 v0.1.0, SPEC-074 v0.1.0 and SPEC-075 v0.1.0
- **Last implementation plan:** PLAN-080 revision 0, Completed
- **Last completed implementation plan:** PLAN-080 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-089 revision 0
- **Implemented capability:** M1–M77 and G0
- **Last verified published packages:** core and Angular `0.10.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.10.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@e577fbfff5fe03f10539372dd77f5e3e9eeb9e1e`, [run 53018664602, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53018664602/attempts/1).

## Current objective

Review M72–M77 together in private 0.11.0-rc.1. The accepted patch at `024cfa1` remains a separate fallback. Public installations remain on 0.10.0.

## In progress

None.

## Latest completed work

- [M77](../reviews/443-local-acceptance.md) adds synchronous `applyOperation` on Angular full forms. The final independent review found no remaining issues. Committed locally on develop over `fa2f09e`.
- [M76](../reviews/442-route-transfer.md) profiles cold production routes and shares collection and renderer logic. The retained pilot saves 1,625 gzip bytes per variant. Committed locally on develop over `c3225ab`, without a new handoff.
- [M75](../reviews/441-json-leaves.md) isolates free and opaque JSON values in Angular editors. The installed bank includes 438 tests. Committed locally on develop over `2aec852`, without a new handoff.
- [M74](../reviews/440-input-readiness.md) adds full-form delivery readiness, guards reference actions and extends the browser bank.
- [Claude accepted 0.10.1-rc.2](../reviews/444-rc2-integration.md) at `024cfa1`. The verdict excludes M74–M77. The original archive remains unchanged.

## Exact next action

Use the [private candidate procedure](../../scripts/candidate/README.md) for 0.11.0-rc.1 from the clean M77 commit. Check the existing local receipt and verification report before any new preparation. Obtain Claude’s verdict on this exact ZIP before deciding on a final release. Keep develop local.

## Blockers and boundaries

No open implementation blocker. The selected model has 1,631 and 1,653 gzip bytes of remaining headroom. Selected rows require immediate local application by identity and ordered persistence replies. Full forms expose `hasPendingInput()` for numeric queues and mapped writes awaiting delivery. Applications guard their own actions and outstanding work. The release target remains 0.10.0.

## Open questions

Capture a trace if the customer Restore timeout returns. Check the current template, original zero-pause workload and per-key cost with the combined candidate. See the [limits of local verification](../reviews/437-input-selection.md#browser-coverage).

## Latest verification

[Review 443](../reviews/443-local-acceptance.md) records the fixes for nested decisions and numeric correction readiness. All nine projects passed (2,396 tests), plus 23 tooling and 42 reference browser tests. Both Angular versions passed 466 installed tests each and 720 selection and save cases across three engines in total. The selected model measured 74,719 and 76,464 gzip bytes. The retained pilot passed 89 tests per build at 82,781 and 84,703 bytes. Five definitions regenerated identically. The [RC.2 archive](../reviews/439-text-end-selection.md) is unchanged.

## Task document map

- [SPEC-075](../specs/075-local-acceptance.md), [ADR-089](../adrs/089-local-acceptance.md), [PLAN-080](../plans/080-local-acceptance.md), [review 443](../reviews/443-local-acceptance.md) and [owner example](../../packages/angular/README.md#local-acceptance-in-full-forms-develop).
- [SPEC-074](../specs/074-route-transfer.md), [ADR-088](../adrs/088-route-transfer.md), [PLAN-079](../plans/079-route-transfer.md), [review 442](../reviews/442-route-transfer.md) and [profiling](../../scripts/controlled-editing/README.md#production-route-profile).
- [SPEC-073](../specs/073-json-leaves.md), [ADR-087](../adrs/087-json-leaves.md), [PLAN-078](../plans/078-json-leaves.md), [review 441](../reviews/441-json-leaves.md) and [JSON controls](../../packages/angular/README.md#explicit-json-values).
- [SPEC-072](../specs/072-input-readiness.md), [ADR-086](../adrs/086-input-readiness.md), [PLAN-077](../plans/077-input-readiness.md), [review 440](../reviews/440-input-readiness.md) and [save guard](../../packages/angular/README.md#pending-edits-in-full-forms).

- [RC.2 consumer verdict](../reviews/444-rc2-integration.md), [RC.2 source and SHA-256](../reviews/439-text-end-selection.md#private-artifacts), [browser checks](../reviews/439-text-end-selection.md#local-verification) and [limits](../reviews/439-text-end-selection.md#boundaries).

- [SPEC-071](../specs/071-private-candidates.md), [ADR-085](../adrs/085-private-candidates.md), [PLAN-076](../plans/076-private-candidates.md), [review 438](../reviews/438-private-candidates.md) and [local commands](../../scripts/candidate/README.md).
- [SPEC-070](../specs/070-input-selection.md), [ADR-084](../adrs/084-input-selection.md), [PLAN-075](../plans/075-input-selection.md) and [review 437](../reviews/437-input-selection.md).
- [0.10.0 guide](../releases/0.10.0.md), [M69 rehearsal](../reviews/436-m69-release-rehearsal.md), [consumer acceptance](../reviews/434-rc7-integration.md) and [final package verification](../reviews/435-final-010.md).
- [SPEC-069](../specs/069-draft-transitions.md), [ADR-083](../adrs/083-draft-transitions.md), [PLAN-074](../plans/074-draft-transitions.md) and [review 433](../reviews/433-draft-transitions.md).
- [SPEC-068](../specs/068-reference-editing.md), [ADR-082](../adrs/082-reference-editing.md), [PLAN-073](../plans/073-reference-editing.md) and [review 432](../reviews/432-reference-editing.md).
- [Corrected RC.7](../reviews/431-numeric-focus.md) and [controlled editing bank](../../scripts/controlled-editing/README.md).
- [SPEC-067](../specs/067-pending-rejection.md), [ADR-081](../adrs/081-pending-rejection.md), [PLAN-072](../plans/072-pending-rejection.md), [review 429](../reviews/429-pending-rejection.md) and [review 430](../reviews/430-private-pending-rejection.md).
- [SPEC-066](../specs/066-controlled-editing.md), [ADR-080](../adrs/080-controlled-editing.md), [PLAN-071](../plans/071-controlled-editing.md), [review 427](../reviews/427-controlled-editing.md), [review 428](../reviews/428-refocus-candidate.md) and [commands](../../scripts/controlled-editing/README.md).
- [SPEC-065](../specs/065-pending-edits.md), [ADR-079](../adrs/079-pending-edits.md), [PLAN-070](../plans/070-pending-edits.md), [review 425](../reviews/425-pending-edits.md) and [review 426](../reviews/426-numeric-rejection.md).
- [SPEC-064](../specs/064-ordered-numeric-input.md), [ADR-078](../adrs/078-ordered-numeric-input.md), [PLAN-069](../plans/069-ordered-numeric-input.md) and [review 424](../reviews/424-ordered-numeric-input.md).
- [PLAN-068](../plans/068-input-reconciliation.md) and [corrected candidate](../reviews/423-input-reconciliation.md).
- [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md), [PLAN-067](../plans/067-field-navigation.md).
- [SPEC-061](../specs/061-input-validation.md), [ADR-075](../adrs/075-input-validation.md), [PLAN-065](../plans/065-input-validation.md).
- [SPEC-062](../specs/062-control-config.md), [ADR-076](../adrs/076-control-config.md), [PLAN-066](../plans/066-control-config.md).
- [0.8.0 guide](../releases/0.8.0.md), [final archive verification](../reviews/419-m62-final-pair.md) and [rehearsal](../reviews/420-m62-release-rehearsal.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
