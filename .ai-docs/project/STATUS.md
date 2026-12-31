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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1, SPEC-063 v0.1.0, SPEC-064 v0.1.0 and SPEC-065 v0.1.1
- **Last implementation plan:** PLAN-070 revision 1, Completed
- **Last completed implementation plan:** PLAN-070 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-079 revision 1
- **Implemented capability:** M1–M67 and G0
- **Last verified published packages:** core and Angular `0.8.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.8.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1).

## Current objective

Keep the private 0.10.0-rc.5 pair ready for consumer verification. The protected release workflow remains on 0.8.0.

## In progress

None.

## Latest completed work

- M67 now supports exact synchronous rejection of one numeric proposal, warns on blur about retained edits and documents the close guard.
- M67 exposes pendingEdits on full Angular forms. The wizard waits for numeric confirmation on the current step for Next and across all steps for Complete. Explicit discard remains an owner decision.
- M66 serializes numeric operations and resolves condition paths by identity. The RC.3 pilot met both transfer limits.
- PLAN-068 preserves sibling drafts, supports explicit discard, blocks wizard progression on invalid input and diagnoses invalid control configuration.
- M63–M65 cover parse errors, control configuration and field navigation. Only definitions with new metadata require producer 13.

## Exact next action

The owner can send the local 0.10.0-rc.5 ZIP with PARA-CLAUDE.md. Obtain the consumer's verification of rejection, save and close guards, wizard navigation, both integrated transfer limits and per-keystroke timings before considering a final pair.

## Blockers and boundaries

No local blocker for the private handoff. The original integrated pilot builds are unavailable. M67 is committed locally on develop. No push or publication authorized. Owners retain responsibility for outstanding work outside numeric input and stale callbacks.

## Open questions

Does the consumer confirm the limits of 85,000 and 87,000 gzip bytes on the RC.5 pilot?

## Latest verification

[Review 426](../reviews/426-numeric-rejection.md) records the zero-finding independent code review, reproducible archives, 2,241 workspace tests, two Angular installations, 293 bundled tests and 240 consumer combinations per version, five unchanged definitions and 270 template tests. Stock setup gained 22 gzip bytes relative to RC.4.

## Task document map

- [SPEC-065](../specs/065-pending-edits.md), [ADR-079](../adrs/079-pending-edits.md), [PLAN-070](../plans/070-pending-edits.md), [review 425](../reviews/425-pending-edits.md) and [review 426](../reviews/426-numeric-rejection.md).
- [SPEC-064](../specs/064-ordered-numeric-input.md), [ADR-078](../adrs/078-ordered-numeric-input.md), [PLAN-069](../plans/069-ordered-numeric-input.md) and [review 424](../reviews/424-ordered-numeric-input.md).
- [PLAN-068](../plans/068-input-reconciliation.md) and [corrected candidate](../reviews/423-input-reconciliation.md).
- [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md), [PLAN-067](../plans/067-field-navigation.md).
- [SPEC-061](../specs/061-input-validation.md), [ADR-075](../adrs/075-input-validation.md), [PLAN-065](../plans/065-input-validation.md).
- [SPEC-062](../specs/062-control-config.md), [ADR-076](../adrs/076-control-config.md), [PLAN-066](../plans/066-control-config.md).
- [0.8.0 guide](../releases/0.8.0.md), [final archive verification](../reviews/419-m62-final-pair.md) and [rehearsal](../reviews/420-m62-release-rehearsal.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
