# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-28 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1 and SPEC-049 v0.1.1
- **Last implementation plan:** PLAN-053 revision 1, Completed
- **Last completed implementation plan:** PLAN-053 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-063 revision 0
- **Implemented capability:** M1–M51 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Keep the locally integrated M50 and M51 checkpoint on develop. Core and Angular 0.5.0-rc.4 remain unpublished.

## In progress

None.

## Latest completed work

- [Review 387](../reviews/387-m51-corrections.md) closed the three M51 findings on nested contributions, referenced diagnostics and condition targets. RC.4 uses producer 7.
- [Review 386](../reviews/386-editor-stabilization.md) closed M51 with zero outstanding findings. External compilation delegates validation-only allOf beside direct properties. Extended condition diagnostics locate failed sources. Undefined options use the same defaults as omission.
- The template reported successful RC.4 integration. Local checks rejected five original RC.3 definitions and preserved all 1,260 records after regeneration with producer 7.
- [Review 385](../reviews/385-release-candidate-2.md) covers the seven M50 corrections, MIT source and the default external profile. The template reported no RC.2 regression versus .15.
- [Review 383](../reviews/383-incremental-stabilization.md) closed M49 corrections to draft replacement, translated errors and row labels.

## Exact next action

Decide the scope of the proposed compiler follow-up before preparing a final release. No follow-up implementation or registry action is authorized.

## Blockers and boundaries

- The isolated route and definition total 85,879 gzip bytes against 85,000. The template measured 97,336 bytes on RC.4. The default table projection delegates seven paths.
- Reference Angular reports 160.49 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Which of the five reproduced cases should be resolved before release? They cover direct conditional constraints, object literals in const and enum, unresolved delegated references, structural diagnostic paths and branch annotations.

## Latest verification

Frozen installation, builds, types, lint, formatting, 1,855 tests, nine CLI and inventory checks, 42 release tooling tests, 24 public policy tests, package and isolated source verification, 59 reference Chromium journeys, installed browser probes, 131 extracted pilot tests, migrations, docs and diffs passed. [Review 387](../reviews/387-m51-corrections.md) records hashes and limits.

## Task document map

- [SPEC-049](../specs/049-editor-stabilization.md), [ADR-063](../adrs/063-editor-stabilization.md), [PLAN-053](../plans/053-editor-stabilization.md) and [migration](../releases/0.5.0-rc.4.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
