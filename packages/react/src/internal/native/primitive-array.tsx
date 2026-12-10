// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  createElement,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type ReactElement,
} from 'react';
import type { ReactFieldRendererProps } from '../../contracts.js';
import {
  isChildFieldSnapshot,
  describedBy,
  fieldDisabled,
  fieldIds,
  fieldInteractive,
  FieldSupplementary,
} from './common.js';

type Item = string | number;
const numericLiteral = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export function readPrimitiveArrayItems(
  value: unknown,
  itemType: 'string' | 'number',
): Item[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const result: Item[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (
      !descriptor ||
      !('value' in descriptor) ||
      typeof descriptor.value !== itemType ||
      (itemType === 'number' && !Number.isFinite(descriptor.value))
    )
      return undefined;
    result.push(descriptor.value as Item);
  }
  return result;
}
function display(item: Item): string {
  return typeof item === 'number' && Object.is(item, -0) ? '-0' : String(item);
}

export function NativePrimitiveArrayRenderer(
  props: ReactFieldRendererProps,
): ReactElement {
  const ids = fieldIds(
    props.formId,
    props.snapshot.key,
    isChildFieldSnapshot(props.snapshot),
  );
  const presence = props.snapshot.presence;
  const value = presence.kind === 'value' ? presence.value : undefined;
  if (props.field.kind !== 'primitive-array')
    throw new Error('Expected primitive array field.');
  const field = props.field;
  const items = readPrimitiveArrayItems(value, field.itemType);
  const [drafts, setDrafts] = useState<readonly string[]>(
    () => items?.map(display) ?? [],
  );
  const host = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const edited = useRef<boolean[]>([]);
  useLayoutEffect(() => {
    edited.current = [];
    setDrafts(items?.map(display) ?? []);
  }, [value, presence.kind]);
  const listText = props.texts.primitiveArray;
  const disabled = fieldDisabled(props.snapshot);
  const request = (next: Item[]) => {
    if (!fieldInteractive(props.snapshot)) return;
    edited.current = [];
    setDrafts(items?.map(display) ?? []);
    props.setValue(next);
  };
  const rowAction = (index: number, action: 'remove' | 'earlier' | 'later') => {
    if (!items) return;
    const next = [...items];
    if (action === 'remove') {
      next.splice(index, 1);
      addButton.current?.focus();
    } else {
      const target = index + (action === 'earlier' ? -1 : 1);
      if (target < 0 || target >= next.length) return;
      [next[index], next[target]] = [next[target]!, next[index]!];
    }
    request(next);
  };
  const commit = (index: number, draft: string) => {
    if (!items || !edited.current[index] || !fieldInteractive(props.snapshot))
      return;
    edited.current[index] = false;
    if (field.itemType === 'number') {
      if (!numericLiteral.test(draft)) return;
      const nextValue = Number(draft);
      if (!Number.isFinite(nextValue) || Object.is(nextValue, items[index]))
        return;
      const next = [...items];
      next[index] = nextValue;
      request(next);
    } else if (draft !== items[index]) {
      const next = [...items];
      next[index] = draft;
      request(next);
    }
  };
  const onHostFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget) &&
      fieldInteractive(props.snapshot)
    )
      props.fieldFocus();
  };
  const onHostBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget) &&
      fieldInteractive(props.snapshot)
    )
      props.fieldBlur();
  };
  return createElement(
    'div',
    {
      ref: host,
      id: ids.control,
      tabIndex: -1,
      role: 'group',
      'aria-labelledby': ids.label,
      'aria-describedby':
        [
          describedBy(ids, props),
          presence.kind === 'value' && (!items || items.length === 0)
            ? `${ids.control}-status`
            : undefined,
        ]
          .filter(Boolean)
          .join(' ') || undefined,
      'aria-invalid':
        props.snapshot.showIssues && !props.snapshot.valid ? true : undefined,
      'aria-required': props.field.required || undefined,
      hidden: !props.snapshot.visible,
      onFocus: onHostFocus,
      onBlur: onHostBlur,
    },
    createElement('span', { id: ids.label }, props.texts.label),
    createElement(FieldSupplementary, { props, ids }),
    presence.kind === 'missing' ||
      (presence.kind === 'blocked' && presence.reason === 'missing-ancestor')
      ? createElement(
          'button',
          {
            type: 'button',
            disabled,
            onClick: () => {
              host.current?.focus();
              request([]);
            },
          },
          listText?.initialize ?? 'Initialize empty list',
        )
      : null,
    presence.kind === 'value' && items === undefined
      ? createElement(
          'p',
          { id: `${ids.control}-status` },
          listText?.unavailable ?? 'List cannot be edited',
        )
      : null,
    items?.length === 0
      ? createElement(
          'p',
          { id: `${ids.control}-status` },
          listText?.empty ?? 'No items',
        )
      : null,
    ...(items?.map((item, index) => {
      const labels = listText?.items[index];
      const position = index + 1;
      const rowId = `${ids.control}-item-${position}`;
      const control = {
        id: rowId,
        disabled,
        value: drafts[index] ?? display(item),
        'aria-describedby': describedBy(ids, props),
        'aria-invalid':
          props.snapshot.showIssues && !props.snapshot.valid ? true : undefined,
        'aria-required': props.field.required || undefined,
        onChange: (
          event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
          if (!fieldInteractive(props.snapshot)) return;
          const draft = event.currentTarget.value;
          setDrafts((old) =>
            old.map((entry, i) => (i === index ? draft : entry)),
          );
          edited.current[index] = true;
        },
        onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          if (
            event.relatedTarget instanceof HTMLButtonElement &&
            host.current?.contains(event.relatedTarget)
          ) {
            edited.current[index] = false;
          } else {
            commit(index, event.currentTarget.value);
          }
          setDrafts((old) =>
            old.map((entry, i) => (i === index ? display(item) : entry)),
          );
        },
        onKeyDown: (
          event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
          if (
            event.key === 'Enter' &&
            (field.itemType === 'number' || event.ctrlKey) &&
            fieldInteractive(props.snapshot)
          ) {
            event.preventDefault();
            commit(index, event.currentTarget.value);
            setDrafts((old) =>
              old.map((entry, i) => (i === index ? display(item) : entry)),
            );
          }
        },
      };
      return createElement(
        'div',
        { key: index },
        createElement(
          'label',
          { htmlFor: rowId },
          labels?.item ?? `Item ${position}`,
        ),
        field.itemType === 'string'
          ? createElement('textarea', control)
          : createElement('input', {
              ...control,
              type: 'text',
              inputMode: 'decimal',
            }),
        ...(['remove', 'earlier', 'later'] as const).map((action) =>
          createElement(
            'button',
            {
              key: action,
              type: 'button',
              disabled:
                disabled ||
                (action === 'earlier' && index === 0) ||
                (action === 'later' && index === items.length - 1),
              onClick: () => rowAction(index, action),
            },
            action === 'remove'
              ? (labels?.remove ?? `Remove item ${position}`)
              : action === 'earlier'
                ? (labels?.earlier ?? `Move item ${position} earlier`)
                : (labels?.later ?? `Move item ${position} later`),
          ),
        ),
      );
    }) ?? []),
    items === undefined
      ? null
      : createElement(
          'button',
          {
            type: 'button',
            ref: addButton,
            disabled,
            onClick: () =>
              request([...items, field.itemType === 'string' ? '' : 0]),
          },
          listText?.add ?? 'Add item',
        ),
    presence.kind !== 'value'
      ? null
      : createElement(
          'button',
          {
            type: 'button',
            id: ids.clear,
            disabled,
            'aria-labelledby': `${ids.clear} ${ids.label}`,
            onClick: () => {
              if (fieldInteractive(props.snapshot)) {
                host.current?.focus();
                props.removeValue();
              }
            },
          },
          props.texts.clearLabel,
        ),
  );
}
