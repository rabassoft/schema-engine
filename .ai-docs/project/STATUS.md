# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-31 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1, SPEC-063 v0.1.0, SPEC-064 v0.1.0, SPEC-065 v0.1.1, SPEC-066 v0.1.0, SPEC-067 v0.1.0, SPEC-068 v0.1.0 and SPEC-069 v0.1.0
- **Last implementation plan:** PLAN-074 revision 1, Completed
- **Last completed implementation plan:** PLAN-074 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-083 revision 0
- **Implemented capability:** M1–M71 and G0
- **Last verified published packages:** core and Angular `0.8.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.8.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1).

## Current objective

Obtain consumer verification of the final local 0.10.0 pair with the implementation approved at 497fc7e. The proposed publication target is M69. The remote workflow remains on 0.8.0.

## In progress

None.

## Latest completed work

- Phase A selects M69 for core and Angular 0.10.0. Two offline rehearsals reused the review 435 archives and produced identical local evidence. The independent review closed with zero findings and no unresolved requests.
- Core and Angular 0.10.0 are prepared locally from the approved RC.7 implementation. All 468 package entries match in path and mode. Only package.json and README.md differ in each archive.
- Claude accepted the corrected RC.7. The consumer measured 84,406 bytes with Restore and 86,354 with links and the issue list. The consumer observed no appreciable typing cost change from RC.6.
- M71 protects local work on Apply, Restore and scenario changes in the Angular reference. Cancel keeps the current editor. Obsolete prompts and events cannot affect a replacement.
- M70 integrates controlled editing in the Angular reference. The application handles immediate and deferred decisions, guards local save and close and keeps navigation on reset. Package code and delivery files remain unchanged.

## Exact next action

Check the consumer verdict on schema-engine-0.10.0.zip against [review 435](../reviews/435-final-010.md) before requesting integration. After authorized integration and CI, generate fresh evidence from the protected main commit.

## Blockers and boundaries

Phase A is committed locally on develop over 607f2e4. The final archives have public metadata but are not published. The rehearsal cannot serve as protected main evidence. No push, staging or publication authorized. Never reuse a candidate number for different package contents. Owner code still orders selected-row persistence replies. Pending edits cover full-form numeric operations.

## Open questions

Does the consumer confirm the final files? Keep delayed text selection and zero-pause input failures for separate investigation. Neither was a blocker in [review 434](../reviews/434-rc7-integration.md).

## Latest verification

[Review 436](../reviews/436-m69-release-rehearsal.md) records 69 release tooling tests, 25 public repository tests, strict offline installations on Angular 22.0.6 and 22.3.4, 370 bundled tests and ten controlled editing tests per version. The original delivery is unchanged. [Review 435](../reviews/435-final-010.md) covers the earlier builds, browsers and size checks.

## Task document map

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
