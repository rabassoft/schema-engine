# PLAN-064 — M62 Field Inspection Implementation Plan

Revision 0 completed under the scope approved on develop at d10e9d9. For agentic workers use superpowers:executing-plans within repository and owner constraints.

**Goal:** Explain unrepresented errors and failed field conditions without changing editing behavior.

**Architecture:** Snapshot-scoped core inspection, shared presentation coverage and derived Angular signals under [ADR-074](../adrs/074-field-inspection.md).

**Tech stack:** TypeScript, Vitest, Angular TestBed, pnpm and consumer tarballs.

**Spec:** [SPEC-060](../specs/060-field-inspection.md).

## Global constraints

No commit, push, registry operation, external delivery or template edits. Keep package versions and release configuration unchanged in source. Preserve existing producer, selection and control APIs.

## Review focus

Reused snapshots with different controllers, compact layouts, disabled visible fields, two levels of reordered rows and omitted sources in a selected document.

### Task 1: Core

Files in packages/core/src include selection-runtime, item-session, internal/editor-rules, inspection and public entries. Update scripts/plan-040-artifact-inventory.json.

- [x] **Step 1.** Add packages/core/test/field-inspection.test.ts. Run pnpm exec vitest run packages/core/test/field-inspection.test.ts and observe missing query failures.
- [x] **Step 2.** Implement inspectFieldState and getUnrepresentedIssues. Verify failed groups, immutable outputs, stable paths and showIssues with the same command.
- [x] **Step 3.** Check full and selection exports, capture and layout coverage. Run typecheck and core regressions.

### Task 2: Angular

Files in packages/angular/src include form-binding and item-binding. Cover both entries.

- [x] **Step 1.** Extend Angular tests for reactive issues, hidden decimal, fallback and switching. Run targeted tests and observe missing signal failures.
- [x] **Step 2.** Expose derived unrepresentedIssues and preserve selected text. Repeat tests, including earlier selection feedback and mapped controls.

### Task 3: Verification and private delivery

- [x] **Step 1.** Update package guides, root README and .ai-docs indexes. Run workspace suites, package, reference, policy, source, documentation and diff checks.
- [x] **Step 2.** Build isolated private 0.8.0-rc.1 twice. Compare bytes, installed probes, strict types, tests and selected gzip costs against 0.7.0. Include local ZIP instructions, checksums and a message to Claude.
- [x] **Step 3.** Independently review all changes, correct findings and repeat full review to zero. Record review, verification and outstanding consumer checks. Leave uncommitted.

## Closure

[Review 415](../reviews/415-field-inspection.md) records the converged independent review, package checks and local measurements. The existing item-session association identifies the projected document, so that module required no changes. The owner retains the private ZIP for consumer measurement.
