# PLAN-048 — Definition CLI and schema equivalence

Revision 0 approved for autonomous M46 implementation on local develop. Completed on 2026-12-28 after [review 377](../reviews/377-definition-cli.md). [SPEC-044](../specs/044-definition-cli.md) and [ADR-058](../adrs/058-definition-cli.md) govern delivery.

1. Recover M45 contracts and compare the reported .8 reproduction with compiled order. Review the specification, decision and implementation plan before editing code. Keep all earlier deliveries frozen.
2. Add failing regressions for reordered keys, arrays, nested schemas and full input drift. Update fingerprint calculation and producer revision. Test legacy v1, .8 producer rejection, regeneration and immutable checked round trips.
3. Move verified generation into the core executable, cover inline and separate sources, atomic replacement, diagnostics, alias protection and exact CI checks. Pin manifest and inventory and verify packed consumer invocation and browser isolation. Document migration and commands.
4. Repeat full review after corrections until a clean pass. Run workspace build, recursive types, lint, formatting, tests, package checks, inventories, reference boundaries, snippets, browser journeys, size probes, docs, links and diff hygiene.
5. Assemble private core and Angular 0.5.0-rbtable.9, verify frozen builds, install the exact pair, run the CLI and previous trial cases against both fixtures, repeat selected Angular and browser checks, measure extracted bundles. Deliver ZIP with checksums, README, example inputs without customer data, reproducible probes and results. Keep the production comparison with the pilot owner. No commit, push or publication.
