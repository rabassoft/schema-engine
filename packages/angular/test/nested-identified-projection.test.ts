import { describe, expect, it, vi } from 'vitest';
import type { ChildNodeAddress, FieldTemplate } from '@rabassoft/schema-engine';
import { fieldIds } from '../dist/native/common.js';

const field = {
  kind: 'string',
  key: 'name-template',
  name: 'label',
  relativePath: ['label'],
  required: false,
  label: 'Label',
  nullable: false,
  constraints: {},
} satisfies FieldTemplate;
const child = (parentItemId: string): ChildNodeAddress => ({
  kind: 'child-node',
  item: {
    kind: 'child-item',
    collection: {
      kind: 'child-collection',
      parentCollectionPath: ['sections'],
      parentItemId,
      relativePath: ['fields'],
    },
    itemId: 'title',
  },
  relativePath: ['label'],
});

describe('Angular nested identified projection', () => {
  it('creates distinct label and control identities for same-named children of different parents', () => {
    const first = fieldIds('form', field, child('a'));
    const second = fieldIds('form', field, child('b'));
    const expected = `se-${encodeURIComponent(JSON.stringify(['form', 'child-item', ['sections'], 'b', ['fields'], 'title', ['label']]))}`;
    expect(second.control).toBe(expected);
    expect(second.label).toBe(`${expected}-label`);
    expect(first.control).not.toBe(second.control);
  });
});

import { Component, computed, signal, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  applyFormOperation,
  compileFormDefinition,
  type FormOperation,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  provideSchemaEngineAngularNative,
  provideSchemaRenderer,
  provideSchemaTextResolver,
} from '../dist/index.js';

import { FakeRenderer } from '../dist/testing/fake-renderer.js';

@Component({
  standalone: true,
  selector: 'no-id-renderer',
  template: '<input />',
})
class NoIdRenderer extends FakeRenderer {}

const nestedSchema = {
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      title: 'Sections',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          fields: {
            type: 'array',
            title: 'Fields',
            items: {
              type: 'object',
              required: ['id'],
              properties: {
                id: { type: 'string' },
                label: { type: 'string', title: 'Label' },
              },
            },
          },
        },
      },
    },
  },
};
const nestedCompiled = compileFormDefinition({
  schema: nestedSchema,
  collectionPolicies: [
    { path: ['sections'], itemIdentityProperty: 'id' },
    {
      kind: 'child',
      parentCollectionPath: ['sections'],
      relativePath: ['fields'],
      itemIdentityProperty: 'id',
    },
  ],
});
if (!nestedCompiled.success) throw new Error('nested fixture did not compile');
const nestedDefinition = nestedCompiled.definition;
const validator = { validate: () => ({ valid: true, issues: [] }) };
const initial = {
  sections: [
    { id: 'a', fields: [{ id: 'title', label: 'First' }] },
    {
      id: 'b',
      fields: [
        { id: 'title', label: 'Second' },
        { id: 'other', label: 'Other' },
      ],
    },
  ],
};
@Component({
  standalone: true,
  imports: [SchemaFormDirective],
  template: `<form
    [schemaForm]="config()"
    (schemaOperation)="apply($event)"
  ></form>`,
})
class NestedHost {
  readonly formId = signal('form');
  readonly value = signal(initial);
  readonly operations: FormOperation[] = [];
  readonly validation = signal<{
    validate: () => {
      valid: boolean;
      issues: Array<{
        code: string;
        path: (string | number)[];
        parameters: Record<string, never>;
      }>;
    };
  }>(validator);
  readonly config = computed(() => ({
    formId: this.formId(),
    schema: nestedSchema,
    definition: nestedDefinition,
    value: this.value(),
    baselineValue: initial,
    locale: 'en',
    validator: this.validation(),
  }));
  @ViewChild(SchemaFormDirective) form?: SchemaFormDirective<typeof initial>;
  apply(operation: FormOperation): void {
    this.operations.push(operation);
    const result = applyFormOperation(
      nestedDefinition,
      this.value(),
      operation,
    );
    if (!result.success) throw new Error('operation rejected');
    this.value.set(result.value);
  }
}

