// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, Input, signal, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compileFormDefinition, locateField } from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  SchemaItemDirective,
  provideSchemaEngineAngularNative,
  provideSchemaControls,
  SchemaPresentationPanelOutletComponent,
  type AngularPresentationContainerRenderModel,
  revealField,
} from '../dist/index.js';
import {
  SchemaItemDirective as Lean,
  revealField as revealItem,
} from '../dist/item.js';
import { afterEach, expect, it } from 'vitest';

const schema = {
  type: 'object',
  properties: { a: { type: 'string' }, b: { type: 'number' } },
};
function panels(kind: string, id: string, children: unknown[]) {
  return {
    kind,
    id,
    label: id,
    panels: children.map((child, index) => ({
      kind: 'panel',
      id: id + index,
      label: id + index,
      children: [child],
    })),
  };
}
@Component({
  imports: [SchemaFormDirective],
  template:
    '<form [schemaForm]="$any(config)" (schemaOperation)="writes.push($event)"></form><button>Other</button>',
})
class Host {
  @ViewChild(SchemaFormDirective) editor!: SchemaFormDirective<object>;
  config!: object;
  writes: unknown[] = [];
}
@Component({
  template: '<button type="button">Action</button><input data-schema-focus />',
})
class Frame {}
@Component({
  imports: [SchemaPresentationPanelOutletComponent],
  template: ` @for (p of presentation.panels; track p.definition) {
    <div [hidden]="selected() !== p.definition.id">
      <schema-presentation-panel-outlet
        [panel]="p.definition"
        [openPanel]="open"
      />
    </div>
  }`,
})
class Tabs {
  @Input() presentation!: Extract<
    AngularPresentationContainerRenderModel,
    { kind: 'tabs' }
  >;
  selected = signal('t0');
  open = (id: string) => this.selected.set(id);
}
afterEach(() => TestBed.resetTestingModule());
function mount(uiSchema: unknown = {}, custom = false) {
  const built = compileFormDefinition({ schema, uiSchema });
  if (
    !built.success ||
    built.diagnostics.some((x) => x.code !== 'MISSING_SCHEMA_DIALECT')
  )
    throw Error(JSON.stringify(built.diagnostics));
  TestBed.configureTestingModule({
    providers: [
      custom
        ? provideSchemaControls({
            frame: Frame,
            controls: { text: {}, number: {} },
            tabs: Tabs,
          })
        : provideSchemaEngineAngularNative(),
    ],
  });
  const f = TestBed.createComponent(Host);
  f.componentInstance.config = {
    ...(built.definition.presentation[0]?.kind === 'wizard'
      ? { wizardState: { selectedStepId: 'a' } }
      : {}),
    schema,
    definition: built.definition,
    value: { a: 'off' },
    baselineValue: { a: 'off' },
    formId: 'one',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  };
  const root = f.nativeElement as HTMLElement;
  document.body.append(root);
  f.detectChanges();
  f.detectChanges();
  const editor = f.componentInstance.editor;
  const at = (name: string) => locateField(editor.snapshot()!, [name])!;
  return { f, root, editor, at };
}
it('opens nested native panels without toggling them closed and restores focus to a parse error', async () => {
  const { root, editor, at, f } = mount({
    presentation: [panels('tabs', 't', ['a', panels('accordion', 'x', ['b'])])],
  });
  const dest = at('b');
  expect(dest.containers).toEqual([
    { kind: 'tabs', id: 't', panelId: 't1' },
    { kind: 'accordion', id: 'x', panelId: 'x0' },
  ]);
  const input = root.querySelectorAll('input')[1]!;
  expect(input.closest('[hidden]')).toBeTruthy();
  expect((await revealField(editor, dest)).status).toBe('focused');
  expect(input.closest('[hidden]')).toBeNull();
  expect(document.activeElement).toBe(input);
  input.value = 'bad';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.blur();
  f.detectChanges();
  const issue = editor.parseErrors()[0]!;
  expect(
    (await revealField(editor, locateField(editor.snapshot()!, issue.path)))
      .status,
  ).toBe('focused');
  expect(input.value).toBe('bad');
  expect(editor.snapshot()!.valid).toBe(false);
  expect(f.componentInstance.writes).toEqual([]);
});
it('lets custom panels cooperate and targets the marked field instead of a frame button', async () => {
  const { root, editor, at } = mount(
    { presentation: [panels('tabs', 't', ['a', 'b'])] },
    true,
  );
  const control = root.querySelectorAll('input')[1]!;
  expect((await revealField(editor, at('b'))).status).toBe('focused');
  expect(document.activeElement).toBe(control);
  expect(control.closest('[hidden]')).toBeNull();
});
it('does not steal focus while waiting for an application filter or later request', async () => {
  const { root, editor, at } = mount();
  let done!: () => void;
  const prepare = () =>
    new Promise<void>((resolve) => {
      done = resolve;
    });
  const first = revealField(editor, at('a'), { prepare });
  root.querySelector<HTMLButtonElement>('button:last-child')!.focus();
  done();
  expect((await first).status).toBe('cancelled');
  const old = revealField(editor, at('a'), { prepare });
  const next = revealField(editor, at('b'));
  done();
  expect((await old).status).toBe('cancelled');
  expect((await next).status).toBe('focused');
});
for (const [key, status] of [
  ['visibleWhen', 'hidden'],
  ['enabledWhen', 'disabled'],
] as const)
  it('respects ' + key, async () => {
    const { editor, at } = mount({
      fields: { b: { [key]: { path: ['a'], equals: 'on' } } },
    });
    expect((await revealField(editor, at('b'))).status).toBe(status);
  });
