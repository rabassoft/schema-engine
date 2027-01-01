# PLAN-088 — M85 pending wizard navigation

Revision 0. Completed. Approved on develop over `7022193` on 2027-01-01. Implement [SPEC-083](../specs/083-wizard-decisions.md) under [ADR-097](../adrs/097-wizard-decisions.md). Local changes only. No commit, push, publication or candidate rebuild.

1. Reproduce the stranded Next and Previous requests and write failing reference owner and keyboard regressions. Use the existing service-backed wizard and deterministic validation.
2. Derive the pending navigation from the mounted snapshot. Expose decisions and status, settle only the live request and protect save, close, replacement and reset. Verify coexistence with data decisions, focus and stale callback isolation.
3. Refresh documented examples and generated snippets. Run strict type checks, builds, reference tests, browser checks, import boundaries, lint, formatting, documentation and repository checks. Compare the candidate and both archives against review 456 and verify zero package changes.
4. Perform independent review of the complete change, fix findings with regressions and repeat until clean. Record evidence and limits in review 457 and reconcile the project records.

[Review 457](../reviews/457-wizard-decisions.md) records verification and independent review.
