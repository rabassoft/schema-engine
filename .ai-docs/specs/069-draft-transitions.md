# SPEC-069: Protect drafts in the Angular reference application

- **State:** Accepted
- **Version:** 0.1.0

M71 on develop, authorized by the owner under [ADR-083](../adrs/083-draft-transitions.md) and [PLAN-074](../plans/074-draft-transitions.md). Extend [SPEC-068](068-reference-editing.md) and [PLAN-017 §6](../plans/017-reference-workspace-ux.md) only for the private Angular reference application. Keep the existing package contracts, catalog, other shells, and private handoffs.

## Loss of work

1. **Apply.** Parse and compile both current texts before offering a reset and again on confirmation. Invalid drafts leave the running preview untouched. Keep the existing history and modified-document guard. Also guard [input errors](061-input-validation.md), [numeric queues](065-pending-edits.md), pending decisions, changed local baseline and edited collection inputs. The configuration text being applied is retained. Applying a valid draft alone remains immediate.
2. **Restore original.** Keep explicit confirmation when available. Describe the configuration and form state being replaced, including any outstanding work. Restore the selected scenario's original documents only after confirmation.
3. **Scenario selector.** Keep the current scenario selected until the user confirms a destructive change. Guard the same local work, both unapplied configuration drafts and changes to the applied configuration. Visiting an untouched example, including a fixture with different initial value and baseline, requires no prompt. Selecting the active or an unknown scenario cannot reload the editor. Switching to another scenario intentionally initializes it from its catalog entry.
4. **Reset scenario.** Keep the explicit local reset. Clear form edits, pending work and the confirmation, retain applied configuration, both configuration drafts, tabs and accordion state. As in M70, an explicit reset restarts the service-backed wizard at its configured first step. Cancelling a transition leaves the active step unchanged. Preserve M70 save, close and reopen semantics.

## Interaction

Offer one inline accessible confirmation naming the action, destination where relevant and affected work. Expose field paths without repeating raw input. Focus the prompt's action, support keyboard cancellation with Escape, and return focus to the initiating control on cancellation. Confirmed scenario changes return focus to the selector. Retain the configuration status focus after Apply and Restore.

Cancellation leaves the mounted form, document, baseline, drafts, editor selection, navigation and decisions intact. A replacement request, reset or intervening edit must invalidate earlier approval. A stale or repeated confirmation must never commit a different transition. After a confirmed replacement, stale editor, operation and service callbacks cannot change the new state. Preserve [selective refusal](067-pending-rejection.md).

No persistence, unload interception, transport, cross-framework coordinator, new validation policy or public API.
