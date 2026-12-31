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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1 and SPEC-063 v0.1.0
- **Last implementation plan:** PLAN-068 revision 0, Completed
- **Last completed implementation plan:** PLAN-068 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-077 revision 0
- **Implemented capability:** M1–M65 and G0
- **Last verified published packages:** core and Angular `0.8.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.8.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1).

## Current objective

Keep the reviewed private 0.10.0-rc.2 as the baseline for the next input and transfer fixes. The protected release workflow and public package versions remain on 0.8.0.

## In progress

None. PLAN-068 is a local checkpoint on develop.

## Latest completed work

- PLAN-068 reconciles ordered numeric acknowledgements per field, keeps sibling drafts and adds explicit discard, wizard feedback and configuration warnings. SPEC-061 and SPEC-062 are at 0.1.1 and ADR-075 and ADR-076 at revision 1.
- M65 adds identity-aware field location and optional Angular navigation. The private pair includes M63 and M64. All three milestones remain local to develop.
- M64 adds JSON metadata, checked producer 13 transport and typed control fallback. Full-form dispatch and positional lookups stay outside the selected entry.
- M63 preserves unresolved input, exposes `parseErrors()` and keeps `valid` false while blocking wizard advancement without changing the last accepted document.
- The protected branch update via [PR 52](https://github.com/rabassoft/schema-engine/pull/52) is on develop at e472944. [PR 53](https://github.com/rabassoft/schema-engine/pull/53) merged the 0.8.0 documentation into main at d64f105. [Post-merge CI](https://github.com/rabassoft/schema-engine/actions/runs/52830008027) passed.

## Exact next action

Agree the follow-up scope for delayed returns to the original number, clearing a pending edit and reducing integrated transfer. Include strict operation tests and distinguish explicit item rejection from ignored notifications.

## Blockers and boundaries

The seven original findings are resolved. Further consumer tests found incorrect final numbers after rapid deletions with delayed updates. The integrated pilot with Restore measured 85,073 gzip bytes against 85,000. With linked warnings it measured 86,985 against a provisional 87,000. No publication authorized.

## Open questions

How should a pending edit be superseded without weakening strict operation checks?

## Latest verification

[Review 423](../reviews/423-input-reconciliation.md) records the zero-finding final local review, hashes, 2,157 workspace tests, 31 reference cases, the two Angular installations, Chromium decimal matrix and 270 template tests in isolation. [Review 422](../reviews/422-field-navigation.md) and [review 421](../reviews/421-private-input-controls.md) identify earlier handoffs.

## Task document map

- [PLAN-068](../plans/068-input-reconciliation.md) and [corrected candidate](../reviews/423-input-reconciliation.md).
- [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md), [PLAN-067](../plans/067-field-navigation.md).
- [SPEC-061](../specs/061-input-validation.md), [ADR-075](../adrs/075-input-validation.md), [PLAN-065](../plans/065-input-validation.md).
- [SPEC-062](../specs/062-control-config.md), [ADR-076](../adrs/076-control-config.md), [PLAN-066](../plans/066-control-config.md).
- [0.8.0 guide](../releases/0.8.0.md), [final archive verification](../reviews/419-m62-final-pair.md) and [rehearsal](../reviews/420-m62-release-rehearsal.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
