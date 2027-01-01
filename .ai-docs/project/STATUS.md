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
- **Last verified published packages:** core and Angular `0.12.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.12.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@18a003ee29cba626f0aefddd446347ffcc539f0c`, [run 53215660407, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53215660407/attempts/1).

## Current objective

Keep the [published 0.12.0 pair](../releases/0.12.0.md#published-pair) and its release evidence intact.

## In progress

None.

## Latest completed work

- Both npm tags resolve to 0.12.0. Clean installs by version, by `next` and without versions passed.
- [PR #63](https://github.com/rabassoft/schema-engine/pull/63) integrated M83–M88 and the M84 workflow. [Main CI](https://github.com/rabassoft/schema-engine/actions/runs/53214559891) passed.
- Claude verified the [final delivery](../reviews/462-final-012.md) on both Angular versions. All six rbTable pilot runs passed within budget.
- [M88](../reviews/460-order-sources.md) lets the private Angular example inspect property sources and customize the role independently of inherited values.

## Exact next action

Await authorization to submit the local 0.12.0 documentation commit through the auxiliary PR into protected develop, then open the PR to main.

## Blockers and boundaries

No release blocker. The 0.12.0 publication is complete. Keep the packages, archives and tags unchanged.

## Open questions

Delayed local adoption during selected row moves, text with deferred owner decisions, physical IME and assistive technology coverage remain follow-ups. Capture traces if customer or agent time out again. See [coverage limits](../reviews/451-rc2-integration.md#remaining-coverage).

## Latest verification

The public tarballs matched the [offline rehearsal](../reviews/463-m84-release-rehearsal.md), clean main build and staging downloads. Both signatures and provenance matched the approved workflow and source. All three projects used one shared core, passed both probes and matched all 473 installed files.

## Task document map

- [M84 rehearsal](../reviews/463-m84-release-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release target](../../scripts/release-target.mjs).
- [Published pair](../releases/0.12.0.md), [RC.1 acceptance](../reviews/461-rc1-integration.md) and [final identity and checks](../reviews/462-final-012.md).
- [SPEC-086](../specs/086-order-sources.md), [ADR-100](../adrs/100-order-sources.md), [PLAN-091](../plans/091-order-sources.md) and [review 460](../reviews/460-order-sources.md).
- [SPEC-085](../specs/085-order-filter.md), [ADR-099](../adrs/099-order-filter.md), [PLAN-090](../plans/090-order-filter.md) and [review 459](../reviews/459-order-filter.md).
- [SPEC-084](../specs/084-order-issues.md), [ADR-098](../adrs/098-order-issues.md), [PLAN-089](../plans/089-order-issues.md) and [review 458](../reviews/458-order-issues.md).
- [SPEC-083](../specs/083-wizard-decisions.md), [ADR-097](../adrs/097-wizard-decisions.md), [PLAN-088](../plans/088-wizard-decisions.md) and [review 457](../reviews/457-wizard-decisions.md).
- [SPEC-082](../specs/082-wizard-refusals.md), [ADR-096](../adrs/096-wizard-refusals.md), [PLAN-087](../plans/087-wizard-refusals.md) and [review 456](../reviews/456-wizard-refusals.md).
- [Angular save guard](../../packages/angular/README.md#explicit-refusal-guard), [browser checks](../../scripts/controlled-editing/README.md#refused-drafts) and [private verification](../../scripts/candidate/README.md).
- [Previous release](../releases/0.11.0.md), [ADR-070](../adrs/070-release-preparation.md) and [ADR-026](../adrs/026-public-repository-and-secure-releases.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
