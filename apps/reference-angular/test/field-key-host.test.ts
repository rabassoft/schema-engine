import { describe, expect, expectTypeOf, it } from 'vitest';
import { projectedLabelSchema } from '../src/app/projected-label-schema.js';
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
    const pending = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    const latest = { groups: [host.root!.groups[1]!, host.root!.groups[0]!] };
    host.loadLatest(latest);
    expect(host.confirm(pending).ok).toBe(true);
    expect(host.root!.groups[1]!.fields[0]!.label).toBe('Changed');
    expect(latest.groups[1]!.fields[0]!.label).toBe('one');
    expect(host.baseline).toBe(baseline);
  });
  it('does not revive an old capture after cancellation and a fresh draft', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const old = host.capture(edit('alpha', 'one', 'one', 'Old'));
    host.clearCapture(old);
    const fresh = host.capture(edit('alpha', 'one', 'one', 'Fresh'));
    expect(host.confirm(old).ok).toBe(false);
    expect(host.confirm(fresh).ok).toBe(true);
    const retried = host.capture(old);
    expect(host.confirm(retried).ok).toBe(false);
    expect(host.root!.groups[0]!.fields[0]!.label).toBe('Fresh');
  });
  it('keeps a draft across preview edits but ends it with the editor session', () => {
    const host = new FieldKeyHost();
    expect(host.load(document()).ok).toBe(true);
    const definition = host.root;
    const preview = host.controls;
    const draft = host.capture(edit('alpha', 'one', 'one', 'Changed'));

    preview.controls['one']!.setValue('preview value');
    expect(host.root).toBe(definition);
    expect(host.controls).toBe(preview);
    expect(host.confirm(draft).ok).toBe(true);
    expect(host.root!.groups[0]!.fields[0]!.label).toBe('Changed');

    const stale = host.capture(edit('alpha', 'one', 'Changed', 'Old session'));
    host.clearCapture(stale); // Close the editor session.
    expect(host.confirm(stale).ok).toBe(false);
    expect(host.load(host.root!).ok).toBe(true); // Reopen with the same definition.
    expect(host.confirm(stale).ok).toBe(false);
    const fresh = host.capture(
      edit('alpha', 'one', 'Changed', 'Fresh session'),
    );
    expect(host.confirm(stale).ok).toBe(false);
    expect(host.root!.groups[0]!.fields[0]!.label).toBe('Changed');
    expect(host.confirm(fresh).ok).toBe(true);
    expect(host.root!.groups[0]!.fields[0]!.label).toBe('Fresh session');
  });
  it('starts a new editing session on a successful full load even with the same root', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    expect(host.load(original).ok).toBe(true);
    expect(host.confirm(pending).ok).toBe(false);
    expect(host.root).toBe(original);
  });
  it('invalidates a captured edit across removal and reinsertion and allows a fresh capture', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    const alpha = original.groups[0]!;
    expect(
      host.loadLatest({
        groups: [
          { ...alpha, fields: alpha.fields.slice(1) },
          original.groups[1]!,
        ],
      }).ok,
    ).toBe(true);
    expect(host.loadLatest(original).ok).toBe(true);
    const controls = host.controls;
    controls.controls['one']!.setValue('kept');
    expect(host.confirm(pending).ok).toBe(false);
    expect(host.root).toBe(original);
    expect(host.controls).toBe(controls);
    expect(controls.controls['one']!.value).toBe('kept');
    host.clearCapture(pending);
    const fresh = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    expect(host.confirm(fresh).ok).toBe(true);
    expect(host.root!.groups[0]!.fields[0]!.label).toBe('Changed');
  });
  it('invalidates a captured edit if its group disappears and returns', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    expect(host.loadLatest({ groups: [original.groups[1]!] }).ok).toBe(true);
    expect(host.loadLatest(original).ok).toBe(true);
    expect(host.confirm(pending).ok).toBe(false);
    expect(host.root).toBe(original);
  });
  it('rejects a move when its placement anchor is replaced under the same key', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending: { group: string; operation: FormOperation } = {
      group: 'alpha',
      operation: {
        type: 'move-item',
        metadata: { id: 1, formId: 'fields' },
        source: 'user',
        collectionPath: ['fields'],
        identityProperty: 'key',
        itemId: 'one',
        placement: { kind: 'after', itemId: 'secret' },
      },
    };
    const captured = host.capture(pending);
    const alpha = original.groups[0]!;
    const latest = {
      groups: [
        { ...alpha, fields: [alpha.fields[0]!, { ...alpha.fields[1]! }] },
        original.groups[1]!,
      ],
    };
    expect(host.loadLatest(latest).ok).toBe(true);
    expect(host.confirm(captured).ok).toBe(false);
    expect(host.root).toBe(latest);
  });
  it('rejects an anchored insertion whose key was occupied at capture even after it is freed', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending = host.capture({
      group: 'alpha',
      operation: {
        type: 'insert-item',
        metadata: { id: 1, formId: 'fields' },
        source: 'user',
        collectionPath: ['fields'],
        identityProperty: 'key',
        itemId: 'secret',
        item: entry('secret'),
        placement: { kind: 'after', itemId: 'one' },
      },
    });
    const alpha = original.groups[0]!;
    const latest = {
      groups: [{ ...alpha, fields: [alpha.fields[0]!] }, original.groups[1]!],
    };
    expect(host.loadLatest(latest).ok).toBe(true);
    expect(host.confirm(pending).ok).toBe(false);
    expect(host.root).toBe(latest);
  });
  it('rejects a pending insertion if its key was occupied and then freed', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending: { group: string; operation: FormOperation } = {
      group: 'alpha',
      operation: {
        type: 'insert-item',
        metadata: { id: 1, formId: 'fields' },
        source: 'user',
        collectionPath: ['fields'],
        identityProperty: 'key',
        itemId: 'new',
        item: entry('new'),
        placement: { kind: 'end' },
      },
    };
    const captured = host.capture(pending);
    const alpha = original.groups[0]!;
    expect(
      host.loadLatest({
        groups: [
          { ...alpha, fields: [...alpha.fields, entry('new')] },
          original.groups[1]!,
        ],
      }).ok,
    ).toBe(true);
    expect(host.loadLatest(original).ok).toBe(true);
    expect(host.confirm(captured).ok).toBe(false);
    expect(host.root).toBe(original);
  });
  it('allows a captured edit after unrelated updates and both collection reorderings', () => {
    const host = new FieldKeyHost();
    host.load(document());
    const original = host.root!;
    const pending = host.capture(edit('alpha', 'one', 'one', 'Changed'));
    const alpha = original.groups[0]!;
    expect(
      host.loadLatest({
        groups: [
          { ...original.groups[1]!, label: 'New beta' },
          { ...alpha, fields: [...alpha.fields].reverse() },
        ],
      }).ok,
    ).toBe(true);
    expect(host.confirm(pending).ok).toBe(true);
    expect(host.root!.groups[1]!.fields[1]!.label).toBe('Changed');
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
    expect(
      host.confirm(host.capture({ group: 'a', operation })).issues,
    ).toContainEqual({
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
    const pending = host.capture({ group: 'a', operation });
    const latest = documentWith(
      [host.root!.groups[0]!.fields[0]!],
      [entry('secret_confirm')],
    );
    expect(host.loadLatest(latest).ok).toBe(true);
    const controls = host.controls;
    expect(host.confirm(pending).issues).toContainEqual({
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
    expect(host.confirm(host.capture(conflict)).issues).toContainEqual({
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
    expect(
      host.confirm(host.capture(edit('alpha', 'one', 'outdated', 'New'))).ok,
    ).toBe(false);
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

it('keeps the editable label schema aligned with the host label type', () => {
  expectTypeOf<Pick<Entry, 'label'>>().toEqualTypeOf<{
    readonly label: string;
  }>();
  expect(projectedLabelSchema.properties).toEqual({
    label: { type: 'string' },
  });
  expect(projectedLabelSchema.required).toEqual(['label']);
});
