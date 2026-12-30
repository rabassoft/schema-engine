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

Prepare M60 and M61 for a separately authorized 0.7.0 release. The last verified npm pair is 0.6.0.

## In progress

None.

## Latest completed work

- Claude [confirmed the Phase A archives](../releases/0.7.0.md#final-consumer-verdict) on both Angular versions and the current rbTable pilot. The guide now distinguishes the original ZIP from release evidence and covers recovery when only core reaches staging.
- Phase A is committed locally on develop. [Review 414](../reviews/414-m61-release-rehearsal.md) identifies the new 0.7.0 archives. Only the two packaged README files differ from the evaluated ZIP. The local M61 workflow retains the manual environment gate and stage-only trust.
- [Review 413](../reviews/413-m61-final-integration.md) records consumer acceptance of the original 0.7.0 pair. The integrated editor measured 81,091 gzip bytes, 2,108 less than 0.6.0.
- The [original local delivery](../reviews/412-m61-final-pair.md) was prepared at d4515d4. It preserves the RC.2 implementation and producer 12.
- [Review 411](../reviews/411-m61-integration.md) records 83,117 bytes with both the filter and report on RC.2. Keep the application comparator for independent map keys.

## Exact next action

Wait for the owner's authorization to integrate local develop through the required auxiliary PR and open the release PR to main. Dispatch, approvals and tag changes remain separate decisions.

## Blockers and boundaries

- Preserve the original ZIP as consumer evidence. For release comparisons use [Review 414](../reviews/414-m61-release-rehearsal.md). Local evidence has a null sourceCommit. Rebuild on clean approved main and recheck stage-only trusted publishers before dispatch.
- Use the [installation check](../../scripts/verify-050-installation.mjs) with an explicit version for 0.7.0 or 0.6.0. Its default remains 0.5.0. Aria stays on the 0.4.x adapter line.
- Reference Angular reports 162.68 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning.

## Open questions

How will the consumer surface blocking errors on conditionally hidden fields before enabling its filter?

## Latest verification

On 2026-12-30 independent review closed with zero findings. Both offline rehearsals matched the workspace pack. All 453 paths and modes match the original ZIP. The 451 files other than the two READMEs are byte-identical. Both Angular consumers passed strict compilation, 78 handoff and 321 regression tests and 60 four-input trials each. The workspace passed 2,058 tests, 59 Chromium cases, 62 release tests and 25 policy tests.

## Task document map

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
