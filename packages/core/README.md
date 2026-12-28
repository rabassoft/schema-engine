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

For the published version import from the package root.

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

## Portable definitions on develop

The experimental `@rabassoft/schema-engine/compiler` entry exports
`compileFormDefinition` and `serializeFormDefinition`. Serialize a successful
compiler result's `definition` before calling `JSON.stringify`. A hand-built
or copied definition is rejected with a TypeError. Plain JSON inputs produce
a version 2 artifact with reference links, a producer revision and fingerprints
of the schema and the complete compilation request. The producer revision
tracks normalization compatibility independently of npm prereleases.

In the application import `loadFormDefinition` from
`@rabassoft/schema-engine/runtime`. Pass the parsed artifact once per
metadata change. On success use the returned frozen `definition` with
the corresponding schema and validator. Otherwise surface the
diagnostics and stop. Choose the optional check to match the available metadata.

```ts
const checked = loadFormDefinition(artifact, { input }); // Full compilation request
const selected = loadFormDefinition(artifact, { schema }); // Schema alone
```

A full check covers schema, uiSchema, collectionPolicies and structuredValues.
Omitted UI, policies and structured values default to an empty object, an empty
array and false. Schema-only checks ignore JSON object key order at any
depth. They retain the compiled layout even if the store reorders properties.
Full input checks preserve original metadata order because field order can
determine implicit presentation. Both checks preserve array order and signed zero.
`STALE_DEFINITION_ARTIFACT` reports a mismatch or unverifiable source.
`INVALID_DEFINITION_ARTIFACT` reports a malformed artifact or expectation.
Regenerate after changes. Fingerprints detect accidental drift. The application
is responsible for the origin of the file.

The one-argument form checks structure and v2 producer compatibility
without comparing the current source. It also reads v1 artifacts. Legacy
definitions and definitions with uninspectable source metadata serialize as
v1. Regenerate from plain JSON before enabling either freshness check.
The package root also supports these functions.

## Definition command on develop

The experimental Node executable ships in the core package. Run these commands
from package scripts or with the installed local binary.

```sh
schema-engine compile input.json --out definition.json
schema-engine compile input.json --check definition.json
```

Use the JSON request accepted by `compileFormDefinition`. The command also
accepts local JSON paths instead of inline `schema` or `uiSchema` values.

```json
{
  "schemaFile": "./form.schema.json",
  "uiSchemaFile": "./form.ui.json",
  "structuredValues": true
}
```

File references resolve beside the request. Output paths resolve from the
working directory. Use a separate output in an existing directory. With no
mode the command writes the JSON to stdout. Errors and warnings, including
a missing schema dialect, fail the command except for explicitly delegated
external validation warnings. These go to stderr. In CI run `--check`
before regeneration. It verifies the complete request and exact bytes without
writing. Regenerate deliberately with `--out` when the sources change.

**Migration from producers 1 and 2.** Regenerate v2 definitions from source with
producer 3 and deploy them together with the matching runtime. Old v2 output
fails with `producer-mismatch` even without an expectation. Leave the producer
revision to the compiler. The previous v1 compatibility rules still apply.

## Application validation and editor rules on develop

The default compiler remains strict. For externally validated JSON use
`schemaPolicy: 'external'` on `compileFormDefinition` or the command input.
This enables structured fields. Keep the original schema in the application
validator. Inspect every `EXTERNAL_SCHEMA_VALIDATION` warning and its
`documentPath`. Constraints such as exclusive bounds, item counts, item
formats, conditional requirements and dependent requirements are delegated.
Heterogeneous unions, numeric enums and unsupported atomic shapes become
`structured-value` fields with `shape.kind === 'json'` and detached
`shape.opaqueSchema`. Provide a control for each such field. The operation
boundary checks JSON compatibility. It cannot certify the external schema.
Invalid identities, layouts, recursive references and excessive identified
collection depth remain errors. This is a bounded projection of JSON Schema.

Enable `extendedConditions: true` independently on the same input. Use
`visibleWhen` or `enabledWhen` on fields, objects, lists and sections.
A test has a nonempty string-array `path`, optional `scope` (default
`'root'`, or `'item'` for the nearest row) and exactly one of `equals`,
`notEquals`, `oneOf` (nonempty scalar list) or `filled` (boolean).
Missing, null, empty string and empty array are unfilled. Zero and false
are filled. A missing value differs from every literal. Combine tests in
a flat group, including across scopes.

```json
{
  "operator": "all",
  "conditions": [
    { "path": ["active"], "equals": true },
    { "scope": "item", "path": ["kind"], "oneOf": ["a", "b"] }
  ]
}
```

