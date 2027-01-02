# @rabassoft/schema-engine

Framework-neutral JSON Schema editor compiler and controlled runtime. Core has no runtime dependencies.

**0.12.1** · MIT License · Experimental API.

For a prepared single-item editor, import `loadFormDefinition` and
`createItemSession` from `@rabassoft/schema-engine/selection`. The neutral
`createSelectionRuntime` factory receives the projected definition, value,
baseline and validator from a successful session projection, plus schema,
formId and locale. It exposes snapshots, subscriptions, external updates,
focus, blur, visibility, item leaf requests and disposal. Apply proposals
through the session against the latest whole document. Keep async validators,
wizard state, root changes, scope administration and structural commands on
`createControlledFormRuntime`. The selection entry exports
`SelectionRuntimeOptions<TData>`, `CreateSelectionRuntimeResult<TData>` and
`SelectionExternalStateUpdate<TData>` for application wrappers. Pass only
the projected options. TypeScript rejects wizard state and asynchronous
validators even on variables, and rejects updates containing wizardSelection.
Angular users can bind `[schemaItem]` directly.

For framework-neutral use, install core alone.

```sh
npm install --save-exact @rabassoft/schema-engine@0.12.1
```

For Angular, install the matching pair together.

```sh
npm install --save-exact @rabassoft/schema-engine@0.12.1 @rabassoft/schema-engine-angular@0.12.1
```

Angular Aria pilot 0.2.1 requires the 0.4.x Angular adapter. If you use that pilot, keep core and Angular at 0.4.1. Earlier distributions retain their original license terms.

```ts
import { compileFormDefinition } from '@rabassoft/schema-engine';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: { label: { type: 'string' } },
};
const result = compileFormDefinition({ schema });
if (!result.success) throw Error(JSON.stringify(result.diagnostics));
console.log(result.definition.fields, result.diagnostics);
```

## Upgrading from 0.12.0

If using Angular, install both packages at 0.12.1. The core runtime, compiler, CLI, public types and definition formats are unchanged. Existing producer 12 and 13 definitions still load without regeneration.

## Upgrading from 0.11.0

Core keeps the same runtime, compiler, CLI and definition formats as 0.11.0. Existing producer 12 and 13 definitions still load without regeneration. If using Angular, install both packages at 0.12.1. The Angular adapter adds refusal tracking and changes wizard navigation for explicitly rejected edits.

## Upgrading from 0.10.0

Install core and Angular together at 0.12.1 when using the adapter. Existing producer 12 and 13 definitions remain compatible. Keep the original schema, UI metadata and compiler options.

`getFormChanges` reduces repeated work within each comparison. The report shape, ordering and diagnostic priority are unchanged. Keep your own comparison for merging concurrent changes to individual map keys.

## Upgrading from 0.8.0

Angular 0.12.1 requires exactly one shared core 0.12.1. Upgrade both packages together. Existing v2 definitions from producer 12 still load without regeneration. Run `schema-engine compile input.json --check definition.json` before rebuilding. The compiler emits producer 13 only for definitions carrying control or configuration metadata. Upgrade all readers before deploying these definitions. Keep validation in the application.

Use `locateField` to capture a field by identity before waiting for a render or a list reorder. Editors can report invalid input even when the accepted document still passes schema validation.

## Upgrading from RC.13

Upgrade both packages together when using Angular. Its exact core peer is `0.12.1`.
Keep the existing schema, UI, providers and compiler options. Regenerate v2 definitions
with `schema-engine compile input.json --out definition.json`. Run `schema-engine compile input.json --check definition.json`
with the installed CLI to verify them. For prepared item editors in mixed applications,
load definitions from `@rabassoft/schema-engine/selection` to avoid bundling the full runtime.

## Migrating from 0.4.1

