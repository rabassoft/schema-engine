# PLAN-039: Nullable String Enums Implementation Plan

- **State:** Completed revision 0
- **Milestone:** M37
- **Date:** 10 December 2026

**Goal:** Support controlled nullable string-enum leaves, including collection item descendants, without conflating null, missing and literal empty string.

**Architecture:** Keep `choices` string-only and represent null with existing `nullable`; extend the existing select projections with the common null intention/status. Preserve application ownership, external validation and strict operations.

**Tech stack:** TypeScript core, Angular and React adapters, Standard/DOM reference, existing test and conformance infrastructure.

**Spec:** [SPEC-023](../specs/023-nullable-string-enums.md); [ADR-040](../adrs/040-nullable-string-enums.md).

[Final implementation review](../reviews/354-nullable-string-enums.md).

## Gates and global constraints

- Complete and review the separate ordered primitive-list increment first; reconcile this plan against its final files and contracts.
- Obtain explicit acceptance of ADR-040, coordinated ADR-005 revision and SPEC-023 after a complete zero-finding review; confirm all diagnostic and combination rules in that review. Separately review and approve this complete plan before implementation.
- Preserve unrelated dirty pilot and paused work; no release, publication, dependencies, commit or push.
- Respect accepted contract boundaries; no general union, nullable identity, enum-array, discriminator or new fixed/choices behavior.

## Review focus

- Empty string, null and missing: compiler, operation and renderer tests distinguish all three.
- Hostile enum arrays and blocked sibling UI: compiler conformance tests preserve descriptor safety and diagnostic order.
- Controlled out-of-catalog and incompatible data: adapter tests confirm no normalization or emissions on projection.
- Collection items and references: compiler and item-operation tests verify addresses, provenance and isolation.
- Protected existing combinations: regression tests cover nullable const, non-nullable const/enum, discriminator and string-enum arrays.

## File map and execution checkpoints

1. **Contracts and conformance.** Add fixtures in the existing core compiler/conformance suites; update `packages/core/src/compiler.ts` and the relevant internal definition validators only after a failing test demonstrates the approved case. Cover both type orders, null placement, string order, label fallback, hostile descriptors, exact reviewed diagnostics, local refs and collection templates. Verify schema branches and existing blocked combinations. Keep `StringChoiceDefinition` and text context string-only.
2. **Runtime and operations.** Extend tests for manual definitions and direct/deep/item operations, null/missing/empty expectations, stale/no-effect, dirty/baseline and external validation. Adjust only compatibility/definition checks required by the accepted contract; preserve collection diagnostics and existing order. Verify runtime tests and conformance fixtures.
3. **Native projections.** Add failing controlled tests, then update `packages/angular/src/native/string-enum-renderer.ts`, React native select in `packages/react/src/internal/native/renderers.tsx`, and `apps/reference-standard/src/dom-renderer.ts` as needed. Test explicit null, clear, empty choice, null status, localized labels, focus, disabled/ancestor behavior, rejection/reconciliation, external invalid values and absence of spontaneous events. Run each affected adapter/reference suite and accessibility journeys.
4. **Cross-contract regressions.** Exercise applicable `const`, format, conditional, default derivation, discriminator, enum-array, reference and collection suites; verify unchanged diagnostics for excluded combinations. Investigate failures using accepted documents before modifying behavior.
5. **Completion.** Run applicable formatting, lint, type checks, all affected tests, builds, package smoke, documentation/link and diff checks including `pnpm docs:check`. Perform the entire applicable independent review, correct findings and repeat until one complete pass is clean. Record evidence and reconcile STATUS, WORKLOG, ROADMAP, indexes and onboarding documents as required by AGENTS.md. Do not mark complete on failed verification.

Exercise the public entry points with the neutral nullable-string-enum fixture, the workspace build and test commands, package smoke checks and the Chromium reference journeys.
