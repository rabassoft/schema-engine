# PLAN-055 — M53 editor boundaries and local RC.8

Revision 0 approved for autonomous implementation on develop under [SPEC-051](../specs/051-editable-boundaries.md) and [ADR-065](../adrs/065-editable-boundaries.md).

1. Reproduce the template matrix and nested invoice regression with the installed RC.6. Write failing core and CLI tests. Replace the former assertion requiring rejection of a key inside true.
2. Use the actual whole-value and map boundaries in external checks. Retain sibling controls, reachable pointer checks, structured metadata and the bounded retry. Protect strict compilation, ordinary scalars, fixed records, compositions, variants and item identity.
3. Accept literal false prohibitions, check direct dependentRequired and recognize the four consequence annotations. Cover positive and negative cases, array and literal rules, references, original Ajv validation and CLI output preservation.
4. Advance the producer to 10 for RC.7. Update manifests, tooling, guides, release notes and indexes. Check stale v2 and legacy v1 handling, all five regenerated scenarios, the three matrices and installed regressions.
5. Verify frozen installation, builds, type checks, lint, formatting, unit and package suites, release tooling, references, Chromium, isolated consumers, source reconstruction, size, documentation, public tree and diffs. Repeat the applicable full review after corrections until there are no open findings.
6. Compare two independent packs. Verify an extracted ZIP with both hashes, scripts, results and instructions for Claude. Record the review, size limits and remaining template verification. No template edits, publication, commit or push.

## Revision 0 completion

Completed locally on 2026-12-29 after [Review 390](../reviews/390-editable-boundaries.md). The extracted pair uses producer 10. Template integration and the production measurement are separate follow-up work.

## Revision 1 — pre-commit corrections

Owner-approved follow-up on develop. Reproduce the five review cases before editing the compiler. Correct static wrappers, opaque parent recovery including shared targets, projected JSON elements, typed map records and declaration-order diagnostics. Retain independent inspection and fixed catalogs. Repeat steps 4–6 with producer 11 and local RC.8, including negative checks against actual RC.7 artifacts. No publication or Git delivery.

Completed locally on 2026-12-29 after [Review 391](../reviews/391-m53-corrections.md). The extracted RC.8 pair passed the repeated review. Template testing remains separate.
