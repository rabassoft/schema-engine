import type { Column, Orders } from './order-columns.js';

// Absence of an entry inherits. An entry with an undefined value instead
// hides a required leaf temporarily, until the invalid edit is corrected.
type Scalar = string | number | boolean | null | undefined;
type Entry = { readonly value: Scalar };
type Path = readonly string[];
type Row = ReadonlyMap<string, Entry & { readonly path: Path }>;
type Rows = ReadonlyMap<string, Row>;
export interface Role {
  readonly order: readonly string[];
  readonly rows: Rows;
}

// Derive writable paths from the same scalar metadata as the generated sheet.
export function roleWriter(properties: ReadonlyMap<string, string>) {
  return (role: Role, field: string, path: Path, entry: Entry | undefined) => {
    if (
      !properties.has(JSON.stringify(path)) ||
      path[0] === 'field' ||
      !role.order.includes(field)
    )
      return role;
    return put(role, field, path, entry);
  };
}

export function same(a: Entry | undefined, b: Entry | undefined) {
  return a === b || (!!a && !!b && Object.is(a.value, b.value));
}

function put(
  role: Role,
  field: string,
  path: Path,
  entry: Entry | undefined,
): Role {
  const key = JSON.stringify(path);
  const before = role.rows.get(field);
  if (same(before?.get(key), entry)) return role;
  const row = new Map(before);
  if (entry) row.set(key, { path, value: entry.value });
  else row.delete(key);
  const rows = new Map(role.rows);
  if (row.size) rows.set(field, row);
  else rows.delete(field);
  return { order: role.order, rows };
}

export function differences(current: Rows, saved: Rows) {
  let count = 0;
  const fields = new Set<string>();
  for (const field of new Set([...current.keys(), ...saved.keys()])) {
    const a = current.get(field),
      b = saved.get(field);
    if (a === b) continue;
    for (const key of new Set([...(a?.keys() ?? []), ...(b?.keys() ?? [])])) {
      if (!same(a?.get(key), b?.get(key))) {
        fields.add(field);
        count++;
      }
    }
  }
  return { fields, count };
}

function overlay(column: Column, row?: Row): Column {
  if (!row) return column;
  const result = { ...column };
  for (const { path, value } of row.values()) {
    if (path.length > 1 && result.format === column.format)
      result.format = { ...column.format };
    const target = path.length === 1 ? result : result.format;
    const key = path.at(-1)!;
    if (value === undefined) Reflect.deleteProperty(target, key);
    else Reflect.set(target, key, value);
  }
  return result;
}

export function initialRole(seed: Orders): Role {
  const role: Role = {
    order: seed.columns.map((c) => c.field),
    rows: new Map(),
  };
  if (!role.order.includes('amount')) return role;
  return put(role, 'amount', ['tone'], { value: 'Indigo' });
}

export function parents(seed: Orders, alternate: boolean) {
  const base = new Map(seed.columns.map((c) => [c.field, c]));
  const amount = base.get('amount');
  if (!amount) return { base, group: new Map() as Rows, inherited: base };
  base.set('amount', {
    ...amount,
    width: 140,
    tone: 'Default',
    format: { ...amount.format, decimals: alternate ? 3 : 2, currency: 'USD' },
  });
  const empty: Role = { order: ['amount'], rows: new Map() };
  const group = put(
    put(empty, 'amount', ['width'], { value: alternate ? 190 : 158 }),
    'amount',
    ['format', 'currency'],
    { value: alternate ? 'GBP' : 'EUR' },
  ).rows;
  const inherited = new Map(base);
  for (const [field, row] of group)
    inherited.set(field, overlay(base.get(field)!, row));
  return { base, group, inherited };
}

type Parents = ReturnType<typeof parents>;
export function project(layers: Parents, role: Role): Orders {
  return {
    columns: role.order.map((field) =>
      overlay(layers.inherited.get(field)!, role.rows.get(field)),
    ),
  };
}

export function inspectSource(
  layers: Parents,
  role: Role,
  baseline: Role,
  field: string,
  path: Path,
) {
  const column = layers.base.get(field)!;
  const base: Scalar =
    path.length === 1
      ? column[path[0] as keyof Omit<Column, 'format'>]
      : column.format[path[1] as keyof Column['format']];
  const key = JSON.stringify(path);
  const group = layers.group.get(field)?.get(key);
  const current = role.rows.get(field)?.get(key);
  const saved = baseline.rows.get(field)?.get(key);
  const inherited = group ? group.value : base;
  return {
    field,
    path,
    base,
    group,
    current,
    saved,
    inherited,
    own: !!current,
    modified: !same(current, saved),
    effective: current ? current.value : inherited,
    source: current ? 'Role' : group ? 'Group' : 'Base',
  };
}
export type Source = ReturnType<typeof inspectSource>;
