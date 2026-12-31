# PLAN-069 — M66 ordered numeric input and field paths

Revision 0. Approved on develop under [SPEC-064](../specs/064-ordered-numeric-input.md) and [ADR-078](../adrs/078-ordered-numeric-input.md). Execute inline with test-first changes and a separate independent review. Base 4c86237. No commit, push, template edits, publication or external delivery.

## Goal and constraints

Preserve the final numeric edit with strict operations in Angular 22. Keep core independent of Angular. No new dependency or producer. Use temporary consumer copies, the original private pair and production gzip 9 as the reference. Review repeated values, pending clears, stale owner writes, replacement rows and malformed identity paths.

## Steps

- [x] Reproduce the two sequences on rc.2. Add failing Angular input-validation tests with real applyFormOperation, a controlled delayed owner, explicit rejection and a competing external value. Test both controls with blur before and after confirmation, independent fields, cancellation and repeated values.
- [x] Implement leaf-local sequencing in the Angular parser, full binding and number and mapped renderers. Keep the existing selected session, avoid replay and verify synchronous acceptance. Run Angular Vitest against built entries.
- [x] Add failing field-location tests for sourcePath, malformed paths and reorders. Test SCHEMA_CONTROL.path in Angular. Reuse stable lookup in core and derive path from the leaf. Run core and adapter tests and strict compilation.
- [x] Reduce mandatory selected code. Target at least 700 gzip bytes saved against the rc.2 five-route model. Compare with and without navigation. Check the exact consumer pilot if available and report any outstanding integrated check.
- [x] Update README files, indexes and project memory. Run pnpm test, typecheck, lint, test:package, test:artifacts:plan040, test:source, reference:test:e2e, docs:check, check:public-repository, format:check and git diff --check. Obtain an independent full review, fix findings with regressions and repeat until clean.
- [x] Build private 0.10.0-rc.3 and ZIP twice, compare hashes and contents. In isolated Angular 22.0.6 and 22.3.4 consumers test strict peers, types, handoff and earlier tests, five byte-identical definitions, configured producer 13 and Chromium keyboard, navigation and editing matrices. Include a reviewer brief, limits and reproduction instructions. Record evidence and remaining consumer gates.

## Verification

Completed locally. [Review 424](../reviews/424-ordered-numeric-input.md) records the independent review, checks, consumer measurements and private archive identities.
