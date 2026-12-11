# PLAN-040 — accepted scopes and baseline delta

**State:** Accepted bounded PLAN-040 extension after [review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md) passed with zero findings and owner authorization on 10 December 2026. M38 implements PLAN-040 and passed [integration review 366](../reviews/366-plan-040-integration-review.md). Existing accepted behavior remains authoritative outside the explicitly replaced bounded scope. Release and publication require separate authorization.

**Accepted clarification:** The reflection-failure rules added after review
365 passed complete review 365 cycle 4 with zero findings on 10 December 2026.
They refine the bounded extension and are authorized for implementation; they
do not establish implementation completion or authorize publication.

## Targets and parsing

Keep the existing `FormScope`, `FormScopeTarget` and their consumers unchanged.
Introduce the following distinct lineage-scope API. Its child address shapes
are shared with the PLAN-040 collection contract:

```ts
export interface ChildCollectionAddress {
  readonly kind: 'child-collection';
  readonly parentCollectionPath: readonly string[];
  readonly parentItemId: string;
  readonly relativePath: readonly string[];
}
export interface ChildItemAddress {
  readonly kind: 'child-item';
  readonly collection: ChildCollectionAddress;
  readonly itemId: string;
}
export interface ChildNodeAddress {
  readonly kind: 'child-node';
  readonly item: ChildItemAddress;
  readonly relativePath: readonly string[];
}
export type LineageScopeTarget =
  | { readonly kind: 'static'; readonly path: DataPath }
  | { readonly kind: 'parent-item'; readonly address: CollectionItemAddress }
  | { readonly kind: 'parent-node'; readonly address: CollectionNodeAddress }
  | ChildCollectionAddress | ChildItemAddress | ChildNodeAddress;
export interface LineageFormScope {
  readonly id: string;
  readonly targets: readonly LineageScopeTarget[];
  readonly includeGlobalIssues?: boolean;
}
export function commitLineageScopeToBaseline<TData extends object>(
  definition: FormDefinition, baselineValue: Readonly<TData>,
  currentValue: Readonly<TData>, scope: LineageFormScope,
): ApplyOperationResult<TData>;
// Additional FormRuntime methods:
getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot;
showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
```

All child paths are dense own-data arrays of strings. Collection paths are non-empty; child-node `relativePath` may be empty in a read or scope, where it is equivalent to its child item. Child leaf operations and focus/blur require a non-empty path. IDs are
non-blank exact strings. A `ChildNodeAddress.relativePath` names one exact
editable child-item object or primitive leaf; the identity property is not
editable. Its collection relative path names one exact child-array template in
the parent item, including ordinary object ancestors. It cannot cross another
array. A child collection is selected by `ChildCollectionAddress`, not by a
numeric `DataPath` or an M10 node address ending at that array. Existing M10
node addresses selecting a parent-item object continue to select all managed
descendants of that object, including any contained child collections.

Every lineage target has an own data `kind` and is parsed only as that
branch. `static`, `parent-item` and `parent-node` wrap existing target shapes
in `path` or `address`; those retain M10 parsing rules, including ignored extras
and the empty-relative-path item alias. A child envelope always takes the child
branch, even with M10-looking extra members. Missing, accessor or unknown
`kind` and malformed members are invalid and never fall back to another branch.
Copy valid nested containers and paths through own data descriptors and freeze
them. Inherited members are absent; never invoke accessors. Extra own
properties are ignored. Neither caller container identity nor numeric position
is used for stable targeting. Literal property names cannot denote a boundary.

This separate entry point is necessary: M10 ignores extra properties on its
addresses, so overloading an object discriminator in `FormScope.paths` cannot
preserve all valid M10 envelopes and prevent malformed child targets from
being interpreted as M10 targets. Existing M10 calls keep their parser and
behavior exactly. An existing broad parent scope still traverses supported
child descendants, because selecting a parent means its complete managed tree.
The new scope's `id`, `targets`, and `includeGlobalIssues` follow the existing
scope exterior rules, with `targets` in place of `paths`.

