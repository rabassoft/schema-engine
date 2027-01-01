# PLAN-089 — M86 global order error navigation

Revision 0. Completed. Approved on develop over `850d826` on 2027-01-01. Implement [SPEC-084](../specs/084-order-issues.md) under [ADR-098](../adrs/098-order-issues.md). Local work only. No commit, push, publication or candidate rebuild.

1. Reproduce the offscreen hidden error with the existing production example. Capture the M85 production baseline. Write failing owner and browser tests before implementing the behavior.
2. Derive grouped issue entries, stable selection and counts from the existing result. Add an accessible summary with direct and sequential actions. Reuse the selected editor, condition inspection, reveal helper and parse guard. Cover stale requests, history, missing targets and live updates.
3. Exercise keyboard and selection in Chromium, narrow and dark layouts and the 1,000-column case. Compare the unchanged production benchmark with M85 at 50, 200 and 1,000 columns against the M82 limits. Retain the full workload.
4. Verify builds, types, unit and reference browser suites, package and source checks, lint, formatting, snippets, import boundaries, public repository policy, documentation and diff. Check candidate hashes against review 456 and verify zero package changes.
5. Review the complete diff independently, add regressions for findings and repeat through a clean pass. Reconcile documentation and record results, limits and review in review 458.

[Review 458](../reviews/458-order-issues.md) records verification and independent review.
