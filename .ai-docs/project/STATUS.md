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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1 and SPEC-057 v0.1.0
- **Last implementation plan:** PLAN-061 revision 0, Completed
- **Last completed implementation plan:** PLAN-061 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-071 revision 0
- **Implemented capability:** M1–M59 and G0
- **Last verified published packages:** core and Angular `0.5.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Published 0.5.0 source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

Evaluate the private 0.6.0-rc.1 pair in the real template. Public core and Angular remain at 0.5.0.

## In progress

None.

## Latest completed work

- [Review 403](../reviews/403-field-restoration.md) closed M59 locally on develop with the independent repeat, regression coverage, verified archives and handoff instructions.
- Core exposes saved presence, a changed leaf summary and one strict restore request per field. Angular frames support both editor entries and full forms.
- PR #41 integrated the 0.5.0 release records following [PR #39](https://github.com/rabassoft/schema-engine/pull/39).
- The public pair passed clean installation, signature and provenance checks under both tags.

## Exact next action

The owner can send the private M59 ZIP and PARA-CLAUDE.md for an isolated comparison with npm 0.5.0. Verify restoration in rbTable and a full form, then measure the integrated editor with its definition against 85,000 gzip bytes.

## Blockers and boundaries

- Use the clean main evidence for 493b27c, never the dirty rehearsal with a null sourceCommit. Aria stays on the 0.4.x adapter line.
- Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer. pnpm 10.28.2 accepted a local RC.13 peer even with strict peer checks.
- Reference Angular reports 169.91 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

How much application code and integrated weight does the shared restore frame add?

## Latest verification

[PR #41](https://github.com/rabassoft/schema-engine/pull/41) merged the release records into main at `87dfb35`. The tree matched develop and [CI on main](https://github.com/rabassoft/schema-engine/actions/runs/52584726775) passed.

On 2026-12-29 the M59 repeat passed 2,019 workspace tests, 59 Chromium journeys, package and isolated source checks, 313 consumer tests on each Angular version and five producer 12 round trips per version. The loaded isolated graph measured 61,251 gzip bytes. The independent repeat found no open issues. See [Review 403](../reviews/403-field-restoration.md) for private hashes and measurement boundaries.

## Task document map

- [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md), [PLAN-061](../plans/061-field-restoration.md) and [Review 403](../reviews/403-field-restoration.md).
- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [release descriptor](../../scripts/release-target.mjs).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
