# PLAN-040 — accepted core contract delta

**State:** Accepted bounded PLAN-040 extension after [review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md) passed with zero findings and owner authorization on 10 December 2026. M38 implements PLAN-040 and passed [integration review 366](../reviews/366-plan-040-integration-review.md). Existing accepted behavior remains authoritative outside the explicitly replaced bounded scope. Release and publication require separate authorization.

**Accepted clarification:** The reflection-failure rules added after review
365 passed complete review 365 cycle 4 with zero findings on 10 December 2026.
They refine the bounded extension and are authorized for implementation; they
do not establish implementation completion or authorize publication.

## Declarations and static definition

The existing `CollectionPolicy` interface and every accepted serialized M10
policy remain valid. `CompileFormDefinitionInput.collectionPolicies` becomes
`readonly (CollectionPolicy | ChildCollectionPolicy)[]`:

```ts
export interface ChildCollectionPolicy {
  readonly kind: 'child';
  readonly parentCollectionPath: readonly string[];
  readonly relativePath: readonly string[];
  readonly itemIdentityProperty: string;
}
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
export interface ArrayNodeTemplate extends BaseNodeTemplate {
  readonly kind: 'array';
  readonly identity: ItemIdentityDefinition;
  readonly item: ObjectItemTemplateDefinition;
}
```

`FormNodeTemplate` adds `ArrayNodeTemplate`. It appears only in an M10 parent
item's `children`, directly or through ordinary object templates. Its
`relativePath` is relative to that parent item. Its `item` is the static child
item template. Parent `item.fields` contains only the parent's primitive
leaves; child `item.fields` contains only the child's primitive leaves. Each
projection is depth-first in its own item template, excluding identity and
excluding the entire child collection subtree from the parent projection.
Child item templates cannot contain `ArrayNodeTemplate`.

Parent paths and child collection relative paths are non-empty, dense own-data
arrays of strings. Child node relative paths are dense own-data string arrays;
they may be empty only for a read of the child item or a scope equivalent to
the child item. IDs are non-blank exact strings; policy identity property names use
M10's exact string rules. A child policy's `(parentCollectionPath, relativePath)`
selects one static child array independently of the parent collection value or
cardinality. Each supported parent and child array requires exactly one policy;
child IDs are unique only within one concrete child array. Neither compiler nor
runtime synthesizes IDs. All copied paths, addresses and definitions are deeply
immutable. Stable keys are the JSON serialization of the following tuples:

```text
child array template: ['template', parentCollectionPath, childRelativePath]
child item template node: ['child-template', parentCollectionPath, childRelativePath, nodeRelativePath]
child collection: ['child-collection', parentCollectionPath, parentItemId, childRelativePath]
child item: ['child-item', parentCollectionPath, parentItemId, childRelativePath, childItemId]
child node: ['child-node', parentCollectionPath, parentItemId, childRelativePath, childItemId, nodeRelativePath]
```

Here each path occupies its own tuple element, never a concatenated path.
Existing root, item and item-node keys remain unchanged. Two child IDs may be
equal under different parent IDs. A property whose literal name equals one of
these tags has no special path semantics.

## Compiler and definition validation

The bounded replacement for SPEC-003 sections 3–7 and ADR-005's nested-array
exclusion accepts a homogeneous inline object array inside the parent item only
when it has the child policy above. Child identity and UI rules are exactly the
M10 rules applied to that child item. Ordinary nested objects may occur between
the parent item and the child collection. A third object collection level,
primitive arrays inside any collection item, arrays of arrays, tuples and the
other unpromoted array keywords remain rejected under their existing rules.
Accepted primitive field slices, including nullable string enums, retain their
existing applicability in the child item.

Policy parsing first uses own descriptors. A policy with an own `path` member
is parsed as the existing M10 shape, even if it has extra members, preserving
M10's ignored-extra-members rule. A policy without `path` and with own data
`kind: 'child'` is parsed as child; all other envelopes follow the existing M10
parser and diagnostics. Child members are inspected in order `kind`,
`parentCollectionPath`, `relativePath`, `itemIdentityProperty`. A present child
kind therefore selects the child parser even if other child members are
malformed; no child operation or action uses this policy dispatch rule.
Duplicate child policies compare the two path arrays structurally, not a
concatenation. Root and child policies cannot collide. The first structurally
invalid policy blocks traversal, as in M10; unused policies follow traversal in
original policy-index order. Parent and child identity properties remain
read-only and excluded from their own editable item projections. Child policy
use does not require the presence of any runtime parent item.

