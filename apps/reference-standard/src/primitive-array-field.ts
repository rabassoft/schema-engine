// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  FieldRuntimeSnapshot,
  PrimitiveArrayFieldDefinition,
  PrimitiveArrayTextResolutionContext,
  TextResolutionContext,
} from '@rabassoft/schema-engine';
import type { StandardDomRendererOptions } from './dom-renderer.js';

import { resolveFieldText } from './field-text.js';

type ListItem = string | number;

function readItems(
  value: unknown,
  type: 'string' | 'number',
): ListItem[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items: ListItem[] = [];
  for (let index = 0; index < value.length; index++) {
    const entry = Object.getOwnPropertyDescriptor(value, index);
    if (
      !entry ||
      !('value' in entry) ||
      typeof entry.value !== type ||
      (type === 'number' && !Number.isFinite(entry.value))
    )
      return undefined;
    items.push(entry.value as ListItem);
  }
  return items;
}

function action() {
  const button = document.createElement('button');
  button.type = 'button';
  return button;
}

export function createPrimitiveArrayField(
  field: PrimitiveArrayFieldDefinition,
  intentions: {
    focus(): void;
    blur(): void;
    set(value: ListItem[]): void;
    remove(): void;
  },
  options: StandardDomRendererOptions,
) {
  const formId = options.formId ?? 'reference-standard';
  const baseId = `se-list-${encodeURIComponent(JSON.stringify([formId, field.path]))}`;
  const group = document.createElement('fieldset');
  group.className = 'form-field';
  group.dataset['fieldName'] = field.name;
  group.dataset['fieldKey'] = field.key;
  const legend = document.createElement('legend');
  legend.textContent = field.required
    ? field.label + ' (required)'
    : field.label;
  group.append(legend);
  if (field.tooltip !== undefined) group.title = field.tooltip;
  const descriptionIds: string[] = [];
  for (const member of ['description', 'hint'] as const) {
    if (field[member] === undefined) continue;
    const element = document.createElement('p');
    element.id = `${baseId}-${member}`;
    element.textContent = field[member];
    group.append(element);
    descriptionIds.push(element.id);
  }
  const rows = document.createElement('div');
  const status = document.createElement('output');
  status.id = baseId + '-status';
  status.className = 'presence-state';
  const issues = document.createElement('ul');
  issues.id = baseId + '-issues';
  const initialize = action(),
    add = action(),
    clear = action();
  group.append(status, rows, initialize, add, clear, issues);
  const describedBy = [...descriptionIds, status.id, issues.id].join(' ');
  group.setAttribute('aria-describedby', describedBy);
  let snapshot: FieldRuntimeSnapshot | undefined;
  let items: ListItem[] | undefined;
  let locale = '';
  let disposed = false;
  const texts = new Map<string, string>();
  function resolve(
    source: string,
    context: Extract<TextResolutionContext, { field: unknown }>,
  ): string {
    if (!options.resolveText) return source;
    const key = JSON.stringify([context.member, source]);
    const cached = texts.get(key);
    if (cached !== undefined) return cached;
    const resolved = resolveFieldText(source, context, field.path, options);
    texts.set(key, resolved);
    return resolved;
  }
  function text(
    source: string,
    member:
      | 'list-initialize'
      | 'list-add'
      | 'list-unavailable'
      | 'list-empty'
      | 'clear',
  ) {
    return resolve(source, { formId, locale, field, member });
  }
  function rowText(
    source: string,
    member: Extract<
      PrimitiveArrayTextResolutionContext,
      { position: number }
    >['member'],
    position: number,
  ) {
    return resolve(source, { formId, locale, field, member, position });
  }
  function interactive() {
    return !disposed && !!snapshot && !group.hidden && !group.disabled;
  }
  function writable() {
    return interactive() && items !== undefined;
  }
  initialize.onclick = () => {
    if (interactive() && !initialize.hidden) intentions.set([]);
  };
  add.onclick = () => {
    if (writable() && items)
      intentions.set([...items, field.itemType === 'string' ? '' : 0]);
  };
  clear.onclick = () => {
    if (interactive() && snapshot?.presence.kind === 'value')
      intentions.remove();
  };
  group.addEventListener('focusin', () => {
    if (interactive()) intentions.focus();
  });
  group.addEventListener('focusout', (event) => {
    if (interactive() && !group.contains(event.relatedTarget as Node | null))
      intentions.blur();
  });
  function makeRow(index: number) {
    const element = document.createElement('div');
    const input =
      field.itemType === 'string'
        ? document.createElement('textarea')
        : document.createElement('input');
    const label = document.createElement('label');
    input.id = baseId + '-item-' + index;
    label.htmlFor = input.id;
    input.setAttribute('aria-describedby', describedBy);
    if (field.itemType === 'number') input.inputMode = 'decimal';
    const earlier = action(),
      later = action(),
      remove = action();
    element.append(label, input, earlier, later, remove);
    let edited = false;
    function reset() {
      edited = false;
      const item = items?.[index];
      input.value =
        item === undefined ? '' : Object.is(item, -0) ? '-0' : String(item);
    }
    function commit() {
      if (!edited || !writable() || !items || !rows.contains(element)) return;
      const raw = input.value;
      const candidate = field.itemType === 'number' ? Number(raw) : raw;
      reset();
      if (
        typeof candidate === 'number' &&
        (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/u.test(raw) ||
          !Number.isFinite(candidate))
      )
        return;
      if (!Object.is(candidate, items[index])) {
        const copy = items.slice();
        copy[index] = candidate;
        intentions.set(copy);
      }
    }
    input.oninput = () => {
      edited = writable();
    };
    input.onblur = (event: FocusEvent) => {
      if (
        event.relatedTarget instanceof HTMLButtonElement &&
        group.contains(event.relatedTarget)
      )
        reset();
      else commit();
    };
    input.onkeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') reset();
      if (
        event.key === 'Enter' &&
        (field.itemType === 'number' || event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();
        commit();
      }
    };
    function move(delta: number) {
      if (!writable() || !items || !rows.contains(element)) return;
      const other = index + delta;
      if (other < 0 || other >= items.length) return;
      const copy = items.slice();
      [copy[index], copy[other]] = [items[other]!, items[index]!];
      intentions.set(copy);
    }
    earlier.onclick = () => move(-1);
    later.onclick = () => move(1);
    remove.onclick = () => {
      if (writable() && items && rows.contains(element)) {
        const copy = items.slice();
        copy.splice(index, 1);
        intentions.set(copy);
      }
    };
    return {
      element,
      update(replaced: boolean) {
        if (replaced || !edited) reset();
        const p = index + 1;
        label.textContent = rowText(`Item ${p}`, 'list-item', p);
        earlier.textContent = rowText(
          `Move item ${p} earlier`,
          'list-move-earlier',
          p,
        );
        later.textContent = rowText(
          `Move item ${p} later`,
          'list-move-later',
          p,
        );
        remove.textContent = rowText(`Remove item ${p}`, 'list-remove', p);
        earlier.disabled = index === 0;
        later.disabled = p === items?.length;
        input.setAttribute('aria-invalid', String(!snapshot?.valid));
      },
    };
  }
  const bindings: ReturnType<typeof makeRow>[] = [];
  return {
    element: group,
    reconcile(next: FieldRuntimeSnapshot, nextLocale: string) {
      const active = group.contains(document.activeElement)
        ? document.activeElement
        : null;
      const old = snapshot?.presence,
        presence = next.presence;
      const replaced =
        old?.kind !== presence.kind ||
        (old?.kind === 'value' &&
          presence.kind === 'value' &&
          !Object.is(old.value, presence.value));
      snapshot = next;
      if (locale !== nextLocale) texts.clear();
      locale = nextLocale;
      if (replaced)
        items =
          presence.kind === 'value'
            ? readItems(presence.value, field.itemType)
            : undefined;
      group.hidden = !next.visible;
      group.disabled =
        !next.enabled ||
        (presence.kind === 'blocked' &&
          presence.reason === 'incompatible-ancestor');
      group.setAttribute('aria-invalid', String(!next.valid));
      const missing =
        presence.kind === 'missing' ||
        (presence.kind === 'blocked' && presence.reason === 'missing-ancestor');
      initialize.hidden = !missing;
      initialize.textContent = text('Initialize empty list', 'list-initialize');
      add.hidden = items === undefined;
      add.textContent = text('Add item', 'list-add');
      clear.hidden = presence.kind !== 'value';
      clear.textContent = text('Clear', 'clear');
      status.textContent = missing
        ? resolve('No value provided.', {
            formId,
            locale,
            field,
            member: 'missing-selection',
          })
        : !items
          ? text('List cannot be edited', 'list-unavailable')
          : items.length === 0
            ? text('No items', 'list-empty')
            : '';
      const length = items?.length ?? 0;
      while (bindings.length > length) bindings.pop()!.element.remove();
      for (let i = 0; i < length; i++) {
        if (!bindings[i]) {
          const row = makeRow(i);
          bindings.push(row);
          rows.append(row.element);
        }
        bindings[i]!.update(replaced);
      }
      issues.replaceChildren(
        ...next.issues.map((issue) => {
          const li = document.createElement('li');
          li.textContent = issue.fallbackMessage ?? issue.code;
          return li;
        }),
      );
      issues.hidden = !next.showIssues || !next.issues.length;
      if (
        active instanceof HTMLElement &&
        interactive() &&
        (!group.contains(active) ||
          active.hidden ||
          (active instanceof HTMLButtonElement && active.disabled))
      ) {
        const target = !add.hidden
          ? add
          : !initialize.hidden
            ? initialize
            : clear;
        if (!target.hidden) target.focus();
      }
    },
    dispose() {
      disposed = true;
      texts.clear();
    },
  };
}
