# PLAN-080 — M77 local acceptance implementation plan

Revision 0. Completed. Approved on develop over fa2f09e on 2027-01-01. Execute locally in order and request an independent review of the complete change.

**Goal** Accept successive strict operations safely through the [SPEC-075](../specs/075-local-acceptance.md) method in [ADR-089](../adrs/089-local-acceptance.md).

**Architecture** Angular signals, the full form binding, existing core strict application and runtime update. Test with Vitest and Playwright. Keep existing APIs, mapped delivery, dependencies, selected ownership, RC.2 and release tooling. No handoff, publication, commit or push.

**Review focus** Superseded dispatch, a newer owner root, failure during validation, live numeric heads and readiness before render. Verify each against the document, visible control, pending state and diagnostics where applicable.

## 1. Synchronous operation

- [x] In packages/angular/test/rapid-input.test.ts reproduce the two-event case and add failing tests for applyOperation, failed confirmation, refusal recovery, nested and stale replies, latest sibling data and row identity. Build Angular and run the focused Vitest suite before changing production code.
- [x] Implement the method in packages/angular/src/full-form-binding.ts. Use the existing dispatch token, current definition and owner signal. Retain all other decision paths. Verify the focused suite including native paste, deletion and rejection.

## 2. Integration

- [x] Add failing mapped and readiness checks to packages/angular/test/input-readiness.test.ts and exercise actual handlers in the reference application. Adapt apps/reference-angular/src/app/reference-form.component.ts and regenerate its snippets. Update packages/angular/README.md including owner obligations and failure handling.
- [x] Exercise native and mapped bursts in scripts/controlled-editing and the installed consumer bank. Preserve existing identities, update scripts/candidate counts and verify negative coverage checks. Measure both selected production routes, product and combined transfer and the two retained pilot builds against M76.

## 3. Verification

- [x] Verify disposable installed pairs under Angular 22.0.6 and 22.3.4. Check producers, five definitions, keyboard, lifecycle, three-engine selection and both 89-case pilot runs. Verify the original RC.2 SHA-256.
- [x] Run pnpm test, typecheck, lint, test:package, test:source, reference:test:e2e, format:check, docs:check, check:public-repository and git diff --check. Record results and limitations in review 443.
- [x] Obtain independent full review. Correct findings and repeat until clean. Update the roadmap, indexes and project state. Leave changes local.

[Review 443](../reviews/443-local-acceptance.md) records the verification and final independent pass with zero findings.
