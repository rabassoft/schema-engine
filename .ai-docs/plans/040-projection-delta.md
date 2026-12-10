# PLAN-040 — accepted projection and snapshot delta

**State:** Accepted bounded PLAN-040 extension after [review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md) passed with zero findings and owner authorization on 10 December 2026. M38 implements PLAN-040 and passed [integration review 366](../reviews/366-plan-040-integration-review.md). Existing accepted behavior remains authoritative outside the explicitly replaced bounded scope. Release and publication require separate authorization.

## Snapshot shape and identity

The existing M10 `ArrayRuntimeSnapshot` and `ItemRuntimeSnapshot` retain their
members, meanings and serialized shapes. Add these Public shapes:

```ts
export interface ChildArrayRuntimeSnapshot {
  readonly nodeKind: 'child-array';
  readonly key: string;
  readonly address: ChildCollectionAddress;
  readonly path: DataPath;
  readonly presence: ArrayPresence;
  readonly identityState: CollectionIdentityState;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly items: readonly ChildItemRuntimeSnapshot[];
}
export interface ChildItemRuntimeSnapshot {
  readonly nodeKind: 'child-item';
  readonly key: string;
  readonly address: ChildItemAddress;
  readonly index: number;
  readonly dataPath: DataPath;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly children: readonly NodeRuntimeSnapshot[];
  readonly fields: readonly FieldRuntimeSnapshot[];
}
```

`NodeRuntimeSnapshot` adds `ChildArrayRuntimeSnapshot`; `RuntimeTreeSnapshot`
adds `ChildItemRuntimeSnapshot`. Distinct `nodeKind` values permit exhaustive
TypeScript narrowing without relying on optional or extra object properties;
existing `array` and `item` values retain their exact M10 meanings. A child collection instance appears at its exact array-template
position in the enclosing parent item's children, including when missing or
incompatible. Child items exist only when their parent item is addressable and
that child list is present and identity-valid. A child item `children` is the
projection of its static item template. `fields` recursively walks its own
managed leaf descendants in template order. Parent item `fields` and the form's
dynamic `fields` also include child leaves in depth-first template order and
current item order, sharing the exact same leaf references as the trees. The
static parent item template's `fields` contains only its own leaves; the child
item template owns its own `fields`. This preserves M10 projections when no
child collection is declared.

For parent array path `P`, parent ID `p`, child relative path `C`, child ID
`c`, and child-item relative node path `L`, the exact opaque keys are:

```ts
childCollectionKey = JSON.stringify(['child-collection', P, p, C]);
childItemKey = JSON.stringify(['child-item', P, p, C, c]);
childNodeKey = JSON.stringify(['child-node', P, p, C, c, L]);
```

`L` is non-empty for a node; it is relative to the child item, never a
concatenation with `C`. Existing root, template and M10 instance keys remain
unchanged. All emitted keys, addresses, paths, snapshots, arrays and nested
wrappers are frozen under the existing immutable snapshot contract. Child
collection and item definitions are the exact static `ArrayNodeTemplate` and
its `item` references; child leaf definitions are exact child `FieldTemplate`
references. Two parents can therefore contain the same child ID without shared
keys, interaction, views or text caches.

At current parent index `i` and child index `j`, the child collection path is
`[...P, i, ...C]`, child item `dataPath` is `[...P, i, ...C, j]`, and a child
node path is `[...P, i, ...C, j, ...L]`. `getNodeSnapshot` accepts these paths
only as positional reads. Separate stable reads `getChildCollectionSnapshot`, `getChildItemSnapshot`, and
`getChildNodeSnapshot` accept `ChildCollectionAddress`, `ChildItemAddress`, and
`ChildNodeAddress` respectively; malformed, unknown, removed, unavailable or
ambiguous lineages return `undefined` without effect. Existing reads retain
M10 behavior. Child node address with empty `relativePath` resolves the child item; a non-empty
path resolves its exact descendant. Child collection address resolves the array,
and child item address resolves the item. Child node actions require a non-empty
relative path. No address is converted to a numeric intention.