The existing `INVALID_COLLECTION_POLICY` exterior envelope is extended with
`member` values `parentCollectionPath` and `relativePath`, with expected values
respectively `non-empty string-only path` and `non-empty string-only relative
path`. Missing/accessor members use the existing `member-missing` and
`member-accessor` reasons; invalid child paths use `invalid-path`.
A duplicate child pair uses `duplicate-array-path`, `firstPolicyIndex` and no
`actualType`. All other envelope, safe-value and ordering rules remain M10.
For a missing or unused child policy the existing code is used with parameters
`{ parentCollectionPath, relativePath }` and, for unused, `policyIndex`; both
paths are immutable copies. A child schema diagnostic uses the parent absolute
path as `dataPath` and `parameters.templatePath` for the path to the child
array. A diagnostic within its item additionally carries immutable
`parameters.childTemplatePath`, relative to the child item; `[]` denotes that
item root. Schema/UI document paths stay exact. Identity semantic errors retain
M10 codes and closed reasons at the child array with the same two template
locators. A rejected third collection uses `UNSUPPORTED_FIELD_TYPE` with
`reason: 'nested-array-not-supported'` and both locators, and does not inspect
its items.

Manual definition validation visits root nodes depth-first, validates each
parent array and its item children in order, and validates a child array and its
item before the next sibling. A child array validates its base, identity,
item, child item children and child field projection with the same M10 rules.
It rejects malformed identity, identity overlap, invalid or inconsistent
projection, cyclic/reused templates and duplicate paths using the existing
M10 reasons. The locator includes `path` for the parent absolute collection,
`templateIndexPath` and `relativePath` for the child collection, and
`childTemplateIndexPath` and `childRelativePath` when the defect is in the
child item. The last two members are frozen copies. A third array returns
`nested-array-template` with both locator levels. Validation must not recurse
unboundedly or invoke accessors. `applyFormOperation` uses the existing
`INVALID_FORM_DEFINITION` envelope, runtime creation the existing
`INVALID_RUNTIME_OPTIONS` definition envelope; both stop data traversal after
a definition error.

### Accepted clarification: reflection failures

This amendment passed review 365 cycle 4. When reflection
throws while validating a manual definition, stop at the first failing
container in the prescribed depth-first order. The definition defect is exactly
`{ reason: 'inspection-failed' }` plus only locators already established from
own data: `nodeIndexPath`, `templateIndexPath`, `childTemplateIndexPath`,
`path`, `relativePath`, `childRelativePath`, `fieldIndex`, and
`presentationIndexPath`, as applicable. Include an index once its enclosing
array index is known, but never invent a descendant index, path or location.
Every locator is a frozen detached copy; omit an incomplete path entirely.
Do not add `member`, `expected`, `actualType`, `actualValue`, the thrown value
or exception text to this defect. `applyFormOperation` and both baseline
confirmation helpers expose it in their existing `INVALID_FORM_DEFINITION`
error/runtime envelope, fallback `Form definition is invalid.`; operation
`dataPath` follows its existing already-validated operation path, confirmation
has no `dataPath`, and neither has `documentPath`. Runtime creation uses
`INVALID_RUNTIME_OPTIONS` error/runtime, fallback `Runtime option "definition"
is invalid.`, parameters exactly `{ member: 'definition', expected: 'valid
collection FormDefinition', reason: 'invalid-value', definitionReason:
'inspection-failed', ...safeLocators }`; no `actualType`, `actualValue`,
`definitionActualType` or `definitionActualValue` is added. No data or scope
traversal follows the first definition failure. Existing operation root and
shape checks precede definition inspection; confirmation checks definition
before baseline, current and scope; creation validates options in existing
order. The safe locators use the same unprefixed names in all three envelopes.

