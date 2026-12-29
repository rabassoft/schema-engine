# PLAN-056 — Angular JSON writes and local RC.10

Revision 0 approved for autonomous implementation on develop under [SPEC-052](../specs/052-json-control-values.md) and [ADR-066](../adrs/066-json-control-values.md).

1. Reproduce the RC.8 loss of null and the empty string with failing Angular TestBed regressions on both form and selected item. Check presence, exact operations, identity, existing and missing properties, required and optional values, and explicit removal.
2. Implement the descriptor option and shared buffer semantics. Exercise rejection, successive writes, selection, external changes, disabled controls, alternate names, legacy clearing and non-JSON choices. Keep all core sources unchanged.
3. Update package versions, migration notes, examples, documentation indexes and checks. Keep producer 11. Compare the five RC.8 definitions and editor matrices. Measure the isolated production imports.
4. Run workspace build, tests, type checks, lint, formatting, CLI, inventory, package, browser, documentation and diff checks. Review the complete scope, correct findings and repeat until clean.
5. Produce two independent matching packs, compare their source and hashes, assemble the local ZIP with instructions and regression cases, then install from the extracted ZIP and verify strict Angular compilation, pilot suites and browser behavior. Record evidence and outstanding template checks. No publish, commit, push or template edits.

## Revision 0 completion

Completed locally on 2026-12-29 after [Review 392](../reviews/392-json-control-values.md). The extracted RC.9 pair passed the repeated review and kept producer 11. Template testing remains separate.

## Revision 1 — corrections before commit

Owner-approved follow-up on develop. Add failing regressions for missing initial input in mounted Angular models and classic controls, functional updates including disabled fields and rapid writes with acceptance followed by rejection. Check both editors and the lightweight entry, including compiled Angular models. Retain the three-way JSON distinction, existing registrations and producer 11. Repeat the review, workspace and installed checks with the local RC.10 pair. No commit, push, publication or template changes.

## Revision 1 completion

Completed locally on 2026-12-29 after [Review 393](../reviews/393-m54-corrections.md). RC.10 retains producer 11 and supersedes RC.9 for template testing.
