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
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0 and SPEC-039 v0.1.0
- **Last implementation plan:** PLAN-043 revision 0, Completed
- **Last completed implementation plan:** PLAN-043 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-053 revision 0
- **Implemented capability:** M1–M41 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Measure the maintenance cost of a configuration editor with the local Angular pair. Keep release decisions separate.

## In progress

None.

## Latest completed work

- [Review 372](../reviews/372-m39-m41-integration.md) closed with zero findings after protecting structured edits before repaint, preserving empty choices and separating validation from blur. Verified private pair `0.5.0-rbtable.5`.
- M41 restores item visibility, allows partial layouts, projects structured choice labels, exposes live grid visibility and collection controls, and includes the Angular application control bridge.
- M40 generates visual structured editors with draft-local row tokens and one confirmed update.
- M39 introduced opt-in structured fields and immediate acknowledgment of accepted Angular operations.
- M38 added two identified collection levels with lineage scopes, baseline confirmation and all three existing projections.

## Exact next action

In the consumer trial, install both .5 archives together and repeat the 14 integrity checks and measure the same five changes with the existing JSON Forms comparison.

## Blockers and boundaries

- No known blocker for the scoped trial. Synchronous owners must acknowledge accepted writes during the output. Async owners coordinate their pending drafts.
- The visual editor targets Angular. Native action labels use English. Optional component selection is an Angular provider. The compiler retains the finite M39 dialect.
- Reference Angular reports 114.17 kB over the initial warning budget and an Ajv CommonJS warning. Standard retains a chunk-size warning.
- [Review 364](../reviews/364-preexisting-root-operation-proxy.md) and [review 367](../reviews/367-preexisting-react-package-license.md) remain separate observations.

## Open questions

How much application code do the five consumer changes require in each editor?

## Latest verification

Workspace build, recursive types, lint, formatting, 1,714 tests, package consumers, frozen sources, artifact inventory, docs, reference boundaries, snippets and 59 Chromium journeys passed. The private archives passed 36 focused checks, 12 isolated template tests, all four supplied cases and the original probe.

## Task document map

- [Second trial](../specs/039-item-editor.md), [ADR-053](../adrs/053-item-editor.md), [PLAN-043](../plans/043-item-editor.md) and [private candidate](../../scripts/local-lab-candidate.json).
- [Current development integration](../releases/controlled-configuration.md), [SPEC-038](../specs/038-visual-structured-drafts.md), [ADR-052](../adrs/052-visual-structured-drafts.md), [PLAN-042](../plans/042-visual-structured-drafts.md).
- [Structured fields](../specs/037-controlled-configuration-fields.md), [two-level collections](../plans/040-nested-identified-collections.md), [editor study](./CONFIGURATION-EDITOR-STUDY.md), [product purpose](./PROJECT-PHILOSOPHY.md).
- [Roadmap](./ROADMAP.md), [work log](./WORKLOG.md), [deferred decisions](../roadmap/deferred-decisions.md).
