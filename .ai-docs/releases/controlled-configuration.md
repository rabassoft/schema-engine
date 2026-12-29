# Controlled configuration trial

The development build uses the private pair selected in [the candidate manifest](../../scripts/local-lab-candidate.json). Public registry packages do not contain this increment. Run `pnpm pack:lab` with the workspace pnpm store prepared as in the [M38 guide](./0.5.0-lab.0.md). Install both archives together from the matching directory under `.release/`. The adapter requires the matching core exactly.

```ts
const result = compileFormDefinition({
  schema,
  structuredValues: true,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
});
```

Pass the original schema and the entire immutable document to the runtime. Handle unsuccessful compilation before rendering. Keep the original validator for enum membership, required and closed objects. Identified lists have precedence. The compiler represents unkeyed object lists, typed dictionaries and disjoint unions as one field per value. Custom renderers can use `field.shape` and `inspectStructuredValue` to validate the structural type of their drafts. A user editing an independent field retains every unrelated member of the document.

In Angular, pass the directive to the owner using `#editor="schemaForm"` and `(schemaOperation)="apply(editor, $event)"`. A typical synchronous handler uses the latest owner value.

```ts
const next = applyFormOperation(definition, value(), operation);
if (!next.success) {
  showConflict(next.diagnostics);
  return;
}
value.set(next.value);
const ack = editor.confirmOperation(operation, next.value);
if (!ack.success) showConflict(ack.diagnostics);
```

Continue binding the owner value. Confirm only inside the output callback after acceptance. The acknowledgment closes the delay before Angular refreshes its inputs. The ordinary binding alone still leaves that delay. An asynchronous owner must serialize pending local drafts and supply the accepted value by binding. Core-only consumers can call `runtime.updateExternalState({ value: next.value })` synchronously after acceptance.

Exhaustive field switches must account for `structured-value`. A generic primitive tester should opt out of every other kind. The Angular native editor generates nested controls for complex values and proposes one replacement on confirmation. Moving rows changes only the draft until then. React and Standard do not include a native editor for this new kind. No additional public package is selected for publication.

## Upgrading the visual editor

Replace both M39 tarballs with the selected pair. Compilation and the owner's confirmation handler stay unchanged. Remove any application override that forces structured fields into a JSON text area. The native structured renderer has rank 30. Custom whole-field testers continue to work. A custom scalar inside a draft uses a smaller contract because it edits local state.

```ts
provideStructuredControls(({ field, path, shape }) => {
  if (field.name === 'commands' && path.length === 0)
    return { labelProperty: 'caption' };
  if (shape.kind === 'map') return { keyLabel: 'Code' };
  if (shape.kind === 'string' && path.at(-1) === 'icon')
    return { component: IconPicker, label: 'Icon' };
  return undefined;
});
```

Register alongside the native provider. Implement the [scalar contract](../../packages/angular/README.md#visual-structured-controls-in-the-development-build) with the design system. The path is relative to the owning field and contains literal keys and numeric indices. Type selection and row changes stay local. Keep external validation for required members, closed records, enum membership and application rules. Switching a type replaces the current branch in the draft. Cancel restores the confirmed state. Reload after external conflicts. Discarding an unconfirmed proposal leaves the bound value authoritative.

## Second private comparison

Use the [item UI options](../../packages/core/README.md#item-editors-in-the-development-build) and [Angular registration](../../packages/angular/README.md#application-controls-in-the-development-build). Keep the frame, controls and injector tokens on the same package instance. Replace the consumer's generic registration and token imports together. Leave its design system in the application. The native fallback includes visual drafts. In hand-authored grid render model fixtures supply the new required visible boolean. Preserve one mounted entry outlet per cell even when hiding its wrapper. Angular conditional visibility and local presentation omission leave external validation intact.
