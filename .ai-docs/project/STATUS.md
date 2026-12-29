# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-29 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1 and SPEC-051 v0.1.1
- **Last implementation plan:** PLAN-055 revision 1, Completed
- **Last completed implementation plan:** PLAN-055 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-065 revision 1
- **Implemented capability:** M1–M53 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Keep the verified M53 checkpoint local on develop. Core and Angular 0.5.0-rc.8 remain unpublished.

## In progress

None.

## Latest completed work

- Template integration confirmed all 1,260 records against RC.6, 193 extracted tests and 93 browser checks across five scenarios. The 8,816 compiler combinations produced no false rejections or missed fields.
- [Review 391](../reviews/391-m53-corrections.md) verified the five corrections to RC.7. Static compositions check their combined fields. Structural failures respect opaque parents, JSON list elements and typed map records. Moving definitions preserves delegated warning locations.
- Producer 11 rejected the five original RC.7 definitions and reproduced all 1,260 records from source. The policy matrices remain at 43, 6 and 10 of 45.
- [Review 390](../reviews/390-editable-boundaries.md) covers the original M53 fixes for whole-value controls, dependencies, prohibitions and annotations.

## Exact next action

Await the owner's decision on separate Angular work for explicit JSON values before preparing a final release.

## Blockers and boundaries

- The isolated route and definition total 85,877 gzip bytes against 85,000. The template measured 97,330 bytes on RC.8. The default table projection delegates seven paths.
- Custom Angular whole-value controls can discard explicit null and empty strings. The core preserves both. This predates M53.
- Reference Angular reports 165.94 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Should Angular distinguish explicit JSON values from removal before 0.5.0?

## Latest verification

The local checkpoint repeated 84 core tests and 11 CLI and inventory checks. The ZIP and package hashes matched [Review 391](../reviews/391-m53-corrections.md), as did all 77 packaged source files. That review records the full verification and limits.

## Task document map

- [SPEC-051](../specs/051-editable-boundaries.md), [ADR-065](../adrs/065-editable-boundaries.md), [PLAN-055](../plans/055-editable-boundaries.md) and [migration](../releases/0.5.0-rc.8.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
