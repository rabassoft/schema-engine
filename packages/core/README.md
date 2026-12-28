# @rabassoft/schema-engine

Framework-neutral compiler, immutable operations, and controlled form runtime
for the Schema Engine prototype.

## Release status

- Public verified Experimental `0.4.1` is available exactly and under `next`,
  `latest` and unqualified resolution from protected commit `028a98c`, with
  repository-backed npm provenance.
- API classification: Public + Experimental + Active.
- Installing or versioning this package does not promote any API to Stable.
- Recommended channel: an explicit version, `next` or `latest`. The observed
  aliases remain Experimental routing and do not imply stability.
- Experimental incompatible changes require at least a MINOR release and an
  approved contract; no support SLA is provided.

The following command installs verified public Experimental core `0.4.1`:

```sh
npm install @rabassoft/schema-engine@next
```

## Supported import

Import only from the package root:

```ts
import {
  applyFormOperation,
  commitScopeToBaseline,
  compileFormDefinition,
  createControlledFormRuntime,
  deriveSchemaDefaultCandidate,
} from '@rabassoft/schema-engine';
```

Deep imports into `dist`, `src`, or other physical package paths are not
supported.

## Deriving explicit schema defaults

`deriveSchemaDefaultCandidate()` is an opt-in pure helper. It derives only own
enumerable, basic-kind-compatible primitive `default` annotations through the
accepted object, local-reference and static-object-composition tree. Missing
object ancestors are materialized immutably; every present application value
wins. Root/object/array/item defaults and everything below arrays remain
opaque.

```ts
const result = deriveSchemaDefaultCandidate(schema, currentValue);

if (!result.success) {
  reportDiagnostics(result.diagnostics);
} else if (result.changed) {
  const acceptedValue = result.value;
  // The application may validate, discard or supply this controlled value.
  runtime.updateExternalState({ value: acceptedValue });
}
```

The helper never mutates runtime/baseline state, invokes validation or accepts
the candidate automatically. The application separately decides the meaning
of `baselineValue` and whether persistence is required.

## Confirming a persisted scope

`commitScopeToBaseline()` calculates a baseline candidate; it does not save
data or mutate a runtime. The application remains responsible for persistence
and applies the candidate only after that persistence succeeds:

```ts
const candidate = commitScopeToBaseline(
  definition,
  baselineValue,
  currentValue,
  { id: 'profile', paths: [['profile', 'address']] },
);

if (!candidate.success) {
  reportDiagnostics(candidate.diagnostics);
} else {
  await persistProfile(candidate.value);
  runtime.updateExternalState({ baselineValue: candidate.value });
}
```

Static object/array paths confirm their complete managed subtree. Stable
collection item/node addresses confirm only that identity or relative node and
never insert, remove or reorder items. Unselected managed data and baseline
unmanaged properties remain untouched. The helper runs no validator, listener,
operation, storage or network effect.

## Two levels of identified collections in current source

The PLAN-040 implementation extends identified object collections with one
identified child object collection inside a parent item. Configure each
collection template with an application-owned identity property:

```ts
const schema = {
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          fields: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: { id: { type: 'string' }, label: { type: 'string' } },
            },
          },
        },
      },
    },
  },
};
const compiled = compileFormDefinition({
  schema,
  collectionPolicies: [
    { path: ['sections'], itemIdentityProperty: 'id' },
    {
      kind: 'child',
      parentCollectionPath: ['sections'],
      relativePath: ['fields'],
      itemIdentityProperty: 'id',
    },
  ],
});
if (!compiled.success) throw new Error('Invalid collection definition');
```

A child address contains both the parent identity and the path within its item;
the child ID is unique within that concrete list, so another section may use
the same child ID. For a runtime created with `compiled.definition`:

```ts
const collection = {
  kind: 'child-collection',
  parentCollectionPath: ['sections'],
  parentItemId: 'billing',
  relativePath: ['fields'],
} as const;
const item = { kind: 'child-item', collection, itemId: 'title' } as const;
const node = { kind: 'child-node', item, relativePath: ['label'] } as const;

runtime.requestSetChildItemValue(node, 'Invoice title');
runtime.requestInsertChildItem(
  collection,
  'summary',
  { id: 'summary', label: 'Summary' },
  { kind: 'end' },
);
const snapshot = runtime.getChildNodeSnapshot(node);
```