Use `any` for disjunction. Parent and local restrictions accumulate.
Changing visibility or enablement never deletes values. Rebuild portable
definitions when changing either option and use the matching runtime.

With an async validator, a synchronously valid current wizard step can now
trigger validation of a partial document. Return path-specific issues.
The validator must tolerate absent future properties. Read
`getSnapshot().asyncValidation?.status` for pending and failed states.
Wait for settlement before requesting advance. Completion requires the
whole document to be valid. Retry a technical failure with
`retryAsyncValidation()`.

Switching a discriminator preserves inactive values by default. To discard
only outgoing branch properties, use
`applyFormOperation(definition, value, operation, { inactiveAlternative: 'remove' })`
for that switch. The option never applies to loading a document or changing
conditions. Confirm only a successful result.

Pass the original, immutable operation object emitted by the runtime. Cleanup
checks each outgoing key against its original presence and value. For a copied,
deserialized or hand-built operation, include the immutable document from
when the edit was proposed in the options, for example
`{ inactiveAlternative: 'remove', expectedDocument: original }`.
Never substitute the latest document for the original. A missing source or
conflict returns `STALE_OPERATION` and leaves the current document intact.
Changes to unrelated keys do not block the switch.

### Resuming a wizard on develop

At creation, set `wizardState: { selectedStepId: 'review' }` to reopen a saved
draft. Supply a declared ID. The runtime validates the document and opens
the first invalid step before the request, or the requested step itself.
An unknown ID still produces `INVALID_WIZARD_STATE`. Global errors are
shown on completion. A synchronous global error may defer the remote check.
A locally valid step still allows Next in that state. Completion requires
the entire document to pass validation. Earlier steps gain no artificial
interaction history.

When configured and eligible, the initial asynchronous check can move the
selection back to an earlier failing step. Pending or failed validation
blocks advance. A remote error on the current step disables its forward
action even with local errors. If the service redirects to an earlier step,
temporary error visibility follows the selection. Explicit attempts, touched
fields and application scopes retain their own visibility.
Use `retryAsyncValidation()` after a service failure. A new
document or manual navigation supersedes the initial correction. Read
`getSnapshot().wizard?.selectedStepId` for the effective selection. Keep the
existing intention and confirmation flow for later navigation. The application
stores the draft and the selected ID.

### Observing corrected starts on develop

Read `runtime.getSnapshot().wizard?.initialSelectionCorrection` at creation,
then observe snapshots with `runtime.subscribe`. The frozen pair records
`requestedStepId` and `effectiveStepId`. For example, a request for C may
produce C → B locally and C → A after the initial service check. The pair
keeps its identity until another correction or the first confirmed navigation,
which clears it. An exact match has no pair. Persist the effective
`selectedStepId` in the application. Treat `wizardState` as a creation
option only. Later updates use `wizardSelection` to confirm a matching
pending request. Recreate the runtime to open a different draft.

### Application validation recipe on develop

For editors whose application validates the complete original schema and
needs richer UI predicates, use the following options. External validation
already enables structured values. Keep the existing options in previously
generated artifact inputs when checking their exact correspondence.

```ts
const result = compileFormDefinition({
  schema,
  uiSchema,
  collectionPolicies,
  schemaPolicy: 'external',
  extendedConditions: true,
});
```

For remote checks, debounce the service call inside the application port.
This example waits 250 ms, cancels the timer on replacement and aborts
in-flight work. The supplied `check` must honor the signal and return
normalized issues. Core ignores cancelled generations. Real service failures
remain failures. Preserve immediate controlled edits and synchronous checks.

```ts
import type {
  AsyncSchemaValidator,
  ValidationResult,
} from '@rabassoft/schema-engine';

function debouncedValidator(
  check: (value: unknown, signal: AbortSignal) => Promise<ValidationResult>,
): AsyncSchemaValidator {
  return {
    async validate(_schema, value, { cancellation }) {
      const controller = new AbortController();
      const unsubscribe = cancellation.onCancel(() => controller.abort());
      const { signal } = controller;
      try {
        await new Promise<void>((resolve, reject) => {
          signal.throwIfAborted();
          const timer = setTimeout(resolve, 250);
          signal.addEventListener(
            'abort',
            () => {
              clearTimeout(timer);
              reject(signal.reason);
            },
            { once: true },
          );
        });
        signal.throwIfAborted();
        return await check(value, signal);
      } finally {
        unsubscribe();
      }
    },
  };
}
```
