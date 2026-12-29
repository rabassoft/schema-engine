# PLAN-051 — Incremental projection implementation plan

Revision 0 approved by the owner for autonomous M49 on develop. Completed on 2026-12-28 after [review 382](../reviews/382-incremental-projection.md).

**Goal** — Stabilize unrelated rows and expose corrected draft selections in the private .14 pair.

**Architecture** — Share immutable core branches and separate projected state from rule inputs. Preserve Angular text identities locally and forward effective selection changes from the full binding.

**Stack** — TypeScript, Angular 22, Vitest, ngc and pnpm. [SPEC-047](../specs/047-incremental-projection.md) and [ADR-061](../adrs/061-incremental-projection.md) apply throughout.

## Constraints and review focus

Preserve dependencies, producer 3, strict defaults and application ownership. Exercise reverse rule transitions, nested index coherence, custom resolver dependencies, superseded asynchronous corrections and strict template compilation. Keep the previous ZIP intact. No commit, push or publication.

## Execution

- [x] In packages/core/test, pin sharing and rule reversal for stable identified rows using 2/20/50/100 children. Observe failure with Vitest. Update src/runtime.ts and src/internal/editor-rules.ts. Verify snapshots, lookups, field lists and unaffected references after local edits and real rule changes.
- [x] In packages/angular/test, exercise registered row models including localized texts with the same counts, order and resolver changes. Reproduce unrelated updates, then narrow projection in src/collection-views.ts and src/text.ts as required. Run the core and Angular tests.
- [x] Extend wizard-runtime and wizard-projection tests for initialSelectionCorrection and schemaWizardSelectionCorrected. Verify absent, synchronous, successive remote, stale and confirmed states. Implement the optional pair in core contracts/runtime and forward it from the full Angular binding. Retain existing navigation tests.
- [x] Document configuration and debounce in package READMEs. Reproduce ngc strict template failures against the old delivery. Correct the delivered test fixtures, compile every delivered spec with strictTemplates and run them against installed tarballs. Measure identical isolated updates and reference counts against .13.
- [x] Run builds, types, lint, formatting, unit, CLI, inventory, package, source, reference, browser, documentation and diff checks. Verify scripts/local-lab-candidate.json, portable definitions, application and table probes, size, hashes and extracted private ZIP. Repeat the complete scope review after corrections and record evidence in review 382 and project state.
