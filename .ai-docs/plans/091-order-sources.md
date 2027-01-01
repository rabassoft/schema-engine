# PLAN-091 — M88 order property sources

Revision 0. Completed. Approved on develop over `028decb` on 2027-01-01. Implement [SPEC-086](../specs/086-order-sources.md) under [ADR-100](../adrs/100-order-sources.md). No commit, push, publication or candidate rebuild.

1. Save a production M87 baseline. Write failing tests for equal-value overrides, independent leaves, parent refresh and role ownership in the generated editor.
2. Implement the framework-independent resolver, sparse comparison, role history and simulated save integration. Keep the full effective editor and stable selection. Expose source, inspection, customization, Own and parent refresh in the private example.
3. Exercise keyboard and pointer, history and reversed replies, draft guards, hidden errors, focus, selection races, both themes and narrow layouts. Alternate production M87 and M88 measurements with the full M82 workload. Keep all rows, comparisons and validation.
4. Verify builds, types, unit and reference browser suites, package checks and isolated offline source rebuilds, lint, formatting, snippets, import boundaries, public policy, documentation and diff. Confirm unchanged package sources and the three private hashes in review 456.
5. Update project records and record evidence in review 460. Review the full change independently, address findings with regressions and repeat until clean.

[Review 460](../reviews/460-order-sources.md) records the measurements, verification and independent review.
