# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2027-01-02 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1, SPEC-063 v0.1.0, SPEC-064 v0.1.0, SPEC-065 v0.1.1, SPEC-066 v0.1.0, SPEC-067 v0.1.0, SPEC-068 v0.1.0, SPEC-069 v0.1.0, SPEC-070 v0.1.0, SPEC-071 v0.1.0, SPEC-072 v0.1.0, SPEC-073 v0.1.0, SPEC-074 v0.1.0, SPEC-075 v0.1.0, SPEC-076 v0.1.0, SPEC-077 v0.1.0, SPEC-078 v0.1.0, SPEC-079 v0.1.0, SPEC-080 v0.1.0, SPEC-081 v0.1.0, SPEC-082 v0.1.0, SPEC-083 v0.1.0, SPEC-084 v0.1.0, SPEC-085 v0.1.0 and SPEC-086 v0.1.0
- **Last implementation plan:** PLAN-091 revision 0, Completed
- **Last completed implementation plan:** PLAN-091 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-100 revision 0
- **Implemented capability:** M1–M88 and G0
- **Last verified published packages:** core and Angular `0.12.1` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.12.1. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@7b37c9a866e73a07f023b281712a35ba734ab90b`, [run 53327170963, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53327170963/attempts/1).

## Current objective

Keep the [published 0.12.1 pair](../releases/0.12.1.md#published-pair) and the installation guidance aligned.

## In progress

None.

## Latest completed work

- Promoted `latest` on Angular and then core. Verified the unqualified install with strict peer checks and an empty cache.
- Published core and then Angular under `next` after verifying both staging downloads. Verified registry signatures and SLSA provenance.
- [PR #67](https://github.com/rabassoft/schema-engine/pull/67) integrated the patch into protected main. [CI passed](https://github.com/rabassoft/schema-engine/actions/runs/53318237564). Both rebuilt archives matched the [reviewed delivery](../reviews/466-final-0121.md).
- [Claude accepted the final ZIP](../reviews/468-final-0121-integration.md) on Angular 22.0.6 and 22.3.4.

## Exact next action

Await authorization to push the 0.12.1 documentation through a helper PR to protected `develop` and open the PR to `main`.

## Blockers and boundaries

No publication blockers. The 0.12.1 release is complete. Preserve the published packages and evidence. A subsequent release requires a separate target and authorization.

## Open questions

Delayed local adoption during selected row moves, text with deferred owner decisions, physical IME and assistive technology coverage remain follow-ups. Capture traces if customer or agent time out again. See [coverage limits](../reviews/451-rc2-integration.md#remaining-coverage).

## Latest verification

All three clean installs resolved one shared core 0.12.1 with Angular 22.3.4. All 473 installed files matched in each consumer. Both producer probes and signature checks passed. The two provenance attestations match the protected main commit and workflow attempt above.

## Task document map

- [Patch migration](../releases/0.12.1.md), [consumer results](../reviews/468-final-0121-integration.md) and [final verification](../reviews/466-final-0121.md).
- [Private candidate](../reviews/464-angular-patch-0121.md), [SPEC-008](../specs/008-static-advanced-presentation-layout.md) and [SPEC-061](../specs/061-input-validation.md).
- [Patch rehearsal](../reviews/467-patch-0121-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release target](../../scripts/release-target.mjs).
- [Previous patch baseline](../releases/0.12.0.md), [RC.1 acceptance](../reviews/461-rc1-integration.md) and [final identity and checks](../reviews/462-final-012.md).
- [SPEC-086](../specs/086-order-sources.md), [ADR-100](../adrs/100-order-sources.md), [PLAN-091](../plans/091-order-sources.md) and [review 460](../reviews/460-order-sources.md).
- [Angular save guard](../../packages/angular/README.md#explicit-refusal-guard), [browser checks](../../scripts/controlled-editing/README.md#refused-drafts) and [private verification](../../scripts/candidate/README.md).
- [Previous release](../releases/0.11.0.md), [ADR-070](../adrs/070-release-preparation.md) and [ADR-026](../adrs/026-public-repository-and-secure-releases.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
