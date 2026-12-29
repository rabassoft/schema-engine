# PLAN-047 — Shared chunks and portable definition freshness

Revision 0 approved for autonomous M45 implementation on local develop. Completed on 2026-12-28 after [review 376](../reviews/376-artifact-freshness.md). [SPEC-043](../specs/043-artifact-freshness.md) and [ADR-057](../adrs/057-artifact-freshness.md) govern delivery.

1. Recover the baseline, confirm the reported .7 results and review the specification, decision and implementation plan before editing code. Keep prior candidates frozen.
2. Add a failing split-entry regression using both the consumer reproduction and the selected imports. Isolate both Angular runtime imports and inspect actual reachable chunks. Keep single-entry checks and verify full compiler retention.
3. Add tests for source mutation, stale schema, layout, policies and structured options, producer and wire versions, v1, malformed input, immutable loads and strict edits. Implement producer metadata and checked loads. Verify the declaration inventory and package consumers.
4. Profile .7, reduce redundant traversal without weakening descriptor and graph checks, and compare the same pilot and core fixtures. Deliver a reproducible generation/check helper including rejection tests and migration instructions.
5. Review the complete scope after each correction until a full pass has no findings. Verify build, recursive types, lint, formatting, tests, package checks, reference boundaries, snippets, browser journeys, docs, links and diff hygiene. Record outcomes and limitations.
6. Assemble private core and Angular 0.5.0-rbtable.8, check clean installation and frozen builds, compare extracted bytes and hashes, rerun prior cases, Angular consumer fixtures, split and load measurements. Deliver the verified ZIP with scripts, outputs and README. No private schema or customer data in the ZIP. No commit, push or publication.