- Rebuild adapters against the matching core. Review exhaustive switches for structured fields, collection addresses, operations and visible/enabled state. Preserve stable item identities and handle rejected operations. The application owns the current and saved values.
- Compilation now defaults to `schemaPolicy: 'external'`, `structuredValues: true` and `extendedConditions: true`. Conditions can move from field predicates to `definition.editorRules`. Render runtime flags. To retain the earlier strict profile choose `schemaPolicy: 'strict'`. Both flags then default to false and can be enabled separately. Only strict accepts `structuredValues: false`.
- Validate the **complete original schema** in the application, including omitted fields. Compilation determines what can be edited. Review each `EXTERNAL_SCHEMA_VALIDATION` warning and its path. A constraint such as `multipleOf` may be delegated. Use a matching validator such as Ajv 2020 for general schemas. Check the original document before saving.
- Recursive references and three levels of identified lists are unsupported. Supply a control for opaque JSON. Removing inactive data requires explicit opt-in.
- Passing `undefined` for any of the three compiler options selects its default. External mode can delegate validation-only `allOf` clauses alongside direct properties. Structural composition remains limited.
- For existing rbTable and stock editors that used only `structuredValues: true`, add `schemaPolicy: 'strict'` and retain `structuredValues: true` before rebuilding. This preserves typed lists and numeric `multipleOf` constraints.
- Regenerate v2 artifacts from original inputs. The compiler selects producer 12 or 13. Never edit the producer number. Run `schema-engine compile input.json --out definition.json` and then repeat with `--check` in place of `--out`. The CLI prints delegated validation warnings to stderr and rejects other warnings.

## Validation-only allOf

