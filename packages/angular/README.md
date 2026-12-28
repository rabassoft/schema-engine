# @rabassoft/schema-engine-angular

Angular 22 headless adapter and accessible native HTML renderers for Schema
Engine.

## Release status

- Public verified Experimental `0.4.1` is available exactly and under `next`,
  `latest` and unqualified resolution from protected commit `028a98c`, with
  repository-backed npm provenance.
- Core `latest` and unqualified resolution now select verified `0.4.1`, so the
  default dependency pair is coordinated M23 evidence.
- Required core `0.4.1` is likewise public and verified under `next`; the
  packed core peer floor remains `^0.4.0`.
- API classification: Public + Experimental + Active.
- Installing or versioning this package does not promote any API to Stable.
- Recommended M23 channel: exact `0.4.1`, `next` or `latest`. Routing does not
  imply stability.
- Experimental incompatible changes require at least a MINOR release and an
  approved contract; no support SLA is provided.

The following commands install the verified public Experimental `0.4.1` pair:

```sh
npm install @rabassoft/schema-engine@next
npm install @rabassoft/schema-engine-angular@next
```

## Installation contract

Consumers install both Schema Engine packages and aligned Angular peers:

```text
@rabassoft/schema-engine-angular 0.4.x
@rabassoft/schema-engine ^0.4.0
@angular/core >=22.0.6 <23.0.0
@angular/forms >=22.0.6 <23.0.0
```

`@angular/core` and `@angular/forms` must resolve to the same exact Angular
version. Supporting Angular packages used by an application must use that same
version.

| Adapter | Core     | Angular core/forms | Build Angular | Tested Angular endpoints | Status                       |
| ------- | -------- | ------------------ | ------------- | ------------------------ | ---------------------------- |
| `0.3.x` | `^0.3.0` | `>=22.0.6 <23.0.0` | `22.0.6`      | `22.0.6` / `22.0.7`      | Public Experimental verified |
| `0.4.x` | `^0.4.0` | `>=22.0.6 <23.0.0` | `22.0.6`      | `22.0.6` / `22.0.7`      | Public Experimental verified |

The latest compatible endpoint verified for public `0.4.0` is Angular
`22.0.7`. Later patches require fresh evidence and do not change the lower
bound.

## Supported import and boundary

> Exact base Angular `0.4.1` and `next` consumers are verified with public core
> `0.4.1`. Base Angular `latest` and unqualified installs now resolve verified
> `0.4.1` together with core.

For the published version import from `@rabassoft/schema-engine-angular`. Deep imports into `dist`,
`src`, or other physical paths are unsupported.

The package provides the Angular 22 adapter, renderer extension contract, and
native HTML renderers for the SPEC-001/SPEC-002/SPEC-003 subset.
`SchemaFormDirective` projects normalized inline object groups, fixed
homogeneous collection/item groups and primitive leaves recursively; an
application supplies one controlled config and applies emitted deep or stable
collection operations:

```html
<form [schemaForm]="config()" (schemaOperation)="applyOperation($event)"></form>
```

Object/collection/item groups use semantic fieldsets, localized text and
collision-safe canonical IDs. Item views and leaf intentions follow stable item
identity across movement; remove/move actions are fixed and accessible, while
insertion remains application-owned. Native leaves remain replaceable through
the renderer extension contract. The adapter does not own domain data,
identity, validation, persistence, submit flows, or runtime behavior.

Native string, number/integer and boolean renderers expose a localized explicit
set-null intention and a visible confirmed-null status for accepted nullable
leaves. Current source extends that behavior to string enums with explicit null. Manually authored
`AngularFieldTextSnapshot` values must supply the required `setNullLabel` and
`nullValueLabel`, `fixedMissingLabel`, `fixedUnavailableLabel` and
`fixedIncompatibleLabel` strings in addition to `clearLabel`; this is a
coordinated Experimental source migration with core's required `nullable`
member.

Current source also exports `SchemaFixedValueRendererComponent`. The native
provider selects it at rank 30 for an own normalized `fixedValue`; it presents
only the actual controlled value or its localized static state, remains
non-focusable and emits no mutation or focus intention.