Reconciliation matches each parent by ID and then each child by ID within that
parent only. A parent or child move retains logical keys, focus, touched state,
field ownership, and renderer buffers. A snapshot wrapper is rebuilt whenever
its observable path, index, children, fields or aggregate changes; otherwise
its reference is retained. An unchanged sibling at an unchanged position
retains its snapshot reference. Removal, identity replacement, or invalid
identity clears the affected subtree's interaction and releases its views;
invalid child identity affects only that concrete child collection, not a
same-ID child in another parent. Parent invalidity suppresses all descendant
instances. Baseline-only updates do not alter interaction. Focus remains unique
across the entire runtime.

## Presence, dirty, validation and scopes

Each concrete child array uses the existing `ArrayPresence` and
`CollectionIdentityState` semantics at its current positional path. Scan the
complete parent identity sequence before descending. For each valid parent in
current order, scan a child identity sequence before its managed child
properties. Invalid child identity emits existing
`INVALID_COLLECTION_IDENTITY` with unchanged safe parameters and that concrete
child array's current positional `dataPath`, and suppresses only that child
subtree; parent invalidity suppresses all its descendants. Accessors are never
invoked. Managed-tree validation visits value before baseline, definition
pre-order, parent index ascending, parent template pre-order, then child index
ascending and child template pre-order. The first managed accessor rejects the
whole external update atomically, before validator invocation, using the
existing member and positional-path diagnostic contract.

Dirty comparison applies M10 recursively: match parent IDs, then child IDs
within each matched parent; compare each collection's presence and identity
order and each matched managed descendant. Child list insertion, deletion and
reorder dirty belongs to that child array, propagating aggregates to parent and
root; unmanaged properties do not dirty. If either side's array is incompatible
or identity-invalid, that array owns dirty through M10 presence and `Object.is`
reference comparison; unavailable descendants are clean. A parent absent on one
side is structural dirty at the parent array, without falsely assigning dirty
to its unavailable descendants. Partial baseline confirmation follows the
separate PLAN-040 baseline delta.

The validator receives the unchanged original schema and complete current
controlled root once per relevant update. Issue paths remain positional and
are processed in validator order. Resolve each path against the current tree:

1. An issue exactly at an array belongs to that array; one at a valid current
   index belongs to that item. Identity-property issues belong to the item.
2. Descend into managed objects and child arrays only while every preceding
   identity sequence is valid and each positional index exists. A child array
   path, child index and descendant follow the same ownership rule as M10.
3. An out-of-range index, unknown property or incompatible/missing descendant
   attaches to the deepest existing managed ancestor. If a parent identity is
   invalid, issues below it attach to that parent array. If a child identity is
   invalid, issues below it attach to that child array. Independent branches
   continue. Issue `path` itself is never rewritten or synthesized.

The separate `LineageFormScope` entry point accepts explicitly discriminated
child collection, child item and child node targets alongside the scope targets
specified by the companion baseline delta. A child collection selects that
concrete array and current subtree; a child item selects one lineage; a child
node selects its exact managed descendant, or the item when its `relativePath`
is empty. Parent item and enclosing parent array scopes transitively include
child arrays. Numeric paths remain invalid scope and interaction targets.
`getLineageValidationSnapshot`, `showLineageValidationErrors`, and
`resetLineageTouched` use that separate scope; `hideValidationErrors` shares
the scope ID namespace. Existing `FormScope` and methods retain M10 parsing,
including ignored extra properties. Scope validity, visibility, touched reset,
overlap, global issues and removed-target warnings follow the companion baseline
delta. A removed or unaddressable lineage is unknown, never retargeted to a
sibling with the same child ID. `commitLineageScopeToBaseline` and diagnostic
precedence are specified by that delta.

## Wizard scope, gates and visibility