With the default external profile, an object may declare its editable fields directly and put additional validation in `allOf`. For example, the application validator can require a province for Spanish addresses.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "country": { "type": "string" },
    "province": { "type": "string" }
  },
  "allOf": [
    {
      "if": {
        "required": ["country"],
        "properties": { "country": { "const": "ES" } }
      },
      "then": { "required": ["province"] }
    }
  ]
}
```

The editor keeps both fields. The compiler reports delegation at `allOf[0].if` and `allOf[0].then`. Give the application validator the original schema. Add UI conditions separately to change visibility or enablement. Delegated requiredness cannot establish a collection identity.

Use explicit `type: "object"` and direct `properties`. Every branch of the nonempty array must contain only `required` for declared names or an `if` with `then` and/or `else`, optionally alongside `required`. A consequence can be a boolean or constrain declared names with `required` or `properties`. Inside `then` and `else`, string `title`, `description`, `$comment` and array `examples` are annotations. A branch may also include string `$comment` and `description` annotations. They cannot replace an assertion. The same rules apply to nested and item objects. The compiler never partially filters mixed arrays. Combining direct properties with structural contributions can still fail or yield an explicitly delegated opaque property. Strict mode retains static object composition, where fields belong in disjoint object branches and the wrapper cannot declare sibling properties.

The same declared-property check covers direct `then` and `else` with `if`, `dependentRequired`, `dependentSchemas` and the validation-only branches above. It follows existing children, local pointers and array items. Object keys inside `const` and every `enum` alternative are checked as data. The application still evaluates the predicates and validates the whole document.

A rule can constrain keys inside a dynamic map or a value edited as a whole, such as a nullable object rendered as JSON. The editor keeps that control and its siblings. The validator enforces the rule on the original document. Local references are still checked. For fixed objects, `properties: { zip: false }` prohibits a key without needing a control. A separate requirement for that key still needs a declaration. Constraints beside an editable local `$ref` use the referenced catalog. Missing names at this boundary fail with `INCOMPATIBLE_SCHEMA_COMPOSITION` at the authored rule. Both the trigger and the dependent names in `dependentRequired` must exist on a fixed object.

A static `allOf` wrapper checks dependencies against the fields contributed by all its branches. A typed map can add any key, but each record inside it still checks its fixed children. List items with only delegated assertions such as `minProperties` keep their JSON editor. If a parent becomes opaque, structural errors inside that editor no longer block compilation. Other uses of shared definitions and unresolved pointers are still checked.

For example, declaring only `address.street` and requiring `address.zip` in a consequence yields `INCOMPATIBLE_SCHEMA_COMPOSITION` at the offending key or required index with `parameters.property` set to `zip`. Declare the missing field before using it. A recoverable nested owner becomes an atomic opaque value. Its `EXTERNAL_SCHEMA_VALIDATION` warning includes the location and `parameters.ownerPath`. Supply a control for the entire property.

Conditions can restrict properties contributed by static `allOf` siblings or declared by a discriminated `oneOf` variant. Each use of a shared branch is checked against its own enclosing object. A condition can constrain a boolean schema such as `true` without changing the opaque editor. A `then` or `else` without a sibling `if` does not contribute properties. Predicates alone never declare editable fields, even when they reference nested definitions.

An unresolved local pointer in a delegated predicate reports `UNRESOLVED_SCHEMA_REFERENCE` at its `$ref`. Check the pointer and original definition. Misspelled keywords in referenced predicates are reported at their original locations. The compiler does not retrieve remote resources.

For extended conditions, a missing source reports `INVALID_UI_FIELD_CONDITION` with reason `unknown-source`, the authored `documentPath` and `parameters.sourcePath`. A grouped predicate includes its index in the path. An unsupported target such as a condition on the item wrapper reports `unsupported-target-location` at the member. Conditions inside an ignored `fields` or `item` subtree leave the original warning intact. The CLI rejects warnings other than delegated validation.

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

## Conditional primitive fields with extendedConditions disabled

Ordinary primitive UI fields may declare either one strict equality predicate
or one flat non-empty `all`/`any` group for visibility and enabled state. Group
members keep authored order and use the same ordinary primitive sources and
exact string, finite-number, boolean or null literals.

```ts
const result = compileFormDefinition({
  schema,
  extendedConditions: false,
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

## Structured drafts

Core supports visual drafts for dictionaries, unkeyed lists and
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

## Item editors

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

## Portable definitions

The experimental `@rabassoft/schema-engine/compiler` entry exports
`compileFormDefinition` and `serializeFormDefinition`. Serialize a successful
compiler result's `definition` before calling `JSON.stringify`. A hand-built
or copied definition is rejected with a TypeError. Plain JSON inputs produce
a version 2 artifact with reference links, a producer revision and fingerprints
of the schema and the complete compilation request. The producer revision
tracks normalization compatibility independently of npm prereleases.

For selected editors import `loadFormDefinition` from
`@rabassoft/schema-engine/selection`. Full forms can continue to use
`@rabassoft/schema-engine/runtime`. Both entries share the same decoder. Pass the parsed artifact once per
metadata change. On success use the returned frozen `definition` with
the corresponding schema and validator. Otherwise surface the
diagnostics and stop. Choose the optional check to match the available metadata.

```ts
const checked = loadFormDefinition(artifact, { input }); // Full compilation request
const selected = loadFormDefinition(artifact, { schema }); // Schema alone
```

A full check covers schema, uiSchema, collectionPolicies and the three effective options. Omitted UI and policies default to an empty object and an empty array. Schema-only checks ignore JSON object key order at any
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

## Definition command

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

**Migration from producers 1–11.** Regenerate v2 definitions from source with
the current compiler and deploy them together with the matching runtime. Old v2 output
fails with `producer-mismatch` even without an expectation. Leave the producer
revision to the compiler. The previous v1 compatibility rules still apply.

## Application validation and editor rules

The default is `schemaPolicy: 'external'` for both the compiler and CLI.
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

Extended conditions are enabled by default in external mode. Use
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

### Resuming a wizard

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

### Observing corrected starts

Read `runtime.getSnapshot().wizard?.initialSelectionCorrection` at creation,
then observe snapshots with `runtime.subscribe`. The frozen pair records
`requestedStepId` and `effectiveStepId`. For example, a request for C may
produce C → B locally and C → A after the initial service check. The pair
keeps its identity until another correction or the first confirmed navigation,
which clears it. An exact match has no pair. Persist the effective
`selectedStepId` in the application. Treat `wizardState` as a creation
option only. Later updates use `wizardSelection` to confirm a matching
pending request. Recreate the runtime to open a different draft.

### Application validation recipe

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

## License and source

See `LICENSE`, `NOTICE.md` and `SOURCE.md` for rights and reproducible build instructions.

## Saved fields

Available from the root, `/runtime` and `/selection` entries since 0.6.0.

```ts
import {
  getChangedFields,
  getFieldChange,
  requestFieldRestore,
  type FieldRuntimeSnapshot,
  type FormRuntime,
} from '@rabassoft/schema-engine/runtime';

function inspect<T extends object>(runtime: FormRuntime<T>) {
  return getChangedFields(runtime.getSnapshot()).map((field) => ({
    field,
    ...getFieldChange(field),
  }));
}

function restore<T extends object>(
  runtime: FormRuntime<T>,
  field: FieldRuntimeSnapshot,
) {
  return requestFieldRestore(runtime, field);
}
```

Use the actual field from the current snapshot. The array is frozen and its length counts changed managed leaves, including omitted, hidden and disabled fields. It excludes structural changes and unmatched rows. The key identifies a leaf across reordering. The path describes its current position. Read `baselinePresence` to distinguish a saved value (including null) from missing and blocked states. An undefined presence means no saved match. A blocked missing ancestor counts as absence. An incompatible ancestor prevents restoration. Structured values count once and compare by JSON content, so this indicator can differ from the existing reference-based snapshot dirty flag.

A stale or unavailable request returns undefined. Otherwise the result describes the ordinary set or remove request. Keep the existing operation listener, validation and strict application against the latest document. A saved absence removes only the leaf. For example, restoring `details.title` in `{ details: { title: 'draft' } }` against `{}` leaves `{ details: {} }`. The changed field count drops to zero while the document remains structurally dirty. Unmanaged properties are also outside this count. Do not use the count as a document equality or save check. The owner still supplies the accepted value and controls when to replace the baseline. Use the full runtime for root and child actions. Keep a single installed core shared by the adapter and the owner.

## Whole-document changes

Version 0.7.0 adds `getFormChanges` to the package root, `/runtime` and `/selection`. Use the complete immutable documents, including other rows and application extensions, with a compiled or loaded definition. This query requires no runtime.

```ts
import {
  getFormChanges,
  type FormDefinition,
} from '@rabassoft/schema-engine/selection';

export function inspectDraft(
  definition: FormDefinition,
  saved: object,
  draft: object,
) {
  const report = getFormChanges({
    definition,
    baselineValue: saved,
    value: draft,
  });
  if (!report.complete)
    return { warnOnExit: true, diagnostics: report.diagnostics };
  return { warnOnExit: report.hasChanges, report };
}
```

Check `complete` before using any list. On invalid JSON, an incompatible container or an ambiguous identity the report has `complete: false`, `hasChanges: true`, empty change lists and a diagnostic with `side`, `reason` and `path`. JSON defects can point to an array position. Identity defects identify the collection and include the offending `index`, plus `firstIndex` for duplicates. Keep the draft and resolve the problem. A complete report can still contain invalid field values. Validate the entire document separately.

Only the first failure encountered is reported. For example, when both inputs contain non-JSON values, a diagnostic on `baselineValue` leaves the draft unchecked. JSON checks precede structural matching. Never authorize a save based on `side`. If loading the definition fails, keep the draft, surface the load diagnostics and keep the unsaved warning until comparison is available.

Use `hasChanges` for exit warnings. Summing lists can count both a parent and its child. A map counts as one field even when two users edit different keys. Keep an application comparator for key-by-key merges and ensure a newly added empty parent cannot overwrite a concurrent child edit.

- `changedFields` counts managed leaves including hidden and unlisted ones. Structured values and unkeyed arrays are atomic. `unmanagedChanges` records a whole subtree at the first key outside the definition.
- `structuralChanges` includes the presence of declared containers, even empty ones. Children of a newly present object can also appear as changed fields. A report describes differences and cannot be replayed as a sequence of operations.
- `addedItems` and `removedItems` include whole rows. A change of ID is removal and addition. `reorderedCollections` exposes the before and after ID sequences only when the relative order of common IDs changed. Application order fields like `listOrder` are ordinary leaves.
- Each entry carries `path`, `before` and `after`. For example, `['columns', { itemId: 'price' }, 'label']` survives moves. Nested lists add a second item segment under their parent. Compare paths by segment. An absent value is `undefined`. A present value can be null, false, zero or an empty string. Compare JSON by content. The report uses immutable copies with null-prototype records.

To compare simultaneous edits, compute two reports against the same saved document. Compare paths including parent identities, ancestor changes, membership and order. The application owns conflict resolution. A selected editor can compute this report from the owner while continuing to use `getChangedFields` for the selected row. Import the function only where needed.

## Field inspection

Version 0.8.0 adds these queries. Import from the core root, `/runtime` or `/selection` with one shared core. All three entries also export the `FormRuntimeSnapshot` type for annotations. Use a type-only import.

```ts
import {
  getUnrepresentedIssues,
  inspectFieldState,
} from '@rabassoft/schema-engine/selection';

const snapshot = runtime.getSnapshot();
for (const { field, issue, reason, path } of getUnrepresentedIssues(snapshot)) {
  const state = field && inspectFieldState(snapshot, field);
  console.log(path, reason, issue.code, state?.failures);
}
```

Use a runtime snapshot and one of its field objects. An absent field or a field outside the snapshot returns undefined. This also applies to the synthetic root placeholders outside a selected row. Read the state again when the snapshot changes. The same field can stay hidden for a different reason. `presented` means the active field is included in the layout. `visible`, `enabled` and `valid` are independent runtime flags. An omitted field can be visible according to its conditions.

A failure gives the normalized target, member, operator and false conditions. A successful any group contributes nothing. Inherited rules include compiled section targets. The original section id is unavailable. Each predicate carries its declared comparison, scope, declared path and resolved sourcePath. Explanations omit the actual value. Source availability is editable, disabled, hidden, omitted or unavailable. The latter includes identities, fixed values, incompatible ancestors, controls outside the selected projection and root or child edits unsupported by the reduced runtime. Editable describes the runtime field only. Check application permissions, navigation and filters separately.

The issue list respects showIssues. It contains hidden targets, omitted targets (including objects bypassed by compact layouts) and selected item messages without a shell, with reasons `hidden`, `omitted` and `item`. Omission takes priority over hiding. Each entry retains its normalized issue and the field when applicable. The entry path identifies the owning node using string segments and frozen { itemId } segments, as in getFormChanges. The issue path retains numeric indices in the runtime document. In a selected projection the outer index is zero. Keep global issues separate. An empty list says nothing about validity. Use the existing validation result to decide whether to save.

### Adapter input validity

Adapters can read `runtime.getSnapshot({ invalidInput: true })` for an
immutable view with aggregate validity set to false. Document validation,
issues, subscriptions and the ordinary snapshot remain unchanged.
The projected wizard disables Complete and Next. Pass
`invalidStepInput: false` alongside `invalidInput: true` if all pending
errors are outside the current step to retain its ordinary Next state.

### Configured definitions

A leaf in `uiSchema.fields` or an item template can declare
`control: { name: 'relation', config: { source: 'customers' } }`.
The name is a nonblank string. The optional config is JSON data. Sections,
tabs, accordions, panels, grids and grid items also accept `config`.
Read it from the compiled definition. Compact section items are flattened
during compilation. When configured, their data is in the section's
`itemConfigs` in cell order, with null for unspecified cells.

The engine detaches and freezes metadata without interpreting it. Keep
functions and component classes in the host registry. Non-JSON configuration
fails with `INVALID_UI_CONFIG` at its document path. The v2 writer uses producer 13 only for emitted
control or presentation metadata. Use fully JSON compiler input to export
a configured definition. The loader accepts producers 12 and 13 and checks
that metadata matches the declared producer. Existing producer 12 files
need no regeneration. Upgrade readers before deploying producer 13.

## Locate a field

The experimental `locateField` query is available at the root, `/runtime` and
`/selection`. Pass a current field, a concrete path from the same snapshot
(for example a parse error path), a stable `FormChangePath` such as
`inspectFieldState`'s condition `sourcePath`, or a location previously
returned by the query. Capture positions before waiting. A stable path uses
`{ itemId: 'price' }` at each list level. Do not mix indices and identities.

```ts
import { locateField } from '@rabassoft/schema-engine/selection';

const destination = locateField(snapshot, [
  'columns',
  0,
  'numberConfig',
  'decimals',
]);
const current = locateField(nextSnapshot, destination);
```

The immutable result provides `path`, `stablePath`, `visible`, `enabled`,
`presented` and outer-to-inner `containers`. Section IDs, zero-based grid
cell indices, panel IDs and wizard step IDs describe the declared layout.
Closed panels, application filters and DOM focus are outside the query.
Omitted fields have an empty route. Use `inspectFieldState` for conditions.

An item editor uses index zero and starts inside its item layout. Saved
locations follow row identities across reordering within the same definition
and projection. An unknown or removed target returns `undefined`. Discard
locations when changing documents or reusing identities. A serialized copy
cannot carry the in-memory association. Both portable formats stay unchanged.

### Projecting wizard controls

A full runtime adapter can pass `pendingConfirmation: 'step'` to
`getSnapshot` to disable Next and Complete, or `'other'` to disable
Complete only. This composes with the existing input-error projection.
The frozen view retains field inspection, location and document validity.
The adapter must also guard action requests. Core stores no pending writes
and a plain `getSnapshot()` retains the ordinary wizard rules.
