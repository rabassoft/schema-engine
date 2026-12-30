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

## Revision 1 — private closure on fa53216

The owner approved the following work in develop after the RC.1 consumer report. The global constraints still apply. Keep the RC.1 evidence unchanged.

1. Record the consumer verdict. Add failing package type checks and Angular regressions for both entry points, default and application ownership, live changes and issue identity.
2. Expose the snapshot type and optional summary mode. Measure and reduce retained code on the selected route. Preserve full form actions, accepted diagnostics, presentation coverage and existing application control interfaces.
3. Repeat workspace, artifact, source, type, browser, distribution and documentation checks. Compare equivalent production graphs with RC.1 and separate local models from integrated results.
4. Independently review the complete diff, fix findings and repeat until clean. Verify two private 0.8.0-rc.2 packs and an extracted ZIP with both Angular consumers. Include integration instructions and leave changes local.

Revision 1 completed locally. [Review 416](../reviews/416-m62-integration.md) records consumer acceptance of RC.1. [Review 417](../reviews/417-m62-closure.md) records the corrections, converged independent review, package evidence and remaining consumer measurements for RC.2.

## Owner-authorized follow-up on 2026-12-30 — local final pair

After [consumer acceptance](../reviews/418-m62-rc2-integration.md), the owner authorized changing the core and Angular workspace versions to 0.8.0 for the final local handoff. This follow-up supersedes only the version freeze above. Retain the M61 publication configuration, producer 12 and all RC.2 package code. Compare every member and mode, verify reproducible packs and the extracted ZIP on both Angular versions, and complete independent review. See [Review 419](../reviews/419-m62-final-pair.md).

## Phase A — local publication rehearsal

The owner authorized local M62 tooling on develop at c73ee04 after [Review 419](../reviews/419-m62-final-pair.md). This supersedes the M61 workflow freeze for local preparation under [ADR-070](../adrs/070-release-preparation.md) and [ADR-026](../adrs/026-public-repository-and-secure-releases.md). Keep the original ZIP and both tarballs unchanged. No repacking, commit, push, dispatch, registry action or consumer edits.

1. Authenticate the handoff against Review 419. Pin the exact M62 digests and refresh the protected workflow and tooling tests. Preserve every historical descriptor.
2. In a fresh local clone, audit the original bytes and run offline npm stage dry runs. Generate local evidence with a null source commit. Verify the pair, rejection paths, clean consumer installs and prior evidence.
3. Document the future approved main rebuild, separate authorizations, partial failure recovery, promotion and repository README update. Review the complete change independently and resolve any findings before handoff.

Phase A completed locally on 2026-12-30. [Review 420](../reviews/420-m62-release-rehearsal.md) records the zero-finding review, rehearsal and limits. [Publication](../releases/0.8.0.md) requires separate authorization and fresh evidence from approved main.
