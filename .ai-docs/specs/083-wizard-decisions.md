# SPEC-083: Pending wizard navigation in the Angular reference application

- **State:** Accepted
- **Version:** 0.1.0

M85 covers only the private Angular reference application. [ADR-097](../adrs/097-wizard-decisions.md) and [PLAN-088](../plans/088-wizard-decisions.md) apply [SPEC-020](020-controlled-linear-declarative-wizard.md), [SPEC-068](068-reference-editing.md), [SPEC-069](069-draft-transitions.md) and [SPEC-082](082-wizard-refusals.md).

## Decisions

In Pending mode a permitted Next or Previous request must have a visible, keyboard-operable decision naming its source and target. Announce the wait and count one navigation decision separately from data operations and validation. Changing the mode affects future requests only. Keep immediate confirm and reject. Complete remains a stateless event.

Confirm the exact current request and destination once. Rejecting clears the request on its current step without changing the document, baseline or operation history. Retain the adapter's focus on the new heading after confirmation. After an explicit rejection from the panel, return focus to the current step without taking it from another control. Use native buttons and accessible status feedback.

Data decisions and navigation can coexist. Respect core invalidation of Next on document replacement or validation retry and retention of Previous. Do not confirm an obsolete forward request during the interval before the editor receives an accepted value. A stale action, including a callback from a previous mount with the same request number, must never affect another request.

## Owner actions

Block local baseline commit and close in controls and handlers while navigation is pending. Include navigation in the existing warnings before switching scenario, applying configuration or restoring the original. Cancellation retains the request. Do not reuse approval after the request changes. Confirmed replacement or explicit reset retires the old decision. Preserve refusal guards, drafts, validation gates and explicit reset semantics.

## Acceptance

Cover both directions and both decisions, focus, cancellation, stale requests, simultaneous decisions, validation, reset, replacement and completion. Preserve package files, core and adapter contracts, producers, dependencies and the verified 0.12.0-rc.1 ZIP and tarballs.
