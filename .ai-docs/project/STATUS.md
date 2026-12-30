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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1 and SPEC-058 v0.1.0
- **Last implementation plan:** PLAN-062 revision 0, Completed
- **Last completed implementation plan:** PLAN-062 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-072 revision 0
- **Implemented capability:** M1–M60 and G0
- **Last verified published packages:** core and Angular `0.6.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Published 0.6.0 source:** protected `main@e7464e8148282c90bf56ec8303f2402918dd4617`, verified against [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1).
- **Published 0.5.0 source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

Evaluate the private 0.7.0-rc.1 comparison query in the consumer before deciding on further changes. The 0.6.0 release is complete.

## In progress

None.

## Latest completed work

- [Review 408](../reviews/408-form-changes.md) records M60, the independent corrections, private 0.7.0-rc.1 archives and two Angular consumer checks.
- [PR #45](https://github.com/rabassoft/schema-engine/pull/45) merged the 0.6.0 documentation into main at `d980418`. The merge preserved the reviewed tree and [CI on main](https://github.com/rabassoft/schema-engine/actions/runs/52648971586) passed.
- Both latest tags now resolve to 0.6.0. A fresh install without version specifiers resolved one shared core and passed the delivery probes.
- After separate approvals, [core 0.6.0](https://www.npmjs.com/package/@rabassoft/schema-engine/v/0.6.0) and [Angular 0.6.0](https://www.npmjs.com/package/@rabassoft/schema-engine-angular/v/0.6.0) passed live archive, signature, provenance and joint installation checks.
- The owner confirmed the final consumer results. [Run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1) staged both archives from the approved main commit. Both downloads passed byte and installation checks.

## Exact next action

The owner can send the local 0.7.0-rc.1 ZIP and message to Claude. Measure rbTable with and without getFormChanges against 0.6.0 and compare application code and behavior in stock and rbTable. Keep M60 local on develop pending separate authorization to push.

## Blockers and boundaries

- Both packages are public under latest and next. Do not redispatch or republish.
- Keep the original ZIP and handoff intact. Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer with `--version=0.6.0`. The no-argument check targets 0.5.0. Aria stays on the 0.4.x adapter line.
- Reference Angular reports 169.82 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning.

## Open questions

Can the consumer retire its comparators and stay within 900 additional and 85,000 total gzip bytes? The split Angular models add 35–42 bytes without the import and 847–859 with it.

## Latest verification

On 2026-12-30 a complete independent M60 review found zero remaining issues after four corrections. Builds, types, lint, 2,053 tests, 59 Chromium cases, package and source checks passed. Both extracted candidate installations passed strict compilation, 73 handoff tests, 317 regressions and 60 consecutive-input trials each. All five producer-12 outputs remained byte-identical.

On 2026-12-30 the review of `0441d3a` found no issues in the seven Markdown changes. Both pre-merge CI runs and the post-merge run passed. The main and develop trees matched.

On 2026-12-30 the live verifier matched both public archives to the approved main build. Both tags resolved to 0.6.0 on both packages. Clean installations by exact version, by next and without version specifiers passed strict peers, shared core resolution, the M59 and 364 probes and npm signature checks. Both packages’ publication and SLSA statements matched their SHA-512 digests. Provenance matched the repository, workflow, main SHA and run 52640925616 attempt 1.

## Task document map

- [SPEC-058](../specs/058-form-changes.md), [ADR-072](../adrs/072-form-changes.md), [PLAN-062](../plans/062-form-changes.md) and [Review 408](../reviews/408-form-changes.md).
- [Phase A verification](../reviews/407-m59-release-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release descriptor](../../scripts/release-target.mjs).
- [0.6.0 guide](../releases/0.6.0.md), [M59 integration](../reviews/405-m59-integration.md) and [local verification](../reviews/406-m59-final-pair.md).
- [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md), [PLAN-061](../plans/061-field-restoration.md) and [Review 404](../reviews/404-m59-closure.md).
- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [historical 0.5.0 guide](../releases/0.5.0.md).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
