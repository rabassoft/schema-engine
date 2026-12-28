# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-28 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0 and SPEC-047 v0.1.0
- **Last implementation plan:** PLAN-051 revision 0, Completed
- **Last completed implementation plan:** PLAN-051 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-061 revision 0
- **Implemented capability:** M1–M49 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Keep the verified M49 baseline on local develop pending a separate release decision.

## In progress

None.

## Latest completed work

- [Review 383](../reviews/383-incremental-stabilization.md) closed three M49 Angular findings. Private `0.5.0-rbtable.15` preserves the .14 core build and all four compiled definitions. Full repeat review passed with zero findings. The template integration reported passing tests and no new defects.
- M49 preserves unrelated nested rows and reports corrected draft selections. [Review 382](../reviews/382-incremental-projection.md) closed two findings and the full repeat pass was clean. The verified private pair `0.5.0-rbtable.14` preserves producer 3 and the four .13 definitions.
- [Review 381](../reviews/381-wizard-stabilization.md) closed five M48 findings. The verified private pair `0.5.0-rbtable.13` preserves producer 3 and the four .12 definitions.
- M48 adds draft selection by step validity, resolved global messages and five typed Angular models. The private pair `0.5.0-rbtable.12` includes .11 and keeps producer 3. [Review 380](../reviews/380-wizard-resume.md).
- M42–M47 integration review closed seven defects. The verified private pair `0.5.0-rbtable.11` uses producer 3 and checks outgoing writes during explicit cleanup. [Review 379](../reviews/379-integration-stabilization.md) records the clean repeat pass.

## Exact next action

Review the proposed release scope with the owner before changing licensing or compilation defaults.

## Blockers and boundaries

- No M49 blocker. Selected editing delegates synchronous acceptance. The application supplies fresh immutable documents and issues. Use ordinary schemaForm for explicit rejection.
- The template reported 97 kB gzip for the integrated editor against the 85 kB target. The isolated .15 route and definition total 85,515 bytes.
- Reference Angular reports 155.20 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning.
- [Review 364](../reviews/364-preexisting-root-operation-proxy.md) and [review 367](../reviews/367-preexisting-react-package-license.md) remain separate observations.

## Open questions

Which release changes should follow M49?

## Latest verification

Build, recursive types, lint, formatting, 1,820 tests, eight CLI and inventory tests, package consumers, source rebuilds, documentation, reference boundaries, snippets and 59 Chromium journeys passed. Both table fixtures, three application probes, strict Angular compilation, 104 tests from the extracted ZIP and focused Chromium passed. [Review 383](../reviews/383-incremental-stabilization.md) records limits and measurements.

## Task document map

- [Incremental projection](../specs/047-incremental-projection.md), [ADR-061](../adrs/061-incremental-projection.md), [PLAN-051](../plans/051-incremental-projection.md) and [Angular corrections](../../packages/angular/README.md#corrected-wizard-starts-on-develop).
- [Wizard resumption](../specs/046-wizard-resume.md), [ADR-060](../adrs/060-wizard-resume.md), [PLAN-050](../plans/050-wizard-resume.md) and [Angular model guide](../../packages/angular/README.md#typed-wrappers-and-global-wizard-messages-on-develop).
- [Application editors](../specs/045-editor-scenarios.md), [ADR-059](../adrs/059-editor-scenarios.md), [PLAN-049](../plans/049-editor-scenarios.md) and [Angular integration](../../packages/angular/README.md#application-composition-on-develop).
- [Schema equivalence](../specs/044-definition-cli.md), [ADR-058](../adrs/058-definition-cli.md), [PLAN-048](../plans/048-definition-cli.md) and [CLI guide](../../packages/core/README.md#definition-command-on-develop).
- [Artifact freshness](../specs/043-artifact-freshness.md), [ADR-057](../adrs/057-artifact-freshness.md), [PLAN-047](../plans/047-artifact-freshness.md) and [generation helper](../../scripts/compile-definition.mjs).
- [Modular selected editor](../specs/042-modular-item.md), [ADR-056](../adrs/056-modular-item.md), [PLAN-046](../plans/046-modular-item.md) and [size probe](../../scripts/measure-selected-editor.mjs).
- [Compact layouts](../specs/041-compact-sections.md), [ADR-055](../adrs/055-compact-sections.md), [PLAN-045](../plans/045-compact-sections.md).
- [Selected item guide](./SELECTED-ITEM.md), [SPEC-040](../specs/040-selected-item.md), [ADR-054](../adrs/054-selected-item.md), [PLAN-044](../plans/044-selected-item.md).
- [Second trial](../specs/039-item-editor.md), [ADR-053](../adrs/053-item-editor.md), [PLAN-043](../plans/043-item-editor.md) and [private candidate](../../scripts/local-lab-candidate.json).
- [Current development integration](../releases/controlled-configuration.md), [SPEC-038](../specs/038-visual-structured-drafts.md), [ADR-052](../adrs/052-visual-structured-drafts.md), [PLAN-042](../plans/042-visual-structured-drafts.md).
- [Structured fields](../specs/037-controlled-configuration-fields.md), [two-level collections](../plans/040-nested-identified-collections.md), [editor study](./CONFIGURATION-EDITOR-STUDY.md), [product purpose](./PROJECT-PHILOSOPHY.md).
- [Roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