SPEC-020/ADR-037 remain root-only: each step's existing derived `FormScope`
selects its root data nodes, and a selected parent collection transitively
includes every currently addressable child collection/item/leaf beneath it.
The completion scope is the existing ordered union of root paths with global
issues included. No lineage-specific target is inserted into a normalized
wizard definition and no wizard scope ID or public shape changes. Invalid child
identity makes its containing collection and root aggregate invalid, but does
not synthesize a `ValidationIssue`. As in M10/M34, synchronous scope and wizard
gate validity are based on assigned validator issues: with no issues and a
settled successful async state, invalid identity alone does not block Next or
Complete. Existing scoped and async validation semantics remain unchanged.

A validator issue at the current positional path of a child leaf maps to that
exact stable lineage before its owning step's synchronous scoped validity and
issues are computed. After either or both list reorders, fresh validator paths
are mapped against the current root; the issue follows its current matching
parent/child IDs, not an earlier positional occupant or same-ID child under a
different parent. `requestWizardNext` records an attempt and blocks without an
intention while that current step is invalid; it reveals the current step scope,
including the matching child issue. The Next control's availability remains
SPEC-020's position/pending boolean, not a validity-derived disabled state.
Correcting the value and confirming the application-owned update triggers the
existing validation lifecycle; it does not navigate automatically. A later
explicit Next emits an intention only when the accepted synchronous/async gate
permits it, and selection changes only on matching host confirmation. Complete
uses the full completion scope, including global/async validity, and reveals it
on a blocked attempt exactly as SPEC-020 requires.

Wizard-owned visibility keeps its runtime-internal identity: neither legacy
`FormScope` nor `LineageFormScope` public scope IDs can reveal, replace or hide
it. Both public scope types share their own existing public ID namespace; showing
one replaces the public selection with the same ID and `hideValidationErrors`
clears that public selection only. Wizard navigation never mutates value,
baseline, dirty or touched state. Existing async scheduling, stale pending-next
invalidation, retained step hosts and focus-on-confirmation rules remain in
force; no framework recomputes the gate.

## Text and accessibility

Add these Public child-specific resolver contexts to `TextResolutionContext`;
existing `ObjectTextResolutionContext` and `CollectionTextResolutionContext`
are unchanged. Each child collection context contains the exact current frozen
instance snapshot, so a resolver can distinguish equal templates beneath
separate parents, including for array labels and identity errors:

```ts
export type ChildCollectionNodeTextResolutionContext =
  | {
      readonly contextKind: 'child-collection-node';
      readonly formId: string;
      readonly locale: string;
      readonly node: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: Exclude<ObjectTextMember, 'issue'>;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection-node';
      readonly formId: string;
      readonly locale: string;
      readonly node: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };
export type ChildCollectionTextResolutionContext =
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: 'identity-error';
      readonly item?: never;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly item: ChildItemRuntimeSnapshot;
      readonly member: Exclude<
        CollectionTextMember,
        'identity-error' | 'issue'
      >;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly item: ChildItemRuntimeSnapshot;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };
```

The `node` or `collection` is the exact normalized template; `instance` is its
current array snapshot, whose stable address identifies the full lineage and
whose path supplies its present position. An `item` is the exact snapshot in
that instance. A resolvable parent exposes its child array snapshot and resolves
its collection label, optional text and assigned issues even when the child
array is missing, incompatible, blocked by a missing/incompatible object
ancestor, or identity-invalid. An identity-invalid list additionally resolves
`identity-error` exactly once for that instance and exposes no item context or
item subtree. Missing/incompatible lists have no item context and do not resolve
`identity-error`. A removed, unresolved or identity-invalid parent exposes no
child instance and produces no child text context. No snapshot is fabricated.
Existing members, source
strings, resolver fallback, failure shape and projection order in SPEC-003
section 15 apply recursively. A child text resolution failure uses the existing
safe parameters and the current positional child array `dataPath`; it never
includes parent/child values or a thrown value. Caches include the full child
collection/item snapshot identity so equal IDs under different parents cannot
share state. Parent reorder refreshes any projection whose observable positional
diagnostic path changes.

