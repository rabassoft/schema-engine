# SPEC-081: Unresolved refusals in Angular full forms

- **State:** Accepted
- **Version:** 0.1.0

M83 on develop. Experimental. [ADR-095](../adrs/095-unresolved-refusals.md) and [PLAN-086](../plans/086-unresolved-refusals.md). Extend [SPEC-065](065-pending-edits.md) for explicit synchronous decisions and [SPEC-068](068-reference-editing.md) for action guards. Preserve [late refusal](067-pending-rejection.md), [input readiness](072-input-readiness.md) and [local acceptance](075-local-acceptance.md).

## Decisions and observation

Expose `SchemaFormDirective.unresolvedRefusals` as a read-only Angular signal of a frozen list of frozen concrete DataPath values. Report each live field once while a synchronously refused draft can still be edited. Keep values, messages and rejected operations out of the list. Use current indices on reorder and keep field identity across sibling changes. A refusal alone changes neither pendingEdits, hasPendingInput, validity, baseline, dirty state nor validation issues.

The existing rejectOperation(operation) stays numeric. Support native numbers and mapped numeric Signal Forms controls. Allow the owner to include the native plain text renderer explicitly with `rejectOperation(operation, { nativeText: true })`. Only consume the original active output once. Keep the one-argument result for text false. Copies, programmatic writes outside the control, stale replies and silent owners cannot manufacture a refusal. A manually deferred text decision, mapped text and control-private drafts remain owner responsibilities. Keep automatic repair on failed applyOperation and the existing late numeric decision. Do not extend the selected editor.

## Reconciliation

The guard must be observable during the decision and before same-turn submit. Preserve the editable buffer, cursor and focus so rejecting the first 1 permits the next 12 and 123. A new accepted edit, a return to the accepted value or reconciliation on blur resolves the field. A new refusal keeps the guard. Preserve newer pending intents and parse errors. If a valid rejected draft has already lost focus, show the accepted value and avoid a permanent blocker. Do not infer acceptance from an unrelated external update. On supersession, hide, disable, restore, discard, removal, replacement or teardown retire the affected draft. Never cancel a sibling or replay a write. No automatic navigation or submit.

## Example and checks

In the Angular reference owner, guard local baseline commit, submit and close in handlers as well as action availability. Keep rejection feedback in the accessible status with the path and recovery guidance. Retain the accepted history and distinguish input errors, owner work and confirmation. Update the save example. Check Intro before blur, correction, replacement, row identity, refocus and cancellation. Reproduce 5 to 57, 37 to 40 and casa to casax.

Verify Angular 22.0.6 and 22.3.4, Chromium, Firefox and WebKit. Preserve producers 12 and 13, five saved definitions and the 85,000 and 87,000 gzip byte pilot limits. Distinguish local evidence from consumer measurements. No core, persistence, wizard protocol, release target, archive or version change.
