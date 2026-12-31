# PLAN-074 — M71 draft protection in the Angular reference

Revision 1. Completed on develop over d0e99b5. [SPEC-069](../specs/069-draft-transitions.md) and [ADR-083](../adrs/083-draft-transitions.md). No commit, push or publication.

1. [x] Record the hashes of both RC.7 handoffs. Reproduce the unconfirmed loss of invalid Age on Apply and the loss of local form and configuration drafts on scenario change. Add failing regression tests first.
2. [x] Centralize loss detection with signals and guard Apply, Restore and scenario selection. Preserve explicit reset, intentional initialization and M70 save and close. Check clean and dirty fixtures, pending decisions, collection inputs, obsolete requests, stale service callbacks and same-turn edits.
3. [x] Explain the affected state, preserve selection on cancellation, and verify focus and keyboard interaction in Chromium. Exercise both configuration documents, invalid and valid values, cancellation, confirmation and reset.
4. [x] Update onboarding, indexes, roadmap and project memory. Check workspace builds, tests, type checks, generated snippets, reference boundaries, Chromium, package and source checks, lint, formatting, documentation, public repository policy, diff and unchanged RC.7 archives.
5. [x] Independently review the whole delta, correct findings and repeat through a clean pass. Record the results in [review 433](../reviews/433-draft-transitions.md). The consumer verdict is separate.
