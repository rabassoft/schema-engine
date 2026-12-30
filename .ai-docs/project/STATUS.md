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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0 and SPEC-060 v0.1.0
- **Last implementation plan:** PLAN-064 revision 0, Completed
- **Last completed implementation plan:** PLAN-064 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-074 revision 0
- **Implemented capability:** M1–M62 and G0
- **Last verified published packages:** core and Angular `0.7.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Published 0.7.0 source:** protected `main@42943626a80aea8164076e8c3882bc9e92eacce2`, verified against [run 52760512559, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52760512559/attempts/1).
- **Published 0.6.0 source:** protected `main@e7464e8148282c90bf56ec8303f2402918dd4617`, verified against [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1).
- **Published 0.5.0 source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

M62 is ready for private consumer evaluation on develop. The published pair remains 0.7.0.

## In progress

None.

## Latest completed work

- [Review 415](../reviews/415-field-inspection.md) closed the independent review after two fixes and verified the private 0.8.0-rc.1 pair on Angular 22.0.6 and 22.3.4.
- Added field inspection and structured issues for hidden or omitted controls and selected rows. The selected summary retains accessible text. Producer 12 and mapped controls are unchanged.
- The 0.7.0 release documentation reached main through PRs #48 and #49. The [published pair](../releases/0.7.0.md#published-pair) was verified by version, tags and unqualified installation.

## Exact next action

Await consumer feedback on the private 0.8.0-rc.1 pair in rbTable and stock. Keep M62 local on develop until the owner authorizes a push. Publication requires a separate decision.

## Blockers and boundaries

- No local blocker. The application owns the filter, message, permissions and navigation. The item runtime can edit only outer-row fields.
- The Angular reference has a 163.47 kB initial budget warning, ignored bare imports and an Ajv CommonJS warning. Standard retains its chunk-size warning.
- Retain the 0.7.0 evidence and release configuration. Aria stays on its 0.4.x adapter line.

## Open questions

Does the integrated editor stay within 85,000 gzip bytes with filter, counter and explanations? Can the consumer expose the hidden decimal issue without offering navigation to an omitted control?

## Latest verification

The full independent second pass had zero findings. Workspace checks passed with 2,066 tests and 59 Chromium cases. Two private packs and ZIPs were reproducible. Both clean consumers passed 100 handoff and 321 regression tests, five unchanged prepared definitions and 60 consecutive-input trials each. The selected route model with item controls on both routes grew by 335 gzip bytes without explicit queries and 956 with inspection. See [measurements and limitations](../reviews/415-field-inspection.md).

## Task document map

- [SPEC-060](../specs/060-field-inspection.md), [ADR-074](../adrs/074-field-inspection.md), [PLAN-064](../plans/064-field-inspection.md) and [Review 415](../reviews/415-field-inspection.md).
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
