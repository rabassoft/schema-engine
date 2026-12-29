# PLAN-044 — Selected item and shared preparation

Revision 0 for M42, completed on local develop after [review 373](../reviews/373-selected-item.md) under the owner’s authorization for autonomous implementation. [SPEC-040](../specs/040-selected-item.md) and [ADR-054](../adrs/054-selected-item.md) bound the work.

1. Establish a repeatable CPU, allocation and retained heap benchmark for 1, 30, 100 and 1,000 items. Keep the M41 baseline, separate strict apply, full snapshot and selected projection costs and document measurement limits.
2. Share immutable definition inspection and static field/collection indexes. Exercise repeated use, mutable and shallow-frozen manual definitions, separation across definitions, stale expectations and structural sharing.
3. Build the controlled core selection session. Cover positional issues, absent and duplicate identities, typed nested edits, conflicts, consecutive writes, reorder, removal and external replacement.
4. Bind the Angular item editor through the existing outlets. Test immediate switches, two fields before repaint, reordered and removed rows, stable component counts, isolated focus, incomplete input, errors and structured drafts.
5. Add per-form text resolution. Test distinct concurrent forms, locale and resolver replacement, hints, nested fields, choices, presentation and accessible names without recompilation.
6. The initial full-list benchmark shows material remaining snapshot cost. Verify a conservative skip for unaffected immutable rows, including invalidation on reorder, baseline, validation and interaction. Repeat benchmarks and the full applicable review until clean. Verify full-schema fixtures, prior cases and probe, workspace build, types, lint, formatting, packages, tests, browser journeys, inventory, docs, links and diff. Record evidence and remaining limits. Record the two next-milestone layout cases separately. No commit, release, consumer edits or private pair until separately requested.
