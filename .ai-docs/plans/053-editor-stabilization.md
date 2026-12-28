# PLAN-053 — M51 stabilization and local RC.3 and RC.4

Revision 0 approved for autonomous implementation on develop under [SPEC-049](../specs/049-editor-stabilization.md) and [ADR-063](../adrs/063-editor-stabilization.md). Preserve uncommitted M50 work and RC.2.

1. Reproduce integration cases against RC.2. Add focused regression and conformance tests for root, nested and item conjunctions, metadata, delegated diagnostics, malformed or structural branches, strict mode and cycles.
2. Implement the whole-array guard in external projection. Retain the validator's original schema, strict operations and CLI warning policy.
3. Test and implement precise condition diagnostics across groups, sections and items. Verify compatible rules and ignored declarations. Normalize undefined flags with exact optional types. Test both profiles, false, accessors and checked loads.
4. Bump producer to 6 and prepare only the matched RC.3 pair. Update public guides, limits, stock migration, indexes and package checks. Verify stale RC.2 rejection, v1, CLI drift and regenerated records for the four editors and stock where available.
5. Check frozen build, lint, formatting, types, unit and package suites, isolated reconstruction, consumers, reference applications, Chromium, docs, diffs and reproducible archives. Repeat the complete review after any correction until zero findings. Record outstanding external measurements separately.
6. Verify an extracted ZIP with both tarballs, checksums, regression tests, instructions and results for Claude. No publication, commit, push or template edits.

## Revision 1 — approved M51 corrections for local RC.4

1. Reproduce nested structural contributions, missing referenced diagnostics and condition target locations. Cover compatible cases and ignored subtrees.
2. Check nested catalogs before delegation, follow local references at original locations and preserve compiler-only rule origins. Retain strict behavior and fallback.
3. Advance to producer 7. Repeat steps 4–6 with RC.4 including rejection of RC.3. Preserve previous archives and uncommitted M50–M51.

## Completion

Completed locally on 2026-12-28. [Review 386](../reviews/386-editor-stabilization.md) records the zero-finding final pass, package checksums, extracted tests, migration evidence and pending template measurement.

Revision 1 completed locally on 2026-12-28. [Review 387](../reviews/387-m51-corrections.md) records the three corrections and the complete final pass for RC.4.