The host supplies nonblank stable IDs and inserted objects, subscribes to
operations, and applies each accepted intention against its latest value with
`applyFormOperation(compiled.definition, currentValue, operation)` before
supplying the result back to the runtime. Identity fields are read-only. If IDs are recycled, the host must expire
outstanding intentions for the old identity; stale or ambiguous targets fail
without changing the original root. Positional paths in snapshots and
validation issues are observations, not stable write addresses. A
`LineageFormScope` uses `targets: [collection, item, node]` for child-aware
validation and visibility; `commitLineageScopeToBaseline` returns a candidate
for the host to accept after its own persistence decision. Existing
`FormScope` methods remain available for broad parent selections.

This source capability was implemented under PLAN-040 and is not included in
published `0.4.1`. It does not add a third collection level, primitive arrays
inside item templates, generated identities, cross-parent moves or persistence.
See the [shared scenario](../../apps/reference-scenarios/README.md) for a
working host example.

## Conditional primitive fields in current source

Ordinary primitive UI fields may declare either one strict equality predicate
or one flat non-empty `all`/`any` group for visibility and enabled state. Group
members keep authored order and use the same ordinary primitive sources and
exact string, finite-number, boolean or null literals.

```ts
const result = compileFormDefinition({
  schema,
  uiSchema: {
    fields: {
      details: {
        visibleWhen: {
          operator: 'all',
          conditions: [
            { path: ['showDetails'], equals: true },
            { path: ['hasProfile'], equals: true },
          ],
        },
      },
    },
  },
});
```

Compiled definitions expose detached predicate/group unions. Raw readers narrow
`operator`/`conditions` versus `path`/`equals`; normalized readers use the same
group branch versus `sourcePath`/`equals`. Existing predicate object literals
remain source-compatible. Every layer is copied and frozen, and every ordinary
`FieldRuntimeSnapshot` now requires `visible` and `enabled`.
Runtime evaluates them from application-controlled values without changing
data, baseline, validation, issues or layout. Direct actions against an
inactive field fail with `INACTIVE_RUNTIME_FIELD`; targets must also present
the flags accessibly.

This bounded current-source capability does not include collection templates,
recursive expressions, other operators, a dependency graph, dynamic required/readonly/defaults
or conditional validation. Because the required snapshot flags and widened
definition contracts are an Experimental source migration, delivery requires
a separately approved coordinated MINOR release; published `0.4.1` does not
contain these unreleased changes.

## Atomic string-enum arrays in current source

Current source recognizes an exact direct or nested JSON Schema array whose
`items` is a string schema with a non-empty closed enum and whose outer schema
declares enumerable `uniqueItems: true`. It normalizes that schema as one
`StringEnumArrayFieldDefinition` with detached ordered `choices`; it does not
create an `ArrayNodeDefinition` or any collection/item identity.

The application still owns the complete value and baseline. Missing, present
empty and ordered non-empty arrays remain distinct. `requestSetValue()` emits
one copied frozen ordered array, `requestRemoveValue()` removes the whole
property, and the replaceable validator remains authoritative for enum,
uniqueness and required assertions. Closed enum arrays support whole-field operations on ordinary properties.

`StringEnumArrayFieldDefinition`, the widened `FieldDefinition`, and the
`missing-selection` / `empty-selection` text members are Public Experimental
current-source contracts. Their delivery requires a separately approved
coordinated MINOR; published `0.4.1` does not contain these unreleased changes.

## Ordered primitive lists and nullable string enums in current source

The following properties compile as editable fields:

```json
{
  "labels": { "type": "array", "items": { "type": "string" } },
  "thresholds": { "type": "array", "items": { "type": "number" } },
  "mode": { "type": ["string", "null"], "enum": ["", null, "automatic"] }
}
```

The first two produce a `PrimitiveArrayFieldDefinition` with `kind: 'primitive-array'` and an `itemType`. Consumers with an exhaustive switch over `FieldDefinition.kind` must handle this branch. Request a whole list at its field path. The operation expects the exact previous array reference, and dirty comparison uses ordered items. Removing a field and setting it to an empty list have different effects. List fields work on ordinary objects outside collection templates and discriminated alternatives.

The third property compiles to a nullable string field whose choices contain the strings in schema order. An explicit null uses the existing set intention. Removal makes the property absent. This form also works at editable collection-item leaves.

## Discriminated nested-object alternatives in current source

Current source recognizes one bounded nested object whose required string-enum
discriminator is mapped bijectively by `oneOf` branches with typed string
`const` values. Core normalizes one complete static child catalog, while the
runtime projects common children plus only the branch selected by the current
application-controlled discriminator. Changing selection never creates,
clears, migrates or defaults dormant branch data.

