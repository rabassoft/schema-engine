# Review 370 — Visual structured drafts

28 December 2026. Local review of [PLAN-042](../plans/042-visual-structured-drafts.md), [SPEC-038](../specs/038-visual-structured-drafts.md) and [ADR-052](../adrs/052-visual-structured-drafts.md).

## Findings and corrections

The initial tests exposed fixture assumptions about nested rename button order and Angular JIT input metadata. Corrected both. Review added descriptor-safe action capture, access to the latest owner snapshot, scalar type checks, relative issue locations and explicit stale presence comparisons. A browser interaction around a move motivated a same-turn regression. The old view could write to the previous list index before change detection. A focused test reproduced a write to the wrong sibling. Resolve the token of each enclosing row at event time and ignore deleted rows. The earlier local trial archive was superseded.

The first offline source build used an incomplete sandbox store. The verified build used the workspace installation's pnpm store. Lint ran separately from package staging to exclude transient copies. In the external positive fixture a newly introduced parent lacked two required siblings. Supplied those values in the fixture and retained full-document validation. Invalid examples use replacement values because drafts are immutable.

## Repeated full review

- Reviewed the original opt-in boundary, data-only shape capture, private map and path-copy adaptations, exact keys, missing and required children, open and closed records, alternative ordering, free JSON, type checks, structural sharing, untouched siblings and no-op suppression. Core remains framework independent.
- Checked nested Angular controls, component creation and destruction, design-system overrides, labels, pending numeric and key states, conflict handling, cancellation, focus ownership, immutable owner confirmation and the original identified collection behavior. Covered rapid input before a move repaints, consecutive moves, stale events from deleted rows and parent reorder. A separate Chromium exercise combined duplication, scalar and enum changes, row movement and keyboard rename.
- Verified workspace build, type checks, lint, 1,696 tests, package consumers, exact artifact inventory, reference boundaries and snippets, and 59 reference Chromium journeys. Angular reports a 109.14 kB initial budget warning and Ajv CommonJS. Standard retains a chunk warning.
- Rebuilt frozen sources and installed the exact local pair `0.5.0-rbtable.3` in isolated consumers. Checked strict rejection of public core 0.4.1. With the packed pair, all 12 isolated template tests passed, including original documents with 3 and 30 columns, native and consumer controls, map creation, list creation and cancellation. The template fixture tests ownership. A separate Ajv 2020 check validated both original documents and synthetic additions for all 13 structured fields and rejected missing labels and invalid choices at the expected paths.
- Checked the public experimental inventory, migration notes, document map and delivery boundaries. The customer fixtures and local archives remain outside public source. No comparison score, production release or template change is implied.

The repeated full pass found zero outstanding issues in scope.
