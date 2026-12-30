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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0 and SPEC-059 v0.1.0
- **Last implementation plan:** PLAN-063 revision 0, Completed
- **Last completed implementation plan:** PLAN-063 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-073 revision 0
- **Implemented capability:** M1–M61 and G0
- **Last verified published packages:** core and Angular `0.6.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Published 0.6.0 source:** protected `main@e7464e8148282c90bf56ec8303f2402918dd4617`, verified against [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1).
- **Published 0.5.0 source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

Verify the local 0.7.0 pair in rb-template. The last verified npm pair is 0.6.0.

## In progress

None.

## Latest completed work

- The 0.7.0 preparation is committed locally on `develop`. [Review 412](../reviews/412-m61-final-pair.md) covers the final pair and wizard visibility regression. Only package manifests and README files differ from RC.2.
- [Review 411](../reviews/411-m61-integration.md) records the RC.2 consumer verdict. rbTable saved 2,127 gzip bytes over RC.1 and used 83,117 bytes with the filter and report.
- M61 was committed locally on develop at c64ce4f. [Review 410](../reviews/410-control-visibility.md) covers the RC.2 implementation and measurements.
- [Review 409](../reviews/409-m60-integration.md) records the RC.1 consumer results. Retain the application comparator for merging independent map keys.
- Both npm tags were verified on 0.6.0. [PR #45](https://github.com/rabassoft/schema-engine/pull/45) merged the release documentation into main at d980418 and CI passed.

## Exact next action

The owner can send the local 0.7.0 ZIP and message to Claude. Confirm integration against RC.2 with the same template, definitions and measurement method. Track the hidden decimal error separately in the application.

## Blockers and boundaries

- The protected workflow still targets M59 and rejects the 0.7.0 workspace. No release rehearsal or publication is authorized.
- Use the final ZIP’s check-install.mjs with `--version=0.7.0`. For the published pair use the [installation check](../../scripts/verify-050-installation.mjs) with `--version=0.6.0`. The no-argument check targets 0.5.0. Aria stays on the 0.4.x adapter line.
- Reference Angular reports 162.68 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning.

## Open questions

Does the final pair reproduce the RC.2 integration? How will the application direct users to a blocking issue when a condition hides its field?

## Latest verification

On 2026-12-30 independent review closed with zero findings. All three 0.7.0 packs matched. The workspace passed 2,058 tests, 59 Chromium cases, package and source checks, 61 release tooling tests and 25 repository policy tests. Each Angular installation from the ZIP passed 78 handoff and 321 regression tests, strict compilation and 60 four-input trials. All five producer-12 outputs match. See [Review 412](../reviews/412-m61-final-pair.md).

## Task document map

- [0.7.0 guide](../releases/0.7.0.md), [M61 integration](../reviews/411-m61-integration.md) and [local verification](../reviews/412-m61-final-pair.md).
- [SPEC-059](../specs/059-control-visibility.md), [ADR-073](../adrs/073-control-visibility.md), [PLAN-063](../plans/063-control-visibility.md) and [Review 410](../reviews/410-control-visibility.md).
- [SPEC-058](../specs/058-form-changes.md), [ADR-072](../adrs/072-form-changes.md), [PLAN-062](../plans/062-form-changes.md) and [Review 408](../reviews/408-form-changes.md).
- [Phase A verification](../reviews/407-m59-release-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release descriptor](../../scripts/release-target.mjs).
- [0.6.0 guide](../releases/0.6.0.md), [M59 integration](../reviews/405-m59-integration.md) and [local verification](../reviews/406-m59-final-pair.md).
- [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md), [PLAN-061](../plans/061-field-restoration.md) and [Review 404](../reviews/404-m59-closure.md).
- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [historical 0.5.0 guide](../releases/0.5.0.md).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
