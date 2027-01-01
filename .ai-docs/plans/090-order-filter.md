# PLAN-090 — M87 order property filtering

Revision 0. Completed. Approved on develop over `43a800e` on 2027-01-01. Implement [SPEC-085](../specs/085-order-filter.md) under [ADR-099](../adrs/099-order-filter.md). Local work only. No commit, push or publication.

1. Capture the M86 production application. Add failing tests for discovery, field retention and navigation. Include a large synthetic schema.
2. Implement the shared frame filter, accessible toolbar, counts, empty sections and explicit navigation preparation. Preserve focused edits and unparseable drafts. Scope the benchmark to the edited form control.
3. Exercise keyboard, pointer, narrow, dark and large data cases. Compare alternating M86 and M87 production runs at 50, 200 and 1,000 columns. Preserve the full M82 workload and the 10 ms median key, 13 ms p95 key and 15 ms median move limits at 1,000.
4. Verify builds, types, unit and reference browser suites, package and offline source checks, lint, formatting, snippets, boundaries, public tree policy, documentation and diff. Compare RC.1 hashes with review 456 and verify unchanged package sources.
5. Reconcile project records and record evidence in review 459. Independently review the complete change, fix findings with regressions and repeat the applicable review until clean.

[Review 459](../reviews/459-order-filter.md) records verification and independent review.
