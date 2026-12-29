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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1 and SPEC-053 v0.1.0
- **Last implementation plan:** PLAN-057 revision 0, Completed
- **Last completed implementation plan:** PLAN-057 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-067 revision 0
- **Implemented capability:** M1–M55 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

M55 is committed locally on develop for template integration. The matching core and Angular 0.5.0-rc.11 archives remain local and unpublished.

## In progress

None.

## Latest completed work

- [Review 394](../reviews/394-item-acceptance.md) covered synchronous selected-item decisions. The independent repeat found no open findings after correcting explicit undefined and numeric restoration.
- Both RC.11 packages keep producer 11. All five RC.10 definitions pass unchanged. The 1,260 records and the three policy matrices match.
- [Review 393](../reviews/393-m54-corrections.md) covered JSON writes. The RC.10 template confirmed JSON presence handling and reproduced the risk of ignoring itemChange after automatic acceptance.

## Exact next action

Test the extracted RC.11 pair against RC.10 in a template copy. Use acceptItemChange for rejection and always accept the itemChange notification by identity. Repeat both field orders before repaint, all five scenarios and production measurements.

## Blockers and boundaries

- Isolated route plus definition totals 86,476 gzip bytes against 85,000. The RC.10 template measured 97,591. The callback is optional and synchronous. Ignoring itemChange cannot reject an edit.
- Reference Angular reports 166.73 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

Does the template confirm the RC.11 decision and restoration behavior on the newer Angular version and what is its integrated size?

## Latest verification

[Review 394](../reviews/394-item-acceptance.md) records 1,984 workspace tests, 59 reference Chromium journeys, package and isolated source checks, 256 extracted tests, strict ngc, installed browser probes, CLI, tooling and delivery hashes.

## Task document map

- [SPEC-053](../specs/053-item-acceptance.md), [ADR-067](../adrs/067-item-acceptance.md), [PLAN-057](../plans/057-item-acceptance.md) and [migration](../releases/0.5.0-rc.11.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
