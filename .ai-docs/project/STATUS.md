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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.0, SPEC-062 v0.1.0 and SPEC-063 v0.1.0
- **Last implementation plan:** PLAN-067 revision 0, Completed
- **Last completed implementation plan:** PLAN-067 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-077 revision 0
- **Implemented capability:** M1–M65 and G0
- **Last verified published packages:** core and Angular `0.8.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.8.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1).

## Current objective

Consumer verification of M63 and M64 in the two 0.9.0 candidates and M65 in the separate cumulative 0.10.0-rc.1. The protected release workflow and public package versions remain on 0.8.0.

## In progress

None.

## Latest completed work

- M65 adds identity-aware field location and optional Angular navigation. The private pair includes M63 and M64. All three milestones remain local to develop.
- M64 adds JSON metadata, checked producer 13 transport and typed control fallback. Full-form dispatch and positional lookups stay outside the selected entry.
- M63 preserves unresolved input, exposes `parseErrors()` and keeps `valid` false while blocking wizard advancement without changing the last accepted document.
- The protected branch update via [PR 52](https://github.com/rabassoft/schema-engine/pull/52) is on develop at e472944. [PR 53](https://github.com/rabassoft/schema-engine/pull/53) merged the 0.8.0 documentation into main at d64f105. [Post-merge CI](https://github.com/rabassoft/schema-engine/actions/runs/52830008027) passed.

## Exact next action

Compare the 0.10.0-rc.1 ZIP with 0.9.0-rc.2 in an isolated consumer. Check keyboard navigation, validation, panel cooperation and selection races. Measure rbTable with the explanation, filter, counter, definition and Restore. Keep the two 0.9.0 results separate.

## Blockers and boundaries

No local blocker. Integrated gzip and consumer acceptance remain unverified. No publication authorized. Angular reference builds warn about the initial bundle, ignored bare imports and Ajv CommonJS. Standard retains a chunk-size warning.

## Open questions

Does the complete pilot remain within 85,000 gzip bytes on the consumer machine?

## Latest verification

[Review 422](../reviews/422-field-navigation.md) records the zero-finding review, private hashes, two Angular installations, Chromium and transfer measurements. [Review 421](../reviews/421-private-input-controls.md) identifies the two earlier handoffs.

## Task document map

- [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md), [PLAN-067](../plans/067-field-navigation.md).
- [SPEC-061](../specs/061-input-validation.md), [ADR-075](../adrs/075-input-validation.md), [PLAN-065](../plans/065-input-validation.md).
- [SPEC-062](../specs/062-control-config.md), [ADR-076](../adrs/076-control-config.md), [PLAN-066](../plans/066-control-config.md).
- [0.8.0 guide](../releases/0.8.0.md), [final archive verification](../reviews/419-m62-final-pair.md) and [rehearsal](../reviews/420-m62-release-rehearsal.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