describe('Angular nested identified runtime projection', () => {
  it('renders two same-ID child fields and emits a child operation for the selected parent', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    TestBed.tick();
    const root = fixture.nativeElement as HTMLElement;
    const first = root.querySelector<HTMLInputElement>(
      `[id="${fieldIds('form', field, child('a')).control}"]`,
    );
    const second = root.querySelector<HTMLInputElement>(
      `[id="${fieldIds('form', field, child('b')).control}"]`,
    );
    expect(first?.value).toBe('First');
    expect(second?.value).toBe('Second');
    second!.value = 'Edited';
    second!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.operations.at(-1)).toMatchObject({
      type: 'set-child-item-value',
      target: child('b'),
      value: 'Edited',
    });
    fixture.detectChanges();
    TestBed.tick();
    expect(
      fixture.componentInstance.value().sections[0]?.fields[0]?.label,
    ).toBe('First');
    expect(
      fixture.componentInstance.value().sections[1]?.fields[0]?.label,
    ).toBe('Edited');
  });
  it('keeps the same child control and focus across child and parent movement', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    TestBed.tick();
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    const id = fieldIds('form', field, child('b')).control;
    const input = root.querySelector<HTMLInputElement>(`[id="${id}"]`)!;
    input.focus();
    fixture.componentInstance.form!.requestMoveChildItem(child('b').item, {
      kind: 'after',
      itemId: 'other',
    });
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(root.querySelector<HTMLInputElement>(`[id="${id}"]`)).toBe(input);
    expect(document.activeElement).toBe(input);
    fixture.componentInstance.form!.requestMoveItem(
      { collectionPath: ['sections'], itemId: 'b' },
      { kind: 'before', itemId: 'a' },
    );
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(root.querySelector<HTMLInputElement>(`[id="${id}"]`)).toBe(input);
    expect(document.activeElement).toBe(input);
    expect(fixture.componentInstance.value().sections[0]?.id).toBe('b');
    fixture.destroy();
    root.remove();
  });
  it('keeps focus on a renderer element without an id through both movements', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideSchemaEngineAngularNative(),
        provideSchemaRenderer({
          id: 'no-id',
          renderer: NoIdRenderer,
          tester: () => 100,
        }),
      ],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    TestBed.tick();
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    const key = `se-${encodeURIComponent(JSON.stringify(['form', 'child-item', ['sections'], 'b', ['fields'], 'title', []]))}--legend`;
    const legend = root.querySelector<HTMLElement>(`[id="${key}"]`)!;
    const input = legend
      .closest('fieldset')!
      .querySelector<HTMLInputElement>('no-id-renderer input')!;
    expect(input.id).toBe('');
    input.focus();
    fixture.componentInstance.form!.requestMoveChildItem(child('b').item, {
      kind: 'after',
      itemId: 'other',
    });
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(input.isConnected).toBe(true);
    expect(document.activeElement).toBe(input);
    fixture.componentInstance.form!.requestMoveItem(
      { collectionPath: ['sections'], itemId: 'b' },
      { kind: 'before', itemId: 'a' },
    );
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(input.isConnected).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(fixture.componentInstance.value().sections[0]?.id).toBe('b');
    fixture.destroy();
    root.remove();
  });
  it('resolves texts against each concrete child collection and isolates invalid identity', () => {
    const calls: Array<{ kind: string; member: string; parent: string }> = [];
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideSchemaEngineAngularNative(),
        provideSchemaTextResolver({
          resolve(text, context) {
            if (
              'contextKind' in context &&
              (context.contextKind === 'child-collection' ||
                context.contextKind === 'child-collection-node')
            )
              calls.push({
                kind: context.contextKind,
                member: context.member,
                parent: context.instance.address.parentItemId,
              });
            return text;
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.componentInstance.validation.set({
      validate: () => ({
        valid: false,
        issues: [
          {
            code: 'list-issue',
            path: ['sections', 1, 'fields'],
            parameters: {},
          },
        ],
      }),
    });
    fixture.detectChanges();
    TestBed.tick();
    expect(
      calls
        .filter(
          (x) => x.kind === 'child-collection-node' && x.member === 'label',
        )
        .map((x) => x.parent)
        .sort(),
    ).toEqual(['a', 'b']);
    calls.length = 0;
    fixture.componentInstance.value.set({
      sections: [
        initial.sections[0]!,
        {
          id: 'b',
          fields: [
            { id: 'title', label: 'x' },
            { id: 'title', label: 'y' },
          ],
        },
      ],
    });
    fixture.detectChanges();
    TestBed.tick();
    expect(calls.filter((x) => x.member === 'identity-error')).toEqual([
      { kind: 'child-collection', member: 'identity-error', parent: 'b' },
    ]);
    const order = calls
      .filter(
        (x) =>
          x.parent === 'b' &&
          (x.member === 'identity-error' || x.member === 'issue'),
      )
      .map((x) => x.member);
    expect(order.indexOf('identity-error')).toBeLessThan(
      order.indexOf('issue'),
    );
    expect(order).toContain('issue');
    const root = fixture.nativeElement as HTMLElement;
    expect(
      root.querySelector<HTMLInputElement>(
        `[id="${fieldIds('form', field, child('a')).control}"]`,
      )?.value,
    ).toBe('First');
    expect(
      root.querySelector<HTMLInputElement>(
        `[id="${fieldIds('form', field, child('b')).control}"]`,
      ),
    ).toBeNull();
  });
  it.each([
    ['missing', { id: 'b' }, true],
    ['incompatible', { id: 'b', fields: 'bad' }, true],
    [
      'identity-invalid',
      { id: 'b', fields: [{ id: 'dup' }, { id: 'dup' }] },
      true,
    ],
    ['removed-parent', undefined, false],
  ])('projects contexts for %s child state', (_name, parent, exists) => {
    const calls: Array<{ kind: string; member: string; parent: string }> = [];
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideSchemaEngineAngularNative(),
        provideSchemaTextResolver({
          resolve(text, context) {
            if (
              'contextKind' in context &&
              (context.contextKind === 'child-collection' ||
                context.contextKind === 'child-collection-node')
            )
              calls.push({
                kind: context.contextKind,
                member: context.member,
                parent: context.instance.address.parentItemId,
              });
            return text;
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.componentInstance.value.set({
      sections: [initial.sections[0], ...(parent ? [parent] : [])],
    } as typeof initial);
    fixture.detectChanges();
    TestBed.tick();
    const selected = calls.filter((entry) => entry.parent === 'b');
    expect(
      selected.some(
        (entry) =>
          entry.kind === 'child-collection-node' && entry.member === 'label',
      ),
    ).toBe(exists);
    expect(selected.some((entry) => entry.member === 'identity-error')).toBe(
      _name === 'identity-invalid',
    );
    expect(
      selected.some(
        (entry) =>
          entry.kind === 'child-collection' &&
          entry.member !== 'identity-error',
      ),
    ).toBe(false);
  });
  it('suppresses child contexts for an identity-invalid parent', () => {
    const calls: string[] = [];
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideSchemaEngineAngularNative(),
        provideSchemaTextResolver({
          resolve(text, context) {
            if (
              'contextKind' in context &&
              (context.contextKind === 'child-collection' ||
                context.contextKind === 'child-collection-node')
            )
              calls.push(context.contextKind);
            return text;
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.componentInstance.value.set({
      sections: [initial.sections[0]!, initial.sections[0]!],
    });
    fixture.detectChanges();
    TestBed.tick();
    expect(calls).toEqual([]);
  });
  it.each([
    ['missing ancestor', undefined],
    ['incompatible ancestor', 'bad'],
  ])('projects blocked child collection for %s', (_name, group) => {
    const childSchema = {
      type: 'array',
      title: 'Nested fields',
      items: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' }, label: { type: 'string' } },
      },
    };
    const schema = {
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id'],
            properties: {
              id: { type: 'string' },
              group: { type: 'object', properties: { fields: childSchema } },
            },
          },
        },
      },
    };
    const compiled = compileFormDefinition({
      schema,
      collectionPolicies: [
        { path: ['sections'], itemIdentityProperty: 'id' },
        {
          kind: 'child',
          parentCollectionPath: ['sections'],
          relativePath: ['group', 'fields'],
          itemIdentityProperty: 'id',
        },
      ],
    });
    if (!compiled.success) throw new Error('fixture did not compile');
    const calls: string[] = [];
    @Component({
      standalone: true,
      imports: [SchemaFormDirective],
      template: '<form [schemaForm]="config"></form>',
    })
    class BlockedHost {
      config = {
        formId: 'blocked',
        schema,
        definition: compiled.success ? compiled.definition : undefined!,
        value: {
          sections: [{ id: 'a', ...(group === undefined ? {} : { group }) }],
        },
        baselineValue: { sections: [] },
        locale: 'en',
        validator,
      };
    }
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideSchemaEngineAngularNative(),
        provideSchemaTextResolver({
          resolve(text, context) {
            if (
              'contextKind' in context &&
              (context.contextKind === 'child-collection' ||
                context.contextKind === 'child-collection-node')
            )
              calls.push(`${context.contextKind}:${context.member}`);
            return text;
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(BlockedHost);
    fixture.detectChanges();
    TestBed.tick();
    expect(calls).toContain('child-collection-node:label');
    expect(calls).not.toContain('child-collection:identity-error');
    expect(calls.some((entry) => entry.startsWith('child-collection:'))).toBe(
      false,
    );
  });
  it('keeps IDs disjoint across forms and associates each label locally', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const first = TestBed.createComponent(NestedHost);
    const second = TestBed.createComponent(NestedHost);
    const unusual = 'p--child-item-😀-\ud800';
    for (const fixture of [first, second])
      fixture.componentInstance.value.set({
        sections: [
          initial.sections[0]!,
          { ...initial.sections[1]!, id: unusual },
        ],
      });
    second.componentInstance.formId.set('other-😀--child-item');
    first.detectChanges();
    second.detectChanges();
    TestBed.tick();
    const one = first.nativeElement as HTMLElement;
    const two = second.nativeElement as HTMLElement;
    const firstId = fieldIds('form', field, child(unusual)).control;
    const secondId = fieldIds(
      'other-😀--child-item',
      field,
      child(unusual),
    ).control;
    expect(firstId).not.toBe(secondId);
    expect(one.querySelector(`[for="${firstId}"]`)).not.toBeNull();
    expect(two.querySelector(`[for="${secondId}"]`)).not.toBeNull();
    const ids = [
      ...one.querySelectorAll('[id]'),
      ...two.querySelectorAll('[id]'),
    ].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    first.componentInstance.form!.requestMoveChildItem(child(unusual).item, {
      kind: 'after',
      itemId: 'other',
    });
    first.componentInstance.form!.requestMoveItem(
      { collectionPath: ['sections'], itemId: unusual },
      { kind: 'before', itemId: 'a' },
    );
    first.detectChanges();
    TestBed.tick();
    const after = [
      ...one.querySelectorAll('[id]'),
      ...two.querySelectorAll('[id]'),
    ].map((x) => x.id);
    expect(new Set(after).size).toBe(after.length);
    for (const root of [one, two]) {
      const owned = new Set(
        [...root.querySelectorAll('[id]')].map((element) => element.id),
      );
      for (const element of root.querySelectorAll(
        '[aria-describedby], [aria-labelledby], [aria-controls], label[for]',
      )) {
        for (const attribute of [
          'aria-describedby',
          'aria-labelledby',
          'aria-controls',
          'for',
        ]) {
          const ids = element.getAttribute(attribute)?.split(/\s+/u) ?? [];
          for (const id of ids) expect(owned.has(id)).toBe(true);
        }
      }
    }
  });
  it.each(['child', 'parent'])(
    'preserves focus in a sibling form when a %s item is removed',
    async (level) => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideSchemaEngineAngularNative()],
      });
      const first = TestBed.createComponent(NestedHost);
      const second = TestBed.createComponent(NestedHost);
      second.componentInstance.formId.set('second');
      const firstRoot = first.nativeElement as HTMLElement;
      const secondRoot = second.nativeElement as HTMLElement;
      document.body.append(firstRoot, secondRoot);
      first.detectChanges();
      second.detectChanges();
      TestBed.tick();
      const focused = firstRoot.querySelector<HTMLInputElement>(
        `[id="${fieldIds('form', field, child('b')).control}"]`,
      )!;
      focused.focus();
      expect(document.activeElement).toBe(focused);
      const foreignFocus = vi.fn();
      secondRoot.addEventListener('focusin', foreignFocus);
      const form = second.componentInstance.form!;
      if (level === 'child') form.requestRemoveChildItem(child('b').item);
      else
        form.requestRemoveItem({ collectionPath: ['sections'], itemId: 'b' });
      second.detectChanges();
      TestBed.tick();
      await second.whenStable();
      expect(second.componentInstance.operations.at(-1)?.type).toBe(
        level === 'child' ? 'remove-child-item' : 'remove-item',
      );
      expect(foreignFocus).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(focused);
      first.destroy();
      second.destroy();
      firstRoot.remove();
      secondRoot.remove();
    },
  );
  it('moves focus to the next sibling when the selected child is removed', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    TestBed.tick();
    const root = fixture.nativeElement as HTMLElement;
    document.body.appendChild(root);
    const input = root.querySelector<HTMLInputElement>(
      `[id="${fieldIds('form', field, child('b')).control}"]`,
    )!;
    input.focus();
    fixture.componentInstance.form!.requestRemoveChildItem(child('b').item);
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    const other = {
      ...child('b'),
      item: { ...child('b').item, itemId: 'other' },
      relativePath: [],
    };
    const legend = `${fieldIds('form', field, other).control}--legend`;
    expect((document.activeElement as HTMLElement).id).toBe(legend);
    fixture.destroy();
    root.remove();
  });
});

