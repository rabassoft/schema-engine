# PLAN-040 — accepted Public API inventory delta

**State:** Accepted bounded PLAN-040 extension after [review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md) passed with zero findings and owner authorization on 10 December 2026. M38 implements PLAN-040 and passed [integration review 366](../reviews/366-plan-040-integration-review.md). Existing accepted behavior remains authoritative outside the explicitly replaced bounded scope. Release and publication require separate authorization.

## Boundary and classification

A package's Public surface is the intersection of its explicit `exports` map
and the declarations exported at that entry, plus types transitively present in
Public signatures. The accepted changes are Public + Experimental + Active
after implementation; no symbol is made Stable or Deprecated. No package, entry
point, wildcard, deep import, dependency, peer range, manifest version,
publication or export-map entry is added or changed. The existing `.` entry
retains its `types`, `import` and `default` conditions for core, Angular and
React. React remains a private package; Standard remains a private reference
shell, not an adapter package. All baseline published bytes remain unchanged.

## New core root exports

The core root explicitly exports exactly one new runtime value:

- `commitLineageScopeToBaseline`.

It explicitly exports exactly these sixteen new TypeScript contracts:

1. `ChildCollectionPolicy`;
2. `ChildCollectionAddress`;
3. `ChildItemAddress`;
4. `ChildNodeAddress`;
5. `ArrayNodeTemplate`;
6. `SetChildItemValueOperation`;
7. `RemoveChildItemValueOperation`;
8. `InsertChildItemOperation`;
9. `RemoveChildItemOperation`;
10. `MoveChildItemOperation`;
11. `ChildArrayRuntimeSnapshot`;
12. `ChildItemRuntimeSnapshot`;
13. `ChildCollectionNodeTextResolutionContext`;
14. `ChildCollectionTextResolutionContext`;
15. `LineageScopeTarget`; and
16. `LineageFormScope`.

The named exports come from the existing root index, never a new subpath. The
child snapshot and context definitions, operation members and scope target
wrappers must match the companion contracts exactly; declarations must not
substitute numeric addresses or erase their discriminants. The new helper's
signature and `ApplyOperationResult` ownership are fixed by the baseline delta.
No other core root value or type is introduced by this proposal.

## Changed core contracts and transitive effects

| Public contract                                                                                                                                 | Exact proposed change or observable effect                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CompileFormDefinitionInput.collectionPolicies`, `compileFormDefinition`, `CompileFormResult`                                                   | Accept `ChildCollectionPolicy` alongside unchanged M10 policy; successful definitions can contain child array templates and new child diagnostics.                                                                                                          |
| `FormNodeTemplate`, `ObjectNodeTemplate.children`, `ObjectItemTemplateDefinition.children/fields`, `ArrayNodeDefinition.item`, `FormDefinition` | `FormNodeTemplate` adds `ArrayNodeTemplate`; child template fields are projected separately from parent static fields. Exact child key, identity and nesting rules are in the core delta.                                                                   |
| `FormOperation` and `OperationListener`                                                                                                         | Add the five named child variants; operation subscribers may observe the new discriminants and both definition-owned identity-property strings. Existing five M10 variants keep their shapes.                                                               |
| `NodeRuntimeSnapshot`, `RuntimeTreeSnapshot`, `ItemRuntimeSnapshot.children/fields`, `FormRuntimeSnapshot.nodes/fields`, `SnapshotListener`     | Add `child-array` and `child-item` branches where specified; child fields enter dynamic parent/form projections. Existing M10 shapes remain unchanged for M10-only definitions.                                                                             |
| `FormRuntime`, `CreateControlledFormRuntimeResult`, `createControlledFormRuntime`                                                               | Add exactly the thirteen methods below; creation, external-state updates, diagnostics, identity, interaction, validation and snapshot projections may now traverse child instances.                                                                         |
| `ControlledFormRuntimeOptions`, `ControlledExternalState`, `ExternalStateUpdate`                                                                | Existing members and controlled ownership are unchanged; accepted definitions and roots can now describe child templates and children, with atomic access checks and reconciliation.                                                                        |
| `applyOperation`, `applyFormOperation`, `ApplyOperationResult`                                                                                  | Helpers accept the five new operations and retain the same result type; failure/no-effect returns the exact input root. Form-aware validation checks both identities before data traversal.                                                                 |
| `commitScopeToBaseline`                                                                                                                         | Signature, M10 parser and pure M10 behavior stay unchanged; a broad parent scope on a definition with child templates now traverses and confirms those descendants with the specified preflight, child diagnostic and atomicity.                            |
| `TextResolutionContext`, `TextResolver.resolve`                                                                                                 | Add both child-specific context variants; existing context shapes remain unchanged. Resolver consumers must handle the additional variants and may receive exact child template and instance snapshots.                                                     |
| `DataPath`, `ValidationIssue`, `ValidationSnapshot`, `Diagnostic`                                                                               | Type shapes stay unchanged; positional observations and issue/diagnostic data paths may contain both current collection indices. Child diagnostics add the closed codes and parameters in companion deltas. Numeric paths remain invalid stable intentions. |
| `FormScope`, `FormScopeTarget`, `CollectionPolicy`, M10 addresses/operations and snapshots                                                      | Shapes and parsing stay unchanged; broad M10 scope selections transitively include child descendants. `LineageFormScope` is a distinct API to avoid overloading M10 envelopes.                                                                              |

Adding variants to exported unions is an observable source compatibility change
for exhaustive switches even though previous values remain valid. Type-level
consumer checks must exercise old M10 values, old operation listeners, new
variants and deliberate exhaustive handling. Existing application-owned `value`,
`baselineValue`, insert items and stable IDs retain their ownership and
lifetime obligations.

The thirteen new `FormRuntime` members are:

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
getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot;
showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
```

