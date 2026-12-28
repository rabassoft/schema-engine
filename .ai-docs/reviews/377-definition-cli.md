# Review 377 — Packaged generation and private .9

2026-12-28 on local develop. [SPEC-044](../specs/044-definition-cli.md), [ADR-058](../adrs/058-definition-cli.md) and [PLAN-048](../plans/048-definition-cli.md) were prepared and reviewed before programming.

## Corrections and final review

Reproduced the .8 failure on keyword reordering and separately verified the effect of implicit property order. New checks failed against producer 1 and the missing command. Corrected the union fixture to use the accepted branches and the executable fixture to declare its dialect. Kept a separate warning rejection test. Added the explicit Node imports required by lint. Used a temporary npm cache for the offline executable installation after the default cache was unavailable.

Repeated the complete review of scope, metadata traversal, migration, structural checks, command, package boundaries, tests, documentation and delivery after corrections. The final pass found zero outstanding findings or requested changes in M46.

## Evidence

- Checked original and canonical key order during one descriptor traversal, including shared subtrees, objects inside arrays, exceptional keys, cycles, deep nesting, signed zero, defaults and subsequent mutations. Reordering keys preserves the compiled display on schema checks and remains significant for a build. Array changes and changed constraints fail the schema check. Producer 1 v2 fails with producer-mismatch even without an expectation. Checked v1 retains the missing-fingerprint diagnostic.
- The installed binary generated and checked the real schema with its seven sections. Regenerating kept all 781 normalized records and the full ordered input fingerprint from .8. The schema check accepted 100 deterministic permutations of the real schema and the full check detected each reordering. The supplied ordering example and previous four plus two cases passed. Verified stale layout, collection policy, schema, option and producer handling. The package checks exercise warnings, malformed sources, source aliases, missing and modified output, stdout equality and read-only failure.
- Workspace build, recursive types, lint, formatting, 1,759 tests, seven command and inventory tests, package consumers, reference boundaries, 12 snippets, docs, links and diff hygiene passed. An independent temporary run forced serialization, JSON transport and loading after every successful compilation, with full checks for v2. All 1,097 core tests passed. Chromium reference journeys passed (19 Standard, 31 Angular, 9 React). Angular reports an initial budget overrun of 126.83 kB and Ajv CommonJS usage. Standard retains a chunk size warning.
- Verified private [candidate checksums](../../scripts/local-lab-candidate.json), source rebuilds, clean Angular 22.0.6 installation and peer rejection of public core 0.4.1. npm installed the executable from the same core tarball in a fresh project. Verified source, distribution and bin equality, ZIP extraction, checksums and repeated commands from the kit. No customer data or pilot schema included.
- 21 isolated Angular 22.3.4 tests passed. Both 3- and 30-column probes passed, including strict changes, identity and conflicts. The Chromium trial exercised consecutive edits, selection, removal and native numeric input isolation. The application-control run also succeeded with every schema object's keys reversed. This focused check excludes the full application preview.

## Limits

The .8 consumer reported 92,991 gzip bytes including application integration, the 14 integrity tests and five requested changes passing, and 345 maintenance lines. The .9 workspace split probe measured 74,760 bytes. The extracted pair with esbuild 0.28.2 measured 74,758 bytes for five imports, plus 7,284 for the 42,896-byte JSON. The resulting 82,042 bytes exclude Angular, RxJS, tslib and consumer integration. Compiler and Node command remain outside the selected route. The production goal of 85,000 bytes remains open. Remeasure maintenance, CPU and production transfer in the consumer. No commit, push or publication.
