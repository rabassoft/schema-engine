# SPEC-065: Pending numeric edits in Angular full forms

- **State:** Accepted
- **Version:** 0.1.1

M67, owner approved on develop. Experimental. [ADR-079](../adrs/079-pending-edits.md) and [PLAN-070](../plans/070-pending-edits.md). Extend [SPEC-064](064-ordered-numeric-input.md) at the Angular full-form boundary and [SPEC-061](061-input-validation.md) for action availability only. Retain the controlled intentions and mounted steps of [SPEC-020](020-controlled-linear-declarative-wizard.md), the exact synchronous confirmation of [SPEC-037](037-controlled-configuration-fields.md) and [SPEC-053](053-item-acceptance.md) selected acceptance.

## Observation

SchemaFormDirective exposes pendingEdits as a readonly Signal<readonly DataPath[]> of frozen concrete field paths. Report one path per live full-form numeric queue with an outstanding proposal, including removal and null. Include native and mapped numeric controls. Track by leaf identity and reflect current indices after reorder. Consumers must read the latest list and cannot rely on its order. Never expose the queue, raw text or values. Do not collect selected editor echoes, programmatic requests outside the numeric parser, unrelated owner writes or persistence.

Report pending while dispatching a proposal, including inside the output handler. Stay pending without a gap between ordered proposals. After synchronous acceptance or a dispatch without an operation the signal must settle by the end of dispatch, without a timer or another render. A delayed acknowledgement settles on reconciliation. A parse error alone does not count. A previous valid proposal and a new parse error can coexist. Preserve M66 cancellation on external supersession, hide, disable, restore, explicit discard, identity removal, binding replacement and destruction. An owner that silently refuses a proposal must cancel stale callbacks and explicitly discard. The signal cannot infer a veto from an unchanged document.

## Action policy

A pending confirmation alone leaves valid, parseErrors, validation, issues, dirty state, values and baseline unchanged. Guard saving in the host using the current editor snapshot, pendingEdits and its own write state. Recheck on submit.

Disable Next on an affected selected step and Complete for any pending edit, in both projected controls and programmatic requests. Preserve Previous, hidden step buffers and existing restrictions. A blocked request emits no intention, returns failure and reports PENDING_CONFIRMATION once with the concrete path and action. Prefer PENDING_INPUT for an applicable parse error. Acknowledgement never replays navigation. Preserve immutable snapshot inspection and field location.

The full runtime's getSnapshot may receive pendingConfirmation equal to 'step' or 'other' solely to project these control restrictions. Both disable Complete, 'step' also disables Next. Combine with existing invalidInput and invalidStepInput flags. A projection must never enable a disabled action, mutate runtime state or change the default snapshot. No new state on the runtime, schema producer, selection entry, package, dependency, persistence or asynchronous veto.

## Acceptance

Check the interval before, between and after accepting 5 → 57 → 5 and removal, Next, Complete, Previous, discard, rejection, lifecycle, sibling fields, row identities, synchronous confirmation, invalid input and controls with no emitted operation. Exercise both Angular versions 22.0.6 and 22.3.4 and 0, 100, 150, 250 and 400 ms delays. Preserve the five producer 12 artifacts, configured producer 13 and the 85,000 and 87,000 gzip byte consumer limits of M66. Distinguish isolated measurements from the integrated pilot.

## RC.3 consumer follow-up

In a full form, rejectOperation(operation) returns true once for the exact outstanding numeric operation during its synchronous schemaOperation callback. Confirmation and rejection are mutually exclusive. Copies, expired calls, unrelated writes and duplicate decisions return false on rejection. A veto releases just that proposal. Re-evaluate any successor against the actual document. Preserve invalid drafts, sibling queues, validation and the baseline. Do not retry the rejected write. Leave the existing accepted-value display on blur intact.

If valid edits are still held behind an unanswered proposal at blur, report PENDING_CONFIRMATION once for that blur with warning severity, action blur and the live data path. Do not identify a slow response as rejection. Keep the queue pending. The host checks pendingEdits before closing as well as saving. Destruction cancels unsent work. The selected session remains governed by SPEC-053.