The root package adds `DiscriminatedObjectAlternativeDefinition`,
`DiscriminatedObjectFieldDefinition`, `ObjectNodeDefinition`,
`ObjectAlternativeSelection` and `DiscriminatedObjectRuntimeSnapshot` as
Public Experimental current-source types. Exhaustive readers of
`FormNodeDefinition`/`ObjectNodeDefinition` must handle
`kind: 'discriminated-object'`; exhaustive readers of `NodeRuntimeSnapshot`
must likewise handle `nodeKind: 'discriminated-object'` and narrow its
`selection`. Manually authored definitions must provide the complete static
children/fields projection and exact alternative ownership catalog described
by those declarations. Schema-compiled consumers receive that normalized
shape automatically.

These declaration and exhaustive-reader changes require a separately approved
coordinated future MINOR release. Published `0.4.1`, its entry point and its
six runtime exports remain unchanged; current source does not imply a release
or version selection.

## Controlled linear wizard in current source

Current source accepts one sole root wizard with at least two static steps.
Core derives each immutable step scope and the whole completion scope, owns
factual validation/progress and emits frozen adjacent navigation intentions;
the application remains the authority that confirms selection and handles any
completion effect. Steps are never direct-selection controls and wizard actions
never submit, persist or mutate form data.

The Public Experimental source adds the exact wizard raw/normalized, controlled
state, intention/action, snapshot/progress and text-context types documented by
SPEC-020. `ControlledFormRuntimeOptions` may require `wizardState` for a wizard;
`ExternalStateUpdate` accepts an exact `wizardSelection`; `FormRuntimeSnapshot`
may expose `wizard`; and `FormRuntime` adds wizard intention subscription plus
previous/next/complete/rejection methods. Exhaustive readers of root
presentation and `TextResolutionContext` must add the wizard branch. Ordinary
non-wizard callers remain source-compatible because every widened state member
is optional outside a wizard.

An exhaustive current-source consumer can isolate the new branch and keep
non-wizard handling unchanged:

```ts
import type {
  FormRuntime,
  FormRuntimeSnapshot,
  RootPresentationEntryDefinition,
  TextResolutionContext,
  WizardActionResult,
  WizardTextResolutionContext,
} from '@rabassoft/schema-engine';

declare function resolveExistingText(
  context: Exclude<TextResolutionContext, WizardTextResolutionContext>,
): string;

function presentationKind(entry: RootPresentationEntryDefinition): string {
  switch (entry.kind) {
    case 'form-node':
    case 'section':
    case 'tabs':
    case 'accordion':
    case 'grid':
    case 'wizard':
      return entry.kind;
    default: {
      const unreachable: never = entry;
      return unreachable;
    }
  }
}

function resolveText(context: TextResolutionContext): string {
  if ('wizard' in context) {
    return `${context.wizard.id}:${context.member}`;
  }
  return resolveExistingText(context);
}

function requestNext<TData extends object>(
  runtime: FormRuntime<TData>,
): WizardActionResult {
  return runtime.requestWizardNext();
}

function selectedStep<TData extends object>(
  snapshot: FormRuntimeSnapshot<TData>,
): string | undefined {
  return snapshot.wizard?.selectedStepId;
}
```

`resolveExistingText()` represents the consumer's pre-M34 exhaustive field,
object, collection and presentation handling; the wizard branch must be added
before passing the narrowed context to it.

This source migration requires the same separately approved coordinated future
MINOR. Published `0.4.1`, the six runtime exports, package entry point,
dependencies and release tags remain unchanged.

## Prototype boundary

> Exact core `0.4.1`, `next`, `latest` and unqualified clean-consumer evidence
> pass; routing never changes the Experimental contract.

The current runtime supports a root object whose properties may recursively
contain objects, primitive `string`, `number`, `integer`, and `boolean` leaves,
atomic string-enum arrays, ordered free string or number lists, and homogeneous arrays of object items. The compiler resolves the accepted
SPEC-004 static same-document fragment-only `$ref` subset through root `$defs`
at supported non-root positions. Collections require an
application-owned stable string identity property supplied through
`collectionPolicies`. It provides normalized immutable definitions and
snapshots, stable item addresses, positional read paths, synchronous external
validation, controlled application-owned state, and strict incremental deep or
collection operations. Object/item nesting is processed iteratively without an
arbitrary depth limit; the application remains the only source of truth for
values and identity.

Primitive leaves accept only scalar primitive types or the exact closed
two-member primitive-plus-null type array. Normalized primitive definitions and
templates always require `nullable: boolean`; manually authored definitions
must add `nullable: false` for scalar leaves and may use `true` only for the
accepted nullable capability. Definition-aware direct/deep and item-relative
operations accept explicit null only when that capability is true.

Current source additionally normalizes `email`, `date` and `date-time` as
optional semantic annotations on string definitions and templates. Core does
not validate, parse, trim or canonicalize those values; assertion remains the
responsibility of a replaceable validator.

