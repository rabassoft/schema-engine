# PLAN-085 — M82 order editor interaction

Revision 0. Completed. Approved on develop over `3c43fda` on 2027-01-01. Implement [SPEC-080](../specs/080-order-interaction.md) under [ADR-094](../adrs/094-order-interaction.md) locally. No commit, push or publication.

1. Preserve the current production build and fingerprints for both packages and private archives. Inspect the benchmark endpoint and profile the 1,000-column workload with and without comparison before editing the application.
2. Add focused regression cases for the optimization boundary. Test candidate changes one at a time in the private example. Retain only justified changes. Document any product-level follow-up separately.
3. Alternate baseline and final production runs with the existing shifts, typing, validation, comparison, moves and preview at 50, 200 and 1,000 columns. Check the history workload and record median, p95, variability and limits.
4. Retain the 70 Angular reference scenarios. Run tests, builds, type checks, formatting, lint, import boundaries, package and source checks, repository policy, documentation and diff checks. Verify package and ZIP identity.
5. Update project documentation, indexes and [measurement report](../reviews/450-order-interaction.md). Obtain independent review and repeat full review after corrections until no findings remain.

[Review 450](../reviews/450-order-interaction.md) records the measurement method, corrections, verification and independent review.
