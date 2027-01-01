# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2027-01-01 by Codex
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
- **Last verified published packages:** core and Angular `0.11.0` on npm by exact version, `next` and unqualified installation. Both `latest` and `next` point to 0.11.0. Aria stays on the 0.4.x adapter line.
- **Published source:** protected `main@1db687967ae28e81b88b750431fe999a4a77e38f`, [run 53155497868, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53155497868/attempts/1).

## Current objective

Keep the reviewed local 0.12.0 pair and rehearsal evidence intact while awaiting final consumer testing. The published version remains 0.11.0.

## In progress

None.

## Latest completed work

- [Phase A](../reviews/463-m84-release-rehearsal.md) selects M84 in the local workflow. Two offline runs reproduced the delivery without rebuilding or repacking.
- [Local 0.12.0](../reviews/462-final-012.md) preserves the [reviewed RC.1 implementation](../reviews/461-rc1-integration.md) at `7022193`. Both tarballs and the ZIP were reproduced byte for byte.
- [M88](../reviews/460-order-sources.md) lets the private Angular example inspect property sources and customize the role independently of inherited values, including same-value edits.
- [M87](../reviews/459-order-filter.md) filters the selected column properties by label, path, changes and errors while preserving editable drafts and navigation.
- [M86](../reviews/458-order-issues.md) groups validation errors and takes users to the affected order column, its property or the setting that hides it.

## Exact next action

Obtain and record Claude’s verdict on the exact [0.12.0 final ZIP](../reviews/462-final-012.md#identity) before integration. Await explicit authorization to push through the auxiliary PR.

## Blockers and boundaries

Phase A is committed locally on develop. The rehearsal used the archives from `21f01dd`. The ZIP records local changes over `7aa5183`. Keep the original handoff and rehearsal separate. The rehearsal has no source commit and cannot replace evidence from clean protected main. No push, staging or publication is authorized.

## Open questions

Delayed local adoption during selected row moves, text with deferred owner decisions, physical IME and assistive technology coverage remain follow-ups. Capture traces if customer or agent time out again. See [coverage limits](../reviews/451-rc2-integration.md#remaining-coverage).

## Latest verification

[Review 463](../reviews/463-m84-release-rehearsal.md) covers identical rehearsal evidence from two clones, 75 release tests, 25 repository tests and two clean installations with identical package files, 505 unit tests and ten fast checks each. Independent review closed with zero findings and no unresolved requests. The [final package review](../reviews/462-final-012.md) covers browsers and pilot sizes.

## Task document map

- [M84 rehearsal](../reviews/463-m84-release-rehearsal.md), [workflow](../../.github/workflows/npm-publish.yml) and [release target](../../scripts/release-target.mjs).
- [Local final pair](../releases/0.12.0.md), [RC.1 acceptance](../reviews/461-rc1-integration.md) and [final identity and checks](../reviews/462-final-012.md).
- [SPEC-086](../specs/086-order-sources.md), [ADR-100](../adrs/100-order-sources.md), [PLAN-091](../plans/091-order-sources.md) and [review 460](../reviews/460-order-sources.md).
- [SPEC-085](../specs/085-order-filter.md), [ADR-099](../adrs/099-order-filter.md), [PLAN-090](../plans/090-order-filter.md) and [review 459](../reviews/459-order-filter.md).
- [SPEC-084](../specs/084-order-issues.md), [ADR-098](../adrs/098-order-issues.md), [PLAN-089](../plans/089-order-issues.md) and [review 458](../reviews/458-order-issues.md).
- [SPEC-083](../specs/083-wizard-decisions.md), [ADR-097](../adrs/097-wizard-decisions.md), [PLAN-088](../plans/088-wizard-decisions.md) and [review 457](../reviews/457-wizard-decisions.md).
- [SPEC-082](../specs/082-wizard-refusals.md), [ADR-096](../adrs/096-wizard-refusals.md), [PLAN-087](../plans/087-wizard-refusals.md) and [review 456](../reviews/456-wizard-refusals.md).
- [Angular save guard](../../packages/angular/README.md#explicit-refusal-guard), [browser checks](../../scripts/controlled-editing/README.md#refused-drafts) and [private verification](../../scripts/candidate/README.md).
- [Published pair](../releases/0.11.0.md), [rehearsal](../reviews/454-m80-release-rehearsal.md), [ADR-070](../adrs/070-release-preparation.md) and [ADR-026](../adrs/026-public-repository-and-secure-releases.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