For `collectionPolicies`, a thrown reflection operation or a thrown safe type
description of an invalid value is `INVALID_COLLECTION_POLICY` with
severity `error`, source `schema`, fallback `Collection policy configuration
is invalid.`, no `dataPath` or `documentPath`, and parameters exactly
`{ reason: 'inspection-failed', member, expected, policyIndex? }`. The
container member and expectation are: `collectionPolicies` / `array` for the
outer list; `policy` / `collection policy object` for an indexed policy
(including the index descriptor and dispatch); M10 `path` /
`non-empty string-only path`; `parentCollectionPath` /
`non-empty string-only path`, `relativePath` / `non-empty string-only relative
path`, and `itemIdentityProperty` / `string` for those members and their
path-array length or indices. Include `policyIndex` exactly when the indexed
policy is being inspected, including an index descriptor failure; omit it for
outer list inspection. An unsafe attempt to describe an invalid value uses the
member and expectation of the attempted validation, not a guessed inner
container. Omit `actualType`, actual value and thrown value. Inspect policies
in input order, dispatch by own `path` before `kind`, then inspect child
members in the declared order; stop at the first failure and do not traverse
schema or later policies. A trap before child dispatch is known follows this
same exterior policy contract. For an own M10 `path`, validate that path
first, including its length and indices, and never inspect `kind` or other
ignored extra members even when `path` fails or its value is revoked.

If a proxy is revoked or otherwise throws during `Array.isArray`, prototype
inspection, own-descriptor access, or safe type/value description, treat that
throw as `inspection-failed` at the current inspection boundary. Do not retry,
inspect it to produce an `actualType`, retain it, or replace the failure with a
misleading ordinary `invalid-value`. This applies to child operation/runtime
argument diagnostics above, policy, definition and lineage scope/confirmation
as specified in their respective sections. Earlier independently established
diagnostics retain their stated order; only already safe immutable copies may
be included. Existing M10-only envelopes remain unchanged.

Required tests: for each `applyFormOperation`, runtime creation, and both
confirmation helpers, throw from definition root, nodes array/index, ancestor
object children, parent item, child template children/fields and presentation;
assert the exact code, fallback, reason and only the locators available at that
boundary, frozen copies, no unsafe actual data, and no later data/scope reads.
Combine root/shape failure with a throwing definition for operation precedence,
and a throwing definition with throwing baseline/current/scope for confirmation
precedence. For policy list, indexed envelope, each child member and path
length/index, assert the exact above envelope, index, stop order and absence of
schema traversal. Repeat invalid-value cases with revoked proxies including
value description; assert no escaped exception, no retry and no unsafe values.
Include M10 policy `path` length/index and revoked-path failures, asserting
`member: 'path'`, `expected: 'non-empty string-only path'`, first-failure
order and zero access to extra `kind` or other extras; retain unchanged legacy
diagnostics for nonthrowing M10 inputs.

## Operation forms and public intentions

Existing operation discriminants and serialized shapes are unchanged. Nested
operations use five separate discriminants, so a malformed child target cannot
become a root operation. Shared `metadata`, `source`, `expected`, `item`, and
`placement` retain exactly their M10 semantics:

```ts
export interface SetChildItemValueOperation {
  readonly type: 'set-child-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildNodeAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly expected: OperationExpectation;
  readonly value: unknown;
  readonly source: 'user';
}
export interface RemoveChildItemValueOperation {
  readonly type: 'remove-child-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildNodeAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly expected: { readonly kind: 'value'; readonly value: unknown };
  readonly source: 'user';
}
export interface InsertChildItemOperation {
  readonly type: 'insert-child-item';
  readonly metadata: FormOperationMetadata;
  readonly collection: ChildCollectionAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly itemId: string;
  readonly item: unknown;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}
export interface RemoveChildItemOperation {
  readonly type: 'remove-child-item';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildItemAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly source: 'user';
}
export interface MoveChildItemOperation {
  readonly type: 'move-child-item';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildItemAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}
```

`FormOperation` adds these variants. Schema-neutral `applyOperation` uses both
identity property names from the operation. `applyFormOperation` validates the
whole definition and then verifies both names against the parent and child
static definitions and the managed leaf before it inspects data. A mismatch
fails, never selects another identity property. Runtime request methods derive
both properties from the definition and emit at most one immutable operation;
they do not accept those properties from the caller.

Add these separately named methods to `FormRuntime`; the M10 methods and
their permissive treatment of extra address members remain unchanged:

```ts
getChildCollectionSnapshot(address: ChildCollectionAddress): ChildArrayRuntimeSnapshot | undefined;
getChildItemSnapshot(address: ChildItemAddress): ChildItemRuntimeSnapshot | undefined;
getChildNodeSnapshot(address: ChildNodeAddress): RuntimeTreeSnapshot | undefined;
requestSetChildItemValue(target: ChildNodeAddress, value: unknown): RuntimeActionResult;
requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult;
requestInsertChildItem(collection: ChildCollectionAddress, itemId: string, item: unknown, placement: CollectionPlacement): RuntimeActionResult;
requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult;
requestMoveChildItem(target: ChildItemAddress, placement: CollectionPlacement): RuntimeActionResult;
focusChild(target: ChildNodeAddress): RuntimeActionResult;
blurChild(target: ChildNodeAddress): RuntimeActionResult;
```

