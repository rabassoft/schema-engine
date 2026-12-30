# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-30 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0 and SPEC-060 v0.1.1
- **Last implementation plan:** PLAN-064 revision 1, Completed
- **Last completed implementation plan:** PLAN-064 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-074 revision 1
- **Implemented capability:** M1–M62 and G0
- **Last verified published packages:** core and Angular `0.8.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.8.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1).

## Current objective

Keep the workspace documentation aligned with the [published 0.8.0 pair](../releases/0.8.0.md#published-pair). No subsequent milestone is active.

## In progress

None.

## Latest completed work

- Promoted Angular first and core second. The unqualified installation resolved one shared core with Angular 22.3.4.
- Verified the public tarballs, npm signatures and SLSA provenance against the protected source and workflow. Exact and `next` installs passed.
- The clean main build and both staging downloads matched [Review 419](../reviews/419-m62-final-pair.md) and [Phase A](../reviews/420-m62-release-rehearsal.md) byte for byte.
- [Review 418](../reviews/418-m62-rc2-integration.md) records consumer acceptance of RC.2 and the integrated size measurements.

## Exact next action

Wait for owner authorization before pushing the 0.8.0 documentation through the protected branch workflow. Do not repeat the 0.8.0 release.

## Blockers and boundaries

- No release blocker. The application owns the filter, message, permissions and navigation. The item runtime can edit only outer-row fields.
- The Angular reference has a 160.70 kB initial budget warning, ignored bare imports and an Ajv CommonJS warning. Standard retains its chunk-size warning.
- The M62 release is complete. Any new publication requires a new reviewed target and authorization.

## Open questions

Does the application-owned summary announce every relevant issue exactly once with a screen reader? The consumer verified a single visible message, including when the filter matched nothing.

## Latest verification

All three clean installs passed strict peer resolution, the shared core check and the M59–M62 probe. Both signed subjects matched the reviewed SHA-512 digests and authorized run. All 66 release tooling tests passed.

## Task document map

- [0.8.0 guide](../releases/0.8.0.md), [rehearsal](../reviews/420-m62-release-rehearsal.md) and [final archive verification](../reviews/419-m62-final-pair.md).
- [SPEC-060](../specs/060-field-inspection.md), [ADR-074](../adrs/074-field-inspection.md), [PLAN-064](../plans/064-field-inspection.md), [Review 415](../reviews/415-field-inspection.md), [RC.1 integration](../reviews/416-m62-integration.md), [closure](../reviews/417-m62-closure.md) and [RC.2 integration](../reviews/418-m62-rc2-integration.md).
- [0.7.0 guide](../releases/0.7.0.md), [consumer results](../reviews/413-m61-final-integration.md), [local rehearsal](../reviews/414-m61-release-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release descriptor](../../scripts/release-target.mjs).
- [SPEC-059](../specs/059-control-visibility.md), [ADR-073](../adrs/073-control-visibility.md), [PLAN-063](../plans/063-control-visibility.md) and [Review 410](../reviews/410-control-visibility.md).
- [SPEC-058](../specs/058-form-changes.md), [ADR-072](../adrs/072-form-changes.md), [PLAN-062](../plans/062-form-changes.md) and [Review 408](../reviews/408-form-changes.md).
- [0.6.0 guide](../releases/0.6.0.md), [M59 integration](../reviews/405-m59-integration.md) and [local verification](../reviews/406-m59-final-pair.md).
- [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md), [PLAN-061](../plans/061-field-restoration.md) and [Review 404](../reviews/404-m59-closure.md).
- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [historical 0.5.0 guide](../releases/0.5.0.md).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
