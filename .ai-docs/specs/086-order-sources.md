# SPEC-086: Property sources and role overrides in the order example

- **State:** Accepted
- **Version:** 0.1.0

M88 extends the [private Angular example](077-order-columns.md) under [ADR-100](../adrs/100-order-sources.md) and [PLAN-091](../plans/091-order-sources.md). Preserve [history](079-order-history.md), [performance](080-order-interaction.md), [error navigation](084-order-issues.md) and [filtering](085-order-filter.md). Only the example owner's stored document changes from a full projection to the role contributions and column order.

## Behavior

Resolve synthetic scalar properties by column field and exact relative path. Role takes precedence over Group, then Base. Keep nested siblings independent. Distinguish an absent override from an explicit value, including false, zero, empty text and null where admitted. A cleared required field may be temporarily missing in the effective document and must fail validation. Never use a missing input as an instruction to inherit.

Show the current source for each visible property. Offer keyboard-accessible inspection of each level, the saved role contribution and effective value. Allow explicit customization of an inherited value even when its effective value stays the same. An ordinary accepted value edit also creates or updates an override. Returning to the starting value in a single typing group recovers its original ownership, even after undoing a saved customization. Otherwise, returning to the inherited value cancels an unsaved edit when the saved role has no contribution. Explicit customization remains available to pin that value. Preserve the saved-field restore action, including saved absence of an override. Additional commands for removing a saved override or applying schema defaults remain deferred.

Add Own to the property filter. Own includes saved role values. Modified counts unsaved differences in role presence or value once per leaf, independently of order. Reflect those differences in row markers, field highlighting, the summary, save availability, undo, redo and reset. Keep full effective validation and the existing aggregate query, including the comparison-off exercise. Preserve draft and selection guards and reject stale property actions.

Supply a reversible simulation of changing upstream data. Recompute the effective current and saved configurations against the same current parents. Only inherited leaves follow their source. Keep upstream changes outside role history and pending saves. Never roll back the parents when undoing, acknowledging a save or resetting. Later acknowledgements of older requests must not override newer ones. No external storage, authorization, user layer or remote changes.

## Acceptance

Cover same-value ownership, sparse nested values, updates above a role, hidden errors, reordering, drafts, saved and unsaved origins, reverse replies, cancellation and keyboard focus. Exercise narrow layouts and both themes. Retain the M82 production workload at 50, 200 and 1,000 columns. At 1,000 the median key, p95 key and median move limits are 10, 13 and 15 ms respectively. Preserve packages, public contracts, dependencies and the 0.12.0-rc.1 handoff.