const presentationSchema = {
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          fields: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: {
                id: { type: 'string' },
                status: {
                  type: ['string', 'null'],
                  enum: ['', 'ready', null],
                  title: 'Status',
                  description: 'Status description',
                },
                note: { type: 'string', title: 'Note' },
                detail: { type: 'string', title: 'Detail' },
                fixed: { type: 'string', const: 'fixed', title: 'Fixed' },
                'summary--child-node-\ud800': {
                  type: 'string',
                  title: 'Summary',
                },
              },
            },
          },
        },
      },
    },
  },
};
const presentationCompiled = compileFormDefinition({
  schema: presentationSchema,
  collectionPolicies: [
    { path: ['sections'], itemIdentityProperty: 'id' },
    {
      kind: 'child',
      parentCollectionPath: ['sections'],
      relativePath: ['fields'],
      itemIdentityProperty: 'id',
    },
  ],
  uiSchema: {
    fields: {
      sections: {
        item: {
          fields: {
            fields: {
              item: {
                fields: { status: { hint: 'Status hint' } },
                presentation: [
                  {
                    kind: 'tabs',
                    id: 'editor',
                    label: 'Editor',
                    panels: [
                      {
                        kind: 'panel',
                        id: 'status-panel',
                        label: 'Status panel',
                        children: ['status'],
                      },
                      {
                        kind: 'panel',
                        id: 'note-panel',
                        label: 'Note panel',
                        children: ['note'],
                      },
                    ],
                  },
                  {
                    kind: 'accordion',
                    id: 'details',
                    label: 'Details',
                    panels: [
                      {
                        kind: 'panel',
                        id: 'detail',
                        label: 'Detail',
                        children: ['detail'],
                      },
                    ],
                  },
                  {
                    kind: 'grid',
                    id: 'grid',
                    label: 'Grid',
                    columns: 2,
                    items: [
                      { span: 1, child: 'fixed' },
                      { span: 1, child: 'summary--child-node-\ud800' },
                    ],
                  },
                ],
              },
            },
          },
        },
      },
    },
  },
});
if (!presentationCompiled.success)
  throw new Error('child presentation fixture failed');
