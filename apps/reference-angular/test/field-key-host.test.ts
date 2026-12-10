import { describe, expect, it } from 'vitest';
import {
  FieldKeyHost,
  fieldDefinition,
  groupDefinition,
  type Document,
  type Entry,
} from './field-key-host.fixture.js';
import {
  applyFormOperation,
  type FormOperation,
} from '@rabassoft/schema-engine';

const entry = (key: string, type: Entry['type'] = 'text'): Entry => ({
  key,
  type,
  label: key,
});
const document = (): Document => ({
  groups: [
    {
      key: 'alpha',
      label: 'Alpha',
      fields: [entry('one'), entry('secret', 'password')],
    },
    { key: 'beta', label: 'Beta', fields: [entry('two')] },
  ],
});
const edit = (
  group: string,
  field: string,
  expected: string,
  value: string,
): { group: string; operation: FormOperation } => ({
  group,
  operation: {
    type: 'set-item-value',
    metadata: { id: 1, formId: 'fields' },
    source: 'user',
    target: {
      collectionPath: ['fields'],
      itemId: field,
      relativePath: ['label'],
    },
    identityProperty: 'key',
    expected: { kind: 'value', value: expected },
    value,
  },
});

describe('private flat-control host policy', () => {
  it('loads unique keys and builds the explicit and generated controls', () => {
    const host = new FieldKeyHost();
    expect(host.load(document()).ok).toBe(true);
    expect(Object.keys(host.controls.controls)).toEqual([
      'one',
      'secret',
      'secret_confirm',
      'two',
    ]);
  });
  it('rejects invalid loads without replacing the last good state', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const root = host.root;
    const controls = host.controls;
    const baseline = host.baseline;
    const invalid = document();
    const result = host.load({
      groups: [invalid.groups[0]!, { ...invalid.groups[1]!, key: 'alpha' }],
    });
    expect(result.ok).toBe(false);
    expect(host.root).toBe(root);
    expect(host.controls).toBe(controls);
    expect(host.baseline).toBe(baseline);
  });
  it.each([
    [documentWith([entry('  ')]), 'blank'],
    [{ groups: [{ key: ' ', label: 'A', fields: [] }] }, 'blank'],
    [
      { groups: [{ key: 42, label: 'A', fields: [] }] } as unknown as Document,
      'invalid-key',
    ],
    [
      {
        groups: [
          { key: 'a', label: 'A', fields: [{ type: 'text', label: 'X' }] },
        ],
      } as unknown as Document,
      'invalid-key',
    ],
    [documentWith([entry('x'), entry('x', 'presentation')]), 'duplicate'],
    [documentWith([entry('x'), entry('x')]), 'duplicate'],
    [documentWith([entry('x')], [entry('x')]), 'collision'],
    [
      documentWith([entry('secret', 'password')], [entry('secret_confirm')]),
      'collision',
    ],
    [
      documentWith([entry('secret_confirm')], [entry('secret', 'password')]),
      'collision',
    ],
  ])('rejects %s at load', (input, reason) => {
    const result = new FieldKeyHost().load(input);
    expect(result.ok).toBe(false);
    expect(result.issues.some((issue) => issue.kind === reason)).toBe(true);
  });
  it('reports both locations and generated origin for a generated collision', () => {
    const result = new FieldKeyHost().load(
      documentWith([entry('secret', 'password')], [entry('secret_confirm')]),
    );
    expect(result.issues).toContainEqual({
      kind: 'collision',
      key: 'secret_confirm',
      locations: [
        { path: ['groups', 0, 'fields', 0, 'key'], origin: 'generated' },
        { path: ['groups', 1, 'fields', 0, 'key'], origin: 'explicit' },
      ],
    });
  });
  it('includes hidden, disabled and collapsed controls but skips presentation entries globally', () => {
    const hidden = { ...entry('same'), hidden: true, disabled: true };
    const input = documentWith([hidden], [entry('same')]);
    expect(
      new FieldKeyHost().load({
        groups: [{ ...input.groups[0]!, collapsed: true }, input.groups[1]!],
      }).ok,
    ).toBe(false);
    expect(
      new FieldKeyHost().load(
        documentWith([entry('same', 'presentation')], [entry('same')]),
      ).ok,
    ).toBe(true);
  });
  it('uses exact case and permits suffixes without a generator', () => {
    const host = new FieldKeyHost();
    expect(
      host.load(
        documentWith([entry('Name'), entry('name'), entry('other_confirm')]),
      ).ok,
    ).toBe(true);
  });
  it('confirms an edit against the latest reordered root and preserves baseline', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const baseline = host.baseline;
    const latest = { groups: [host.root!.groups[1]!, host.root!.groups[0]!] };
    host.loadLatest(latest);
    expect(host.confirm(edit('alpha', 'one', 'one', 'Changed')).ok).toBe(true);
    expect(host.root!.groups[1]!.fields[0]!.label).toBe('Changed');
    expect(latest.groups[1]!.fields[0]!.label).toBe('one');
    expect(host.baseline).toBe(baseline);
  });
  it('rejects a generated collision when changing a field type', () => {
    const host = new FieldKeyHost();
    host.load(documentWith([entry('secret')], [entry('secret_confirm')]));
    const root = host.root;
    const controls = host.controls;
    const baseline = host.baseline;
    const operation: FormOperation = {
      ...(edit('a', 'secret', 'text', 'password').operation as Extract<
        FormOperation,
        { type: 'set-item-value' }
      >),
      target: {
        collectionPath: ['fields'],
        itemId: 'secret',
        relativePath: ['type'],
      },
    };
    expect(host.confirm({ group: 'a', operation }).issues).toContainEqual({
      kind: 'collision',
      key: 'secret_confirm',
      locations: [
        { path: ['groups', 0, 'fields', 0, 'key'], origin: 'generated' },
        { path: ['groups', 1, 'fields', 0, 'key'], origin: 'explicit' },
      ],
    });
    expect(host.root).toBe(root);
    expect(host.controls).toBe(controls);
    expect(host.baseline).toBe(baseline);
  });
  it('rejects a pending type change against a newer document with a conflicting key', () => {
    const host = new FieldKeyHost();
    host.load(documentWith([entry('secret')]));
    const baseline = host.baseline;
    const operation: FormOperation = {
      ...(edit('a', 'secret', 'text', 'password').operation as Extract<
        FormOperation,
        { type: 'set-item-value' }
      >),
      target: {
        collectionPath: ['fields'],
        itemId: 'secret',
        relativePath: ['type'],
      },
    };
    const latest = documentWith([entry('secret')], [entry('secret_confirm')]);
    expect(host.loadLatest(latest).ok).toBe(true);
    const controls = host.controls;
    expect(host.confirm({ group: 'a', operation }).issues).toContainEqual({
      kind: 'collision',
      key: 'secret_confirm',
      locations: [
        { path: ['groups', 0, 'fields', 0, 'key'], origin: 'generated' },
        { path: ['groups', 1, 'fields', 0, 'key'], origin: 'explicit' },
      ],
    });
    expect(host.root).toBe(latest);
    expect(host.controls).toBe(controls);
    expect(host.baseline).toBe(baseline);
  });
  it('excludes each protected key from the editable item template', () => {
    for (const definition of [groupDefinition, fieldDefinition]) {
      const node = definition.nodes[0];
      expect(node?.kind).toBe('array');
      if (node?.kind !== 'array') throw new Error('Expected collection');
      expect(node.item.fields.map((field) => field.name)).toContain('label');
      expect(node.item.fields.map((field) => field.name)).not.toContain('key');
    }
  });
  it('protects group and field identity from direct item edits', () => {
    const root = document();
    const operation = edit('alpha', 'one', 'one', 'renamed')
      .operation as Extract<FormOperation, { type: 'set-item-value' }>;
    expect(
      applyFormOperation(fieldDefinition, root.groups[0]!, {
        ...operation,
        target: { ...operation.target, relativePath: ['key'] },
      }).success,
    ).toBe(false);
    expect(
      applyFormOperation(groupDefinition, root, {
        ...operation,
        target: {
          collectionPath: ['groups'],
          itemId: 'alpha',
          relativePath: ['key'],
        },
        expected: { kind: 'value', value: 'alpha' },
      }).success,
    ).toBe(false);
  });
  it('rejects a conflicting candidate and stale operation atomically', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const before = host.root;
    const controls = host.controls;
    const baseline = host.baseline;
    const conflict = {
      ...edit('alpha', 'one', 'one', 'unused'),
      operation: {
        type: 'insert-item',
        metadata: { id: 2, formId: 'fields' },
        source: 'user',
        collectionPath: ['fields'],
        identityProperty: 'key',
        itemId: 'two',
        item: entry('two'),
        placement: { kind: 'end' },
      },
    } as { group: string; operation: FormOperation };
    expect(host.confirm(conflict).issues).toContainEqual({
      kind: 'collision',
      key: 'two',
      locations: [
        { path: ['groups', 0, 'fields', 2, 'key'], origin: 'explicit' },
        { path: ['groups', 1, 'fields', 0, 'key'], origin: 'explicit' },
      ],
    });
    expect(host.root).toBe(before);
    expect(host.controls).toBe(controls);
    expect(host.baseline).toBe(baseline);
    expect(host.confirm(edit('alpha', 'one', 'outdated', 'New')).ok).toBe(
      false,
    );
    expect(host.root).toBe(before);
    expect(host.controls).toBe(controls);
    expect(host.baseline).toBe(baseline);
  });
});
function documentWith(
  first: readonly Entry[],
  second: readonly Entry[] = [],
): Document {
  return {
    groups: [
      { key: 'a', label: 'A', fields: first },
      { key: 'b', label: 'B', fields: second },
    ],
  };
}
