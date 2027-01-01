import { signal } from '@angular/core';
import {
  compileFormDefinition,
  type ValidationIssue,
} from '@rabassoft/schema-engine';

export interface Column {
  readonly field: string;
  readonly title?: string;
  readonly displayType: string;
  readonly visible: boolean;
  readonly pinned: boolean;
  readonly width?: number;
  readonly tone: string;
  readonly format: {
    readonly decimals?: number;
    readonly currency: string;
    readonly decimalSeparator?: string;
  };
}
export interface Orders {
  readonly columns: readonly Column[];
}

const kinds = ['Text', 'Number', 'Date'];
const tones = ['Default', 'Indigo', 'Teal', 'Amber'];
const numeric = {
  visibleWhen: { scope: 'item', path: ['displayType'], equals: 'Number' },
} as const;
const section = (id: string, label: string, children: string[]) => ({
  id,
  label,
  kind: 'section' as const,
  children,
});

export function configuration(withSeparator = true) {
  const properties = {
    field: { type: 'string' },
    title: { type: 'string', minLength: 1, maxLength: 40, title: 'Heading' },
    displayType: { type: 'string', enum: kinds, title: 'Display as' },
    visible: { type: 'boolean', title: 'Visible' },
    pinned: { type: 'boolean', title: 'Pin to left' },
    width: {
      type: 'number',
      multipleOf: 1,
      minimum: 80,
      maximum: 400,
      title: 'Width (px)',
    },
    tone: { type: 'string', enum: tones, title: 'Text color' },
    format: {
      type: 'object',
      required: [
        'decimals',
        'currency',
        ...(withSeparator ? ['decimalSeparator'] : []),
      ],
      properties: {
        decimals: {
          type: 'number',
          multipleOf: 1,
          minimum: 0,
          maximum: 4,
          title: 'Decimals',
        },
        currency: {
          type: 'string',
          enum: ['EUR', 'USD', 'GBP', 'None'],
          title: 'Currency',
        },
        ...(withSeparator
          ? {
              decimalSeparator: {
                type: 'string',
                enum: ['.', ','],
                title: 'Decimal separator',
              },
            }
          : {}),
      },
    },
  };
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: {
      columns: {
        type: 'array',
        items: {
          type: 'object',
          required: Object.keys(properties),
          properties,
        },
      },
    },
  };
  const uiSchema = {
    fields: {
      columns: {
        item: {
          unlisted: 'omit' as const,
          presentation: [
            section('general', 'General', ['title', 'displayType']),
            section('style', 'Presentation', [
              'visible',
              'pinned',
              'width',
              'tone',
            ]),
            section('format', 'Number format', [
              'format.decimals',
              'format.currency',
              ...(withSeparator ? ['format.decimalSeparator'] : []),
            ]),
          ],
          fields: {
            tone: { control: { name: 'swatch', config: { palette: tones } } },
            'format.decimals': numeric,
            'format.currency': numeric,
            ...(withSeparator
              ? {
                  'format.decimalSeparator': {
                    ...numeric,
                    enumLabels: { '.': 'Point (.)', ',': 'Comma (,)' },
                  },
                }
              : {}),
          },
        },
      },
    },
  };
  const built = compileFormDefinition({
    schema,
    uiSchema,
    schemaPolicy: 'strict',
    structuredValues: true,
    collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
  });
  if (!built.success || built.diagnostics.length)
    throw Error(JSON.stringify(built.diagnostics));
  const labels = new Map<string, string>();
  for (const [key, property] of Object.entries(properties)) {
    if ('title' in property) labels.set(JSON.stringify([key]), property.title);
    if ('properties' in property) {
      for (const [child, nested] of Object.entries(property.properties))
        labels.set(JSON.stringify([key, child]), nested.title);
    }
  }
  return { schema, uiSchema, definition: built.definition, labels };
}

const seed = [
  ['order', 'Order', 'Text', 120],
  ['customer', 'Customer', 'Text', 170],
  ['date', 'Placed', 'Date', 134],
  ['amount', 'Amount', 'Number', 158],
  ['status', 'Status', 'Text', 134],
] as const;
export function createDocument(size: number = seed.length): Orders {
  return {
    columns: Array.from({ length: size }, (_, i) => {
      const [key, title, displayType, width] = seed[i % seed.length]!;
      return {
        field: i < seed.length ? key : key + '-' + i,
        title: i < seed.length ? title : title + ' ' + i,
        displayType,
        width,
        visible: true,
        pinned: false,
        tone: key === 'amount' ? 'Indigo' : 'Default',
        format: { decimals: 2, currency: 'EUR', decimalSeparator: '.' },
      };
    }),
  };
}

