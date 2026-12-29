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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1 and SPEC-052 v0.1.1
- **Last implementation plan:** PLAN-056 revision 1, Completed
- **Last completed implementation plan:** PLAN-056 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-066 revision 1
- **Implemented capability:** M1–M54 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

M54 is committed locally on develop for template integration. The matching core and Angular 0.5.0-rc.10 archives remain local and unpublished.

## In progress

None.

## Latest completed work

- [Review 393](../reviews/393-m54-corrections.md) verified initial absence in mounted editors, guarded functional writes and consecutive JSON proposals with synchronous owner confirmation.
- [Review 392](../reviews/392-json-control-values.md) verified explicit JSON writes for mapped Angular controls. Enable `jsonValues: true` per descriptor. Only undefined requests removal in this mode.
- Both RC.10 packages keep producer 11. All five RC.8 definitions pass unchanged. The 1,260 records and the three policy matrices match.
- [Review 391](../reviews/391-m53-corrections.md) covered the M53 compiler corrections. RC.8 template integration confirmed all five scenarios.

## Exact next action

Test the extracted RC.10 pair against RC.8 in a template copy. Enable the option on a whole-value JSON control, verify set and remove in both editors, repeat the five scenarios and measure production bundles.

## Blockers and boundaries

- Isolated route plus definition totals 86,210 gzip bytes against 85,000. The RC.8 template measured 97,330. Existing controls must opt in to distinguish JSON null from clearing.
- Reference Angular reports 165.94 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Does the template confirm the RC.10 behavior and what is its integrated size?

## Latest verification

[Review 393](../reviews/393-m54-corrections.md) records 1,956 workspace tests, 59 reference Chromium journeys, package and isolated source checks, 228 extracted tests, strict ngc, installed browser probes, CLI, tooling and delivery hashes.

## Task document map

- [SPEC-052](../specs/052-json-control-values.md), [ADR-066](../adrs/066-json-control-values.md), [PLAN-056](../plans/056-json-control-values.md) and [migration](../releases/0.5.0-rc.10.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
