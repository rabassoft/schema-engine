# Editing one identified row

This workspace feature implements [SPEC-040](../specs/040-selected-item.md). It requires matching builds of core and Angular. The published 0.4.1 packages predate this feature.

## Angular example

Compile the complete schema once with a collection policy. Supply the immutable whole document, the selected identity and the issues the application has already calculated. Keep the existing native or application renderer providers. No application validator adapter, list controls or manual confirmation handler is required here.

```ts
import { Component, computed, input, output } from '@angular/core';
import type { FormDefinition, ItemIssue } from '@rabassoft/schema-engine';
import {
  SchemaItemDirective,
  type SchemaItemConfig,
  type SchemaText,
} from '@rabassoft/schema-engine-angular';

interface Row {
  readonly id: string;
  readonly name: string;
}
interface Document {
  readonly rows: readonly Row[];
}

@Component({
  selector: 'row-editor',
  imports: [SchemaItemDirective],
  template: `
    <form
      novalidate
      [schemaItem]="config()"
      (itemChange)="changed.emit($event)"
      (submit)="$event.preventDefault()"
    ></form>
  `,
})
export class RowEditor {
  readonly schema = input.required<unknown>();
  readonly definition = input.required<FormDefinition>();
  readonly value = input.required<Document>();
  readonly selected = input.required<string>();
  readonly issues = input<readonly ItemIssue[]>([]);
  readonly locale = input('en');
  readonly text = input<SchemaText>((key, fallback) => fallback);
  readonly changed = output<Row>();

  readonly config = computed<SchemaItemConfig<Document>>(() => ({
    schema: this.schema(),
    definition: this.definition(),
    collection: ['rows'],
    itemId: this.selected(),
    value: this.value(),
    issues: this.issues(),
    locale: this.locale(),
    text: this.text(),
  }));
}
```

The example requires `collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }]` at compilation. Keep `structuredValues: true` for schemas with typed dictionaries or unions. The usual declaration for the item UI is `uiSchema.fields.rows.item`. The item presentation is rendered even when the collection itself is omitted at the form root.

