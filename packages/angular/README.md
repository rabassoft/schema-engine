# @rabassoft/schema-engine-angular

**0.12.1** · MIT License · Experimental API.

For Angular, install the matching pair together.

```sh
npm install --save-exact @rabassoft/schema-engine@0.12.1 @rabassoft/schema-engine-angular@0.12.1
```

Angular Aria pilot 0.2.1 requires the 0.4.x Angular adapter. If you use that pilot, keep core and Angular at 0.4.1. Earlier distributions retain their original license terms.

Use a standalone Angular application with matching versions of Angular core, common, forms and platform-browser (>=22.0.6 <23). Keep `<app-root></app-root>` in index.html and use this as src/main.ts. Type two characters in the input to see the accepted value below it.

```ts
import { Component, ViewChild, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  compileFormDefinition,
  applyFormOperation,
  type FormOperation,
  type SchemaValidator,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  provideSchemaEngineAngularNative,
} from '@rabassoft/schema-engine-angular';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['name'],
  properties: { name: { type: 'string', minLength: 1 } },
};
const built = compileFormDefinition({ schema });
if (!built.success) throw Error(JSON.stringify(built.diagnostics));
const definition = built.definition;
const baselineValue = { name: 'Ada' };
const validator: SchemaValidator = {
  validate(_schema, value) {
    const valid =
      !!value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      'name' in value &&
      typeof value.name === 'string' &&
      value.name.length > 0;
    return {
      valid,
      issues: valid
        ? []
        : [
            {
              code: 'name',
              path: ['name'],
              parameters: {},
              fallbackMessage: 'Enter a name.',
            },
          ],
    };
  },
};

@Component({
  selector: 'app-root',
  imports: [SchemaFormDirective],
  template: `<form
      [schemaForm]="config()"
      (schemaOperation)="apply($event)"
    ></form>
    <p>{{ config().value.name }}</p>`,
})
export class App {
  @ViewChild(SchemaFormDirective) form!: SchemaFormDirective<
    typeof baselineValue
  >;
  readonly config = signal({
    formId: 'profile',
    locale: 'en',
    schema,
    definition,
    value: baselineValue,
    baselineValue,
    validator,
  });
  apply(operation: FormOperation) {
    const result = applyFormOperation(
      definition,
      this.config().value,
      operation,
    );
    if (!result.success) return console.warn(result.diagnostics);
    this.config.update((current) => ({ ...current, value: result.value }));
    const confirmation = this.form.confirmOperation(operation, result.value);
    if (confirmation.diagnostics.length) console.warn(confirmation.diagnostics);
  }
}
bootstrapApplication(App, { providers: [provideSchemaEngineAngularNative()] });
```

This small validator implements the example schema only. Keep the validator stable across edits. Confirm each accepted value synchronously in the operation callback to preserve rapid input. Replace native providers with `provideSchemaControls` for your own design system.

## Upgrading from 0.12.0

Install both packages at 0.12.1. The core runtime, compiler, CLI, public types and definition formats are unchanged. Existing producer 12 and 13 definitions still load without regeneration.

- Closing a form or replacing a definition releases presentation views and listeners without spurious failures. This also fixes retained views in item tabs.
- When a previously mounted outlet disappears, the adapter checks its owner one microtask later. Wait for that check before reading diagnostics. A live presentation reports the failure. A presentation destroyed in the same task has nothing left to report. Initial outlet checks remain synchronous.
- Native number inputs reject malformed grouping such as Spanish `0.234` instead of saving 234. Use `0,234` for the decimal. Custom parsers are unchanged.

## Upgrading from 0.11.0

Install both packages at 0.12.1. Existing producer 12 and 13 definitions still load without regeneration. There are no API removals.

