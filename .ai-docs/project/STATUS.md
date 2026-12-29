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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1 and SPEC-057 v0.1.1
- **Last implementation plan:** PLAN-061 revision 1, Completed
- **Last completed implementation plan:** PLAN-061 revision 1
- **Active implementation task:** None
- **Last accepted ADR:** ADR-071 revision 1
- **Implemented capability:** M1–M59 and G0
- **Last verified published packages:** core and Angular `0.5.0` by exact version, `next`, `latest` and unqualified installation. Aria pilot stays on the 0.4.x adapter line.
- **Published 0.5.0 source:** protected `main@493b27cb11c6bdd6c969d223adf7b877080b233d`, verified against [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216).

## Current objective

Verify the locally prepared 0.6.0 pair in the current rb-template before a publication decision. The public baseline remains 0.5.0.

## In progress

None.

## Latest completed work

- [Review 406](../reviews/406-m59-final-pair.md) verified the local MIT 0.6.0 core and Angular pair, its extracted ZIP and parity with RC.2 except for README and manifest changes. Producer 12 and runtime code are unchanged.
- [Review 405](../reviews/405-m59-integration.md) records the owner's RC.2 results. The light frame, count, restore button and definition brought rbTable to 83,893 gzip bytes with no per-control changes. Reported processing rose from 7.3 to 8.0–8.4 ms per key on the main machine.
- [Review 404](../reviews/404-m59-closure.md) closed the Angular template alias, timing cases and [observation 364](../reviews/364-preexisting-root-operation-proxy.md).
- [Review 403](../reviews/403-field-restoration.md) introduced saved presence, changed leaf summaries and strict individual restoration.

## Exact next action

The owner can send schema-engine-0.6.0.zip and PARA-CLAUDE.md for isolated verification in the current template. Confirm focus and selection, regenerate older stock metadata under strict structured settings and repeat the integrated measurement against 85,000 gzip bytes.

## Blockers and boundaries

- The protected publication workflow and M58 descriptor remain pinned to 0.5.0. They reject the 0.6.0 workspace. Any change to that lane or publication requires separate authorization. The local files carry public access and the next tag.
- Run the [installation check](../../scripts/verify-050-installation.mjs) from the consumer with `--version=0.6.0`. Omitting the flag checks 0.5.0. Aria stays on the 0.4.x adapter line.
- Reference Angular reports 169.94 kB over the initial warning budget, ignored bare imports and an Ajv CommonJS warning. Standard retains a chunk-size warning.

## Open questions

Does the current template reproduce the RC.2 results with the exact final archives, including stock and the light frame?

## Latest verification

On 2026-12-29 three local builds reproduced the same hashes. Checks passed for 2,029 workspace tests, 59 Chromium journeys, package and isolated source checks, 317 consumer tests and five producer 12 round trips on each Angular version. After a reference test correction, ten isolated editor runs and all 31 Angular journeys passed without retries. The independent review closed with zero open issues. See [Review 406](../reviews/406-m59-final-pair.md) for hashes and boundaries.

## Task document map

- [0.6.0 guide](../releases/0.6.0.md), [M59 integration](../reviews/405-m59-integration.md) and [local verification](../reviews/406-m59-final-pair.md).
- [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md), [PLAN-061](../plans/061-field-restoration.md) and [Review 404](../reviews/404-m59-closure.md).
- [SPEC-056](../specs/056-release-preparation.md), [ADR-070](../adrs/070-release-preparation.md), [PLAN-060](../plans/060-release-preparation.md) and [release descriptor](../../scripts/release-target.mjs).
- [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md), [PLAN-059](../plans/059-local-final-pair.md) and [migration](../releases/0.5.0.md).
- [SPEC-054](../specs/054-selection-runtime.md), [ADR-068](../adrs/068-selection-runtime.md), [PLAN-058](../plans/058-selection-runtime.md) and [migration](../releases/0.5.0-rc.13.md).
- [Compiler and CLI](../../packages/core/README.md), [Angular example](../../packages/angular/README.md), [selected editor](./SELECTED-ITEM.md) and [project purpose](./PROJECT-PHILOSOPHY.md).
- [Specifications](../specs/000-index.md), [decisions](../adrs/000-index.md), [roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