Angular child DOM bases are exactly:

```ts
se-${encodeURIComponent(JSON.stringify([formId, 'child-collection', P, p, C]))}
se-${encodeURIComponent(JSON.stringify([formId, 'child-item', P, p, C, c, L]))}
```

For the item root `L` is `[]`; fixed semantic suffixes remain those of M10.
Existing M10 bases are unchanged. This is the existing Angular tuple/JSON then
percent-encoding algorithm: JSON serialization escapes unpaired surrogates
before `encodeURIComponent`, so they remain representable. React retains SPEC-021's injective UTF-16
encoding of `formId` and the full canonical owner key with existing suffixes.
For child owners Standard independently uses this exact local ID formula:

```ts
const encodeUtf16 = (value: string) =>
  Array.from({ length: value.length }, (_, i) =>
    value.charCodeAt(i).toString(16).padStart(4, '0'),
  ).join('');
const id = `se-${encodeUtf16(formId)}--${encodeUtf16(ownerKey)}--${suffix}`;
```

For child array, item and field elements, `ownerKey` is respectively the exact
canonical child collection, item or leaf key. For a local presentation element,
`ownerKey` is `JSON.stringify(['child-presentation', childItemKey, kind,
entryId, memberId])`, with `kind` exactly `section`, `tabs`, `accordion` or
`grid`; `memberId` is the exact panel ID for a panel or its zero-based integer
for a grid cell, and `null` for the container or section itself. Presentation
indices identify immutable layout entries only, never domain items. These tagged
keys are disjoint from collection, item and leaf keys. Child presentation within
an ordinary object uses the same item key plus the normalized presentation
entry key in `entryId`; IDs and keys are taken directly from the normalized
presentation, never assembled from a data path.

For this child subtree, `suffix` is exactly one of:

| Owner                        | Fixed suffixes                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| child array                  | `group`, `label`, `description`, `hint`, `tooltip`, `issues`                                                |
| child item                   | `group`, `legend`, `issues`, `remove`, `move-earlier`, `move-later`                                         |
| editable child leaf          | `control`, `label`, `description`, `hint`, `tooltip`, `issues`, `clear`, `set-null`, `null-value`, `status` |
| fixed child leaf             | `group`, `label`, `description`, `hint`, `tooltip`, `issues`, `fixed-value`                                 |
| child presentation section   | `legend`                                                                                                    |
| child presentation tabs      | container `tablist`; each panel `tab`, `tabpanel`                                                           |
| child presentation accordion | container `accordion`; each panel `trigger`, `region`                                                       |
| child presentation grid      | container `grid`; each cell `cell`                                                                          |

Only rendered elements receive IDs; suffixes are not reused for different
elements of the same owner. A tooltip rendered as a native `title` does not need
an element or ID. Primitive list/enum-array controls within item templates stay
deferred and introduce no indexed-item suffixes here. The fixed-width encoding
is injective over JavaScript UTF-16 strings, including unpaired surrogates.
Standard implements it locally without a React import; existing Standard M10
IDs are unchanged. IDs distinguish both levels and two forms with distinct form
IDs, even when segments contain separators, quotes, or marker strings. As in
existing contracts, application form IDs must be unique among simultaneously
rendered forms.

Each editable control's `label[for]` references its own `control` ID. Described
controls reference only existing IDs owned by that field in description, hint,
conditional null-value/status and issue order; do not reference a missing or
hidden null-value status. A nullable enum's clear and set-null actions use
`aria-labelledby` referencing their own action ID followed by that field's
label ID, and the control references `null-value` only while null is present.
The null status, missing state, literal empty string and ordinary choice remain
distinct under SPEC-023; action visibility, disabled state, controlled focus and
no optimistic writes retain that SPEC. Fixed fields use `group` labelled by
`label` and described by existing description/hint and currently visible
issues, with their value in `fixed-value`. Array and item groups associate their
own labels/legends and issues. Tabs use their own `tab`/`tabpanel` pair for
`aria-controls` and `aria-labelledby`; accordion `trigger`/`region` pairs use
the same reciprocal relationships and `aria-expanded`. References never cross
an owner lineage or form. Hidden presentation panels retain accepted `hidden`
and `inert` behavior and do not enter sequential focus or the accessibility
tree.