Existing `hideValidationErrors(scopeId)` clears either scope kind in their
shared namespace; showing either kind with an existing ID replaces its set.
No runtime method exposes persistence, a default factory, cross-parent moves or
raw internal state. Existing root exports not listed as changed retain their
accepted signatures and semantics.

## Angular root and transitive contracts

The Angular root adds no new exported symbol. The existing Public
`SchemaFormDirective<TData>` gains the same thirteen named members and argument
shapes as `FormRuntime`; its `getLineageValidationSnapshot` returns
`ValidationSnapshot | undefined` and child reads return their core result or
`undefined` when no runtime is available. The nine actions retain existing
not-ready and diagnostic delivery behavior. Exact signatures, including the
separate child focus/blur, are in the projection delta. Existing
`hideValidationErrors` uses the common scope ID namespace.

`AngularControlledFormConfig` transitively accepts the widened core definition,
validator and callbacks; the operation callback can receive the child operation
variants. `SchemaFormDirective` node/snapshot projection and
`SchemaFieldOutletDirective` consume new child instances. Public
`AngularFieldRenderer`, `RendererTester`, `AngularRendererResolver.resolve`,
field text snapshots and presentation contracts retain their member signatures,
but their existing `FieldTemplate`/snapshot values can now refer to child
instances and their owner keys and positional paths. `TextResolver` may receive
the two new child contexts. Fixed collection and item hosts, child view tracking,
address routing, DOM codecs and focus restoration are Internal; no Angular
host, token or renderer registration is newly exported.

## React root, SPEC-021 and ADR-038

React retains exactly the existing sixteen root exports of SPEC-021: four values
`useSchemaForm`, `SchemaForm`, `createReactRendererRegistry`,
`createReactNativeRendererRegistry`; and twelve types
`ReactControlledFormConfig`, `ReactFormState`, `ReactFormHandle`,
`ReactFormActions`, `SchemaFormProps`, `ReactFieldRendererProps`,
`ReactRendererComponent`, `ReactRendererTester`, `ReactRendererRegistration`,
`ReactRendererRegistry`, `ReactRendererRegistryResult` and
`ReactFieldTextSnapshot`. No React root export is added or removed.

The accepted bounded replacement of SPEC-021 section 4.3 and ADR-038 section
4.3 adds the same thirteen named methods above to `ReactFormActions`. The four
reads (three child snapshots and lineage validation snapshot) use SPEC-021's
existing frozen read-result success/failure union; ready reads delegate once,
including successful `undefined` for an unavailable child snapshot. The nine
other methods return the exact `RuntimeActionResult` from core while ready.
All methods obey existing epoch, `REACT_FORM_NOT_READY`,
`STALE_REACT_FORM_ACTION` and diagnostic delivery rules. The read-result alias
is an Internal declaration detail, not a seventeenth root export.

`ReactFormHandle.actions` exposes the widened facade. `ReactControlledFormConfig`
and `onOperation` transitively carry the widened core definition and operations;
`ReactFormState` carries the widened `FormRuntimeSnapshot`. `SchemaForm`,
`ReactFieldRendererProps`, `ReactRendererTester` and registry resolution keep
their signatures while projecting child field templates and stable snapshots.
Text projection can deliver the new core contexts. Existing M10 calls and the
four runtime values retain their contract. Full-lineage owner keys, nested hosts,
callback gating, text codecs and React error boundaries remain Internal; no raw
runtime, shared Angular implementation, renderer registry entry or Public CSS
API is added.

## Standard and other boundaries

The Standard reference consumes only core's root exports. Its child bindings,
full-lineage DOM IDs, view/focus ownership and synthetic application-provided
insert controls are Internal to the private shell. It adds no Public adapter or
shared cross-framework implementation. The Ajv validator continues receiving
the original complete schema and root, with positional issue paths; its Public
API and package exports do not change. No Angular Aria, renderer registration,
package or entry point changes are implied by this inventory.

## Required evidence before acceptance and completion

- Compare actual core, Angular and React root declaration/export inventories to
  this delta; ensure exactly the listed new core symbols, unchanged Angular and
  React root symbol counts and no accidental deep imports or wildcard exports.
- Build type-level consumers using package names for every new type, helper and
  facade member, and compare emitted declarations against the accepted baseline.
  Include exhaustive union handling and old M10 address objects with extra
  properties, including child-like keys.
- Exercise core operation/root, runtime, scoped baseline and text contexts with
  both parent IDs and identical local child IDs; verify the exact values and
  diagnostic/atomicity contracts in all companion conformance matrices.
- Verify ready, initializing, disposed and stale React epochs for new reads and
  actions; verify Angular not-ready/diagnostic paths and direct-core Standard
  boundaries. Run the required Angular, React and Standard reference journeys.
- Verify packed artifact inventories and isolated source/clean consumers from
  supported roots, and deep-import rejection. Record the actual commands and
  results; no package publication follows from these checks.