it('reports omission and never jumps to a different wizard step', async () => {
  const omitted = mount({ unlisted: 'omit', presentation: ['a'] });
  expect((await revealField(omitted.editor, omitted.at('b'))).status).toBe(
    'omitted',
  );
  TestBed.resetTestingModule();
  const { editor, at } = mount({
    presentation: [
      {
        kind: 'wizard',
        id: 'w',
        label: 'W',
        steps: ['a', 'b'].map((id) => ({
          kind: 'wizard-step',
          id,
          label: id,
          children: [id],
        })),
      },
    ],
  });
  expect(await revealField(editor, at('b'))).toMatchObject({
    status: 'inactive-step',
    location: { containers: [{ kind: 'wizard', stepId: 'b' }] },
  });
  expect(editor.snapshot()?.wizard?.selectedStepId).toBe('a');
});
const rowSchema = {
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' }, name: { type: 'string' } },
      },
    },
  },
};
const rows = compileFormDefinition({
  schema: rowSchema,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
});
if (!rows.success) throw Error('rows');
const rowConfig = {
  schema: rowSchema,
  definition: rows.definition,
  collection: ['rows'],
  itemId: 'a',
  value: { rows: [{ id: 'a' }, { id: 'b' }] },
};
@Component({
  imports: [Lean],
  template: '<div [schemaItem]="$any(config())"></div>',
})
class LeanHost {
  @ViewChild(Lean) editor!: Lean<object>;
  config = signal(rowConfig);
}
@Component({
  imports: [SchemaItemDirective],
  template: '<div [schemaItem]="$any(config())"></div>',
})
class ItemHost {
  @ViewChild(SchemaItemDirective) editor!: SchemaItemDirective<object>;
  config = signal(rowConfig);
}
for (const HostType of [LeanHost, ItemHost])
  it(
    'never sends focus to a newly selected row in ' + HostType.name,
    async () => {
      TestBed.configureTestingModule({
        providers: [provideSchemaEngineAngularNative()],
      });
      const f = TestBed.createComponent<LeanHost | ItemHost>(HostType);
      document.body.append(f.nativeElement as HTMLElement);
      f.detectChanges();
      f.detectChanges();
      const { editor, config } = f.componentInstance;
      const loc = locateField(editor.snapshot()!, ['rows', 0, 'name'])!;
      const go = HostType === LeanHost ? revealItem : revealField;
      expect((await go(editor, loc)).status).toBe('focused');
      (document.activeElement as HTMLElement).blur();
      const delayed = go(editor, loc, {
        prepare: () => {
          config.update((c) => ({ ...c, itemId: 'b' }));
          f.detectChanges();
        },
      });
      expect((await delayed).status).not.toBe('focused');
      expect((await go(editor, loc)).status).toBe('unavailable');
      expect(document.activeElement?.tagName).not.toBe('INPUT');
    },
  );