Current source projects normalized semantic strings as native `email` and
`date` inputs while keeping `date-time` textual so RFC 3339 timezone data is
preserved exactly. Native validity is presentational; runtime issues still come
only from the configured replaceable validator. String-enum select precedence
is unchanged.

Current source also accepts the optional core `asyncValidator` through the
existing controlled configuration, projects immutable async state through the
existing snapshot Signal and exposes `retryAsyncValidation()` on
`SchemaFormDirective`. Core owns generations, cancellation and stale-result
suppression; the adapter and renderers own no scheduler, transport or retry
policy.

Current source also projects core predicate or flat `all`/`any` conditional
primitive-field state. Angular consumes only the resulting snapshot booleans;
it does not inspect or evaluate condition definitions. The
Internal field host keeps the selected renderer mounted while removing a
hidden field from display, sequential focus and the accessibility tree. Native
editable controls and their clear/set-null actions are disabled when the
snapshot is disabled. A custom renderer must likewise honor
`snapshot.enabled` for accessible presentation; the outlet routes stale custom
outputs through core's final rejection gate while either `snapshot.visible` or
`snapshot.enabled` is false. Conditional transitions do not re-run renderer
selection or replace private Signal Forms edit buffers.

This is a coordinated Experimental source migration: custom renderers and
manually authored renderer snapshot fakes must consume the newly required
`visible` and `enabled` flags. The capability is not present in published
`0.4.1`; a later core/Angular MINOR and its release remain separately gated.

Current source also exports `SchemaStringEnumArrayRendererComponent` from the
existing root entry point. `provideSchemaEngineAngularNative()` selects it only
for the exact atomic core `string-enum-array` definition. It uses a labelled
native `<select multiple>` with private index tokens, preserves confirmed
domain ordering, immediately reconciles rejected intentions, and never turns
the field into an identity-based collection.

Missing and present-empty selection status are distinct. Invalid controlled
duplicate, unknown, non-string or sparse values are kept losslessly: native
selection is disabled while the field host and whole-value clear action remain
accessible. Manually authored `AngularFieldTextSnapshot` values must therefore
also supply `missingSelectionLabel` and `emptySelectionLabel`. This Public
Experimental source migration requires the same separately approved future
core/Angular MINOR; published `0.4.1` remains unchanged.

Current source also projects the core-owned bounded discriminated nested-object
definition. Angular consumes only normalized `children` and the active
`DiscriminatedObjectRuntimeSnapshot`; it neither inspects raw `oneOf` nor
selects a branch. The existing string-enum renderer presents the discriminator,
common child hosts are retained where identity permits and inactive branch
hosts are removed. Consumers with exhaustive core definition or snapshot
readers must add the new discriminated-object cases documented by core; Angular
renderer contracts themselves do not widen. Delivery remains part of the same
separately approved coordinated future MINOR, and published `0.4.1` is
unchanged.

Current source also projects the core-owned sole-root linear wizard natively.
Angular consumes only normalized definitions, immutable snapshots and neutral
wizard actions; it never reads raw UI Schema, derives validation/progress or
confirms selection itself. The application handles `schemaWizardIntention` and
may call `confirmWizardSelection()` or `rejectWizardIntention()`; the directive
also forwards previous, next and complete requests. Every step host is mounted
once, inactive hosts remain hidden/inert, confirmed navigation focuses the new
heading and atomic host failures suppress partial projection.

Consumers with exhaustive core root-presentation or text-context readers must
add the M34 wizard cases. `AngularControlledFormConfig` inherits optional
`wizardState`, and `SchemaFormDirective` exposes the new controlled action
surface without exporting wizard host internals or adding an Angular renderer
SPI. This Public Experimental source change requires a separately approved
coordinated MINOR; published `0.4.1`, entry points and dependencies are
unchanged.

