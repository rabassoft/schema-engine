# PLAN-054 — M52 external constraints and local RC.6

Revision 1 approved for autonomous implementation on develop under [SPEC-050](../specs/050-external-constraints.md) and [ADR-064](../adrs/064-external-constraints.md).

1. Run the template cases against the archived RC.4. Add failing compiler and CLI regressions for all five findings with positive controls for compatible data, annotations and references.
2. Share path-aware catalog checks for direct, dependent and conjunctive rules. Preserve whole-array eligibility and atomic recovery. Check const and enum data recursively. Accept the two branch annotations only as strings.
3. Diagnose missing local references in delegated schemas. Verify original paths, opaque retry, cycles, unused definitions, typed fields, item handling, malformed branches, strict mode and unchanged CLI output on failure.
4. Advance the producer to 9. Prepare matching RC.6 manifests, migration instructions, checks, guides and documentation indexes. Verify v1 behavior, stale v2 rejection, exact regenerated records across four pilot editors and stock, and the three policy matrices.
5. Check frozen installation, build, types, lint, formatting, unit and package suites, release tooling, references, browsers, isolated consumers, source reconstruction, size, documentation, public tree and diffs. Repeat the full applicable review after corrections until there are no outstanding findings.
6. Verify two reproducible packs and an extracted ZIP with both hashes, scripts, tests, results and instructions for Claude. Record the review and remaining template checks. No template changes, publication, commit or push.

## Revision 1

Reproduce the five pre-commit findings against RC.5. Restore conditional checks over static and discriminated catalogs, scalar restrictions over boolean declarations, nested predicate-only references and inactive consequences. Include negative controls for undeclared properties, shared references and malformed branches. Repeat steps 1–6 including earlier cases, RC.5 freshness and the full review before handoff.

## Revision 0 completion

Completed locally on 2026-12-29. [Review 388](../reviews/388-external-constraints.md) records verification and the remaining integration measurement. See the [RC.5 migration guide](../releases/0.5.0-rc.5.md).

## Revision 1 completion

Completed locally on 2026-12-29. [Review 389](../reviews/389-m52-corrections.md) records the final full pass, package checks and remaining template measurement. See the [RC.6 migration guide](../releases/0.5.0-rc.6.md).
