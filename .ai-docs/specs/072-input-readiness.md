# SPEC-072: Full-form input readiness

- **State:** Accepted
- **Version:** 0.1.0

M74 on develop, authorized by the owner. Experimental. [ADR-086](../adrs/086-input-readiness.md) and [PLAN-077](../plans/077-input-readiness.md). Extend [SPEC-065](065-pending-edits.md) action availability and the [reference application](068-reference-editing.md). Supersede the numeric-only observation boundary of [SPEC-067](067-pending-rejection.md) and [SPEC-070](070-input-selection.md) only for the new aggregate. Keep the existing paths, rejection protocol and selection behavior.

## Contract

The owner must be able to guard save and close in the same task as the last input, before change detection. Synchronous native and immediate writes must continue to reach the owner in line. Preserve coalescing for mapped full-form writes so that a burst can be applied strictly even when the owner updates its binding on render. If there is a gap before dispatch, expose a readonly Angular signal `SchemaFormDirective.hasPendingInput(): boolean`.

Include live mapped model writes waiting for delivery and all numeric paths in `pendingEdits()`. Observe the gap synchronously, including through computed guards, through delivery to the owner. Settle without timers after dispatch, supersession, discard, restore or teardown. A return to the accepted value must not emit a redundant edit. Do not lose sibling work or transfer an edit to another identity. Preserve ordered confirmation, explicit refusal, parse errors and numeric corrections. Never emit a discarded draft later.

An input waiting for delivery is independent of validity and dirty state. Keep `pendingEdits()` numeric. Apply existing Next and Complete restrictions to pending input on the current step and anywhere respectively. Respect Previous and existing diagnostics with parse errors taking priority. Never navigate automatically.

The application checks the current editor, validity, readiness and its own outstanding work again in handlers, including submit and dialog close. Keep application decisions, server writes, private control state before a model write, navigation and persistence under owner control. No submission interception, inferred text confirmations, text queue, timeouts, new selected-editor API, changes to core or producer changes.

## Acceptance

Cover typing, paste, replacement and deletion, rapid submit and close, repeated edits, wizard actions, cancellation and selected-row isolation. Use native, mapped input, textarea and custom controls. Exercise Angular 22.0.6 and 22.3.4 in Chromium, Firefox and WebKit. Preserve the existing [candidate checks](071-private-candidates.md), five producer 12 definitions and both selected transfer limits. The integrated pilot with Restore must remain within 85,000 gzip bytes, or 87,000 with links and issues. Keep the private RC.2 immutable.
