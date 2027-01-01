# PLAN-082 — M79 order column editor and browser baseline

Revision 0. Completed. Approved on develop over e7c9135 on 2027-01-01. Implement [SPEC-077](../specs/077-order-columns.md) following [ADR-091](../adrs/091-order-columns.md). Keep all changes local without commit, push or publication.

1. Add failing reference tests for metadata extension, row identity, format output and out-of-order saves. Implement a synthetic order configuration, validation and immutable owner in the Angular reference project.
2. Add the separate demo and scoped control registration. Bind schemaItem, selection and moves, saved baseline and changed indicators. Implement the live preview, inspection and accessible validation including hidden errors. Avoid changes in the existing form and nested trial.
3. Exercise real controls in Chromium, including adding a metadata field without a custom editor branch, focus, stale replies, restoration, mobile layout and dark mode. Check the visible result and owner. Inspect screenshots.
4. Add a workspace command measuring production Angular in Chromium. Validate the workload and report scale, timing, memory and query cost with reproducible instructions and results.
5. Check workspace tests, reference tests and boundaries, types, lint, formatting, builds, package identity, documentation, public repository policy and diff. Record evidence in review 446, indexes, roadmap and project state.
6. Obtain an independent review of the complete change. Resolve findings, repeat affected checks and request full review until clean. Keep existing archive and package sources intact.

[Review 446](../reviews/446-order-columns.md) records the demo, production measurements, package comparison and final independent review.
