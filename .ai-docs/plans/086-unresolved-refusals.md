# PLAN-086 — M83 unresolved refusals implementation plan

Revision 0. Completed. Approved on develop over c4ef7be on 2027-01-01. Execute locally with tests first and an independent final review. No commit, push or publication.

**Goal** Prevent save or close while an explicitly refused draft is visible and preserve continuous typing.

**Architecture** Observe live drafts in the Angular full form. The reference owner controls actions. Retain the strict decision token and current numeric queue.

**Tech stack** Angular signals, TypeScript, Vitest and Playwright. [SPEC-081](../specs/081-unresolved-refusals.md) and [ADR-095](../adrs/095-unresolved-refusals.md).

## Constraints and review focus

Keep core, selected ownership, private artifacts, package versions and release settings intact. Review nested decisions, an edit before repaint, identity reuse, incomplete corrections and a blocked same-turn submit. Check both numeric renderers, manual native text and unanswered operations.

## Execution

- [x] In packages/angular/test/input-validation.test.ts and rapid-input.test.ts add failing tests for the signal, the live token and the numeric and text decisions. Run the focused Vitest suites against the existing build and confirm the missing protection.
- [x] In packages/angular/src/full-form-binding.ts implement unresolvedRefusals and the opt-in nativeText decision. Connect the native string renderer to the same lifecycle. Verify 1 to 123, silent owners, blur, cancellation, row moves, nested decisions and sibling drafts. Rebuild Angular and rerun the suites.
- [x] Add failing guarded action cases in apps/reference-angular/e2e/controlled-editing.spec.ts. Update reference-form.component.ts, generated snippets and packages/angular/README.md. Recheck submit, baseline commit, close, accessible status, retry and accepted state.
- [x] Extend the workspace browser checks in scripts/controlled-editing. Verify before and after blur in Chromium, Firefox and WebKit on Angular 22.0.6 and 22.3.4. Repeat existing editing checks and the reference suite. Compare route budgets and retained definitions with the published baseline.
- [x] Run pnpm test, typecheck, lint, test:package, test:source, size:item, format:check, docs:check, check:public-repository, reference boundary checks and git diff --check. Update indexes, status, roadmap and review 455. Request independent full review, fix findings with regressions and repeat verification and review until clean.

[Review 455](../reviews/455-unresolved-refusals.md) records the corrections, verification and independent review.
