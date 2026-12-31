// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  computed,
  DestroyRef,
  effect,
  inject,
  InjectionToken,
  untracked,
  type Signal,
} from '@angular/core';
import type {
  CollectionNodeAddress,
  ChildNodeAddress,
  DataPath,
  FieldDefinition,
  FieldTemplate,
  FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import { FormBinding, type NumericDraft } from '../form-binding.js';
import {
  AngularTextProjector,
  type AngularFieldTextSnapshot,
} from '../text.js';

/** @internal Register a reader rather than copying pending input into the document. */
export function bindParser(
  field: Signal<FieldDefinition | FieldTemplate>,
  snapshot: Signal<FieldRuntimeSnapshot>,
  formId: Signal<string>,
  locale: Signal<string>,
  errors: () => readonly { kind: string; message?: string | undefined }[],
  reset: () => void,
  send: (value: unknown) => void,
  acknowledged?: () => void,
): Signal<
  readonly Readonly<{ path: DataPath; code: string; message: string }>[]
> &
  NumericDraft {
  const owner = inject(FormBinding, { optional: true });
  const projector = inject(AngularTextProjector);
  const issues = computed(() => {
    const { path } = snapshot();
    if (!fieldInteractive(snapshot())) return [];
    return errors().map(({ kind: code, message }) => {
      const issue = { code, path, parameters: {} };
      const text = projector.projectInputText(
        {
          field: field(),
          formId: formId(),
          locale: locale(),
          member: 'issue',
          issue,
        },
        message || code,
      ).text;
      return Object.freeze({ code, path, message: text });
    });
  });
  const life = inject(DestroyRef);

  const context = inject(FIELD_INSTANCE_CONTEXT, { optional: true });
  const current = () => currentFieldSnapshot(owner, context, snapshot());
  const read = () => {
    const presence = current()?.presence;
    return presence?.kind === 'value' ? presence.value : undefined;
  };
  const draft =
    owner && !owner.selectedItemMode() && owner.numericDraft
      ? owner.numericDraft(
          () => {
            // A synchronous sibling confirmation can move or remove this row
            // before the renderer receives its new inputs.
            const state = current();
            return state && fieldInteractive(state) ? state.path : undefined;
          },
          read,
          send,
        )
      : selectedDraft(owner, read, send);
  let key: string | undefined;
  const discard = (reused = false) => {
    // A reused control must clear touch and draft state even when both
    // rows have the same valid value.
    const active = reused || field().kind === 'number' || errors().length;
    draft.clear();
    if (active) reset();
  };
  owner?.registerInput(Object.assign(issues, { discard }), life);
  life.onDestroy(() => draft.clear());
  let previous: unknown;
  effect(() => {
    const state = snapshot();

    const value =
      state.presence.kind === 'value' ? state.presence.value : undefined;
    if (key !== undefined)
      untracked(() => {
        const reused = key !== state.key;
        const changed = !Object.is(previous, value);
        if (
          reused ||
          !fieldInteractive(state) ||
          !draft.advance(value, changed)
        )
          discard(reused);
        else if (changed) acknowledged?.();
      });
    key = state.key;
    previous = value;
  });
  return Object.assign(issues, draft);
}

// A selected editor has already accepted the write when itemChange fires.
// Track recent values only to distinguish delayed echoes from replacement.
function selectedDraft(
  owner: FormBinding<object> | null,
  read: () => unknown,
  send: (value: unknown) => void,
): NumericDraft {
  const pending: unknown[] = [];
  return {
    propose(value) {
      if (Object.is(value, read())) return false;
      pending.push(value);
      send(value);
      if (owner?.selectedItemMode() && !Object.is(value, read())) pending.pop();
      if (pending.length > 64) pending.shift();
      return true;
    },
    advance(value, changed) {
      const index = pending.findIndex((v) => Object.is(v, value));
      if (index < 0) return !changed;
      if (owner?.documentSnapshot()?.value === owner?.schemaForm().value)
        pending.splice(0, index + 1);
      return true;
    },
    clear() {
      pending.length = 0;
    },
    blur() {},
  };
}

export interface FieldIds {
  readonly control: string;
  readonly label: string;
  readonly clear: string;
  readonly setNull: string;
  readonly nullValue: string;
  readonly fixedValue: string;
  readonly status: string;
  readonly description: string;
  readonly hint: string;
  readonly tooltip: string;
  readonly errors: string;
}

/** @internal */
export interface FieldInstanceContext {
  readonly snapshot: Signal<FieldRuntimeSnapshot>;
  readonly address: Signal<
    CollectionNodeAddress | ChildNodeAddress | undefined
  >;
}

/** @internal */
export const FIELD_INSTANCE_CONTEXT = new InjectionToken<FieldInstanceContext>(
  'FIELD_INSTANCE_CONTEXT',
);

// The owner can confirm a write before Angular refreshes the leaf inputs.
// Track the form signal even for item lookups and never fall back to a
// rendered item once its identity has disappeared from the runtime.
export function currentFieldSnapshot(
  form: FormBinding<object> | null,
  context: FieldInstanceContext | null,
  rendered: FieldRuntimeSnapshot,
): FieldRuntimeSnapshot | undefined {
  if (!form) return rendered;
  const snapshot = form.documentSnapshot();
  if (!snapshot) return;
  const address = context?.address();
  if (!address)
    return snapshot.fields.find((field) => field.key === rendered.key);
  const node =
    'kind' in address
      ? form.getChildNodeSnapshot?.(address)
      : form.getCollectionNodeSnapshot(address);
  return node?.nodeKind === 'field' && node.key === rendered.key
    ? node
    : undefined;
}

// A selected editor decides synchronously. Read its confirmed field after
// dispatch, even if the leaf inputs still describe the previous render.
export function injectSelectedField(context: FieldInstanceContext | null) {
  const form = inject(FormBinding, { optional: true });
  return () =>
    context && form?.selectedItemMode()
      ? currentFieldSnapshot(form, context, context.snapshot())
      : undefined;
}

export function nodeIdBase(formId: string, path: DataPath): string {
  return `se-${encodeURIComponent(JSON.stringify([formId, path]))}`;
}

export function itemNodeIdBase(
  formId: string,
  collectionPath: DataPath,
  itemId: string,
  relativePath: readonly string[],
): string {
  return `se-${encodeURIComponent(
    JSON.stringify([formId, 'item', collectionPath, itemId, relativePath]),
  )}`;
}

export function childItemNodeIdBase(
  formId: string,
  address: ChildNodeAddress,
): string {
  const collection = address.item.collection;
  return `se-${encodeURIComponent(
    JSON.stringify([
      formId,
      'child-item',
      collection.parentCollectionPath,
      collection.parentItemId,
      collection.relativePath,
      address.item.itemId,
      address.relativePath,
    ]),
  )}`;
}

export function fieldIds(
  formId: string,
  field: FieldDefinition | FieldTemplate,
  address?: CollectionNodeAddress | ChildNodeAddress,
): FieldIds {
  const base =
    address === undefined
      ? nodeIdBase(formId, (field as FieldDefinition).path)
      : 'kind' in address && address.kind === 'child-node'
        ? childItemNodeIdBase(formId, address)
        : itemNodeIdBase(
            formId,
            (address as CollectionNodeAddress).collectionPath,
            (address as CollectionNodeAddress).itemId,
            address.relativePath,
          );
  return Object.freeze({
    control: base,
    label: `${base}-label`,
    clear: `${base}-clear`,
    setNull: `${base}-set-null`,
    nullValue: `${base}-null-value`,
    fixedValue: `${base}-fixed-value`,
    status: `${base}-status`,
    description: `${base}-description`,
    hint: `${base}-hint`,
    tooltip: `${base}-tooltip`,
    errors: `${base}-errors`,
  });
}

export function fieldDisabled(snapshot: FieldRuntimeSnapshot): boolean {
  return !snapshot.enabled || fieldUnavailable(snapshot);
}

export function fieldUnavailable(snapshot: FieldRuntimeSnapshot): boolean {
  return (
    snapshot.presence.kind === 'blocked' &&
    snapshot.presence.reason === 'incompatible-ancestor'
  );
}

export function fieldInteractive(snapshot: FieldRuntimeSnapshot): boolean {
  return snapshot.visible && !fieldDisabled(snapshot);
}

export function describedBy(
  ids: FieldIds,
  texts: AngularFieldTextSnapshot,
  snapshot: FieldRuntimeSnapshot,
  field: FieldDefinition | FieldTemplate,
  pending = false,
): string | null {
  const values = [
    ...(texts.description === undefined ? [] : [ids.description]),
    ...(texts.hint === undefined ? [] : [ids.hint]),
    ...(field.nullable &&
    snapshot.presence.kind === 'value' &&
    snapshot.presence.value === null
      ? [ids.nullValue]
      : []),
    ...(pending || (snapshot.showIssues && texts.issueMessages.length > 0)
      ? [ids.errors]
      : []),
  ];
  return values.length === 0 ? null : values.join(' ');
}
