# PLAN-072 — M69 selective numeric refusal

Revision 1. Completed on develop over 0ff0a9b. [SPEC-067](../specs/067-pending-rejection.md) and [ADR-081](../adrs/081-pending-rejection.md). No release, commit or push.

1. [x] Add failing Angular tests for exact late refusal, input isolation, delayed successors, strict presence, cancellation, reordering and wizard guards. Cover native and transformed number controls.
2. [x] Implement the full binding decision and lifecycle cleanup. Preserve synchronous APIs and the existing queue. Protect invalid input and reconcile the accepted display. Keep the selected route independent.
3. [x] Extend the Chromium lifecycle checks with delayed refusal. Run the existing keyboard matrix and lifecycle cases on both Angular versions. Compare five-route production gzip against RC.6 (76,350 and 78,117 selected bytes). Verify the five producer 12 definitions and configured producer 13. Recheck the retained archives.
4. [x] Document owner obligations and migration. Update indexes, roadmap and deferred boundaries. Run workspace tests, builds, type checks, package and source checks, browser tests, lint, formatting, public tree, links and diff checks.
5. [x] Review the complete delta independently. Correct findings and repeat through a clean pass. Record evidence and consumer-only checks in review 429 and project memory.

Review duplicate decisions, nested callbacks, stale identities, zero-gap handoff to successors, replacement between renders, parse errors and destruction. Preserve the unmodified RC.6 for comparison in the consumer.
