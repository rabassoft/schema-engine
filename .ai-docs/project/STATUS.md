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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0 and SPEC-056 v0.1.1
- **Last implementation plan:** PLAN-060 revision 0, Completed
- **Last completed implementation plan:** PLAN-060 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-070 revision 0
- **Implemented capability:** M1–M58 and G0
- **Last verified published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Integrate the corrected 0.5.0 MIT pair through protected branches. Producer 12 replaces producer 11. Keep approvals and tags pending.

## In progress

None.

## Latest completed work

- [Review 402](../reviews/402-integration-corrections.md) corrected reference sibling constraints and Angular selected output inference after PR #35. The replacement digests supersede Review 401.
- [Review 401](../reviews/401-release-preparation.md) verified the local release rehearsal and the independent repeat after three corrections. Only the two packaged README files changed since M57.
- [Review 400](../reviews/400-final-integration.md) confirmed 81,804 gzip bytes for the integrated editor including its definition, 3,196 below budget. The five routes totalled 342,731 bytes excluding startup.
- [Review 399](../reviews/399-final-handoff.md) corrected the installation, stock and freshness checks and verified the revised handoff.
- [Review 398](../reviews/398-local-final-pair.md) verified reproducible 0.5.0 packages, the installed suite and parity with RC.13.

## Exact next action

Verify the corrected pair against the exact clean main SHA after integration. Follow the [release guide](../releases/0.5.0.md) for trusted publisher checks and authorized dispatch. Stop before environment approval.

## Blockers and boundaries

- No local M58 blocker remains. The local evidence has a null sourceCommit. Repeat from the exact clean main SHA and check the protected workflow and both trusted publishers before any authorized staging. Aria stays on the 0.4.x adapter line.
- Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer. pnpm 10.28.2 accepted a local RC.13 peer even with strict peer checks.
- Reference Angular reports 167.77 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

When will the owner approve each release gate and later decide on latest?

## Latest verification

[Review 402](../reviews/402-integration-corrections.md) records 1,999 tests, 59 Chromium journeys, package and isolated source checks, 267 consumer tests per Angular version, five regenerated definitions, matching archives and a complete review repeat with zero open local findings.

## Task document map

- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [release descriptor](../../scripts/release-target.mjs).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
