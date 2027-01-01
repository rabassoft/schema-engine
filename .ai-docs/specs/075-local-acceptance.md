# SPEC-075: Synchronous local acceptance in Angular full forms

- **State:** Accepted
- **Version:** 0.1.0

M77, authorized on develop. [ADR-089](../adrs/089-local-acceptance.md) and [PLAN-080](../plans/080-local-acceptance.md). Add one experimental convenience method to [SPEC-037](037-controlled-configuration-fields.md). Preserve [numeric refusal](067-pending-rejection.md), [delivery readiness](072-input-readiness.md) and [atomic JSON fields](073-json-leaves.md). Extend [SPEC-068](068-reference-editing.md) only to use this equivalent path for live synchronous acceptance.

## Contract

During its own schemaOperation handler the application may call `SchemaFormDirective<TData>.applyOperation(operation: FormOperation, value: WritableSignal<Readonly<TData>>): RuntimeActionResult`. Passing the owner signal explicitly authorizes acceptance. Supply the same ordinary Angular writable document signal used in the binding with identity equality and immutable updates. One handler owns each decision. Keep validation pure and do not replace the editor or mutate the owner from a validator. Custom setters or equality functions that suppress a new root are outside this contract.

Accept only the exact live output, once. A foreign, copied, late, superseded or already decided operation fails with STALE_CONFIRMATION without touching the signal or consuming another decision. When the original handler attempts local acceptance after a nested output superseded it, settle only its own still-undecided draft as refused. A manual stale refusal retains its existing semantics. Reject a non-writable target with INVALID_OPERATION_SIGNAL. Apply the operation strictly using the installed definition and the latest owner root. Preserve identity, current siblings and existing strict diagnostics. No cleanup options, retry, cloning or speculative write.

Confirm through the existing atomic runtime update before setting the owner signal. On success the next edit, even before paint, sees the same accepted root as the owner. Never update the baseline. A validation issue may make an accepted document invalid. A failure to run validation is a failed confirmation. On strict or confirmation failure do not publish a candidate root. Settle the matching numeric proposal as refused without discarding other work. Return the decision result and report its diagnostics through schemaDiagnostics once. The result describes the local update, never a new operation.

## Limits and checks

Preserve manual confirmation and refusal, mapped coalescing, pending signals, owner guards, wizard decisions and immediate selected-row ownership. Saving or closing still requires checking the current editor, validity, hasPendingInput and owner work. No persistence, general queue, asynchronous acceptance, core or producer changes. No method on the item directive.

Exercise two native text inputs in one task, paste, replacement, deletion, mapped input, textarea and custom controls, strict conflicts, identity moves, nested dispatch, rollback, numeric recovery and submission before paint. Verify Angular 22.0.6 and 22.3.4, both producer probes and five byte-identical definitions. Compare the selected routes and retained pilot with [M76](../reviews/442-route-transfer.md). Keep the helper out of the selected graph, the existing model limits and the 85,000 and 87,000 gzip pilot limits. Record full-form cost separately. Preserve the private RC.2 and protected release target.
