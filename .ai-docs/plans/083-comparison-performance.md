# PLAN-083 — M80 comparison and preview

Revision 0. Completed. Approved on develop over a3a35ba on 2027-01-01. Implement [SPEC-078](../specs/078-comparison-performance.md) under [ADR-092](../adrs/092-comparison-performance.md) locally. No commit, push or publication.

1. Preserve the exact core and production Angular baseline. Build a repeatable comparison workload and test the original report against changed, shared, invalid and nested documents. Add fixed conformance cases.
2. Measure phases separately from total query time. Optimize traversal, identity and allocation costs while retaining input checks and first diagnostic order. Verify against the original implementation.
3. Reuse unaffected preview work in the reference app. Exercise real controls, changes to formatting, selection, moves, restoration and invalid input. Keep all preview columns and validation.
4. Alternate original and final builds for Node and production Chromium. Record timing, heap, gzip, limitations and any missed goals in review 447. Verify both producers, five definitions, selected entry points, package and private archive boundaries.
5. Run workspace tests, builds, types, lint, formatting, package, browser, documentation, public repository and diff checks. Update indexes, onboarding, roadmap, status and work log.
6. Obtain independent review of the entire change, resolve findings and repeat affected checks and complete review through zero remaining findings.

[Review 447](../reviews/447-comparison-performance.md) records measurements, the missed input goal, verification and the final independent review.