At both levels the collection has an accessible label and semantic grouping;
each item has a one-based position legend and accessible remove and adjacent
move controls. Child control names and descriptions belong to that concrete
collection/item and do not duplicate IDs from a sibling parent. Actions are
disabled when unavailable. No adapter invents an item, ID, or implicit add:
the application/reference host supplies the complete item and placement.

On confirmed removal, if focus was within the removed subtree, choose the next
item at that same collection's removed index, then the previous item, then its
focusable collection legend. If the parent itself disappeared, apply the same
fallback at the parent collection; never focus a same-ID item in another
parent. Moves retain or restore focus on the same logical control after either
level changes order. Rejected requests do not change ownership or focus.
Invalid identity shows the affected collection's text and issues and no item
subtree or structural action. Legends are programmatically focusable without
adding ordinary tab stops. The accepted scopes of synchronous host failure
isolation continue recursively, with current child array path and existing safe
parameter shapes; independent siblings remain active.

## Adapter and reference obligations

Angular's fixed collection/item hosts recurse into `ArrayNodeTemplate`, using
full lineage keys and addresses for child hosts and `ChildNodeAddress` for
field set/remove/focus/blur. The directive mirrors the separate neutral child reads and requests, including
insertion into a child collection. Existing M10 methods never dispatch to a child
method based on extra address properties. It projects
normalized definitions and snapshots only, leaves primitive renderer
registration unchanged, and keeps Signal Forms as private leaf buffers. No
schema interpretation, optimistic value or automatic item factory is added.
Existing M10 inputs, methods and host behavior remain valid.

