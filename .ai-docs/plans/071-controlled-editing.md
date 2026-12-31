# PLAN-071 — M68 controlled editing implementation plan

Revision 1. Approved on develop over a2aaf81. Execute in order with independent review before completion. No commit, push or publication.

**Goal:** Reproduce numeric editing failures from a clean checkout and demonstrate safe application-owned asynchronous saves.

**Architecture:** Keep the example and browser harness in scripts/controlled-editing. Exercise public package imports. Compare selected transfer with M67 through the existing measurement.

**Tech stack:** Node 22, pnpm, Angular 22.0.6 and 22.3.4, Playwright Chromium, esbuild and node:test.

**Spec:** [SPEC-066](../specs/066-controlled-editing.md) and [ADR-080](../adrs/080-controlled-editing.md).

## Global constraints

Protect the RC.5 archives, package contracts, producers, application ownership and the separate hosted browser boundary. Use synthetic fixtures only. Do not copy private data into the repository.

## Review focus

Check stale replies across identity reuse, incomplete or duplicated matrices, early success at the initial 5, navigation before confirmation, and missing transfer evidence.

### Task 1: Owner revision example

- [x] In scripts/controlled-editing/owner.test.mjs first demonstrate G and test reverse delivery, failures, duplicate replies, sibling independence, row replacement, conflicts and teardown. Verify the missing owner fails.
- [x] Implement the example in owner.mjs with immediate acceptance by id and per-write completion closures. Verify with node --test scripts/controlled-editing/owner.test.mjs.

### Task 2: Browser matrix and lifecycle

- [x] Add failing matrix completeness tests in matrix.test.mjs. Implement matrix.mjs with the 240 unique identifiers and expected results per version. Wire the fast checks into package.json.
- [x] Add browser scenarios in browser.mjs using the owner from task 1. Build the synthetic Angular host in fixture.mjs and temporary version-isolated runner in run.mjs. Check lifecycle and guard results with deterministic replies and fail on unexpected browser diagnostics.
- [x] Run pnpm test:editing:browser from a clean copy. Expect 240 keyboard scenarios and the additional lifecycle cases on each version. Preserve both producer formats.

### Angular correction added to task 2

- [x] Reproduce stale transformed input after a rejected burst and a suppressed retry in Chromium and packages/angular/test/input-validation.test.ts. Include both editors.
- [x] Correct packages/angular/src/controls/field.ts without changing the owner contract. Recheck immediate re-entry, invalid input and cancellation. Compare transfer again and keep the original RC.5 intact.

### Task 3: Transfer and closure

- [x] Test malformed and over-budget measurements in transfer.test.mjs. Implement transfer.mjs with explicit RC.5 baselines and reuse scripts/measure-selection-routes.mjs. Run pnpm size:editing and require both deltas at or below zero.
- [x] Document commands, assumptions and limits in scripts/controlled-editing/README.md. Reconcile documentation and verify the unchanged RC.5 archives and definitions. Run workspace tests, lint, type, package, source, artifact, format, public policy, documentation and diff checks.
- [x] Review the entire delta independently, reproduce and correct findings and repeat until clean. Record evidence and remaining consumer gates in review 427 and project memory.

Completed locally. [Review 427](../reviews/427-controlled-editing.md) records independent review, clean browser checks, transfer and remaining consumer measurements.