## Runtime validation scopes

A child collection address selects that concrete current collection and all
its currently addressable descendants. A child item selects that item and all
its current descendants; a child node selects that exact node and descendants.
A parent array scope selects all its current descendant collections; a parent
item or parent object scope selects its contained child collections. Numeric
scope paths remain invalid. `getLineageValidationSnapshot`, `showLineageValidationErrors` and
`resetLineageTouched` use the new scope. Existing `hideValidationErrors(id)`
clears a shown scope from either API; both APIs share one ID namespace and
showing an existing ID replaces its selected key set. Existing methods retain
their signatures and M10 parsing semantics. The runtime parses scopes against the current snapshot when called;
forced visibility stores the resulting stable node keys, as for M10, and is
not a standing query that automatically includes items inserted later. Calling
`showValidationErrors` again with the same scope id replaces that id's set.
A move preserves the selected keys and interaction. Removal or invalid
identity clears the affected item interaction; it never transfers it to another
item with the same child ID under a different parent. The existing host duty to
expire outstanding intentions on identity reuse also applies.

The validator still receives the full current root and returns positional
paths. Map issues by traversing the current snapshot at each collection
boundary: a child-array issue belongs to its child array, an in-range child
index to its item, and deeper paths to the deepest managed descendant; a
child identity-property issue belongs to its item. A missing or incompatible
child array, an out-of-range child index, or invalid child identity falls back
to the child array. Invalid parent identity falls back to the parent array.
Issue order and original paths remain unchanged. A scope includes an issue
exactly when its assigned node key is selected, plus global issues only when
`includeGlobalIssues` is true. An invalid or unresolved child target produces
the existing non-blocking `UNKNOWN_SCOPE_PATH` warning in target order with
`{ scopeId, path: [] }`, no `dataPath`, and fallback `Scope path is not
managed.`; it contributes no nodes. This matches the M10 safe warning for an
object address and retains no raw object or identity value. Invalid scope
exteriors keep `INVALID_SCOPE` unchanged.

### Accepted lineage reflection contract

This amendment passed review 365 cycle 4. Inspect scope
exterior in order: ordinary `scope`, own `id`, own `targets`, its own `length`,
then own `includeGlobalIssues`. Only after the exterior is valid inspect target
indices in ascending order, each target's `kind` and its members depth-first in
the address order from the core delta. Copy paths by own length and indices in
ascending order; child-node empty relative path remains valid here. A throwing
reflection operation, including `Array.isArray` on a revoked proxy or failure
while safely describing an invalid value, is `inspection-failed` at that
boundary; do not retry or inspect a later dependent member. No thrown object,
text, `actualType`, `actualValue`, partial address or identity is retained.

For runtime lineage methods, any such failure in scope exterior or any target
produces exactly one `INVALID_SCOPE` error/runtime with parameters
`{ member: 'scope', expected: 'valid FormScope', reason:
'inspection-failed' }`, fallback `Scope is invalid.`, no data/document path.
`getLineageValidationSnapshot` returns frozen `{ valid: false, issues: [],
diagnostics: [diagnostic] }` plus its existing optional `asyncValidation`;
show/reset return their normal unsuccessful action result, emit no operation,
and change neither visibility nor touched state. Nonthrowing malformed or
unresolved target behavior remains the existing ordered `UNKNOWN_SCOPE_PATH`
warning; no warning is emitted for the failed reflection.

For `commitLineageScopeToBaseline`, definition inspection precedes complete
baseline inspection, then complete current inspection, then scope exterior,
then all target shapes in target order, then availability and construction.
A throwing scope exterior or target reflection gives exactly one
`INVALID_BASELINE_CONFIRMATION` error/runtime, parameters `{ member: 'scope',
expected: 'valid FormScope', reason: 'inspection-failed' }`, fallback
`Baseline confirmation input is invalid.`, with no data/document path or
`scopeMember`; this includes target array indices and nested paths. Return
`success: false`, `changed: false`, the exact baseline root and no candidate.
Nonthrowing malformed targets retain `UNCONFIRMABLE_SCOPE_TARGET` /
`invalid-target`; availability and M10 targets retain their established
contracts. This clarification does not change legacy `FormScope` parsing.

