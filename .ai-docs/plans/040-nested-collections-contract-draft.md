# PLAN-040 — working contract draft

**State:** Superseded exploratory draft. The accepted [core](./040-core-delta.md), [projection](./040-projection-delta.md), [baseline/scopes](./040-baseline-scope-delta.md) and [Public inventory](./040-public-inventory-delta.md) deltas govern PLAN-040 after review 360 cycle 5. This historical draft has no normative authority.

## Boundary

One object collection template may contain one further homogeneous inline
object collection through ordinary object properties. The child has a required,
application-owned string identity, unique within its concrete parent list.
Multiple child collections per parent template are permitted. Arrays in child
item templates, primitive lists in item templates, arrays of arrays, tuples,
recursion and moving an item between parents remain outside this proposal.
Other accepted leaf and template restrictions still apply.

## Candidate public address shapes

Existing M10 shapes remain unchanged. The following candidate shapes use an
explicit discriminator and separate path segments, so a literal property name
cannot masquerade as a collection boundary:

```ts
interface ChildCollectionPolicy {
  readonly kind: 'child';
  readonly parentCollectionPath: readonly string[];
  readonly relativePath: readonly string[];
  readonly itemIdentityProperty: string;
}
interface ChildCollectionAddress {
  readonly kind: 'child-collection';
  readonly parentCollectionPath: readonly string[];
  readonly parentItemId: string;
  readonly relativePath: readonly string[];
}
interface ChildItemAddress {
  readonly kind: 'child-item';
  readonly collection: ChildCollectionAddress;
  readonly itemId: string;
}
interface ChildNodeAddress {
  readonly kind: 'child-node';
  readonly item: ChildItemAddress;
  readonly relativePath: readonly string[];
}
```

All paths are non-empty, dense string-only paths. IDs are non-blank exact
strings with M10 identity lifetime and descriptor safety. Child policy paths
identify a static parent template, not an instance, and are independent of
whether any parent currently exists. A nested discriminator is never interpreted
as an M10 target on malformed input. Candidate APIs must accommodate child
collection, item and node addresses in reads, actions and scopes; insertion
requires a child collection address. Exact signatures, operation envelopes and
diagnostic inspection order remain to be specified and reviewed.

## Identity and confirmation

Both levels resolve by identity against the latest root; indexes are only
observations. The helper must inspect the parent identity sequence, select the
parent, then inspect the child identity sequence and select the child or anchor.
Failure retains the exact input root. A leaf expectation is checked after both
identities resolve. A parent or child reorder cannot redirect an intention.
For schema-neutral operation application, an operation must carry both
identity property names; form-aware application verifies both against the
normalized definition before inspecting data.

For partial baseline confirmation, a child collection target owns that list's
presence, order and managed descendants, but does not change parent collection
structure. A parent item target owns its managed descendants, including child
collection structure. A child item or leaf target preserves both lists' presence
and order, requires both ancestor identities in both roots, and confirms only
the selected managed projection. Whole parent collection confirmation follows
SPEC-013 matching rules recursively. Identity-invalid selected branches fail
atomically; no partial target materializes a missing parent item. Descriptor,
materialization and diagnostic details still require declaration-ready rules
against SPEC-013 and ADR-030.

## Candidate stable keys

Use JSON serialization of structurally distinct tagged tuples; retain M10 keys
unchanged. Candidate child keys are:

```ts
const collectionKey = JSON.stringify([
  'child-collection',
  parentCollectionPath,
  parentItemId,
  relativePath,
]);
const itemKey = JSON.stringify([
  'child-item',
  parentCollectionPath,
  parentItemId,
  relativePath,
  childItemId,
]);
const nodeKey = JSON.stringify([
  'child-node',
  parentCollectionPath,
  parentItemId,
  relativePath,
  childItemId,
  leafRelativePath,
]);
```

The definition template key must likewise contain separately tagged parent and
child paths. DOM identities derive from these stable keys under the existing
collision-safe encoding. Reordering either level preserves logical ownership;
positional snapshot paths and issue paths follow the current root. The exact
snapshot and template shapes and reconciliation rules remain to be specified.

## Remaining gate work

- Define exact policy parser, normalized definition, snapshot, operation and
  runtime declarations, including text resolver and adapter surfaces.
- Close every diagnostic envelope, precedence, inspection order and failure
  path for compilation, manual definitions, operations, runtime and baseline.
- Define recursive validation mapping, scopes, visibility, dirty comparison,
  structural sharing, accessibility and focus for both collection levels.
- Resolve the bounded replacements in SPEC-003, ADR-015, ADR-005, SPEC-013,
  ADR-030, D-006 and the Public API inventory, including React and Standard.
- Amend PLAN-040 with declaration-ready tasks and fixtures. Repeat the complete
  applicable independent review until a full pass has zero findings. Only then
  may the authorized implementation proceed.
