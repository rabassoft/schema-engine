import { expect, it } from 'vitest';
import { createDocument, configuration } from '../src/app/order-columns.js';
import {
  initialRole,
  parents,
  project,
  roleWriter,
  inspectSource,
  differences,
} from '../src/app/order-sources.js';

const seed = createDocument(1000);
const put = roleWriter(configuration().labels);
const first = initialRole(seed);
const standard = parents(seed, false);
const alternate = parents(seed, true);
const decimals = ['format', 'decimals'];
const amount = 'amount';

it('projects the original document, shares inherited rows and separates ownership from effective equality', () => {
  const next = put(first, amount, decimals, { value: 2 });
  expect(project(standard, first)).toEqual(seed);
  expect(project(standard, next)).toEqual(seed);
  expect(project(standard, next).columns[0]).toBe(seed.columns[0]);
  expect(differences(next.rows, first.rows)).toEqual({
    count: 1,
    fields: new Set([amount]),
  });
  expect(differences(first.rows, next.rows).count).toBe(1);
  expect(put(next, amount, decimals, { value: 2 })).toBe(next);
  expect(put(next, amount, decimals, undefined)).toEqual(first);
  expect(project(alternate, next).columns[3]?.format).toEqual({
    decimals: 2,
    currency: 'GBP',
    decimalSeparator: '.',
  });
  expect(project(alternate, first).columns[3]?.format.decimals).toBe(3);
});

it('preserves explicit values and distinguishes temporarily cleared fields from inherited values', () => {
  for (const value of [false, 0, '', null, undefined]) {
    const role = put(first, amount, decimals, { value });
    const info = inspectSource(alternate, role, first, amount, decimals);
    expect(info).toMatchObject({
      source: 'Role',
      own: true,
      modified: true,
      effective: value,
    });
    const format = project(alternate, role).columns[3]!.format;
    expect(Object.hasOwn(format, 'decimals')).toBe(value !== undefined);
    expect(format.decimals).toBe(value);
  }
});

it('identifies exact leaves and keeps the saved role independent of the order', () => {
  const saved = put(first, amount, ['width'], { value: 190 });
  const next = put(put(saved, amount, ['width'], undefined), amount, decimals, {
    value: 0,
  });
  const moved = { ...next, order: [...next.order].reverse() };
  expect(differences(moved.rows, saved.rows).count).toBe(2);
  expect(
    inspectSource(alternate, moved, saved, amount, ['width']),
  ).toMatchObject({
    source: 'Group',
    effective: 190,
    modified: true,
    saved: { value: 190 },
  });
  expect(project(alternate, moved).columns.at(-4)?.format.decimals).toBe(0);
  expect(put(next, amount, ['format.decimals'], { value: 2 })).toBe(next);
  expect(put(next, amount, ['field'], { value: 'x' })).toBe(next);
});

it('accepts a new nested leaf from metadata without a property-specific write path', () => {
  const path = ['format', 'suffix'];
  const labels = new Map(configuration().labels);
  labels.set(JSON.stringify(path), 'Suffix');
  const updated = roleWriter(labels)(first, amount, path, { value: ' kg' });
  expect(project(standard, updated).columns[3]?.format).toHaveProperty(
    'suffix',
    ' kg',
  );
  expect(inspectSource(standard, updated, first, amount, path)).toMatchObject({
    own: true,
    modified: true,
    effective: ' kg',
  });
});

it('works when only the first column is present', () => {
  const single = createDocument(1);
  const role = put(initialRole(single), 'order', ['title'], { value: 'Sales' });
  expect(project(parents(single, false), role).columns[0]?.title).toBe('Sales');
});