The declaration-ready additions to `SchemaFormDirective<TData>` are:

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
getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot | undefined;
showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
```

Reads delegate once when runtime exists, otherwise return `undefined` as the
existing Angular reads do; validation reads report returned diagnostics through
`schemaDiagnostics`. Actions follow the existing directive not-ready and
diagnostic-delivery behavior. `hideValidationErrors(scopeId: string)` remains
unchanged and clears either scope kind in the shared namespace.

React's public handle mirrors the separate child core methods while retaining its
existing epoch and stale-callback checks. Its independent hosts recursively
consume the normalized template and snapshot; keys and callbacks use the full
lineage. Reordering either level preserves the same component and local buffer;
removing or invalidating an owner unmounts only that subtree and gates stale
callbacks. Existing text, failure, accessibility and lifecycle rules retain
their scope. No Angular or Standard implementation is imported.

The declaration-ready additions to `ReactFormActions` (reachable through
`ReactFormHandle<TData>.actions`) are:

```ts
getChildCollectionSnapshot(address: ChildCollectionAddress): ReadResult<ChildArrayRuntimeSnapshot | undefined>;
getChildItemSnapshot(address: ChildItemAddress): ReadResult<ChildItemRuntimeSnapshot | undefined>;
getChildNodeSnapshot(address: ChildNodeAddress): ReadResult<RuntimeTreeSnapshot | undefined>;
requestSetChildItemValue(target: ChildNodeAddress, value: unknown): RuntimeActionResult;
requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult;
requestInsertChildItem(collection: ChildCollectionAddress, itemId: string, item: unknown, placement: CollectionPlacement): RuntimeActionResult;
requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult;
requestMoveChildItem(target: ChildItemAddress, placement: CollectionPlacement): RuntimeActionResult;
focusChild(target: ChildNodeAddress): RuntimeActionResult;
blurChild(target: ChildNodeAddress): RuntimeActionResult;
getLineageValidationSnapshot(scope: LineageFormScope): ReadResult<ValidationSnapshot>;
showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
```

`ReadResult<T>` is the existing SPEC-021 frozen success/failure union. Ready
reads delegate once and return the exact core value inside its success branch;
an absent child is successful with `value: undefined`. Other ready methods
return the exact core result. Initializing, unmounted and stale-epoch calls
retain the existing `REACT_FORM_NOT_READY`/`STALE_REACT_FORM_ACTION` failure,
no effects, and one diagnostic delivery; callback epoch gating is unchanged.
The existing `hideValidationErrors` clears either shown scope by ID.

The private Standard shell directly consumes core's public API and recursively
projects the same neutral scenario. It independently reconciles child bindings
by full lineage, routes actions through stable child addresses, and preserves
DOM state on either reorder. Its application-owned insertion controls may build
a synthetic example item as existing reference behavior permits; the runtime
and generic fixed hosts do not manufacture one. Standard remains private and
does not acquire a public adapter, Angular dependencies or a TextResolver
contract. For child collections the existing optional local `resolveText` hook
receives each child-specific context in the same member order and with the same
fallback and `TEXT_RESOLUTION_FAILED` behavior specified above; no hook means
the source string. Child nullable-field text continues through its existing
`resolveFieldText` path. Its local diagnostic callback receives failures once
per projection batch; no Angular/React projector is imported. This extends only
the private reference behavior, not a Public Standard adapter. Existing M10
Standard text and scenarios continue unchanged.

## Required evidence

- Child collection text resolves with the exact current instance for present,
  missing, incompatible, blocked and invalid-identity arrays; invalid identity
  resolves its error with no item context, and an unavailable parent emits no
  child context. Verify distinct contexts for equal templates and child IDs in
  two parents. On Standard, verify source fallback, translated hook output,
  exception/non-string/blank cases, safe diagnostic, locale change and no repeat
  for an unchanged projection batch.
- Wizard: place the parent collection in the current step; reorder parent and
  child, validate an issue on one lineage, and verify only that lineage owns the
  issue. Next remains operable but blocks and reveals it without emitting an
  intention. Correct and externally confirm the value; a subsequent explicit
  Next emits one intention and host confirmation moves to the next step. Check
  invalid child identity with an empty validator (Next remains permitted under
  the existing issue-based gate), the corresponding M10 case, completion/global
  issues and async pending gate; a colliding public scope ID cannot clear wizard
  visibility.
- Core conformance: two parents each with child `title`, both reorder orders,
  exact paths and keys, same-ID isolation, parent and child invalidity,
  external accessor rejection, descendant issue assignment and stale scope.
- Interaction and baseline: focus/touched survival across each reorder, parent
  and child removal, selected child removal, child-only and parent-item baseline
  confirmation, unaffected sibling snapshot reference and atomic failures.
- Angular: fixture rendered from one definition/runtime with app-owned insert,
  remove/move controls and generic child leaf renderer; keyboard and semantic
  accessibility, focus on moves/removals, stale confirmation and rebuild from
  confirmed root in Chromium.
- React and Standard: independent tests exercise child edit, child/parent
  reorder and duplicate local IDs, stable DOM ownership and unchanged M10
  scenario. React additionally covers stale epoch callbacks; Standard verifies
  direct-core boundary and no cross-target imports.
- Render two simultaneous forms with distinct form IDs and the same complete
  child lineage in Angular, React and Standard; assert unique IDs and correct
  label/description references, including unpaired surrogate and marker strings.
- In a child nullable string enum exercise missing, null, empty string and an
  ordinary string: assert unique `control`, `label`, `clear`, `set-null`,
  `null-value`, `description`, `hint` and `issues` IDs and that every ARIA
  reference resolves inside the same field/form in each state. Verify null
  action visibility, controlled focus and no unsolicited operation. Include a
  fixed-value child and nested tabs/accordion/grid; verify their full suffix
  inventory and reciprocal ARIA references through both levels of reorder.
- Existing M10 suites and applicable package/declaration checks remain green;
  tests must include literal path segments resembling the tuple tags and IDs
  shared across parents to prove identity/DOM collision resistance.