An empty `ChildNodeAddress.relativePath` is permitted for a read or a lineage
scope and resolves the child item; mutation and interaction require a non-empty
managed primitive leaf. The separately named action determines the address parser. A
malformed child address cannot fall back to an M10 action, regardless of extra
members. Conversely an existing M10 call remains M10 even if its address has
extra child-like members.

## Resolution and atomicity

After shape and definition checks, resolution scans the parent collection in
ascending index order using M10 descriptor and identity rules. The parent ID
must resolve exactly once. It then traverses own ordinary-object properties
along the child relative path without invoking accessors, scans the concrete
child array in ascending index order, resolves child ID and anchor, checks the
leaf expectation, and checks the value. Identity-invalid parent blocks all its
children; identity-invalid child blocks only that concrete child array. A child
ID may repeat in another parent. A changed parent or child position is not
stale. A removed parent, missing target, duplicate/invalid identity, missing
anchor or changed expected leaf is rejected against the exact unchanged input
root. Reuse of an ID after removal follows M10's application-owned identity
lifetime: the host must expire outstanding intentions when it recycles an ID.

`start`/`end` insertion may materialize a missing child array and missing
ordinary object ancestors _inside an existing, addressable parent item_.
Neither insertion nor any other child operation creates a missing parent item
or root parent collection. A before/after anchor must exist in the same child
array. Remove/move never cross parents; self-anchor is invalid; already
satisfied movement is successful no-effect. Successful application clones only
the root object ancestor chain, parent array, selected parent item, child
ancestor chain and child array, and the selected child path as required. All
unaffected descriptors, siblings, opaque metadata and item references follow
M10 rules. Insert retains the application's exact opaque item reference.
Failure and no-effect return the exact original root. No operation changes the
baseline or mutates controlled values.

## Nested diagnostic envelope and precedence

Existing M10 diagnostics and precedence are unchanged for M10 operations.
Both `applyOperation` and `applyFormOperation` first validate the current root
as an ordinary data object, and then independently inspect the outer operation
and its variant shape. A non-ordinary root produces exactly
`INVALID_OPERATION_TARGET` with severity `error`, source `runtime`, no
`dataPath` or `documentPath`, parameters `{ actualType }` using the existing
safe type vocabulary, and fallback `Operation target must be an ordinary
object.`. This diagnostic precedes all operation shape diagnostics. A root
failure does not suppress independently inspectable shape diagnostics; return
all such diagnostics in their specified order with the exact input root and
`changed: false`. If either root or operation shape fails, neither helper
inspects the definition, managed membership or data descendants. For the five
distinct child discriminants, validate outer operation metadata and source under
the existing `INVALID_OPERATION` contract before child variant members. The operation
discriminant, not address contents, selects the parser. Each object below is
an ordinary object inspected with own descriptors; extra members are ignored.
Read the following members in exactly this order, depth-first; a missing,
accessor or non-object envelope stops only that envelope's descendants, then
inspection continues with independent subsequent siblings:

1. `target` for leaf/remove/move or `collection` for insert, then its `kind`.
2. For a node target, `target.item`, then `target.item.kind`; for an item
   target use the already selected target. In that item inspect `collection`,
   then its `kind`. For insert the already selected collection is used.
3. Within the collection inspect `parentCollectionPath`, `parentItemId`, then
   `relativePath`. Continue at the item with `itemId`, then for a node at the
   node with `relativePath`.
4. Inspect `parentIdentityProperty`, `identityProperty`; then leaf `expected`
   and (set only) `value`, insert `itemId` and `item`, or no further members
   for remove; finally inspect placement for insert/move, `placement.kind`,
   and conditional `placement.itemId` for before/after.

A path is copied by checking its container and own dense elements in index
order; a missing or accessor element stops that path branch and reports the
indexed member. Placement envelope failure stops its children. The expectation
branch retains the exact existing `INVALID_OPERATION` checks and precedence.
No state or definition is inspected after any shape error. For runtime methods,
the same traversal applies starting at the named first argument (`target` or
`collection`), followed by the remaining arguments in signature order; the
runtime supplies identity properties and does not parse them from arguments.
Read methods return `undefined` for malformed addresses without diagnostics or
fallback.