Required tests: trap or revoke scope root, each exterior member and targets
length, each target index, each child envelope, and each path length/index;
include a revoked invalid value whose attempted description throws. Assert exact
runtime and confirmation envelopes and return shapes, no partial address or
unsafe data, no retry, no later target access or state change. Combine throwing
definition, baseline, current and scope to verify the specified precedence;
then separately establish baseline-before-current and target-shape-before-
availability. Test a valid earlier target followed by the failure, empty node
relative path, shared visibility namespace, and legacy M10 scope preservation.
Confirm the exact baseline object remains unchanged and that all returned
diagnostic containers are frozen.

## Baseline processing and availability

`commitLineageScopeToBaseline` has the signature above and the same result
and side-effect boundary as `commitScopeToBaseline`. The existing helper retains
its signature and scope parser, but its managed-tree inspection and transitive
selection behavior extend to the new child templates as specified below. Both
helpers extend complete managed-tree inspection depth-first into child arrays:
for each parent array in definition order inspect its identities in ascending
index order, then each valid parent item in ascending order, traversing its
managed template depth-first; at each child array inspect its identity sequence
before its managed child items. Baseline is inspected before current. A failed
ancestor identity scan stops inspection under that list only. Missing or
incompatible branches stop only their descendants; managed accessors and
reflection traps retain the existing blocking root diagnostics. Aliases and
cycles are traversed by definition path without a global identity guard.

All target shapes are parsed first in caller order. Only when every target
shape is valid, resolve availability in original target order, baseline before
current for each target, outer boundary before inner boundary. The first target
failure is the sole target diagnostic. Definition and both complete root
inspections retain their earlier precedence. No candidate is built before all
preflight succeeds. Failure returns the exact baseline root and no partial
change; construction failures keep `BASELINE_CONFIRMATION_FAILED`.

For every child target, its parent array must be present, compatible and have
valid identities in each root; its parent ID must exist exactly once in each.
The parent indexes may differ. The child collection target itself may be
missing or incompatible and uses ordinary whole-collection presence semantics.
A missing compatible object ancestor between the resolved parent and child
array makes the array effectively absent; materialize only the selected
present child branch in baseline, using current ordinary prototypes. An
incompatible such ancestor blocks the narrower target. Selecting the ancestor
object itself remains valid and confirms its incompatible value.

For child item or child node targets, the child array must additionally be
present and compatible, have valid identities on both sides, and contain the
child ID exactly once on both sides. A current-only, baseline-only or removed
parent or child, invalid identity or missing/incompatible required array fails
atomically. Neither list nor either item is materialized by such a stable
partial target. An object ancestor inside the child item follows SPEC-013
section 6.1; selecting the incompatible ancestor itself remains valid.

Any selected whole object, parent item, parent array or child collection
transitively selects its contained managed child collections. Every accessible
selected array on each side must have valid identity, including children of a
baseline-only parent that the selected parent array will remove. A missing or
incompatible selected array is a valid terminal, but an invalid accessible
array is not borrowed or matched by index. Child-list identity uniqueness is
local to that concrete parent and child collection; the same child ID in a
second parent is valid.

## Existing M10 helper with child templates

`commitScopeToBaseline(definition, baselineValue, currentValue, scope)`
continues accepting only its existing `FormScope` target forms and inspecting
their members exactly as SPEC-013 specifies. It does not interpret a child
envelope in `scope.paths`; the new helper is required to select an individual
child collection, child item or child node. An existing static parent-array or
ancestor-object selection, parent-item selection, or parent-object-node
selection continues to select all of that target's managed descendants and
therefore now also selects each contained child collection and its complete
managed projection. Parent-item and parent-object-node targets still require
the parent ID to exist uniquely in both arrays and do not alter the parent
array's order or membership. An existing parent leaf target remains narrow.

