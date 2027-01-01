# PLAN-084 — M81 order history

Revision 0. Completed. Approved on develop over 0bf77fc on 2027-01-01. Implement [SPEC-079](../specs/079-order-history.md) under [ADR-093](../adrs/093-order-history.md) locally. No commit, push or publication.

1. Preserve the M80 production build, package outputs and candidate fingerprint. Define fixtures for bounded history, grouping, no-ops, branching and immutable sharing.
2. Implement the framework-neutral helper in the example and connect the owner signals to accepted column edits, moves and reset. Keep selection, validation and simulated saves independent.
3. Add accessible controls and exercise actual keyboard input, grouping, restores, invalid drafts, hidden issues, identity, branching and pending and reversed replies in Chromium.
4. Compare production builds with the same aggregate query, validation and preview. Record input medians, p95 and retained heap at 50, 200 and 1,000 columns. Exercise capacity and reset. Check the package distributions and private archive against the baseline.
5. Run workspace tests, builds, types, lint, formatting, package, browser, documentation, public repository and diff checks. Update the indexes, roadmap, onboarding, deferred register, status, work log and review 448.
6. Obtain independent review of the complete change, resolve findings and repeat affected checks and full review until a pass finds no remaining issues.

[Review 448](../reviews/448-order-history.md) records the measurements, regression checks and final independent review.
