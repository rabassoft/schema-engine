import { describe, expect, it } from 'vitest';
import { getFormChanges } from '@rabassoft/schema-engine';
import { createAjvSchemaValidator } from '@rabassoft/schema-engine-validator-ajv';
import {
  configuration,
  createDocument,
  display,
  move,
  replace,
  SaveQueue,
} from '../src/app/order-columns.js';

describe('order column owner', () => {
  it('generates the separator from metadata and reports edits by identity', () => {
    const base = configuration(false);
    const extended = configuration();
    expect(JSON.stringify(base.definition)).not.toContain('decimalSeparator');
    expect(JSON.stringify(extended.definition)).toContain('decimalSeparator');
    const doc = createDocument();
    const amount = doc.columns[3]!;
    const changed = {
      ...amount,
      format: { ...amount.format, decimalSeparator: ',' },
    };
    const value = replace(move(doc, 'amount', -1), changed);
    const report = getFormChanges({
      definition: extended.definition,
      baselineValue: doc,
      value,
    });
    expect(report.complete).toBe(true);
    expect(report.changedFields.map((c) => c.path)).toEqual([
      ['columns', { itemId: 'amount' }, 'format', 'decimalSeparator'],
    ]);
    expect(report.reorderedCollections).toHaveLength(1);
    expect(display(changed, 123.4)).toBe('EUR 123,40');
    expect(display(amount, 123.4)).toBe('EUR 123.40');
    expect(doc.columns[3]).toBe(amount);
    expect(value.columns[2]).toBe(changed);
    expect(value.columns[0]).toBe(doc.columns[0]);
    const validator = createAjvSchemaValidator();
    expect(validator.validate(extended.schema, value).valid).toBe(true);
    expect(
      validator.validate(
        extended.schema,
        replace(value, {
          ...changed,
          format: { ...changed.format, decimalSeparator: '!' },
        }),
      ).valid,
    ).toBe(false);
  });
  it('guards identity and move boundaries', () => {
    const doc = createDocument();
    expect(move(doc, 'order', -1)).toBe(doc);
    expect(move(doc, 'missing', 1)).toBe(doc);
    expect(replace(doc, { ...doc.columns[0]!, field: 'missing' })).toBe(doc);
    for (const size of [50, 200, 1000])
      expect(
        new Set(createDocument(size).columns.map((c) => c.field)).size,
      ).toBe(size);
  });
  it('acknowledges exact snapshots without overwriting newer saves or later edits', () => {
    const initial = createDocument();
    const queue = new SaveQueue(initial);
    const draft = move(initial, 'amount', 1);
    const first = queue.send(draft);
    const newer = move(draft, 'amount', -1);
    const second = queue.send(newer);
    expect(queue.finish(second)).toBe(true);
    expect(queue.finish(first)).toBe(false);
    expect(queue.finish(second)).toBe(false);
    expect(queue.baseline()).toBe(newer);
    expect(queue.pending()).toHaveLength(0);
    const late = queue.send(draft);
    queue.cancel();
    expect(queue.finish(late)).toBe(false);
    expect(queue.baseline()).toBe(newer);
  });
});
