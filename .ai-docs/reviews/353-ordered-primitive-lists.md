# M36 — Ordered primitive lists

## Design review, 10 December 2026

A reviewer independent of the author read [ADR-039](../adrs/039-controlled-free-primitive-array-field.md), [SPEC-022](../specs/022-controlled-primitive-array-field.md) and [PLAN-038](../plans/038-controlled-free-primitive-array-field.md). The first pass requested explicit rules for creating a present empty list, editing numbers, localizing positional controls, discarding drafts after external replacements, excluding M33 alternatives, and rejecting conflicting manual choices.

The second pass repeated the full review of grammar and locations, protected combinations, descriptor safety, normalization, strict expectations, validation, focus, accessible controls, text projection, draft lifetime, adapter coverage and verification gates. The corrected design passed with zero outstanding findings. The implementation uses the approved M36 scope and remains subject to a separate final review.

## Implementation review

Review caught a second read of array indices during copying, accidental invocation of host array methods, a pending row committing when the user chose a structural action, and a React renderer registered but unreachable from the form. Tests now exercise those paths, localization after row creation and focus recovery. The corrected core, Angular and Standard implementation passed a full independent re-review against SPEC-022. A separate reviewer repeated the React renderer and text review, and the supervisor verified its public form entry point. The final pass had zero unresolved findings.

Workspace builds, unit suites, type checks, package smoke, format, lint, documentation, diff and import boundaries passed. Chromium exercised the Angular and Standard list editors. M36 and PLAN-038 are complete in the working tree.
