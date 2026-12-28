# PLAN-045 — Compact sections and relative field references

Revision 0, approved for autonomous M43 delivery and completed on local develop on 2026-12-28 after [review 374](../reviews/374-compact-sections.md). [SPEC-041](../specs/041-compact-sections.md) and [ADR-055](../adrs/055-compact-sections.md) define scope.

1. Reproduce both third-round failures, inspect existing direct-owner assumptions and review the contract, decisions and tests before implementation.
2. Add core fixtures for compact and legacy sections, malformed spans, accessors, literal precedence, static descendants, collisions, coverage, omitted values, exact manual references and selected operation paths. Implement typing, parsing, normalization, defensive capture and checks. Keep default layouts and grid grammar intact.
3. Exercise Angular native and registered sections with live visibility, label resolution, retained controls, nested writes and selection. Reuse the container SPI and update the package inventory. Check existing targets for descendant projection compatibility.
4. Exercise the supplied seven sections against the unchanged private schema. Run prior cases and full probe, focused browser and consumer checks. Run workspace build, types, lint, formatting, tests, package checks, reference boundaries, snippets, browser journeys, docs, link and diff checks. Repeat the full applicable review after corrections until clean. Record evidence and remaining limits.
5. Freeze local core and Angular 0.5.0-rbtable.6 candidates, verify isolated installation, hashes, all three consumer scripts and comparable gzip measurements. Deliver a private archive, migration guide and recorded results without consumer data. No commit, push, upload, publication or template edits.
