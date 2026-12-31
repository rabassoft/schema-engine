# SPEC-068: Controlled editing in the Angular reference application

- **State:** Accepted
- **Version:** 0.1.0

M70 on develop, authorized by the owner. Application example only. [ADR-082](../adrs/082-reference-editing.md) and [PLAN-073](../plans/073-reference-editing.md) integrate [input errors](061-input-validation.md), [pending edits](065-pending-edits.md) and [late refusal](067-pending-rejection.md) into the Angular shell of [ADR-020](../adrs/020-plataforma-referencia-multiframework.md). No change to a package contract.

## Decisions

Keep the application as the owner of the accepted document, baseline and decision history. Apply each confirmation strictly to the current document. Report failures with diagnostics and preserve the document on strict failure. Acknowledge a successful synchronous output with confirmOperation. For immediate refusal or strict failure use rejectOperation on the original output while it is active.

For a deferred decision retain the exact operation. Settle the history record before a refusal can synchronously emit a successor. On refusal or strict failure after dispatch, offer that operation to rejectPendingOperation. Accept deferred proposals through the owner binding. Preserve existing nonnumeric decisions and strict stale diagnostics. Repeated decisions and callbacks from a previous scenario must not act on a newer entry. Reset deliberately clears pending work and draft text even with equal data. Preserve unrelated drafts on individual refusal.

## State and actions

Expose accepted value, saved baseline, decision history, parse issues, numeric pending paths and readiness in the shell. Keep owner decisions and numeric queues distinct, without adding overlapping counts. Provide accessible feedback and generated source examples.

Use Commit baseline as a local save example. Check the current mounted editor, valid state, parse errors, numerical queues, outstanding application decisions and current validation work before committing or closing. Check in handlers as well as button states. Do not lose accepted changes on close. Require a saved document before unmounting the preview, and allow reopening it with the same accepted value and baseline. Keep deliberate scenario reset and configuration replacement distinct. No storage, HTTP, automatic retry or changes to the other reference shells.

## Acceptance

After direct acceptance, immediate rejection of 40 or deferred refusal of 40, accepting 41 from 37 must display and store 41 without reset. Exercise successors, equal-value reset, duplicate and stale decisions, sibling parse errors, invalid or pending actions, service validation and safe close and reopen. Preserve existing reference scenarios. Run the 240 keyboard and 63 lifecycle scenarios per Angular version and verify that the corrected RC.7 sources and both original and corrected handoffs remain unchanged.