Both helpers validate the complete definition and inspect both complete
managed trees, baseline before current, even for an empty or narrow scope.
They inspect every accessible child collection under each valid parent as
described above; managed descendant accessors and reflective failures are
blocking input failures with the existing `INVALID_BASELINE_CONFIRMATION`
envelope and positional path. Identity-invalid child lists stop their own
descendant inspection, but cause no target-availability failure unless the
selected target transitively includes that list. Preflight parses every
original target before resolving any, resolves in caller order and baseline
before current, and checks all transitively selected child lists in definition
depth-first order and parent index order. A valid ancestor cannot hide a
malformed or unavailable later original target. No reconstruction begins
until the complete preflight succeeds. Failure returns the exact baseline
root, `changed: false`, and no candidate is exposed.

If a selected M10 target transitively includes an identity-invalid child list,
the existing helper returns `UNCONFIRMABLE_CHILD_SCOPE_TARGET` described below
with `level: 'child'`, the actual side and concrete safely copied parent/child
lineage, omitting child `itemId` and child-node `relativePath`. Its
`targetIndex` identifies the original M10 target and `dataPath` is that side's
current positional child-list path. Parent-list failures and all non-child
defects retain their existing M10 diagnostic code, parameter envelope and
precedence. The new child code is emitted only where an accepted definition
contains a selected child collection; no child identity or payload is
invented.

Whole-parent confirmation uses recursive reconstruction below. Selecting an
M10 parent item reconciles its child collection structures but leaves the
parent array structure untouched. Selecting a containing static parent array
can reconcile parent structure as well. Multiple selected targets remain one
atomic candidate, with accepted overlap elimination and sharing. For a
definition without child collection templates, both inspection and selection
follow SPEC-013 exactly: existing M10 inputs, diagnostic codes and parameters,
ordering, no-effect/reference behavior, descriptors and results are unchanged.

## Overlap and reconstruction

Every original target is parsed and resolved before eliminating overlap; an
invalid child is never hidden by a valid parent. In addition to SPEC-013
section 6.3, the following dominance rules apply on equal stable lineage:

- a selected parent array dominates all child targets under it;
- a parent item or parent-item object dominates each child collection contained
  in that item or object and all descendants of those collections;
- a child collection dominates all its child items and nodes;
- a child item dominates its child nodes; and
- a child object node dominates its descendant child nodes.

Unrelated parent IDs or child collection paths never dominate each other.
Canonical output uses definition depth-first order, baseline parent-item order,
parent template order, baseline child-item order and child template order.
This order is independent of caller target order. For identity sets introduced
by a whole-collection selection, reconstruction uses current order as below.

The whole-collection rules of SPEC-013 section 9.1 apply recursively at each
selected array, including a child collection reached through a selected parent
item or object: current absence removes the selected branch, current
incompatible data is borrowed exactly, and a valid current array defines
identity set and order. Match by ID only within that concrete list. Matched
items preserve baseline prototype, identity descriptor, unmanaged properties
and unchanged managed references. New items copy only their current identity
and managed projection; their nested collections are reconstructed by the same
rules. Baseline-only items are omitted. Array descriptors, non-index properties,
identity descriptors and materialized-object prototypes retain SPEC-013
sections 8–10 behavior at each level.

A child collection target may change only that child's structure and descendants
inside the matched parent; it preserves parent collection presence, order and
all siblings. A child item target confirms every managed child descendant but
preserves both array structures. A child node confirms only its selected object
or leaf. The addressed baseline identities are never rewritten. An M10 parent
item target confirms all managed descendants, including the structure of its
child collections; it still cannot insert, remove or move the parent itself.
Dirty-equivalent equality is evaluated recursively by local identity sequence
and managed descendants. A semantic no-effect returns the exact baseline root.
Only changed selected branches and their ancestor chains are cloned; untouched
parent and child siblings retain references and descriptors. The application
owns the candidate and must explicitly supply it to `updateExternalState`.

## Child-specific confirmation diagnostic