Current source also declares the optional Public Experimental asynchronous
validation port and immutable state shapes accepted for M26. Leaving
`asyncValidator` absent preserves the exact synchronous snapshot shape. The
generation, cancellation, trigger, stale-result lifecycle, safe result
normalization, issue composition and root/node/scope projection are implemented
by completed PLAN-028. Angular forwards the same core-owned lifecycle, while
the Angular and Standard reference applications own independent deterministic
effects and transport remains consumer policy.

Primitive schema leaves may also declare JSON Schema `const`. Core copies an
exact compatible scalar value to the normalized definition as the optional
`fixedValue: string | number | boolean | null` presentation capability,
including empty string, false, zero and negative zero. It does not infer a
field type, insert the value into application state, enforce it in operations,
or replace validator assertion. For scalar strings, a valid fixed value must
belong to a simultaneously declared valid `enum`.

Current source supports one deliberately bounded Draft 2020-12 `allOf` subset
for static object composition. A document root, object property or homogeneous
object-item root may combine ordered, disjoint object-property contributions,
including pure same-document `#/$defs/...` reference branches. Required names
are unioned after the complete catalog is known, and distinct duplicate
properties or object titles/descriptions are rejected instead of merged or
overridden. UI Schema still belongs to the single composed use site.

This is normalized-definition derivation, not general JSON Schema evaluation.
Core passes the exact original schema to the replaceable validator and never
flattens, clones, bundles or dereferences it for validation. Primitive/array
conjunction, repeated-property merging, alternatives, conditions, external or
dynamic resources and semantic `$ref` siblings remain unsupported.

External/dynamic references, anchors, other arrays of primitives, primitive arrays and
third-level collections inside item templates, tuples, general composition beyond the bounded
static-object subset, generated/editable identity, async transport/Ajv,
persistence, workflow, compound conditional expressions, dynamic conditional
semantics and custom collection renderers remain outside the current boundary.
The current source adds static sections, tabs, accordions and a bounded logical
grid at the root and on direct nested-object and collection-item template owners
as presentation-neutral definitions; core owns no target DOM, interaction state
or CSS. Published core `0.4.0` includes these local forests and is available by
exact version, `next` or `latest`; published `0.3.x` remains the earlier
root-only historical contract. Exact M19 core `0.3.0` remains publicly
available for pinned historical consumers.

## License and source

This package is licensed under GNU AGPL v3 only (`AGPL-3.0-only`), including
commercial use under its conditions. A separate paid commercial license may be
available; contact `ricard@rabassoft.com`. No final commercial agreement or
support SLA is represented by this package.

The sanitized development repository is public at
`https://github.com/rabassoft/schema-engine`. Preferred TypeScript source and a
frozen package-local build harness are included; see `SOURCE.md`.

Public `0.4.1` carries verified npm provenance bound to
`rabassoft/schema-engine`, `.github/workflows/npm-publish.yml` and protected
commit `028a98c`. Existing `0.4.0` has no retroactive repository/provenance
claim. Issues may be used for non-code feedback; external code contributions
are not currently accepted.

## Structured drafts in the development build

The local M40 pair adds visual drafts for dictionaries, unkeyed lists and
disjoint alternatives compiled with `structuredValues: true`. The registry
version 0.4.1 predates this API. Use the root export `createStructuredDraft`
with `field.shape` and the existing JSON value, omitting the value for a
missing field. Each successful edit returns a new immutable draft. Invalid
targets and actions return undefined.

```ts
const before = createStructuredDraft(
  { kind: 'map', value: { kind: 'string' } },
  { pending: 'amber' },
);
const after = before?.edit([], { kind: 'rename', from: 'pending', to: 'open' });
const edited = after?.edit(['open'], { kind: 'set', value: 'blue' });
```

Check `edited.changed` and `edited.conflictsWith(currentPresence)` before
requesting a single replacement with `edited.value` on the owning field.
These local actions do not publish runtime events. Use an external validator
on the entire document to enforce schema assertions and business rules.

## Item editors in the development build

Set `unlisted: 'omit'` beside a local `presentation` to render only listed
nodes at that owner. Repeat it inside objects and items as needed. The default
still checks completeness. Omitted nodes keep their data and validation.

On a primitive field inside an identified item, use
`visibleWhen: { scope: 'item', path: ['active'], equals: true }`.
Paths start at the item even for a nested target. A hidden field retains its
value and rejects edits. The identity key is outside the editable template.

With `structuredValues: true`, use `enumLabels` for the string choices in
a number/string union or a map of string choices. Read the ordered
`field.choices` for display and `field.shape` for the underlying values.
