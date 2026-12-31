# PLAN-070 — M67 pending edits implementation plan

Revision 1. Approved on develop over cc9b793. [SPEC-065](../specs/065-pending-edits.md) and [ADR-079](../adrs/079-pending-edits.md). No commit, push, publication, consumer edits or external delivery.

**Goal:** Keep a valid intermediate number from being mistaken for the final edit during navigation or a host save.

**Architecture:** Observe live numeric queues in the full Angular binding. Project immutable wizard controls through the existing core snapshot mechanism. Keep selected sessions synchronous and owner persistence outside the library.

**Tech stack:** TypeScript, Angular 22 signals, Vitest, Chromium, private npm archives and pnpm workspace checks.

## Implementation and review

- [x] Reproduce premature Next and Complete and missing pendingEdits against rc.3. Add failing Angular input-validation tests and a core projection check. Exercise both numeric renderers, successive edits, same-turn acknowledgement and cancellation.
- [x] Add the optional neutral projection to core contracts and runtime. Verify unchanged validity, disabled control composition, location and immutable default snapshots.
- [x] Observe queue membership and current paths in full-form-binding, form-binding and native/common. Test identity, multiple fields, cancellation, destruction, rejection, restoration and no-op dispatch. Keep tracking out of the selected implementation.
- [x] Guard wizard requests and projected controls using the same membership checks. Verify Previous, off-step restrictions, parser priority, diagnostics, built-in buttons and absence of replay.
- [x] Document a host-side submit check and ordered confirmation in the Angular README. Update the roadmap, deferred register, indexes and project memory. Run pnpm test, typecheck, lint, test:package, test:artifacts:plan040, test:source, reference:test:e2e, docs:check, check:public-repository, format:check and git diff --check.
- [x] Obtain an independent review of the full delta, fix findings with regressions and repeat until clean. Assemble the private 0.10.0-rc.4 pair and ZIP twice, verify identities and include a reviewer brief. Test clean strict peers, ngc, regressions, delays, definitions and Chromium on Angular 22.0.6 and 22.3.4. Compare transfer with rc.3 using the same consumer copies where available. Record results and outstanding consumer checks separately.

## Revision 0 verification

Completed locally. [Review 425](../reviews/425-pending-edits.md) records the final independent review, tests and private handoff. The original integrated pilot variants and timing remain consumer gates.

## Revision 1 following RC.3 consumer tests

- [x] Reproduce ignored proposals, rejection and closing during delayed edits. Test both renderers, stale decisions, siblings and strict successors.
- [x] Scope synchronous rejection to one dispatch. Warn when blur leaves retained edits. Document the save and close guard and the selected editor boundary.
- [x] Repeat independent review of M67 and the full verification above. Build private 0.10.0-rc.5 twice and run the 240 consumer combinations on each Angular version. Separate pilot limits from local measurements.

Completed locally. [Review 426](../reviews/426-numeric-rejection.md) records the repeated review, the cumulative candidate and remaining integrated transfer checks.
