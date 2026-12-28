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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1 and SPEC-046 v0.1.0
- **Last implementation plan:** PLAN-050 revision 0, Completed
- **Last completed implementation plan:** PLAN-050 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-060 revision 0
- **Implemented capability:** M1–M48 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Measure reuse and integration overhead across the table and three additional application editors. Keep the public release decision separate.

## In progress

None.

## Latest completed work

- [Review 381](../reviews/381-wizard-stabilization.md) closed five M48 findings. The verified private pair `0.5.0-rbtable.13` preserves producer 3 and the four .12 definitions.
- M48 adds draft selection by step validity, resolved global messages and five typed Angular models. The private pair `0.5.0-rbtable.12` includes .11 and keeps producer 3. [Review 380](../reviews/380-wizard-resume.md).
- M42–M47 integration review closed seven defects. The verified private pair `0.5.0-rbtable.11` uses producer 3 and checks outgoing writes during explicit cleanup. [Review 379](../reviews/379-integration-stabilization.md) records the clean repeat pass.
- M47 supports external validation, current-step service checks, application controls, local text, richer conditions, sibling reads and explicit alternative cleanup. [Review 378](../reviews/378-editor-scenarios.md).
- M46 ships the Node command for generation and CI, accepts reordered schemas and preserves full build identity. Verified private pair `0.5.0-rbtable.9` in [review 377](../reviews/377-definition-cli.md).

## Exact next action

Compare the .13 pair with .12 in the template using unchanged inputs and the five checks in the delivery guide. Run the CLI check before regenerating definitions.

## Blockers and boundaries

- No M48 blocker. Selected editing delegates synchronous acceptance. The application supplies fresh immutable documents and issues. Use ordinary schemaForm for explicit rejection.
- The 85 kB production goal remains open. The .10 pilot reported 95,708 bytes. The isolated .13 selected route and compressed definition sum to 84,907 bytes before consumer integration.
- Reference Angular reports 154.25 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning.
- [Review 364](../reviews/364-preexisting-root-operation-proxy.md) and [review 367](../reviews/367-preexisting-react-package-license.md) remain separate observations.

## Open questions

Can the template remove its local wrapper declarations and meet the production budget?

## Latest verification

Build, recursive types, lint, formatting, 1,799 tests, eight CLI and inventory tests, package consumers, source rebuilds, documentation, reference boundaries, snippets and 59 Chromium journeys passed. Both table fixtures, three application schemas, 80 installed tests, focused Chromium and extracted ZIP checks passed. [Review 381](../reviews/381-wizard-stabilization.md) records limits and measurements.

## Task document map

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