for (const event of ['focus', 'destroy', 'supersede']) {
  it('cancels a pending filter before it completes on ' + event, async () => {
    const { editor, at, f, root } = mount();
    let reject!: (e: Error) => void;
    const waiting = revealField(editor, at('a'), {
      prepare: () =>
        new Promise<void>((_, fail) => {
          reject = fail;
        }),
    });
    if (event === 'focus')
      root.querySelector<HTMLButtonElement>('button:last-child')!.focus();
    if (event === 'destroy') f.destroy();
    if (event === 'supersede') await revealField(editor, at('b'));
    const result = await Promise.race([
      waiting,
      new Promise((resolve) => setTimeout(() => resolve('pending'), 50)),
    ]);
    reject(new Error('late'));
    await waiting;
    expect(result).toEqual({ status: 'cancelled' });
  });
}
it('cancels a suspended request across a selection round trip', async () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const f = TestBed.createComponent(LeanHost);
  document.body.append(f.nativeElement as HTMLElement);
  f.detectChanges();
  f.detectChanges();
  const { editor, config } = f.componentInstance;
  const loc = locateField(editor.snapshot()!, ['rows', 0, 'name'])!;
  const result = await revealItem(editor, loc, {
    prepare: () => {
      for (const itemId of ['b', 'a']) {
        config.update((c) => ({ ...c, itemId }));
        f.detectChanges();
      }
    },
  });
  expect(result.status).toBe('cancelled');
});
it('can remove an application filter and rejects a control outside the target or a failed callback', async () => {
  const { editor, at, root } = mount();
  const [other, b] = Array.from(root.querySelectorAll('input'));
  b!.hidden = true;
  expect((await revealField(editor, at('b'))).status).toBe('not-focusable');
  expect(
    (
      await revealField(editor, at('b'), {
        prepare: () => {
          b!.hidden = false;
        },
        control: () => other!,
      })
    ).status,
  ).toBe('not-focusable');
  expect(
    await revealField(editor, at('b'), {
      prepare: () => {
        throw Error('private');
      },
    }),
  ).toEqual({ status: 'failed' });
  expect(
    (
      await revealField(editor, editor.snapshot()?.fields[1], {
        control: () => b!,
      })
    ).status,
  ).toBe('focused');
});
it('resolves a captured row after a full form reorder', async () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const f = TestBed.createComponent(Host);
  const c = {
    schema: rowSchema,
    definition: rowConfig.definition,
    formId: 'rows',
    locale: 'en',
    value: rowConfig.value,
    baselineValue: rowConfig.value,
    validator: { validate: () => ({ valid: true, issues: [] }) },
  };
  f.componentInstance.config = c;
  const root = f.nativeElement as HTMLElement;
  document.body.append(root);
  f.detectChanges();
  f.detectChanges();
  const { editor } = f.componentInstance;
  const dest = locateField(editor.snapshot()!, ['rows', 0, 'name'])!;
  f.componentInstance.config = {
    ...c,
    value: { rows: [...rowConfig.value.rows].reverse() },
  };
  f.detectChanges();
  expect((await revealField(editor, dest)).status).toBe('focused');
  expect(document.activeElement).toBe(root.querySelectorAll('input')[1]);
});
it('never focuses the reused input if blur switches row synchronously during focus', async () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const f = TestBed.createComponent(LeanHost);
  const root = f.nativeElement as HTMLElement;
  document.body.append(root);
  f.detectChanges();
  f.detectChanges();
  const { editor, config } = f.componentInstance;
  const loc = locateField(editor.snapshot()!, ['rows', 0, 'name'])!;
  const button = document.createElement('button');
  root.append(button);
  button.focus();
  let received = false;
  root.querySelector('input')!.addEventListener('focus', () => {
    received = true;
  });
  button.onblur = () => {
    config.update((c) => ({ ...c, itemId: 'b' }));
    f.detectChanges();
  };
  expect((await revealItem(editor, loc)).status).toBe('cancelled');
  expect(received).toBe(false);
  expect(document.activeElement?.tagName).not.toBe('INPUT');
});
it('does not navigate by position from untyped JavaScript', async () => {
  const { editor } = mount();
  expect((await revealField(editor, ['a'] as never)).status).toBe(
    'unavailable',
  );
});
it('preserves the latest request even when started from an abort handler', async () => {
  const { editor, at, root } = mount();
  let resume!: () => void;
  let third!: ReturnType<typeof revealField>;
  const first = revealField(editor, at('a'), {
    prepare: (_, signal) =>
      new Promise<void>(() =>
        signal.addEventListener('abort', () => {
          third = revealField(editor, at('a'), {
            prepare: () =>
              new Promise<void>((resolve) => {
                resume = resolve;
              }),
          });
        }),
      ),
  });
  const second = revealField(editor, at('b'));
  expect((await first).status).toBe('cancelled');
  const result = await second;
  resume();
  expect(result.status).toBe('cancelled');
  expect((await third).status).toBe('focused');
  expect(document.activeElement).toBe(root.querySelector('input'));
});
it('respects a control disabled by blur', async () => {
  const { editor, at, root } = mount();
  const button = root.querySelector('button')!;
  const input = root.querySelector('input')!;
  button.focus();
  button.onblur = () => input.setAttribute('aria-disabled', 'true');
  expect((await revealField(editor, at('a'))).status).toBe('not-focusable');
  expect(document.activeElement).not.toBe(input);
});