export const orders = [
  ['SO-1048', 'Ada Morse', '2026-12-19', 1240.5, 'Shipped'],
  ['SO-1049', 'Eli Chen', '2026-12-20', 348.75, 'Pending'],
  ['SO-1050', 'Noa Serra', '2026-12-21', 579, 'Shipped'],
  ['SO-1051', 'Mila Park', '2026-12-21', 92.4, 'Paid'],
  ['SO-1052', 'Ivo Bosch', '2026-12-22', 815.25, 'Paid'],
] as const;
export function sourceIndex(column: Column) {
  const name = column.field.split('-')[0];
  return seed.findIndex(([key]) => key === name);
}
export function display(column: Column, raw: string | number) {
  if (column.displayType === 'Number') {
    const n = Number(raw);
    if (!Number.isFinite(n)) return '—';
    const { currency, decimals, decimalSeparator } = column.format;
    const digits =
      Number.isInteger(decimals) &&
      decimals !== undefined &&
      decimals >= 0 &&
      decimals <= 4
        ? decimals
        : 2;
    return (
      (currency === 'None' ? '' : currency + ' ') +
      n.toFixed(digits).replace('.', decimalSeparator === ',' ? ',' : '.')
    );
  }
  if (column.displayType === 'Date') {
    const parts = String(raw).split('-');
    return parts.length === 3 ? parts.reverse().join('/') : '—';
  }
  return String(raw);
}

// Both benchmark modes keep the same per-row markers. Compare scalar
// presence and value even if a restored key was inserted in a different order.
function sameScalars<T extends object>(a: T, b: T) {
  const keys = Object.keys(a) as (keyof T)[];
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => Object.hasOwn(b, k) && Object.is(a[k], b[k]))
  );
}
export function sameFormat(a: Column, b: Column) {
  return (
    a.displayType === b.displayType &&
    (a.format === b.format || sameScalars(a.format, b.format))
  );
}
export function sameColumn(a: Column, b: Column) {
  if (a === b) return true;
  const { format: left, ...first } = a;
  const { format: right, ...second } = b;
  return sameScalars(first, second) && sameScalars(left, right);
}

// itemChange confirms one scalar in this demo. Compare only that row,
// including removed keys, to describe the accepted edit after confirmation.
export function columnEdit(before: Column, after: Column) {
  function difference<T extends object>(left: T, right: T, prefix: string[]) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const name of keys) {
      const key = name as keyof T;
      const present = Object.hasOwn(right, key);
      if (
        present !== Object.hasOwn(left, key) ||
        !Object.is(left[key], right[key])
      ) {
        return {
          path: [...prefix, name],
          present,
          value: right[key],
        };
      }
    }
    return undefined;
  }
  const { format: left, ...first } = before;
  const { format: right, ...second } = after;
  return difference(first, second, []) ?? difference(left, right, ['format']);
}

export function replace(doc: Orders, column: Column): Orders {
  const at = doc.columns.findIndex((c) => c.field === column.field);
  if (at < 0) return doc;
  const columns = doc.columns.slice();
  columns[at] = column;
  return { columns };
}
export function move(doc: Orders, id: string, by: 1 | -1): Orders {
  const i = doc.columns.findIndex((c) => c.field === id);
  if (i < 0 || !doc.columns[i + by]) return doc;
  const columns = doc.columns.slice();
  [columns[i], columns[i + by]] = [columns[i + by]!, columns[i]!];
  return { columns };
}

// Each request captures an immutable document. Its completion only advances the baseline.
export class SaveQueue {
  readonly baseline;
  readonly pending = signal<readonly { id: number; value: Orders }[]>([]);
  private sent = 0;
  private accepted = 0;
  constructor(initial: Orders) {
    this.baseline = signal(initial);
  }
  canSend(value: Orders, modified: boolean) {
    // Undo can return the exact object of an older, still pending request.
    // Only a request that could still advance the baseline can supersede it.
    const latest = this.pending().at(-1);
    return latest && latest.id > this.accepted
      ? latest.value !== value
      : modified;
  }
  send(value: Orders) {
    const id = ++this.sent;
    this.pending.update((list) => [...list, { id, value }]);
    return id;
  }
  finish(id: number) {
    const request = this.pending().find((r) => r.id === id);
    if (!request) return false;
    this.pending.update((list) => list.filter((r) => r.id !== id));
    if (id <= this.accepted) return false;
    this.accepted = id;
    this.baseline.set(request.value);
    return true;
  }
  cancel() {
    this.pending.set([]);
  }
}

export function issueText(issue: ValidationIssue) {
  if (issue.code === 'multipleOf') return 'must be a whole number.';
  if (issue.code === 'required') return 'is required.';
  return issue.fallbackMessage ?? issue.code;
}
