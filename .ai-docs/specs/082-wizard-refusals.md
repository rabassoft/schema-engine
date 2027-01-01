# SPEC-082: Refusal-aware Angular wizard actions

- **State:** Accepted
- **Version:** 0.1.0

M84 on develop. Experimental. [ADR-096](../adrs/096-wizard-refusals.md) and [PLAN-087](../plans/087-wizard-refusals.md). Extend [SPEC-081](081-unresolved-refusals.md) to the full Angular wizard and the private reference transitions in [SPEC-069](069-draft-transitions.md). Keep [SPEC-020](020-controlled-linear-declarative-wizard.md) for controlled navigation, [SPEC-065](065-pending-edits.md) and [SPEC-072](072-input-readiness.md) for pending work.

## Full form

While a live refused draft exists, disable Next only for the selected step containing its current concrete path. Use the existing normalized step scope and prefix membership. Disable Complete for a refusal anywhere. Never enable an otherwise unavailable action. Preserve Previous, including its position and pending-intention restrictions. Ordinary forms, the selected editor and the unprojected core snapshot retain their contracts.

Use the same rules for projected controls and direct requests, including calls before repaint. Prioritize applicable parse errors, then unresolved refusals, then pending input. For a refusal, return failure with both effects false, report exactly one runtime error `UNRESOLVED_REFUSAL` through the diagnostic output and return it in the action result. Include the first applicable live dataPath and only the action (`next` or `complete`) in parameters. Include safe recovery guidance. Do not expose draft contents. Do not advance, emit an intention, mark an attempt or rerun validation. Do not alter confirmation of an already emitted intention.

Correction, discard or reconciliation removes only the restrictions whose causes have cleared. Never replay a request. Preserve focus, selection, continuous typing, unrelated drafts, validity, issued operations and document identity. A refusal alone remains independent of hasPendingInput, pendingEdits and parse errors.

## Reference application

Keep the existing accessible path and recovery guidance, submit policy and save and close guards. While a refusal is unresolved, prevent scenario switching, applying a configuration and restoring the original configuration from replacing the form or moving focus to a confirmation. Require a fresh action after reconciliation. Prevent stale confirmations from bypassing the guard. Preserve explicit reset and normal blur behavior.

## Acceptance

Cover both numeric renderers and opted-in native text, same-turn calls, repainted controls, previous navigation, step isolation, mixed blockers and recovery. Verify both pinned Angular versions, Chromium, Firefox and WebKit. Include M83 and M84 in a new private 0.12.0-rc.1 using [SPEC-071](071-private-candidates.md), retaining all 497 consumer cases and five byte-identical definitions. Keep producers 12 and 13, selected pilot limits of 85,000 and 87,000 gzip bytes, dependencies, public package manifests and the protected release target unchanged.