The current source projects static sections, tabs, accordions and logical grids
at the root and on direct nested-object and collection-item template owners
through the Public Experimental container SPI with mandatory native fallback.
Published `0.3.x` artifacts remain the earlier root-only historical contract.
Published `0.4.0` includes these local forests and is available by exact
version, `next` or `latest`. Current source supports both the atomic string-enum field and free ordered string or number lists. Primitive arrays and third-level collections inside item templates, tuples, external references and generated identity remain deferred.

## Two-level identified collections in current source

The PLAN-040 source projects an identified child object collection inside an
identified parent item. The application supplies the parent and child
`collectionPolicies` described in the [core example](../core/README.md#two-levels-of-identified-collections-in-current-source).
A child address names the parent collection path and ID, the child-relative
collection path, and, for an item or leaf, its child ID and relative node path.
IDs are application-owned, stable and unique within each concrete list.

`SchemaFormDirective` exposes `requestInsertItem` for a parent and
`requestInsertChildItem` for a child; the host supplies the ID, item and
placement. It also forwards child reads, set/remove/move and focus actions, plus
lineage validation and touched-state methods. For example, with a directive
reference named `form`:

```ts
form.requestInsertChildItem(
  {
    kind: 'child-collection',
    parentCollectionPath: ['sections'],
    parentItemId: 'billing',
    relativePath: ['fields'],
  },
  'summary',
  { id: 'summary', label: 'Summary' },
  { kind: 'end' },
);
```

The host handles `schemaOperation`, applies the emitted operation to its
latest controlled value, and supplies the accepted value back; the directive
does not generate IDs or persist changes. Removing, moving or invalidating an
identity can make an outstanding intention stale. The shared
[identified sections scenario](../../apps/reference-scenarios/README.md)
exercises this in the Angular reference. This is current source under PLAN-040,
not published `0.4.1`; deeper collections and cross-parent moves remain outside
the accepted scope.

## Configuration fields in current workspace source

The native provider includes `SchemaPrimitiveArrayRendererComponent` for free string and finite-number lists. The ordered editor exposes add, edit, move, remove and clear. The existing native string-enum select also accepts nullable string choices and exposes separate Set null and Clear actions. Both use the application's confirmed value. The reference catalog demonstrates these behaviors in **Controlled primitive lists** and **Nullable string choices**.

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

## Visual structured controls in the development build

The local M40 pair includes an editor through
`provideSchemaEngineAngularNative()` when core compiles a field as
`structured-value`. Use `structuredValues: true` at compilation. Public
0.4.1 predates this feature. Nested records, maps, list items and type
choices are generated from the normalized definition. Confirm proposes
one controlled change. Cancel discards local inputs. External replacement
blocks confirmation until the editor is reopened.

Use `provideStructuredControls` alongside the native provider to customize
scalar leaves and labels within drafts. The resolver can inspect the owner
field, relative segment path, selected shape, label and locale.

```ts
provideStructuredControls(({ field, path, shape }) => {
  if (field.name !== 'commands') return undefined;
  if (!path.length) return { labelProperty: 'caption' };
  if (path.at(-1) === 'icon' && shape.kind === 'string') {
    return { label: 'Icon', component: IconPicker };
  }
  return undefined;
});
```

Implement `StructuredScalarControl` with Angular inputs `context` and
`value` and an output `valueChange` carrying a string, number or boolean.
Use `context.label` for the accessible name. The editor checks each
emission against the current scalar type. Use `keyLabel` to customize
map key captions. Existing `provideSchemaRenderer` registrations select
top-level fields and can still replace the whole structured renderer.

## Application controls in the development build

Import `provideSchemaControls`, `SchemaControlOutlet` and `SCHEMA_CONTROL`
from the Angular package root. The provider includes native fallback renderers.

```ts
provideSchemaControls({
  frame: FieldFrame,
  controls: {
    text: { use: 'input' },
    number: NumberInput,
    select: {
      use: SelectInput,
      inputs: (state) => ({ items: state.options() }),
    },
    boolean: Toggle,
    union: SizeInput,
    map: ColorMapInput,
  },
});
```

The frame injects `SCHEMA_CONTROL` and imports `SchemaControlOutlet` to
place `<ng-container schemaControl />`. Use the same token for label, help,
errors and accessible IDs. The control connects through Angular FormField.
A frame may bind its own control to `state.formField` instead. A per-control
`frame`, extra `directives`, custom `inputs` and a provider-level `choose`
are optional. Selecting a declared empty string choice writes that value.
Use null or undefined to clear a selection. Empty free text requests removal.
Showing validation errors leaves focus and interaction state unchanged.
Nullable fields keep the native renderer unless `emptyNull: true` is set.
Fixed fields retain their existing renderers. Custom controls receive conditional enablement through the form field and `state.enabled()`.

Grid cells expose `item.visible`. Bind `[hidden]="!item.visible"` on the cell
and keep its entry outlet mounted. On the outer identified collection UI,
set any of `showLabel`, `showItemLabel`, `showRemove` and `showMove` to
false to suppress the corresponding native legends and buttons.

## Selected application editor on develop

Import `SchemaItemDirective`, `provideSchemaControls`, `SCHEMA_CONTROL`,
`SchemaControlOutlet`, section types and presentation entry outlets from
`@rabassoft/schema-engine-angular/item` for the lightweight editor. Supply
every required control including structured ones. This entry omits native
field fallback, list management views and wizard navigation. Use the root
for built-in renderers, including fields requiring native fallback such as
fixed values or nullable fields without `emptyNull`.
The original controlled form and selected editor remain available there.

Both selected editors report blocked forced-blur writes as
`ITEM_EDIT_DISCARDED` through `schemaDiagnostics`. Cancel asynchronous
callbacks belonging to the departing item. External validation failures
without a displayed field appear in the selection summary. Load prepared
definitions once through `@rabassoft/schema-engine/runtime`, or compile
dynamic definitions using `@rabassoft/schema-engine/compiler`.

Keep browser imports on the lightweight paths throughout the selected editor.
Use `loadFormDefinition(artifact, { schema })` on each metadata revision and
check the complete input during the build. A separate page can still import
the package roots for native rendering and dynamic compilation. Use
`import type` for types from a root entry to avoid emitting an empty import.

Generate prepared definitions with the matching core package's
`schema-engine compile input.json --out definition.json` command.
Use `--check` in CI. Regenerate producer 1 and 2 definitions before using
producer 3. Schema-only checks allow reordered object keys and preserve
the compiled presentation. Full input checks also verify source order.

## Application composition on develop

Register `opaque` for externally validated JSON fields or use `choose(field)`
to inspect the normalized shape. A frame reads `state.sibling('kind')`
reactively from the same parent and writes through `state.formField`.
Treat returned values as read-only. Missing siblings return undefined.
`state.options()` includes the choices of `string-enum-array`.
Bind `state.enabled()` for controls that implement their own interaction.
Use the directive snapshot for wizard validation status.

With `provideSchemaControls`, optional `tabs` and `accordion` components
receive `presentation`. Mount one `SchemaPresentationPanelOutletComponent`
per panel using `[panel]="panel.definition"`. Keep inactive panels mounted.
The existing `section` input and entry outlet are unchanged.

The full Angular entry supports `object`, `collection`, `item`, `wizard` and `wizardStep` component
types. Each receives `model` and `content`. Render the latter exactly once
using `NgTemplateOutlet`. Keep it mounted and provide accessible headings,
actions, validation and status messages. The framework owns the projected
fields, nested rows and step outlets.

- Objects expose `definition`, `snapshot`, `texts` and `disabled`. Keep their
  content inside a disabled fieldset when required.
- Wizard steps expose `definition`, `snapshot`, `label` and `headingId`. Assign
  that ID and `tabindex="-1"` to the heading to preserve focus management.
- Collections expose `definition`, `snapshot`, `texts` and `insert(id, item)`
  at both levels. Supply a complete item with a unique matching identity.
  Render identity errors, visible issues and an add button inside the wrapper.
- Rows expose those data inputs, `remove()`, `moveEarlier()`, `moveLater()`,
  `previousItemId` and `nextItemId`. Respect the list visibility settings.
- Wizards expose `definition`, `snapshot`, `label`, `steps`, `texts`, `previous()`,
  `next()` and `complete()`. Use `snapshot.controls` and render each step's
  progress and validation at `step.statusId`. Navigation stays controlled.

Local `text(key, fallback)` receives wizard and step labels as keys. Other
wizard keys use `wizard.` plus previous, next, complete, position, unvisited,
visited, error, completed, provisional-validation, pending-validation or
failed-validation. Position supports `{position}` and `{count}`. Identified
collections use the path plus `.item`, `.remove-item`, `.move-item-earlier`
or `.move-item-later` with one-based `{index}`. Primitive lists use the path
plus `.list-add`, `.list-remove`, `.list-move-earlier`, `.list-move-later`,
`.list-item`, `.list-empty`, `.list-initialize` or `.list-unavailable`.
Issue keys use `issue.<code>`. Return the fallback for unknown keys.

### Typed wrappers and global wizard messages on develop

Import the following types from `@rabassoft/schema-engine-angular` and replace
local declarations of the corresponding `model` input. Both Angular entry
points export these types. Use the full entry to render a wizard.

| Registration | Required model type     |
| ------------ | ----------------------- |
| `object`     | `SchemaObjectModel`     |
| `collection` | `SchemaCollectionModel` |
| `item`       | `SchemaItemModel`       |
| `wizard`     | `SchemaWizardModel`     |
| `wizardStep` | `SchemaWizardStepModel` |

For example, declare `readonly model = input.required<SchemaWizardModel>()`
or a public `@Input({required: true}) model!: SchemaWizardModel`. Components
with missing or incompatible models now fail type checking at registration.
A collection or row wrapper must accept both levels. Pass the object directly
to `provideSchemaControls` or use `const config = { ... } satisfies SchemaControls`.
An explicit `: SchemaControls` annotation can erase the concrete input type
before the provider checks it. Keep the `content` input and project it once. Registered wizards now own the global
summary. Include this fragment in their template when using a signal input.

```html
@if (model().globalIssues.length) {
<div role="alert">
  @for (issue of model().globalIssues; track $index) {
  <p>{{ issue.message }}</p>
  }
</div>
}
```

The list is empty until completion exposes global issues. Each entry keeps
the validation issue and adds a message resolved by the local
`text('issue.' + code, fallback)` callback. The fallback is the supplied
`fallbackMessage` or the code. The built-in wizard places this summary after
the current step. A focus change or unrelated edit preserves the current
message. A locale, text callback or fallback change refreshes it. Provide a saved `wizardState.selectedStepId` when creating
the form to request draft resumption. Read the actual selection from the
wizard snapshot and keep confirming subsequent navigation.

### Corrected wizard starts on develop

The full form emits `schemaWizardSelectionCorrected` after installing each
corrected initial snapshot. Read both IDs even if a service may later move
the selection earlier. A valid start, ordinary edits and navigation produce
no such event. Handle navigation through the existing intention channel.

```html
<form
  [schemaForm]="config()"
  (schemaWizardSelectionCorrected)="draftStep.set($event.effectiveStepId)"
></form>
```

Keep the creation configuration stable when recording a draft. Use a separate
signal for storage and create a fresh form when opening another draft.
If replacement fails, the last accepted form stays visible. Its outstanding
validation can no longer emit a correction for the requested draft. Handle
the configuration error via `schemaDiagnostics`.
The core guide covers initial and remote corrections and an application-owned
debounce example.

### Nested collection updates on develop

Use immutable replacements for edited rows and retain their siblings by
reference. Keep validators and local text callbacks stable. Unaffected child
rows can keep the same model and resolved text across edits. A custom
`TextResolver` can read other items in the instance and is still evaluated
when that instance changes. A parent label can depend on the item's fields
and signals read during resolution. Replacing the local text callback also
refreshes existing list and row errors at the same locale. Avoid duplicating
row state in wrappers.