A reflection operation on a caller-owned child envelope or path can itself
throw (for example `getPrototypeOf` or `getOwnPropertyDescriptor` on a proxy).
Catch it at that inspection boundary and treat it as a shape failure, never as
an exception escaping the API. Emit the applicable child diagnostic below with
`reason: 'inspection-failed'`. `member` identifies the **container whose
reflection threw**, not an unread member or guessed index: `operation` for the
outer child operation envelope after its child discriminant was safely established, `target`, `target.item`, `collection`,
`target.collection`, `target.item.collection`, `placement`, or the full dotted
path member when the failed container is a path array (for example
`target.item.collection.parentCollectionPath` or `target.relativePath`). For
runtime methods the first container is the named argument, `target` or
`collection`; nested members use the same dotted convention. `expected` is
the existing table expectation for that container, including the path's
non-empty requirement for actions; the outer operation container uses `child
operation envelope`. Never include `actualType`, the thrown value, exception
text, or a caller-owned value in this diagnostic.

When reflection succeeds but describing an invalid member value throws, the
failure is attributed instead to the full dotted `member` whose value was
being validated, with that member's normal `expected`. For example a revoked
`target.item.collection.parentItemId` reports that complete member and
`non-blank string`; a revoked invalid element at
`target.item.collection.relativePath.1` reports that indexed member and
`non-empty string-only relative path`. This includes positional runtime
arguments: a revoked invalid `itemId` or `placement` reports respectively
`itemId` / `non-blank string` or `placement` / `collection placement`. Never
report their enclosing container merely because safe description failed, and
never include `actualType` or retry the description.

Attempt containers and members in the stated depth-first order. On a thrown
reflection operation, emit one `inspection-failed` diagnostic at that point,
stop inspecting that container and its descendants, and continue only later
independent siblings whose containing envelopes were already safely inspected.
Never retry the failed reflection or fall back to another address parser. The
ordinary-root diagnostic, when present, stays first; outer metadata diagnostics
that are independently inspectable retain their existing contract and order.
Do not inspect definition or controlled descendants after any shape failure.
A diagnostic carries `dataPath` only when the complete parent collection path
was already safely copied before the failure; otherwise it has no `dataPath`.
Read-only child lookups return `undefined` on the same reflection failure,
without diagnostic, exception, or fallback.

This rule does not introduce child-operation diagnostics for other surfaces:
raw wizard presentation reflection failures retain `INVALID_UI_PRESENTATION`
and the existing atomic fallback, while manual definition failures retain the
existing invalid-definition envelope and its established precedence.

Nested shape and managed-definition mismatches use
`INVALID_CHILD_COLLECTION_OPERATION` (`error`/`runtime`, no document path,
fallback `Child collection operation is invalid.`) with exactly
`{ operationType, member, expected, reason, actualType? }`. `operationType` is
one of the five child discriminants; `member` is its exact dotted member path.
For runtime arguments the code is `INVALID_CHILD_COLLECTION_RUNTIME_TARGET`,
`operationType` is replaced by `action`, and the fallback is `Child collection
runtime target is invalid.`. Both codes are severity `error`, source `runtime`,
with no `documentPath`. The mapping is closed:

| Member or condition                                                                        | `expected`                            | `reason`                                       |
| ------------------------------------------------------------------------------------------ | ------------------------------------- | ---------------------------------------------- |
| child collection envelope (`collection`, `target.collection`, or `target.item.collection`) | `child collection address`            | missing-member, accessor-member, invalid-value |
| child item envelope (`target` for item, `target.item` for node)                            | `child item address`                  | missing-member, accessor-member, invalid-value |
| child node envelope (`target` for leaf/focus)                                              | `child node address`                  | missing-member, accessor-member, invalid-value |
| collection `kind`                                                                          | `child-collection`                    | missing-member, accessor-member, invalid-value |
| item `kind`                                                                                | `child-item`                          | missing-member, accessor-member, invalid-value |
| node `kind`                                                                                | `child-node`                          | missing-member, accessor-member, invalid-value |
| `parentCollectionPath`, including indexed element                                          | `non-empty string-only path`          | missing-member, accessor-member, invalid-value |
| collection `relativePath`, including indexed element                                       | `non-empty string-only relative path` | missing-member, accessor-member, invalid-value |
| node `relativePath`, including indexed element, for action/operation                       | `non-empty string-only relative path` | missing-member, accessor-member, invalid-value |
| `parentItemId`, `itemId`, or placement anchor `itemId`                                     | `non-blank string`                    | missing-member, accessor-member, invalid-value |
| operation `parentIdentityProperty` or `identityProperty`                                   | `string`                              | missing-member, accessor-member, invalid-value |
| operation `value` or insert `item`                                                         | `own data property`                   | missing-member, accessor-member                |
| `placement` or its `kind`                                                                  | `collection placement`                | missing-member, accessor-member, invalid-value |
| definition identity mismatch at either identity property                                   | `definition identity property`        | identity-property-mismatch (operation only)    |
| leaf resolves to identity property                                                         | `editable template leaf`              | identity-target-not-editable (operation only)  |
| runtime unmanaged node                                                                     | `managed primitive leaf`              | node-not-managed                               |
| runtime managed non-leaf node                                                              | `managed primitive leaf`              | non-leaf-target                                |
| reflection throws while inspecting a child envelope or path                                | expectation of that container         | inspection-failed                              |
| move anchor equals moved child ID                                                          | `different anchor item`               | self-anchor                                    |

For `invalid-value`, `actualType` is present when safe description succeeds and uses the existing safe type
vocabulary; if description throws, use `inspection-failed` as specified above; for every other reason it is absent. Missing dense path indices use
`missing-member`; accessor indices use `accessor-member`; a non-string index
uses `invalid-value` with the indexed dotted member. Value and item compatibility
are checked after shape as in M10; their shape accepts any own data value.
Runtime's `value`, `item`, `itemId` and `placement` are positional arguments;
a missing argument is `invalid-value` when its required type is not met, and
an explicitly supplied `undefined` opaque value/item is handled by M10 value
compatibility. Runtime unmanaged/non-leaf checks apply after the complete
address is copied. `member` for these checks is `target.relativePath`; mismatch
uses the respective identity member and self-anchor uses `placement.itemId`.

Before the complete parent path is copied, no `dataPath` is emitted. After it
is copied, every shape or managed-definition diagnostic uses that absolute
parent path as `dataPath`, irrespective of current data availability. Copied
paths and diagnostic parameters are frozen and never retain caller objects or
values. Expectation shape errors retain M10's independent exact envelope.

After both root and shape validation succeed, the order is complete definition
validation (form-aware helper), managed parent and child membership and both identity-property
matches, parent ancestor/presence and identity scan, parent selection, child
ancestor/presence and identity scan, target/anchor resolution, expectation,
value compatibility, effect. Each dependent failure stops later stages.
Managed membership failures use `COLLECTION_PATH_NOT_MANAGED` with existing
parameters plus immutable `childRelativePath`; child leaf operations also carry
`relativePath`. Resolved terminal expectation mismatch retains `STALE_OPERATION`
and its accepted parameters at the current positional leaf path.

Failures at either identity level use `STALE_CHILD_COLLECTION_OPERATION`
(`error`/`runtime`, no document path, fallback `Child collection operation
target is stale.`) with `{ operationType, level, reason, itemId,
anchorItemId? }`. `level` is `parent` or `child`; `reason` is
`collection-missing`, `item-not-found`, `anchor-not-found`,
`item-id-already-exists`, `duplicate-identity` or `invalid-identity`;
`anchorItemId` appears only for `anchor-not-found`. Parent failures use the
parent ID as `itemId`; child failures use the requested child ID. The path is
the current parent collection path for parent failures and the current
positional child collection path once the parent is resolved. No untrusted
item or identity value is retained. Incompatible collection/item/leaf values
reuse `INCOMPATIBLE_COLLECTION_OPERATION_VALUE` with its existing parameters,
using the current positional path where resolved; incompatible/accessor object
ancestors reuse the existing ancestor/property diagnostics and first offending
positional prefix. `applyOperation` and `applyFormOperation` use identical
data resolution and failure atomicity.

Runtime availability uses `UNADDRESSABLE_CHILD_COLLECTION` with exactly
`{ action, level, reason, blockingPath? }`, severity `error`, source `runtime`,
no `documentPath`, and fallback `Child collection is not addressable.`. The
seven `action` values are the separately named child request/focus methods.
Both levels use the following applicability matrix, in resolution order; the
first applicable condition wins. A parent-level failure uses the parent
collection absolute path as `dataPath`. A child-level failure uses the current
positional child collection path after resolving the parent. `blockingPath`
exists only for `incompatible-ancestor` and is its first offending current
positional prefix. All paths are immutable copies.

