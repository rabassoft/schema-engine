# PLAN-087 — M84 Angular wizard refusals and private handoff

Revision 0. Completed. Approved on develop over `663729c` on 2027-01-01. Implement [SPEC-082](../specs/082-wizard-refusals.md) under [ADR-096](../adrs/096-wizard-refusals.md). Local changes only. No commit, push, publication or external delivery.

1. Reproduce the gap in the Angular input-validation suite and reference owner before changing production code. Test active and inactive steps, live paths, direct calls, safe diagnostics, earlier blockers, Previous and recovery.
2. Share a scoped action policy between projection and requests in the full Angular binding. Preserve validation, pending input, snapshot context and controlled intentions. Guard replacement actions in the reference owner and document the retry behavior.
3. Exercise real controls in Chromium, Firefox and WebKit with Angular 22.0.6 and 22.3.4. Preserve all prior consumer case identities, update the verifier and handoff templates, and run independent review. Resolve findings with regression tests and repeat the whole review.
4. Verify builds, types, unit and reference browser suites, package and source checks, lint, formatting, snippets, import boundaries, public tree policy, release tooling, documentation, diff and route sizes. Preserve producers and five byte-identical definitions. Measure the retained rbTable pilot including the definition with Restore and with links and notices.
5. Prepare a single private 0.12.0-rc.1 after source review. Verify both actual archives and their strict joint installation on both Angular versions, all consumer tests, browser matrices and sizes. Record the dirty source, hashes, limitations and independent final review in review 456. Reconcile project records and leave the ZIP, receipt and message locally for Ricard.

[Review 456](../reviews/456-wizard-refusals.md) records verification and independent review.