const presentationDefinition = presentationCompiled.definition;
const presentationInitial: Record<string, unknown> = {
  sections: [
    { id: 'a', fields: [{ id: 'title', status: '', note: 'A' }] },
    {
      id: 'b',
      fields: [
        { id: 'title', status: null, note: 'B', fixed: 'fixed' },
        { id: 'other', status: '', note: 'Other', fixed: 'fixed' },
      ],
    },
  ],
};
@Component({
  standalone: true,
  imports: [SchemaFormDirective],
  template: `<form
    [schemaForm]="config()"
    (schemaOperation)="apply($event)"
  ></form>`,
})
class ChildPresentationHost {
  readonly formId = signal('presentation');
  @ViewChild(SchemaFormDirective) form?: SchemaFormDirective<
    Record<string, unknown>
  >;
  readonly value = signal(presentationInitial);
  readonly operations: FormOperation[] = [];
  readonly presentationValidator = {
    validate: () => ({
      valid: false,
      issues: [
        {
          code: 'status-issue',
          path: ['sections', 0, 'fields', 1, 'status'],
          parameters: {},
        },
      ],
    }),
  };
  readonly config = computed(() => ({
    formId: this.formId(),
    schema: presentationSchema,
    definition: presentationDefinition,
    value: this.value(),
    baselineValue: presentationInitial,
    locale: 'en',
    validationVisibility: 'all' as const,
    validator: this.presentationValidator,
  }));
  apply(operation: FormOperation): void {
    this.operations.push(operation);
    const result = applyFormOperation(
      presentationDefinition,
      this.value(),
      operation,
    );
    if (!result.success) throw new Error('operation rejected');
    this.value.set(result.value);
  }
}

