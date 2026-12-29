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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0 and SPEC-056 v0.1.1
- **Last implementation plan:** PLAN-060 revision 0, Completed
- **Last completed implementation plan:** PLAN-060 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-070 revision 0
- **Implemented capability:** M1–M58 and G0
- **Last verified published packages:** core and Angular `0.5.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Selected pair source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

The coordinated 0.5.0 release is complete. Both packages install by default from npm.

## In progress

None.

## Latest completed work

- [PR #39](https://github.com/rabassoft/schema-engine/pull/39) merged the four release documents into main at `6b5f982`. The merged tree matched the reviewed develop tree and [post-merge CI](https://github.com/rabassoft/schema-engine/actions/runs/52579058977) passed.
- Angular then core moved to latest after separate tag checks. An unqualified installation resolved both packages to 0.5.0 with one shared core.
- Core and Angular 0.5.0 are live under next after separate approvals. Both clean installs passed signature, provenance and shared core checks.
- [Run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216) completed after the authorized GitHub environment approval. Both 0.5.0 archives reached staging with next as the proposed tag.
- [Review 402](../reviews/402-integration-corrections.md) corrected reference sibling constraints and Angular selected output inference after PR #35. The replacement digests supersede Review 401.

## Exact next action

No release action remains for 0.5.0. Await the next owner request.

## Blockers and boundaries

- Use the clean main evidence for 493b27c, never the dirty rehearsal with a null sourceCommit. Aria stays on the 0.4.x adapter line.
- Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer. pnpm 10.28.2 accepted a local RC.13 peer even with strict peer checks.
- Reference Angular reports 167.77 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning. [Review 364](../reviews/364-preexisting-root-operation-proxy.md) remains separate.

## Open questions

None for the 0.5.0 release.

## Latest verification

On 2026-12-29 both public archives matched clean main. The live verifier passed with both tags. A fresh-cache unqualified installation shared one core 0.5.0 with the adapter and passed registry signature and provenance checks. Exact (Angular 22.0.6), next (22.3.4) and default (22.3.4) Angular consumers passed lock integrity, six entry imports, strict template compilation and producer 12 round trips. Both verified SLSA v1 statements matched the SHA-512 subjects, repository, workflow, branch, commit and run attempt.

[Review 402](../reviews/402-integration-corrections.md) records 1,999 tests, 59 Chromium journeys, package and isolated source checks, 267 consumer tests per Angular version, five regenerated definitions, matching archives and a complete review repeat with zero open local findings.

## Task document map

- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [release descriptor](../../scripts/release-target.mjs).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
