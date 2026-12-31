# ADR-079: Separate input validity from outstanding confirmations

- **State:** Accepted
- **Revision:** 1

[Specification](../specs/065-pending-edits.md). In the 0.10.0-rc.3 wizard a valid 57 can be accepted while the user's return to 5 still awaits confirmation. A save or completion can observe the intermediate value. Counting owner callbacks misses unsent work. Reporting a validation error would misdescribe a valid value.

Observe the lifetime of each existing [M66 queue](078-ordered-numeric-input.md) in the full Angular binding. Keep paths reactive and retain membership through successor dispatch. Neither duplicate the queue nor infer a deadline. Use the same step membership rule for parse errors and pending paths. Preserve [parse feedback](075-input-validation.md), [immediate confirmation](051-controlled-configuration-fields.md), [selected decisions](067-item-acceptance.md) and [controlled navigation](037-controlled-linear-declarative-wizard.md).

Let core project a neutral wizard restriction through its existing snapshot context so identity lookup and inspection still work. Determine the restriction and guard actions in the full adapter. Keep storage, rejection policy, unrelated outstanding operations and saving in the application. This promotes only observation of local numeric queues and the associated wizard guard under D-011 and D-024. D-002, D-020 and D-032 remain deferred.

## Owner-requested RC.3 corrections

Permit the application to veto exactly the synchronous numeric proposal via rejectOperation, paired with confirmOperation. Scope it to the active editor dispatch, including nested callbacks. A global discard would clear unrelated drafts. A deadline or automatic replay could overwrite a later decision. Warn on blur when another intent is held and keep pendingEdits observable until resolution. The owner still orders selected item callbacks and guards dialog teardown.
