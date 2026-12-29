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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0 and SPEC-055 v0.1.0
- **Last implementation plan:** PLAN-059 revision 0, Completed
- **Last completed implementation plan:** PLAN-059 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-069 revision 0
- **Implemented capability:** M1–M57 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

M57 is complete locally on develop. The final 0.5.0 core and Angular archives remain unpublished pending external verification and a separate publication decision.

## In progress

None.

## Latest completed work

- [Review 399](../reviews/399-final-handoff.md) corrected the installation, stock and freshness checks and verified the revised handoff. Both package hashes are unchanged.
- [Review 398](../reviews/398-local-final-pair.md) verified reproducible 0.5.0 packages, the installed suite and parity with RC.13. Only README files and version metadata changed inside the archives.
- [Review 397](../reviews/397-rbtable-integration.md) confirmed 81,799 gzip bytes for the integrated rbTable editor, including the definition. RC.11 measured 97,751. No functional or latency regressions were reported.
- [Review 396](../reviews/396-selection-compatibility.md) closed the four follow-up findings on wizard isolation, declaration emit, protected access and selection options.
- [Review 395](../reviews/395-selection-runtime.md) verified the dedicated selection graph, shared strict operations and optional section/grid provider.

## Exact next action

Have the integrator run PARA-CLAUDE.md from `schema-engine-0.5.0-revisado.zip` against RC.13 in a template copy. Check both versions, definitions, behavior, the 85,000-byte integrated budget including the definition, and the five-route total. Record the results before any publication decision.

## Blockers and boundaries

- No local M57 blocker remains. The 81,799-byte result belongs to RC.13. Keep the selection loader and standard Angular item provider in mixed builds.
- Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer. pnpm 10.28.2 accepted a local RC.13 peer even with strict peer checks.
- Reference Angular reports 167.71 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Which registry tag should be used if the owner authorizes publication? Both local manifests currently specify `next`.

## Latest verification

[Review 399](../reviews/399-final-handoff.md) repeated consumer checks, the 48 release tooling tests and local measurements. [Review 398](../reviews/398-local-final-pair.md) records 1,995 workspace tests, 59 Chromium journeys, package and isolated source checks, 267 extracted tests per Angular version (22.0.6 and 22.3.4), five unchanged definitions and 77,274 gzip bytes in the local mixed-route model.

## Task document map

- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
