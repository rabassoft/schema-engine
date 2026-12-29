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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0 and SPEC-054 v0.1.0
- **Last implementation plan:** PLAN-058 revision 0, Completed
- **Last completed implementation plan:** PLAN-058 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-068 revision 0
- **Implemented capability:** M1–M56 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

M56 is complete on develop. Core and Angular 0.5.0-rc.13 passed external integration and remain unpublished.

## In progress

None.

## Latest completed work

- [Review 397](../reviews/397-rbtable-integration.md) confirmed 81,799 gzip bytes for the integrated rbTable editor, including the definition. RC.11 measured 97,751. No functional or latency regressions were reported.
- [Review 396](../reviews/396-selection-compatibility.md) closed the four follow-up findings on wizard isolation, declaration emit, protected access and selection options.
- [Review 395](../reviews/395-selection-runtime.md) verified the dedicated selection graph, shared strict operations and optional section/grid provider.

## Exact next action

Await owner authorization to prepare the final 0.5.0 pair. Recheck hashes, joint installation, the installed suite, clean example and integrated weight on the final files before any publication decision.

## Blockers and boundaries

- No M56 blocker remains. Use the selection loader and standard Angular item provider in mixed builds. The five-route union grew by 2,275 bytes (0.67%). The previous loader pushes the integrated editor above budget.
- Reference Angular reports 167.71 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Which registry tag should be used if the owner authorizes publication? Both local manifests currently specify `next`.

## Latest verification

[Review 397](../reviews/397-rbtable-integration.md) closes external verification. The local repeat passed 1,995 tests, types, lint and package checks. Both rebuilt archives match [Review 396](../reviews/396-selection-compatibility.md), which records 59 Chromium journeys and 267 extracted tests on each of Angular 22.0.6 and 22.3.4.

## Task document map

- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