describe('Angular child presentation and nullable enum', () => {
  it('keeps advanced child presentation IDs and ARIA local across two forms and both moves', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const first = TestBed.createComponent(ChildPresentationHost);
    const second = TestBed.createComponent(ChildPresentationHost);
    second.componentInstance.formId.set('presentation--child-item-\ud800');
    first.detectChanges();
    second.detectChanges();
    TestBed.tick();
    const roots = [
      first.nativeElement as HTMLElement,
      second.nativeElement as HTMLElement,
    ];
    const verify = () => {
      const ids = roots.flatMap((root) =>
        [...root.querySelectorAll<HTMLElement>('[id]')].map(
          (element) => element.id,
        ),
      );
      expect(new Set(ids).size).toBe(ids.length);
      for (const root of roots) {
        expect(root.querySelectorAll('[role="tab"]').length).toBeGreaterThan(0);
        expect(root.querySelectorAll('[aria-expanded]').length).toBeGreaterThan(
          0,
        );
        expect(root.querySelectorAll('[id*="grid"]').length).toBeGreaterThan(0);
        expect(root.querySelector('select')).not.toBeNull();
        expect(root.querySelector('[data-fixed-value-state]')).not.toBeNull();
        const owned = new Map(
          [...root.querySelectorAll<HTMLElement>('[id]')].map((element) => [
            element.id,
            element,
          ]),
        );
        for (const element of root.querySelectorAll(
          '[aria-describedby], [aria-labelledby], [aria-controls], label[for]',
        )) {
          for (const attribute of [
            'aria-describedby',
            'aria-labelledby',
            'aria-controls',
            'for',
          ])
            for (const id of element.getAttribute(attribute)?.split(/\s+/u) ??
              [])
              expect(owned.has(id)).toBe(true);
        }
        for (const trigger of root.querySelectorAll<HTMLElement>(
          '[aria-expanded][aria-controls]',
        ))
          expect(
            owned
              .get(trigger.getAttribute('aria-controls')!)
              ?.getAttribute('aria-labelledby'),
          ).toBe(trigger.id);
        for (const tab of root.querySelectorAll<HTMLElement>('[role="tab"]'))
          expect(
            owned
              .get(tab.getAttribute('aria-controls')!)
              ?.getAttribute('aria-labelledby'),
          ).toBe(tab.id);
      }
    };
    verify();
    first.componentInstance.form!.requestMoveChildItem(child('b').item, {
      kind: 'after',
      itemId: 'other',
    });
    first.componentInstance.form!.requestMoveItem(
      { collectionPath: ['sections'], itemId: 'b' },
      { kind: 'before', itemId: 'a' },
    );
    first.detectChanges();
    TestBed.tick();
    verify();
  });
  it('keeps presentation ownership and missing, null, empty and ordinary strings distinct', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideSchemaEngineAngularNative()],
    });
    const fixture = TestBed.createComponent(ChildPresentationHost);
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    document.body.append(root);
    expect(fixture.componentInstance.operations).toHaveLength(0);
    fixture.componentInstance.form!.requestMoveChildItem(child('b').item, {
      kind: 'after',
      itemId: 'other',
    });
    fixture.componentInstance.form!.requestMoveItem(
      { collectionPath: ['sections'], itemId: 'b' },
      { kind: 'before', itemId: 'a' },
    );
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations).toHaveLength(2);
    const statusAddress = { ...child('b'), relativePath: ['status'] };
    const ids = fieldIds('presentation', field, statusAddress);
    const select = root.querySelector<HTMLSelectElement>(
      `[id="${ids.control}"]`,
    )!;
    const label = root.querySelector<HTMLLabelElement>(`[id="${ids.label}"]`)!;
    expect(label.htmlFor).toBe(ids.control);
    const verify = async (
      state: 'null' | 'missing' | 'value',
      expectedOperations: number,
    ) => {
      expect(fixture.componentInstance.operations).toHaveLength(
        expectedOperations,
      );
      const operationsBefore = fixture.componentInstance.operations.length;
      fixture.detectChanges();
      TestBed.tick();
      await fixture.whenStable();
      expect(fixture.componentInstance.operations).toHaveLength(
        operationsBefore,
      );
      const itemRoot = select.closest('fieldset')!;
      const ownedIds = [
        itemRoot,
        ...itemRoot.querySelectorAll<HTMLElement>('[id]'),
      ]
        .map((element) => element.id)
        .filter(Boolean);
      expect(new Set(ownedIds).size).toBe(ownedIds.length);
      expect(
        root.querySelector(`[id="${ids.description}"]`)?.textContent,
      ).toContain('Status description');
      expect(root.querySelector(`[id="${ids.hint}"]`)?.textContent).toContain(
        'Status hint',
      );
      expect(root.querySelector(`[id="${ids.errors}"]`)?.textContent).toContain(
        'status-issue',
      );
      const described = (select.getAttribute('aria-describedby') ?? '').split(
        /\s+/u,
      );
      expect(described).toEqual(
        expect.arrayContaining([ids.description, ids.hint, ids.errors]),
      );
      expect(described.includes(ids.nullValue)).toBe(state === 'null');
      for (const id of described)
        expect(root.querySelector(`[id="${id}"]`)).not.toBeNull();
      expect(root.querySelector(`[id="${ids.clear}"]`) === null).toBe(
        state === 'missing',
      );
      expect(root.querySelector(`[id="${ids.setNull}"]`) === null).toBe(
        state === 'null',
      );
      expect(select.getAttribute('aria-invalid')).toBe('true');
      for (const id of [ids.clear, ids.setNull]) {
        const action = root.querySelector<HTMLElement>(`[id="${id}"]`);
        if (action)
          expect(action.getAttribute('aria-labelledby')).toBe(
            `${id} ${ids.label}`,
          );
      }
    };
    select.focus();
    expect(document.activeElement).toBe(select);
    const count = fixture.componentInstance.operations.length;
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations).toHaveLength(count);
    await verify('null', 2);
    select.blur();
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(select.value).toBe('');
    expect(
      root.querySelector(`[id="${ids.nullValue}"]`)?.textContent,
    ).toContain('Null value');
    select.value = 'choice:0';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations.at(-1)).toMatchObject({
      type: 'set-child-item-value',
      target: statusAddress,
      value: '',
    });
    expect(
      (
        fixture.componentInstance.value().sections as Array<{
          fields: Array<{ status: unknown }>;
        }>
      )[0]!.fields[1]!.status,
    ).toBe('');
    expect(select.isConnected).toBe(true);
    expect(
      fixture.componentInstance.form!.getChildNodeSnapshot(statusAddress),
    ).toMatchObject({ presence: { kind: 'value', value: '' } });
    expect(select.value).toBe('choice:0');
    await verify('value', 3);
    select.value = 'choice:1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations.at(-1)).toMatchObject({
      value: 'ready',
    });
    expect(select.value).toBe('choice:1');
    await verify('value', 4);
    (root.querySelector(`[id="${ids.clear}"]`) as HTMLButtonElement).click();
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations.at(-1)).toMatchObject({
      type: 'remove-child-item-value',
      target: statusAddress,
    });
    expect(document.activeElement).toBe(select);
    expect(select.value).toBe('');
    await verify('missing', 5);
    (root.querySelector(`[id="${ids.setNull}"]`) as HTMLButtonElement).click();
    fixture.detectChanges();
    TestBed.tick();
    await fixture.whenStable();
    expect(fixture.componentInstance.operations.at(-1)).toMatchObject({
      type: 'set-child-item-value',
      value: null,
    });
    expect(document.activeElement).toBe(select);
    await verify('null', 6);
    const idsInDocument = [...root.querySelectorAll('[id]')].map(
      (element) => element.id,
    );
    expect(new Set(idsInDocument).size).toBe(idsInDocument.length);
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    expect(tabs.length).toBe(6);
    for (const tab of tabs)
      expect(
        root.querySelector(`[id="${tab.getAttribute('aria-controls')}"]`),
      ).not.toBeNull();
    fixture.destroy();
    root.remove();
  });
});