Existing diagnostics and parameters for original M10 targets and defects are
unchanged. Add `UNCONFIRMABLE_CHILD_SCOPE_TARGET` for a child-target
availability failure, or for invalid identity of a child list transitively
selected by any target. It is an `error` from `runtime`, has no `documentPath`,
fallback `Child scope target cannot be confirmed in baseline.`, and exactly:

```ts
{
  scopeId: string;
  targetIndex: number;
  reason: 'ancestor-incompatible' | 'collection-unavailable' |
    'invalid-identity' | 'item-missing';
  side: 'baseline' | 'current';
  level: 'parent' | 'child';
  collection: ChildCollectionAddress;
  itemId?: string;
  relativePath?: readonly string[];
  presence?: 'missing' | 'incompatible';
  identityReason?: 'sparse-item' | 'non-object-item' | 'missing-identity' |
    'identity-accessor' | 'non-string-identity' | 'blank-identity' |
    'duplicate-identity';
  identityIndex?: number;
  firstIdentityIndex?: number;
  path?: DataPath;
}
```

`collection` is the frozen copied concrete child address. For a transitive
invalid child list, derive its parent ID from the safely inspected unique
parent sequence and its child path from the definition; omit `itemId` and
`relativePath`. For an original child item/node target include its `itemId`;
include `relativePath` only for a child node. Parent and child collection
availability failures include `presence` only for `collection-unavailable`.
`invalid-identity` includes `identityReason` and `identityIndex`; only duplicate
identity includes `firstIdentityIndex`. `item-missing` includes no presence or
identity details. `ancestor-incompatible` includes `path`, the first known
positional incompatible ancestor. Other reasons omit `path`. `level` identifies
the failing parent or child list, or the boundary below which the incompatible
ancestor occurs. For parent-list failure, `dataPath` is the parent collection
path. For child-list failure, it is the current side's positional child-array
path including its resolved parent index. For an incompatible ancestor,
`dataPath` is that ancestor's positional path. All paths and nested parameter
containers are frozen copies; no application item, hostile value, descriptor or
thrown value is retained.

Malformed lineage target envelopes use existing `UNCONFIRMABLE_SCOPE_TARGET`
`invalid-target` without any partial child data, exactly as SPEC-013 section
7.2. A valid envelope with an unmanaged child collection or node also uses
`UNCONFIRMABLE_SCOPE_TARGET` with new reason `child-collection-not-managed` or
`child-node-not-managed`, respectively, plus only `scopeId`, `targetIndex`,
and a frozen `collection` copy; `child-node-not-managed` additionally includes
`itemId` and copied `relativePath`. The same envelope with a node targeting its
identity uses new reason `child-identity-target-not-editable` and those same
node parameters. Their `dataPath` is the copied parent collection path. All
three reasons use the existing code, severity, source and fallback; these are
additive only for child envelopes. For the new helper only, scope exterior diagnostics name `targets` in place of
`paths` in `scopeMember`; all other exterior semantics stay unchanged. Wrapped
static and parent target diagnostics use accepted M10 parameters and
precedence. M10 `identity-target-not-editable` remains unchanged.

## Required conformance

Cover at minimum: same child ID in two parents; all three child targets and
parent-object/parent-item/parent-array dominance; both orders of overlapping
scope targets and an invalid target hidden by an ancestor; moved parents and
children independently in current and baseline; all combinations of missing,
incompatible and duplicate identity at each level and on each side; selected
collection presence and current-only/baseline-only parents and children;
partial target rejection without mutation; accessor and throwing traps; absent,
null and incompatible selected child branches and object materialization;
exact diagnostics, order and frozen safe envelopes; unchanged sibling
references, prototypes and descriptors; valid semantic no-effect; numeric scope
rejection; issue assignment and forced visibility after both moves; and
baseline-only update preserving interaction and validation generation. Include
an end-to-end scoped confirmation followed by application-owned baseline update
and verify an unrelated child remains dirty. Keep all existing M10 and M27
conformance and package consumers green.
