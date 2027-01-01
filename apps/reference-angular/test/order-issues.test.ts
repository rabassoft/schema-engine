import { describe, expect, it } from 'vitest';
import type { ValidationIssue } from '@rabassoft/schema-engine';
import {
  configuration,
  createDocument,
  move,
} from '../src/app/order-columns.js';
import { orderIssues } from '../src/app/order-issues.js';

const { labels } = configuration();
const doc = createDocument();
const issue = (...path: ValidationIssue['path']): ValidationIssue => ({
  code: 'required',
  path,
  parameters: {},
});
const amount = issue('columns', 3, 'format', 'decimals');
const customer = issue('columns', 1, 'title');

describe('order error summary', () => {
  it('orders by document, preserves each error and does not conflate duplicate codes', () => {
    const report = orderIssues(
      doc,
      [amount, customer, amount, issue('columns', 3, 'width')],
      labels,
    );
    expect(report.groups.map((g) => g.column.field)).toEqual([
      'customer',
      'amount',
    ]);
    expect(report.entries.map((e) => e.label)).toEqual([
      'Heading',
      'Decimals',
      'Decimals',
      'Width (px)',
    ]);
    expect(new Set(report.entries.map((e) => e.key)).size).toBe(4);
    expect(report.entries[1]?.path).toEqual([
      'columns',
      { itemId: 'amount' },
      'format',
      'decimals',
    ]);
  });

  it('keeps identity when the column moves and the index belongs to a different row', () => {
    const first = orderIssues(doc, [amount], labels).entries[0]!;
    const changed = move(doc, 'amount', -1);
    const after = orderIssues(
      changed,
      [issue('columns', 2, 'format', 'decimals'), amount],
      labels,
    );
    expect(after.entries[0]).toEqual(first);
    expect(after.entries[1]?.key).not.toBe(first.key);
    expect(orderIssues(changed, [], labels).entries).toEqual([]);
  });

  it('labels only exact relative paths, including literal dotted keys', () => {
    const report = orderIssues(
      doc,
      [
        customer,
        issue('columns', 1, 'extra', 'title'),
        issue('columns', 1, 'format.decimals'),
        issue('columns', 1, 'format', 'decimals'),
      ],
      labels,
    );
    expect(report.entries.map((e) => e.label)).toEqual([
      'Heading',
      'extra.title',
      'format.decimals',
      'Decimals',
    ]);
  });

  it('retains document and row errors and never maps an unknown path onto another field', () => {
    const report = orderIssues(
      doc,
      [
        issue(),
        issue('other', 1),
        issue('columns', 55),
        issue('columns', 1),
        issue('columns', 1, 'field'),
        issue('columns', 1, 'extra', 0, 'title'),
      ],
      labels,
    );
    expect(report.general).toHaveLength(3);
    expect(report.summary).toBe('6 errors · 1 affected column · 3 general');
    expect(report.entries.map((e) => e.label)).toEqual([
      'Column',
      'field',
      'extra.0.title',
    ]);
    expect(report.entries.map((e) => e.path)).toEqual([
      undefined,
      ['columns', { itemId: 'customer' }, 'field'],
      undefined,
    ]);
    expect(report.entries[0]?.message).toContain('required');
  });
});
