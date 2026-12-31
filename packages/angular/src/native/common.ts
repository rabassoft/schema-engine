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
import { FormBinding } from '../form-binding.js';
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
): Signal<
  readonly Readonly<{ path: DataPath; code: string; message: string }>[]
> & {
  pending(): boolean;
  propose(value: unknown): void;
  clear(): void;
  reject(): void;
  display(value: unknown): unknown;
} {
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
  owner?.registerInput(issues, life);
  // Only proposals made by this leaf can acknowledge an in-flight edit.
  // Never retain an unbounded history when the owner ignores changes.
  const pending: unknown[] = [];
  let key: string | undefined;
  let revision: number | undefined;
  let previous: unknown;

  effect(() => {
    const state = snapshot();
    const version = owner?.inputRevision();
    const value =
      state.presence.kind === 'value' ? state.presence.value : undefined;

    const index = pending.findIndex((v) => Object.is(v, value));
    if (
      key !== undefined &&
      (key !== state.key ||
        version !== revision ||
        !fieldInteractive(state) ||
        (!Object.is(previous, value) && index < 0))
    ) {
      untracked(() => {
        if (pending.length || errors().length) reset();
      });
      pending.length = 0;
    } else if (
      index >= 0 &&
      owner?.documentSnapshot()?.value === owner?.schemaForm().value
    ) {
      pending.splice(0, index + 1);
    }

    key = state.key;
    revision = version;
    previous = value;
  });
  return Object.assign(issues, {
    pending: () => pending.length > 0,
    propose(value: unknown) {
      if (pending.length === 64) pending.shift();
      pending.push(value);
    },
    clear() {
      pending.length = 0;
    },
    reject() {
      pending.pop();
    },
    display(value: unknown) {
      return pending.some((v) => Object.is(v, value)) ? pending.at(-1) : value;
    },
  });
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