**Wizard behavior changes even for existing numeric rejection handlers.** If you already call `rejectOperation(operation)` on a number, a refused draft that remains editable now blocks Next on that step and Complete on every step. See the [refusal guard](#explicit-refusal-guard) for blur, feedback and native text opt-in. The selected editor keeps its existing row protocol.

## Upgrading from 0.10.0

Install core and Angular together at 0.12.1 when using the adapter. Existing producer 12 and 13 definitions remain compatible. Keep the original schema, UI metadata and compiler options.

In full forms, [apply operations locally](#local-acceptance-in-full-forms) for immediate acceptance and [check pending input](#pending-edits-in-full-forms) before saving or closing. Selected rows still use synchronous `itemChange`. Mapped free and opaque JSON values are automatically treated as single fields. [Opt in to explicit JSON values](#explicit-json-values) to distinguish removal, JSON null and the empty string and to deliver each write synchronously.

## Upgrading from 0.8.0

Angular 0.12.1 requires exactly one shared core 0.12.1. Upgrade both packages together. Existing v2 definitions from producer 12 still load without regeneration. Run `schema-engine compile input.json --check definition.json` before rebuilding. The compiler emits producer 13 only for definitions carrying control or configuration metadata. Upgrade all readers before deploying these definitions. Keep validation in the application.

For Angular test doubles implementing `SchemaControlState`, provide the new `config` and `path` signals. Keep `visible` when upgrading from earlier releases. Check `snapshot()?.valid` for input errors as well as schema validation. Check [pending input](#pending-edits-in-full-forms) and owner work before saving or closing. Apply selected rows locally inside `itemChange` before asynchronous persistence.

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

## Two-level identified collections in current source

The PLAN-040 source projects an identified child object collection inside an
identified parent item. The application supplies the parent and child
`collectionPolicies` described in the “Two levels of identified collections” section of the [core 0.5.0 README](https://www.npmjs.com/package/@rabassoft/schema-engine/v/0.5.0).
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

## Visual structured controls

The adapter includes an editor through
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

## Application controls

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

## Explicit JSON values

Mapped free and opaque JSON values are single fields in both
editors. Read or replace the whole value through `state.formField().value`.
Keys such as `hasOwnProperty` remain data, including inside arrays. Dictionaries
with a null prototype and frozen objects are supported. The adapter keeps
Angular child tracking outside these values. Treat owner data as immutable.

Set `jsonValues: true` per mapped control to distinguish `undefined`, `null`
and `''` and deliver writes synchronously. Use the same descriptor for a
custom name returned by `choose` when needed.

```ts
provideSchemaControls({
  frame: Frame,
  controls: {
    opaque: { use: JsonEditor, jsonValues: true },
    json: { use: JsonEditor, jsonValues: true },
  },
});
```

For a structured field with JSON shape, a missing value reaches the control
as `undefined`. A frame can call `state.formField().value.set(null)` to
store JSON null, `.set('')` to store the empty string, and `.set(undefined)`
to remove the property. A mounted component can emit the same values.
Preserve the distinction in the component, including on external changes.
For example, use the literal string `null` to display JSON null in a JSON
editor and reserve an empty input for removal. Validate against the original
schema in the application, including required properties.

An outlet initializes a missing property as undefined even for a classic
value accessor or a required Angular model. Allow undefined in its type.
Both `set` and `update` propose changes synchronously for opted-in JSON.
On the full form, use `applyOperation` or, for manual acceptance, call
`confirmOperation` with each accepted operation before the next edit so
that consecutive writes see the latest accepted value. An ignored proposal
is restored from the owner on render.
For a selected item, use the decision callback described below.

With the option omitted or false, existing controls keep their clearing
behavior. Non-JSON shapes ignore the option. This is separate from
`emptyNull` for nullable scalar controls. Regenerate RC.8 definitions from the original inputs.

## Selected item typing

Both entries infer the row from a literal collection path. Preserve the tuple
with `collection: ['table', 'columns'] as const` and `satisfies SchemaItemConfig<Doc>`,
or declare `SchemaItemConfig<Doc, readonly ['table', 'columns']>`. A widened
`SchemaItemConfig<Doc>` with multiple collections yields their possible row
types. Narrow the union before accessing fields specific to one collection.

## Selected item approval

Both Angular entries accept an optional synchronous `acceptItemChange`
callback in `SchemaItemConfig`. By default the editor accepts each successful
edit automatically. In both modes `itemChange` delivers an **already accepted**
row. Always replace the matching row by identity in the owner document and
recompute issues. Ignoring that output can carry the edit into the next row
notification. Replacing the list later cannot protect two edits before render.

For example, reject a specific country while accepting other fields.

```ts
import type { SchemaItemConfig } from '@rabassoft/schema-engine-angular/item';

type Table = { rows: { id: string; country?: string; extra?: unknown }[] };

const acceptItemChange: NonNullable<
  SchemaItemConfig<Table>['acceptItemChange']
> = (op) =>
  !(
    op.type === 'set-item-value' &&
    op.target.relativePath.length === 1 &&
    op.target.relativePath[0] === 'country' &&
    op.value === 'NO'
  );
```

Include `acceptItemChange` in the configuration bound to `[schemaItem]`.
The operation carries the item identity, path and expected presence. Return
`true` to allow confirmation and `false` to reject a set or removal without
emitting a row. A rejected edit leaves the previous confirmed state in place
even before the next render. Controls must follow external bindings.
A thrown exception or a non-boolean answer rejects with
`ITEM_DECISION_FAILED` on `schemaDiagnostics`. Omit the callback or supply
undefined for automatic acceptance.

Keep the decision synchronous and free of side effects. Do not edit the
selection inside it or return a Promise. Check any newer owner state in the
callback if Angular has yet to supply it. Keep asynchronous validation and
persistence in the application. The full form continues to use
`schemaOperation` and `confirmOperation`.

## Selected application editor

Both Angular entries render the selected item independently of any
enclosing wizard. The root entry supports native field renderers.
Full forms retain navigation and the protected `runtime` member for
`SchemaFormDirective` subclasses.

For 0.12.1 use these imports for an editor with prepared definitions.

```ts
import { loadFormDefinition } from '@rabassoft/schema-engine/selection';
import {
  SchemaItemDirective,
  provideSchemaControls,
} from '@rabassoft/schema-engine-angular/item';
```

The existing core `/runtime` loader remains compatible. Importing it in a
selected route can bring back the full runtime in a multi-page application.
Use type-only imports for root types. Keep `provideSchemaControls` for all
standard presentations. Optionally replace it with `provideSchemaItemControls`
from the same Angular entry for native sections and grids only. Supply custom
tabs and accordion renderers if needed. Missing renderers produce a diagnostic.
Measure in production before switching providers because other routes may share
the same container code.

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
definitions once through `@rabassoft/schema-engine/selection`, or compile
dynamic definitions using `@rabassoft/schema-engine/compiler`.

Keep browser imports on the lightweight paths throughout the selected editor.
Use `loadFormDefinition(artifact, { schema })` on each metadata revision and
check the complete input during the build. A separate page can still import
the package roots for native rendering and dynamic compilation. Use
`import type` for types from a root entry to avoid emitting an empty import.

Generate prepared definitions with the matching core package's
`schema-engine compile input.json --out definition.json` command.
Use `--check` in CI. Regenerate producer 1–11 definitions with the current
compiler. Schema-only checks allow reordered object keys and preserve
the compiled presentation. Full input checks also verify source order.

## Application composition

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

### Typed wrappers and global wizard messages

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

### Corrected wizard starts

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

### Nested collection updates

Use immutable replacements for edited rows and retain their siblings by
reference. Keep validators and local text callbacks stable. Unaffected child
rows can keep the same model and resolved text across edits. A custom
`TextResolver` can read other items in the instance and is still evaluated
when that instance changes. A parent label can depend on the item's fields
and signals read during resolution. Replacing the local text callback also
refreshes existing list and row errors at the same locale. Avoid duplicating
row state in wrappers.

## License and source

See `LICENSE`, `NOTICE.md` and `SOURCE.md` for rights and reproducible build instructions.

## Effective field visibility

Version 0.7.0 adds a required readonly `visible: Signal<boolean>` to `SchemaControlState` in both the root and `/item`. Frames can read `inject(SCHEMA_CONTROL)` during construction and use `state.visible()` when computing matches. Test doubles implementing this interface must provide a signal such as `visible: signal(true)`.

For a mounted field, the runtime evaluates the field and its ancestors, including conditional sections. A disabled field can still be visible. The signal ignores CSS, the viewport, application filters, the active tab and the current wizard step.

For example, the wizard keeps each step mounted and hides inactive regions. A field in an inactive step can still return `visible() === true`. A failing `visibleWhen` on that field or an ancestor still makes it false. Use the wizard snapshot's `selectedStepId` to restrict counts to the current step. Omitted fields may have no mounted frame. Hidden edits still count in `changedFields()`.

The application owns the query, labels and empty message. Count only matches with `state.visible()`. Keep frames mounted, let the focused field finish editing when it stops matching a filter and always respect runtime hiding. Provide a way to clear filters and reach blocking issues. Summarize issues with no visible target separately. Document-level changes such as row moves belong in a separate summary.

## Restoring a saved property

Pass an immutable `baselineValue` containing the saved document alongside `value`. For an item editor, keep that baseline stable across edits and selection changes. Without it, a fresh external item projection uses its current value as the reference.

Add a button to the existing application frame. Both Angular entries expose the same signals. This example uses the lightweight entry.

```ts
import { Component, inject } from '@angular/core';
import {
  SCHEMA_CONTROL,
  SchemaControlOutlet,
} from '@rabassoft/schema-engine-angular/item';

@Component({
  imports: [SchemaControlOutlet],
  template: `
    <label [for]="state.id">{{ state.label() }}</label>
    <ng-container schemaControl />
    @if (state.canRestore()) {
      <button type="button" (click)="state.restore()">
        Restore saved {{ state.label() }}
      </button>
    }
  `,
})
export class PropertyFrame {
  readonly state = inject(SCHEMA_CONTROL);
}
```

Use `state.dirty()` for a changed indicator and `state.baselinePresence()` to describe the saved state. An unmatched row has no saved presence. Keep validation messages in your existing frame. The button goes through the normal owner decision, including `acceptItemChange` when supplied.

In either the root or `/item` entry, use a template reference to display the selected count without a view query. Import one version of `SchemaItemDirective` in the host.

```html
<form
  #editor="schemaItem"
  [schemaItem]="config()"
  (itemChange)="replaceById($event)"
></form>
<output>{{ editor.changedFields().length }}</output>
```

- Apply the emitted row by its own identity, even when the owner has already requested a new selection. A captured `const restoreA = state.restore` can still restore A after the owner requests B and before Angular applies the new binding. Once B is bound, the old function does nothing, even on return to A. Reading `state.restore` again from a reused control targets its current field. If the frame returns focus to a numeric input, wait for the accepted value to render first and only restore lost focus if the user has not moved to another control.
- Pass the actual saved document to each form. A placeholder `{}` describes an empty saved document and can turn restoration into removal. Replace the baseline when the owner accepts a new saved state.
- Read `changedFields()` on the form for all managed changes or on the item for the selected row. Hidden, disabled and omitted leaves count. Reordering alone does not count, but edited order properties do. Filter technical paths in the application if needed. Removing the last leaf can leave an empty parent and zero changed fields while the document remains dirty.
- Keep saving, inheritance, defaults and history in the application. Existing registrations need no change. Structural mocks of `SchemaControlState` must provide the three signals and the restore function.

## Unrepresented issues

Version 0.8.0 adds `unrepresentedIssues()` to the form and item editors, including the Angular `/item` entry. The item editor also exposes `snapshot()` with the selected row at local index zero. Both signals follow the bound projection. Until it is ready, the list is empty and the snapshot is undefined.

```html
<form [schemaItem]="config()" #editor="schemaItem"></form>
@if (editor.unrepresentedIssues().length) {
<p>Some issues have no visible control.</p>
}
```

Both Angular item entries display the built-in polite live list by default. If your application renders its own summary, set `issueSummary: 'application'` in `SchemaItemConfig`. Provide a single accessible replacement that announces every issue returned by `unrepresentedIssues()`, including issues without a field. Give omitted fields a meaningful name and identify row errors even when a control cannot receive focus. Do not rely on a filter to make the explanation visible.

Only `'application'` removes the list. Omitting the option, `undefined`, `'default'` or any unrecognized value at runtime keeps the built-in summary. You can switch modes without remounting the selected control. The underlying issues, validity and full forms remain unchanged. You can import the `FormRuntimeSnapshot` type from the core `/selection` or `/runtime` entry.

For an explanation, use `inspectFieldState(snapshot, entry.field)` from the core `/selection` entry when both the current snapshot and the issue's field exist. For example, an invalid decimal may be hidden because the format is text. Offer a link to the format control only when its availability is editable and the application can expose it. If the format is fixed by the application, explain the restriction instead. Keep edits and validation intact.

The list respects validation visibility and includes omitted, conditionally hidden and selected item issues. It excludes global errors and disabled fields that remain visible. Inactive tabs, closed panels, other wizard steps and application filters do not by themselves remove a control from the layout. Handle these cases in the application. No control changes are required.

### Pending input

**Native number inputs from 0.12.1.** The first group of a grouped integer must start with a nonzero digit. In Spanish, `0.234` now produces a parse error. Use `0,234` for the decimal or `234` for the integer. In US English, `0.234` remains a valid decimal. Ungrouped leading zeros are still accepted. Application controls keep their own parsers.

In both Angular editors, check `snapshot()?.valid === true` before saving.
It includes pending numeric and Signal Forms parse errors. Read
`parseErrors()` for their concrete paths, codes and translated messages.
A selected row uses index zero. These errors are separate from validator
issues and `unrepresentedIssues()`. The document keeps its last accepted
value. Native numbers retain invalid or incomplete text on blur. Resolve
`issue.invalid`, `issue.incomplete` or the mapped parser's issue code as
usual. The field snapshot's `valid` and `getValidationSnapshot().valid`
describe document validation only. Neither alone is a safe save guard.

A sibling edit or a fresh copy of the same value preserves pending input.
Changing that field externally, hiding or disabling it, restoring it or
switching identities discards its draft. When intentionally reloading even
equal data, call `editor.discardPendingInput()` on the form or item editor
and let Angular render. Cancel outstanding owner writes before reloading.
In a full form, each numeric control waits for the owner's accepted value
before sending the next operation on that field. For example, entering 57
and returning to 5 while 57 is outstanding still proposes 5 after 57 is
accepted. Clearing the number proposes removal. The editor tracks up to 64
values per leaf and may combine unsent edits at that limit or on blur.
An unfocused valid input shows the accepted value. A mapped numeric control
resumes the last outstanding intent on refocus so that entering the previous
value is observable. It never retries an emitted operation.
Apply operations against the current
document and return accepted values in order. Prefer synchronous
`confirmOperation` inside the output handler when possible.

### Local acceptance in full forms

For synchronous edits, call `editor.applyOperation(operation, this.value)`
once inside the emitting form's `schemaOperation` handler. Pass the ordinary
writable Angular signal used as the document in your binding. Use immutable
updates and identity equality. Keep validation pure. The editor applies the
exact operation strictly against the latest owner value, confirms it in the
runtime and sets that signal before returning. Two native edits in one
task can therefore build on each other. Mapped text inputs still coalesce
writes until delivery. The baseline stays unchanged.

Check the returned `RuntimeActionResult`. A strict conflict or a failure
to run validation leaves the signal unchanged and refuses that numeric
proposal. Ordinary validation issues still allow an accepted edit and
can make the form invalid. Diagnostics are also sent to `schemaDiagnostics`.
A copied, late or already decided operation fails with `STALE_CONFIRMATION`.
If a nested edit supersedes an undecided handler, attempting local
acceptance in that outer handler also releases its numeric proposal.
A read-only signal fails with `INVALID_OPERATION_SIGNAL`. Bind custom
controls to the accepted state and reconcile any private drafts yourself.

For transformations, cleanup or deferred decisions keep the manual API.
Choose one decision path per output. Never await inside a local acceptance
or call `confirmOperation` again for it. Continue to accept selected rows
directly in the application. This method is exclusive to `schemaForm`.

### Pending edits in full forms

`SchemaFormDirective.hasPendingInput()` is a readonly boolean
signal. Read it again on submit (including Enter), before closing a dialog
and before replacing an editor. A mapped control can already display
`casaxy` while the accepted document still says `casa`. Its same-turn writes
are coalesced before dispatch. The signal covers this interval and numeric
queues. A valid snapshot alone can still describe the earlier document.
A blocked action is never replayed.

For nonnumeric writes the owner takes responsibility at dispatch. Set an
owner busy signal inside the callback before deferring a decision. Prefer
applying the operation locally and confirming it immediately. Confirm before
writing to the same field again inside the handler. Track pending
validation, persistence and any draft a control keeps before writing its
model separately. A parse error alone affects validity, not readiness.
The selected editor continues to apply each accepted row immediately.

`SchemaFormDirective.pendingEdits()` returns a frozen list of concrete field
paths, one per live numeric queue. It includes a removal or null proposal
and stays populated between consecutive writes on that field. Read the
signal again after a reorder. Paths reflect the current indices. A valid
number waiting for confirmation leaves `snapshot().valid` unchanged. An
incomplete number can coexist with a previous unconfirmed edit.

A synchronous refusal can leave a number or native text visible even
after the queue clears. The document still contains the accepted value.
In the tested native controls the display reverted on blur. The tested
custom text control reverted immediately. Other controls can behave differently.
A stale owner copy written in the same task can also overwrite a native
text edit. Never infer acceptance from a valid snapshot and an empty
queue. Report refusals immediately and block saving until the displayed
draft agrees with the owner's decision. Ignore obsolete responses.

#### Explicit refusal guard

`editor.unresolvedRefusals()` returns a frozen list of current field paths
for explicitly refused drafts in full forms. Read it again on submit and
close. A refusal alone leaves validity and `hasPendingInput()` unchanged.
The user can keep typing after a refused first digit. Correction or blur
normally clears the path. An incomplete number still needs correction.
A replacement of that field or an explicit discard also ends the draft.
Sibling updates and reordering preserve the guard.

For native and mapped numbers call `editor.rejectOperation(operation)`.
To include native plain text, use the following branch inside the current
`schemaOperation` callback **before** calling `applyOperation`. Supply
the application's own `decline` policy.

```ts
if (this.decline(operation)) {
  if (!editor.rejectOperation(operation, { nativeText: true })) {
    this.unresolvedRefusal.set(true);
    this.notice.set('Edit refused. Review the accepted value before saving.');
    return;
  }
  const fields = editor.unresolvedRefusals().map((path) => path.join('.'));
  this.notice.set(
    fields.length
      ? 'Edit refused in ' +
          fields.join(', ') +
          '. Correct the entry or leave the field to restore the accepted value.'
      : 'Edit refused. The accepted value was retained.',
  );
  return;
}
```

Use the refusal check in the save example below in your close handler too.
Keep the owner flag for failures and controls outside the signal.
The one-argument call still declines
only numeric proposals. The native text option excludes registered text
controls, even those mapped to `input` or `textarea`. Their drafts do not
block the wizard automatically. Track them in the application along with
unanswered or deferred text decisions and private buffers. The selected editor keeps its
separate row decision protocol.

In a full wizard, a live refusal disables Next on its own step and
Complete across all steps. Previous keeps its usual navigation rules.
A blocked forward request reports `UNRESOLVED_REFUSAL` with the field
path and action, including before repaint. Correct the draft or leave the
field to restore the accepted value, then request navigation again.
Applicable parse errors take priority over refusals, followed by pending
confirmations. The wizard never retries a blocked request automatically.

**Announce the refusal when it happens.** The wizard disables the affected
buttons without displaying or announcing the reason. Use an accessible
status message that identifies the field and explains how to correct it.
A single click on Next can first move focus out of the refused field.
If blur restores the accepted value before the click is handled, the
guard clears and the same click can advance with that value. The user
may otherwise miss that the edit was discarded.

#### Save example for 0.12.1

Handle Enter and clicks through the same form
submit handler. Keep the submit button enabled so a blocked attempt can
explain what to do. Bind `config()` to the owner's `value` and `baseline`
signals. Use `signal` and `viewChild` from `@angular/core`.

```html
<form
  [schemaForm]="config()"
  (schemaOperation)="apply($event)"
  (submit)="save($event)"
  novalidate
>
  <button type="submit">Save</button>
  <p role="status">{{ notice() }}</p>
</form>
```

```ts
readonly editor = viewChild(SchemaFormDirective);
readonly saving = signal(false);
readonly ownerBusy = signal(false);
readonly unresolvedRefusal = signal(false);
readonly notice = signal('');

apply(operation: FormOperation) {
  const editor = this.editor();
  if (!editor) return;
  const result = editor.applyOperation(operation, this.value);
  if (!result.success) {
    this.unresolvedRefusal.set(true);
    this.notice.set('Edit refused. Review the accepted value before saving.');
    this.report(result.diagnostics);
  }
}

async save(event: Event) {
  event.preventDefault();
  const editor = this.editor();
  if (this.unresolvedRefusal() || editor?.unresolvedRefusals().length) {
    this.notice.set('Resolve the refused edit before saving.');
    return;
  }
  if (this.saving() || this.ownerBusy() || editor?.hasPendingInput()) {
    this.notice.set('Please wait, then press Enter or click Save again.');
    return;
  }
  if (editor?.snapshot()?.valid !== true) {
    this.notice.set('Check the form before saving.');
    return;
  }
  this.notice.set('');
  const accepted = this.value();
  this.saving.set(true);
  try {
    await this.persist(accepted);
    this.baseline.set(accepted);
  } finally {
    this.saving.set(false);
  }
}
```

The editor clears the paths it tracks when each draft is reconciled.
Use the separate owner flag for application failures and any refusals
the editor cannot track. Clear it only after reconciling **all** such
fields, even if an unrelated edit succeeds.
For example, let the user reload the accepted document after confirming
the loss of local drafts. Cancel stale callbacks before replacing the editor.
Do not reset sibling drafts automatically. A blocked Enter requires another
submit after the application and editor are ready.

Check the same guard before closing a dialog or destroying the form.
Destroying it drops unsent edits. For example, after typing `12,5`, the
document can still contain 5 and the first proposal can be 1. Wait until
the final value is reflected in the editor.

In `(schemaOperation)`, call `editor.rejectOperation(operation)` to
decline a numeric proposal synchronously. It returns true once for the
exact active numeric output. A copy, a late call, a superseded or already
decided operation, or an unrelated programmatic request returns false.
A refusal releases only that proposal. The next edit uses the accepted
document, and sibling drafts survive. Do not schedule a write for a
refused operation. Handle the refusal in the application.

A synchronously resolved field settles when dispatch returns. For a delayed
owner, apply strict operations in order and pass the new document back
through the binding. Track other controls, programmatic requests and
external writes separately. Wait for the accepted document to reach the
editor. When a later edit is still held behind an unanswered proposal on
blur, `schemaDiagnostics` reports a `PENDING_CONFIRMATION` warning with
`parameters.action` equal to `blur` and the field's `dataPath`. A single
outstanding proposal is observable through the signal alone. A slow
response and a silent refusal look alike. The warning neither cancels
nor retries work. An external value identical to a proposal looks like
acceptance. To abandon outstanding
edits, cancel stale owner callbacks and call `discardPendingInput()` on
the editor. This discards all drafts, including those in sibling fields.
Handle rejected operations explicitly before allowing a save.

The selected item editor keeps its synchronous session. Use
`acceptItemChange` to refuse an edit. Ignoring `itemChange` leaves the
session committed. In `/item`, apply each accepted row to the local
document immediately inside `itemChange`, by identity, before starting
asynchronous persistence. Delaying that update can interrupt a fast
sequence of keystrokes in a transformed control. A stale reply can replace
a newer document. Track the revision per row and ignore stale replies.
Order or version-check writes on the server as well.

A wizard disables Next on the affected step and Complete across steps
while a parse error, unresolved refusal, buffered write or numeric
confirmation remains. For these blockers a direct request reports the
first applicable cause in priority order, `PENDING_INPUT`,
`UNRESOLVED_REFUSAL`, then `PENDING_CONFIRMATION`. Previous retains
its usual rules. Confirming an edit does not retry navigation.

### Late refusal

On a full form, use `editor.rejectPendingOperation(operation)` after the
`schemaOperation` handler returns to decline one outstanding numeric write.
Keep the original output object. For example, when a price check fails,
cancel any work that could still publish that price, then handle the decision.

```ts
onPriceDeclined(operation: FormOperation) {
  const editor = this.editor();
  if (!editor?.rejectPendingOperation(operation)) return;
  this.showPriceRefusal();
}
```

The method returns true once for a live proposal. It returns false for a
copy, an already settled or superseded operation, another editor, a
programmatic request or a call during operation dispatch. During the
synchronous handler, use `rejectOperation` instead. For delayed acceptance
apply the operation strictly against the current document and update the
binding. A host update becomes visible to the editor only when delivered.

A refusal can emit the next proposal **before the method returns**. Retire
the old request before calling it. Recheck `hasPendingInput()` before saving.
If 7 was followed by 8, the proposal for 8 uses the last accepted price.
If there is no newer input, the editor restores the accepted number.
An unfinished decimal in this field or any other field keeps its text and
error. If the user corrects `7,` back to a refused `7`, the correction
counts as a new edit. The pending signal covers the interval before a
transformed control delivers that edit. Use `discardPendingInput()` only
to abandon every draft intentionally.

This API does not cancel application callbacks. A stale document published
later is still an external update. The selected editor keeps its synchronous
`acceptItemChange` contract.

### Configured controls

For a mapped field, `control: { name: 'relation', config: { source: 'customers' } }`
in the UI Schema takes precedence over `choose`. Read the JSON with
`inject(SCHEMA_CONTROL).config()` and narrow it before use. The signal
returns undefined without configuration. Test doubles implementing
`SchemaControlState` must provide this signal. The application still
registers components and the fallback control for each field type.

An unregistered explicit or chosen name falls back to the type and emits
`UNKNOWN_SCHEMA_CONTROL` with its name and concrete path. The control signal
names the resolved control. If the type itself
is unregistered, an unknown explicit name still triggers a warning.
Register the type renderer as well. A nullable field uses native null
semantics by default. An explicit mapped control skipped for that reason
reports `NULLABLE_SCHEMA_CONTROL`. Opt in to `emptyNull: true` only if the
application can treat a cleared value as empty. Non-JSON configuration
fails compilation with `INVALID_UI_CONFIG`.
A custom section reads `section.definition.config`. A panel renderer reads
`panel.definition.config`. Render child outlets as usual.

## Reveal a field

In a mapped control, `inject(SCHEMA_CONTROL).path` is a read-only signal
of the current concrete path. Read it against the current snapshot before
a reorder. Selected editors project the selected row to index zero. Test
doubles implementing `SchemaControlState` must supply the path signal.
For a condition, pass its stable `sourcePath` straight to `locateField` instead.

Use the experimental `revealField` helper from the root or `/item` after
the editor has rendered. Capture the location when building an error link.
For example, in a selected editor with a parse error, keep the following
callback for the link's activation.

```ts
import { locateField } from '@rabassoft/schema-engine/selection';
import { revealField } from '@rabassoft/schema-engine-angular/item';

const snapshot = editor.snapshot();
const target = snapshot && locateField(snapshot, editor.parseErrors()[0]?.path);
const activate = () =>
  revealField(editor, target, {
    prepare: () => filter.set(''),
  });
```

Pass a current field or an original location. Only `focused` confirms focus.
`omitted`, `hidden` and `disabled` preserve schema rules. For a hidden field
use `inspectFieldState` to offer a link to a controlling field. On
`inactive-step`, request a normal wizard transition from the owner, wait for
the accepted step to render and retry. Never bypass validation. For
`unavailable`, `not-rendered`, `not-focusable` or `failed`, keep the error
accessible and let the user choose another action. A newer request, a focus
move or destruction can return `cancelled`. The optional async
`prepare(location, signal)` can lift a filter on an existing renderer. Honor
the abort signal before making delayed UI changes.

Native tabs and accordions open from outside in. For application panels,
keep their outlets mounted and bind `[openPanel]` on
`schema-presentation-panel-outlet` to an idempotent function receiving the
panel ID. Mark a custom focus target with `data-schema-focus` or return an
element inside the renderer from `control(host, location)`. Ordinary inputs,
selects and textareas need no marker. Focus and blur retain their usual
effects, including validation by the control. The helper issues no edit.