This example delegates synchronous acceptance by default. To reject individual edits, supply [acceptItemChange](../../packages/angular/README.md#selected-item-approval) in the config. Only a synchronous true permits confirmation. Returning false leaves the previous accepted row intact. Ignoring itemChange cannot veto a change. Handle every output by immutably replacing the matching row by its identity in the owner's document and recalculating the issues. Accepted writes are immediately available to the next control event. A new bound document supersedes the session value. Provide baselineValue explicitly for a separate dirty reference. Without it, each external input establishes the projection baseline. Missing or ambiguous identities detach the view. Use schemaForm with schemaOperation and explicit confirmation if the application needs to manage child collections or coordinate asynchronous persistence. The editor cannot observe a new owner value until Angular supplies the input.

Use item-relative issues such as `{ code: 'required', path: ['name'], message: 'Enter a name' }`. With `issuePaths: 'document'`, supply the complete array of document issues, including paths such as `['rows', 3, 'name']`. The editor selects the current index and maps its paths to the projected row. The owner remains responsible for global and unrelated messages. A custom control must respond to its external bindings, discard partial input on blur or owner change and cancel delayed callbacks. The renderer snapshot key includes the identity.

When a selection or definition change forces blur, the adapter blocks synchronous writes from the departing row. A blocked leaf edit emits one `ITEM_EDIT_DISCARDED` warning through `schemaDiagnostics`. It includes the departing `parameters.itemId`, `parameters.collectionPath` and relative `dataPath`. The attempted value stays private. A clean blur emits no warning. Issues for omitted or conditionally hidden fields appear with their path in the selected summary. Displayed controls remain responsible for their own messages.

## Portable definitions

[SPEC-042](../specs/042-modular-item.md) supports a separate metadata producer. Run it when the schema, layout, policies or package version changes. Use matching package versions for the producer and consumer.

```ts
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '@rabassoft/schema-engine/compiler';

const built = compileFormDefinition({
  schema,
  uiSchema,
  structuredValues: true,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
});
if (!built.success) throw Error(JSON.stringify(built.diagnostics));
const json = JSON.stringify(serializeFormDefinition(built.definition));
```

Load the artifact once per revision in the browser. The application supplies the matching schema, validator or external issues and trusted metadata. Sending the normalized definition through plain JSON without the serializer loses reference identity. This format carries no document state.

```ts
import { loadFormDefinition } from '@rabassoft/schema-engine/selection';
import {
  SchemaItemDirective,
  provideSchemaControls,
  type SchemaItemConfig,
} from '@rabassoft/schema-engine-angular/item';

const loaded = loadFormDefinition(JSON.parse(json), { schema });
if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
const definition = loaded.definition;
```

[SPEC-043](../specs/043-artifact-freshness.md) associates plain JSON inputs with a v2 artifact at compilation. The example verifies schema freshness. Pass `{ input }` with the complete compilation request to also check UI, collection policies and structured values at build time. Under [SPEC-044](../specs/044-definition-cli.md), schema-only checks ignore object key order recursively and keep the original layout. Full checks preserve metadata order, including schema properties. Both preserve array order and signed zero. The producer revision tracks normalization independently of the package version. Regenerate on `STALE_DEFINITION_ARTIFACT`. V1 remains readable without an expectation. Explicit checks require v2. These fingerprints detect accidental changes. Supply artifacts from a trusted source.

Use the [packaged generation command](../../packages/core/README.md#definition-command-on-develop) with a complete JSON compilation request. Alternatively use `schemaFile` and `uiSchemaFile` to reference separate JSON sources relative to the request file. The UI file contains the entire UI schema, including the item layout. Generate during development and check the existing output in CI before regeneration. The check requires a clean compilation, successful verified load and byte-for-byte equality.

```sh
schema-engine compile input.json --out definition.json
schema-engine compile input.json --check definition.json
```

Regenerate v2 output from producers 1–10 with producer 11 under [SPEC-051](../specs/051-editable-boundaries.md). The old revision reports `producer-mismatch` even with no expectation. Serve the matching runtime and definition together.

Use the same selected config and section model. Import frame, field and section helpers from the same Angular entry. Register every control used on screen. Missing controls emit `NO_RENDERER_MATCH`. Structural collection views emit `COLLECTION_VIEW_UNAVAILABLE`. Maps and lists represented by structured leaf controls still work. For native field fallback or full form navigation use the package root. The lightweight editor shares core runtime semantics including strict operations. A separate producer keeps compiler code out of the application bundle. Dynamic configurations can still be compiled locally through the compiler entry.

## JSON values

Both Angular entries support `jsonValues: true` on a mapped JSON control. The editor uses undefined for an absent property or a removal request. It preserves null and the empty string as values. The outlet passes an initial missing property as undefined. Both `set` and `update` check interaction state and forward selected-item changes synchronously. Existing descriptors keep the previous clearing behavior. See the [control example](../../packages/angular/README.md#explicit-json-values).

## Local text

Both [schemaForm] and [schemaItem] accept a text function on their config. Return the fallback on a missing key. Update the locale or replace the callback to refresh translations. The callback takes precedence for the form. Omitting it keeps the injected resolver.

| Target                              | Example key                            |
| ----------------------------------- | -------------------------------------- |
| Item field                          | `name`                                 |
| Nested field                        | `format.places`                        |
| Help, even without an authored hint | `name.help`                            |
| Enum, union or map choice           | `width.auto`                           |
| Section                             | The label supplied in the presentation |
| Collection accessible name          | `rows`                                 |
| Item accessible name                | `rows.item`, for example `Row {index}` |

See [application composition](../../packages/angular/README.md#application-composition-on-develop) for action labels, one-based positions and wizard keys. With [extended conditions](../../packages/core/README.md#application-validation-and-editor-rules-on-develop), a selected row reads root predicates against the application document and item predicates against the current identity. The projected document still contains only the selection. Controls can read a same-parent value with `state.sibling('type')`. Register the `opaque` control for delegated JSON fields under the default external profile.

## Compact sections

With [SPEC-041](../specs/041-compact-sections.md), use the following as `uiSchema.fields.rows.item` for a row with name, kind and format properties.

```ts
const item = {
  unlisted: 'omit',
  presentation: [
    {
      kind: 'section',
      id: 'format',
      label: 'section.format',
      columns: 2,
      items: [{ child: 'name', span: 2 }, 'kind', 'format.places'],
    },
  ],
  fields: {
    'format.places': {
      visibleWhen: { scope: 'item', path: ['kind'], equals: 'number' },
    },
  },
} as const;
```

An exact property name wins. Shorthand can descend through ordinary objects within an owner. Keep operation and condition paths as arrays. List either a whole object or its fields. Omitted values remain subject to validation. A section accepts either children or items. Columns and spans default to one.

Pass `section: Card` to `provideSchemaControls` alongside frame and controls. The component receives `readonly section = input.required<SchemaSectionModel>()`. Bind the heading id to legendId, use columns and each span for layout and track items by item.definition. For each item keep a `<schema-presentation-entry-outlet [entry]="item.child" />` inside a wrapper with `[hidden]="!item.visible"`. Import SchemaPresentationEntryOutletComponent. Leave section unset for native rendering. Existing registered renderers can continue to traverse definition.children. Code reading raw UiSectionSchema must narrow children versus items before iterating.

## Selection imports and measurement

Use [SPEC-054](../specs/054-selection-runtime.md) for a dedicated projection. Keep the existing provider when another route uses standard containers. With native sections and grids alone, measure the optional `provideSchemaItemControls` provider from the Angular item entry. Use `pnpm size:routes` to compare the JS graph before repeating the actual integrated measurement. In an application with full forms, change the prepared row editor's loader import from `@rabassoft/schema-engine/runtime` to `@rabassoft/schema-engine/selection`. Keep the full form imports on their own routes and check shared wrappers for runtime imports. If the project lists allowed subpaths in TypeScript path mappings, add the selection entry there too.

The [rbTable integration](../reviews/397-rbtable-integration.md) measured 100,478 gzip bytes with the old loader and 81,799 with the selected loader and standard controls. A standalone rbTable build measured 79,530 with the old import and would have missed the extra full-runtime dependency in the mixed build.

## Neutral integration

Use one `createItemSession<Document>()` per editor. Call `project` with the selection, full value and external issues. An undefined return disables editing. Supply its definition, value, baselineValue and validator to `createSelectionRuntime` from the core selection entry along with schema, formId, locale and validationVisibility set to all. Use the returned node's item presentation. On external changes project again, update the runtime with the projected state and replace it for a new definition. Dispose the runtime when the session is no longer displayed.

In the synchronous operation listener call `session.apply(operation, value => runtime.updateExternalState({ value }).success)`. Only a successful result yields a new whole document, local projection and updated item. Omitting the callback accepts a successful application directly and leaves delivery of the returned projection to the caller. The callback must not re-enter the session. The session accepts set and remove intentions for selected item leaves. Structural commands and foreign targets are ignored.

Run `node --expose-gc scripts/benchmark-selected-item.mjs` after building core. Pass the folder of a previous core build as an optional argument for comparison. See [PLAN-044](../plans/044-selected-item.md) for scope.