| Level and reason                                                                                                 | Applicable actions                                     |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| parent `collection-not-managed`                                                                                  | all seven                                              |
| parent `collection-missing`, `incompatible-ancestor`, `incompatible-array`, `invalid-identity`, `item-not-found` | all seven                                              |
| child `collection-not-managed`                                                                                   | all seven                                              |
| child `incompatible-ancestor`, `incompatible-array`, `invalid-identity`                                          | all seven                                              |
| child `collection-missing`                                                                                       | all except insert with start/end                       |
| child `item-not-found`                                                                                           | set, remove value, remove item, move item, focus, blur |
| child `anchor-not-found`                                                                                         | insert or move with before/after                       |
| child `item-id-already-exists`                                                                                   | insert                                                 |

Unmanaged child primitive leaves and non-leaf targets instead use the argument
diagnostics above. The child `incompatible-ancestor` refers to an ancestor
between the resolved parent item and the child array; an incompatible object
inside a resolved child item uses the existing
`INCOMPATIBLE_RUNTIME_ANCESTOR` at the current positional blocking path.
Only insert with start/end may materialize a missing child array under an
existing addressable parent. Each failed action emits no operation. Runtime
argument validation precedes controlled-state inspection; no malformed child
address is retried as an M10 address or positional path.

## Contract review outcome

[Review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md)
reviewed the earlier version of this delta with baseline, validation, projection
and inventory. The reflection-failure clarification passed complete review 365 cycle 4
with zero findings. [Core review 361](../reviews/361-plan-040-core-implementation-review.md) records implementation conformance.

## Required precedence tests

For each of `applyOperation` and `applyFormOperation`, use an array root and a
recognized `set-child-item-value` with valid metadata/source but missing
`target`. Assert unchanged exact root, `changed: false`, and diagnostics in
order: `INVALID_OPERATION_TARGET` with `{ actualType: 'array' }`, followed by
`INVALID_CHILD_COLLECTION_OPERATION` with `member: 'target'`,
`expected: 'child node address'`, `reason: 'missing-member'`; neither has a
document path or data path. Repeat with a valid operation shape and invalid
root and assert only the root diagnostic. Repeat with an ordinary root and the
malformed child operation and assert only its shape diagnostic. In the
form-aware cases supply a definition proxy with an instrumented own-property
descriptor trap, and assert that the trap is never called and no definition
diagnostic appears when root or shape fails. Finally, use an ordinary root and valid child operation with an
invalid definition to establish that definition diagnostics occur after both
independent exterior checks. Also cover invalid outer metadata alongside the
invalid root, asserting the root diagnostic first and the existing exact
`INVALID_OPERATION` metadata diagnostic thereafter.

## Required reflection-failure tests

For each operation helper and each child runtime action, use throwing proxy
traps at the outer envelope (after safely reading its child discriminant),
nested item and collection envelopes, placement,
path array `length` and an indexed path descriptor. Assert exact code, fallback,
`action` or `operationType`, container `member`, applicable `expected` and
`inspection-failed`; assert absence of `actualType`, thrown data and
`documentPath`. Test a failure before a complete parent path and one after it:
only the latter carries the frozen copied parent `dataPath`. Combine a bad root
with an independently inspectable child trap to prove root-first ordering, and
combine a failed nested envelope with later safe siblings to prove traversal
order and branch-local stopping. Assert no second trap invocation, no
managed-definition or value inspection after shape failure, exact original
root and `changed: false` for operations, and no emitted runtime operation.
Exercise `getChildCollectionSnapshot`, `getChildItemSnapshot` and
`getChildNodeSnapshot` with throwing envelope and path traps; each returns
`undefined` without throwing or positional/M10 fallback. Repeat raw wizard and
manual definition trap cases to check their existing diagnostic envelope and
wizard's atomic fallback, including absence of the thrown value. Exercise a
revoked invalid nested `parentItemId` and a revoked invalid relative-path
element; assert their exact full dotted members and expectations. Also
exercise revoked positional `itemId` and `placement`, assert their exact
argument members and expectations, absent `actualType`, no retry, and retain
legacy M10 extra-member cases and its existing diagnostics unchanged.
