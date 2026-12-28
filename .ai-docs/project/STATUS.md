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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1 and SPEC-050 v0.1.1
- **Last implementation plan:** PLAN-054 revision 1, Completed
- **Last completed implementation plan:** PLAN-054 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-064 revision 1
- **Implemented capability:** M1–M52 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Keep the local M52 checkpoint on develop for template testing. Core and Angular 0.5.0-rc.6 remain unpublished.

## In progress

None.

## Latest completed work

- [Review 389](../reviews/389-m52-corrections.md) closed the five M52 review findings on static and discriminated catalogs, boolean schemas, nested predicates and inactive consequences. RC.6 uses producer 9.
- All five original RC.5 definitions failed freshness checks as intended. The regenerated definitions retained all 1,260 records. The three policy matrices were unchanged.
- [Review 388](../reviews/388-external-constraints.md) covers the original five external schema corrections in RC.5.
- [Review 387](../reviews/387-m51-corrections.md) closed the three M51 findings. The template reported successful integration of RC.4.
- [Review 385](../reviews/385-release-candidate-2.md) covers M50 corrections, MIT source and the default external profile.

## Exact next action

Test the extracted RC.6 pair in a copy of the template. Regenerate v2 definitions from source with producer 9, repeat the five scenarios and measure the production bundles.

## Blockers and boundaries

- The isolated route and definition total 85,878 gzip bytes against 85,000. The template measured 97,336 bytes on RC.4. The default table projection delegates seven paths.
- Reference Angular reports 164.18 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Does the template confirm the RC.6 results and what is its integrated size?

## Latest verification

Frozen installation, builds, types, lint, formatting, 1,887 tests, ten CLI and inventory checks, 42 release tooling tests, 24 public policy tests, package and isolated source verification, 59 reference Chromium journeys, installed browser probes, 161 extracted pilot tests, migrations, docs and diffs passed. [Review 389](../reviews/389-m52-corrections.md) records hashes and limits.

## Task document map

- [SPEC-050](../specs/050-external-constraints.md), [ADR-064](../adrs/064-external-constraints.md), [PLAN-054](../plans/054-external-constraints.md) and [migration](../releases/0.5.0-rc.6.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
