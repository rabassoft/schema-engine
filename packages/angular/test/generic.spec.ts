import {
  Component,
  computed,
  type EnvironmentProviders,
  forwardRef,
  inject,
  provideZonelessChangeDetection,
  model,
  output,
  signal,
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormField } from '@angular/forms/signals';
import {
  applyFormOperation,
  compileFormDefinition,
} from '@rabassoft/schema-engine';
import {
  type AngularControlledFormConfig,
  SchemaFormDirective,
  type SchemaControlState,
  provideSchemaControls,
  SCHEMA_CONTROL,
  SchemaControlOutlet,
} from '@rabassoft/schema-engine-angular';
import { describe, it, expect, beforeEach } from 'vitest';

@Component({
  imports: [SchemaControlOutlet],
  template: `
    <label [for]="state.id">{{ state.label() }}</label>
    <ng-container schemaControl />
    <p [id]="state.errorId">{{ state.errors()[0] }}</p>
  `,
})
class Frame {
  readonly state = inject(SCHEMA_CONTROL);
}

@Component({
  imports: [FormField],
  template: `<label
    >{{ state.label() }} <input [formField]="$any(state.formField)"
  /></label>`,
})
class Whole {
  protected readonly state = inject(SCHEMA_CONTROL);
}

@Component({
  selector: 'test-classic',
  inputs: ['id'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Classic),
      multi: true,
    },
  ],
  template: `<button
    type="button"
    [id]="id"
    (click)="toggle()"
    (blur)="touched()"
  >
    {{ on() }}
  </button>`,
})
class Classic implements ControlValueAccessor {
  id?: string;
  protected readonly on = signal(false);
  private changed: (on: boolean) => void = () => undefined;
  protected touched: () => void = () => undefined;
  writeValue(on: boolean) {
    this.on.set(on);
  }
  registerOnChange(fn: (on: boolean) => void) {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void) {
    this.touched = fn;
  }
  protected toggle() {
    this.on.update((on) => !on);
    this.changed(this.on());
  }
}

@Component({
  selector: 'test-modern',
  inputs: ['selected: value', 'items'],
  outputs: ['value:valueChange', 'touch'],
  template: `
    @for (option of items; track option.value) {
      <button
        type="button"
        (click)="value.set(option.value)"
        (blur)="touch.emit()"
      >
        {{ option.label }}
      </button>
    }
  `,
})
class Modern {
  readonly value = model<string | null>(null);
  set selected(v: string | null) {
    this.value.set(v);
  }
  items: readonly { value: string; label: string }[] = [];
  readonly touch = output();
}

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    name: { type: 'string', minLength: 3 },
    size: { type: 'string', enum: ['s', 'm', ''] },
    active: { type: 'boolean' },
    stock: { type: 'integer' },
  },
  required: ['name'],
} as const;

type Data = Record<string, unknown>;

const compiled = compileFormDefinition({
  schema,
  uiSchema: {
    fields: {
      name: { label: 'Nombre' },
      size: { enumLabels: { s: 'Pequeña', '': 'Unspecified' } },
    },
  },
});

@Component({
  imports: [SchemaFormDirective],
  template: `<form
    [schemaForm]="config()"
    (schemaOperation)="apply($event)"
    (schemaDiagnostics)="record($event)"
  ></form>`,
})
class Page {
  readonly value = signal<Data>({ name: 'Taladro' });
  readonly locked = signal(false);
  confirm?: SchemaFormDirective<Data>;
  initialStep?: string;
  readonly baseline = signal<Data>({});
  readonly diagnostics: unknown[] = [];
  record(entries: readonly unknown[]) {
    this.diagnostics.push(...entries);
  }
  definition = compiled.success ? compiled.definition : undefined!;
  private readonly validator = {
    validate: (_schema: unknown, value: unknown) =>
      Object.hasOwn(value as object, 'name')
        ? { valid: true as const, issues: [] as const }
        : {
            valid: false as const,
            issues: [
              {
                code: 'required',
                path: ['name'],
                parameters: {},
                fallbackMessage: 'schema.errors.required',
              },
            ],
          },
  };
  protected readonly config = computed<AngularControlledFormConfig<Data>>(
    () => ({
      definition: this.definition,
      validator: this.validator,
      schema,
      formId: 'test',
      locale: 'es',
      value: this.value(),
      baselineValue: this.baseline(),
      validationVisibility: 'touched',
      ...(this.initialStep && {
        wizardState: { selectedStepId: this.initialStep },
      }),
    }),
  );

  protected apply(operation: Parameters<typeof applyFormOperation>[2]) {
    if (this.locked()) return;
    const result = applyFormOperation(this.definition, this.value(), operation);
    if (result.success) {
      this.value.set(result.value);
      this.confirm?.confirmOperation(operation, result.value);
    }
  }
}

describe('Application control bridge', () => {
  beforeEach(() => TestBed.resetTestingModule());
  async function open(
    provider: EnvironmentProviders,
    initialize?: (page: Page) => void,
  ) {
    TestBed.configureTestingModule({
      providers: [provider, provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(Page);
    initialize?.(fixture.componentInstance);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    return { fixture, host, page: fixture.componentInstance };
  }

  const controls = provideSchemaControls({
    frame: Frame,
    controls: {
      text: { use: 'input' },
      select: { use: Modern, inputs: (state) => ({ items: state.options() }) },
      boolean: Classic,
    },
  });

  it('restores saved absence in a full form with a pending draft and retains validation', async () => {
    const { fixture, page } = await open(controls);
    const editor = fixture.debugElement
      .query(By.directive(SchemaFormDirective))
      .injector.get(SchemaFormDirective);
    const state = fixture.debugElement
      .query(By.directive(Frame))
      .injector.get(Frame).state;
    expect(editor.changedFields().map((f) => f.path)).toEqual([['name']]);
    page.locked.set(true);
    state.restore();
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'Taladro' });
    page.locked.set(false);
    state.formField().value.set('pending');
    state.restore();
    await fixture.whenStable();
    expect(page.value()).toEqual({});
    expect(editor.changedFields()).toEqual([]);
    expect(editor.snapshot()?.valid).toBe(false);
    expect(page.diagnostics).toEqual([]);
  });

  it.each(['set', 'update'])(
    'preserves %s after synchronous full-form restore before repaint',
    async (method) => {
      const { fixture, page } = await open(controls, (p) => {
        p.baseline.set({ name: 'saved' });
      });
      const state = fixture.debugElement
        .query(By.directive(Frame))
        .injector.get(Frame).state;
      page.confirm = fixture.debugElement
        .query(By.directive(SchemaFormDirective))
        .injector.get<SchemaFormDirective<Data>>(SchemaFormDirective);
      state.restore();
      expect(page.value()).toEqual({ name: 'saved' });
      expect(page.diagnostics).toEqual([]);
      expect(state.value()).toBe('saved');
      expect(state.formField().value()).toBe('saved');
      const expected = method === 'set' ? 'after' : 'saved!';
      if (method === 'set') state.formField().value.set('after');
      else state.formField().value.update((value) => String(value) + '!');
      expect(state.formField().value()).toBe(expected);
      await fixture.whenStable();
      expect(page.value()).toEqual({ name: expected });
      expect(state.formField().value()).toBe(expected);
      expect(page.diagnostics).toEqual([]);
    },
  );

  it('distinguishes a selected empty string from clearing a choice', async () => {
    const { host, fixture, page } = await open(controls);
    page.value.set({ name: 'Owner', size: 'm' });
    await fixture.whenStable();
    const choice = host.querySelectorAll(
      'test-modern button',
    )[2] as HTMLButtonElement;
    expect(choice.textContent).toContain('Unspecified');
    choice.click();
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'Owner', size: '' });
    const control = fixture.debugElement
      .query(By.directive(Modern))
      .injector.get(Modern);
    control.value.set(null);
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'Owner' });
  });

  it('keeps field visibility independent of the current wizard step', async () => {
    const result = compileFormDefinition({
      schema,
      uiSchema: {
        fields: { size: { visibleWhen: { path: ['active'], equals: true } } },
        presentation: [
          {
            kind: 'wizard',
            id: 'product',
            label: 'Product',
            steps: [
              {
                kind: 'wizard-step',
                id: 'identity',
                label: 'Identity',
                children: ['name', 'stock'],
              },
              {
                kind: 'wizard-step',
                id: 'options',
                label: 'Options',
                children: ['active', 'size'],
              },
            ],
          },
        ],
      },
    });
    if (!result.success || result.diagnostics.length)
      throw Error(JSON.stringify(result.diagnostics));
    const { fixture, page, host } = await open(controls, (p) => {
      p.definition = result.definition;
      p.initialStep = 'identity';
      p.value.set({ name: 'Taladro', active: false, size: 'm' });
    });
    const form = fixture.debugElement
      .query(By.directive(SchemaFormDirective))
      .injector.get(SchemaFormDirective);
    const frames = () =>
      fixture.debugElement
        .queryAll(By.directive(Frame))
        .map((el) => el.injector.get(Frame).state);
    const mounted = frames();
    const check = (hidden: boolean[]) => {
      expect(
        Array.from(
          host.querySelectorAll<HTMLElement>('.schema-wizard-step'),
          (step) => step.hidden,
        ),
      ).toEqual(hidden);
      const current = frames();
      // Stock uses the native number renderer. Only the other fields have frames.
      expect(current.map((state) => state.value())).toEqual([
        'Taladro',
        false,
        'm',
      ]);
      current.forEach((state, i) => expect(state).toBe(mounted[i]));
      expect(current.map((state) => state.visible())).toEqual([
        true,
        true,
        false,
      ]);
    };
    check([false, true]);
    expect(form.requestWizardNext().effects.intentionEmitted).toBe(true);
    expect(
      form.confirmWizardSelection({ requestId: 1, selectedStepId: 'options' })
        .success,
    ).toBe(true);
    await fixture.whenStable();
    check([true, false]);
    expect(form.requestWizardPrevious().effects.intentionEmitted).toBe(true);
    expect(
      form.confirmWizardSelection({ requestId: 2, selectedStepId: 'identity' })
        .success,
    ).toBe(true);
    await fixture.whenStable();
    check([false, true]);
    expect(page.diagnostics).toEqual([]);
  });

  it('updates mounted control visibility from a section without losing its hidden error', async () => {
    const result = compileFormDefinition({
      schema,
      extendedConditions: true,
      uiSchema: {
        presentation: [
          {
            kind: 'section',
            id: 's',
            label: 'S',
            children: ['name'],
            visibleWhen: { path: ['active'], equals: true },
          },
          'active',
          'size',
          'stock',
        ],
      },
    });
    if (!result.success || result.diagnostics.length)
      throw Error(JSON.stringify(result.diagnostics));
    const { fixture, page } = await open(controls, (p) => {
      p.definition = result.definition;
      p.value.set({ active: false });
    });
    const form = fixture.debugElement
      .query(By.directive(SchemaFormDirective))
      .injector.get(SchemaFormDirective);
    form.setValidationVisibility('all');
    await fixture.whenStable();
    const name = fixture.debugElement
      .query(By.directive(Frame))
      .injector.get(Frame).state;
    expect(form.unrepresentedIssues()).toMatchObject([
      { reason: 'hidden', path: ['name'] },
    ]);
    expect(name.visible()).toBe(false);
    expect(name.errors()).toHaveLength(1);
    page.value.set({ active: true });
    await fixture.whenStable();
    expect(form.unrepresentedIssues()).toEqual([]);
    expect(name.visible()).toBe(true);
    // The owner sets validationVisibility back to 'touched' on each update.
    expect(
      form.snapshot()?.fields.find((f) => f.path[0] === 'name')?.valid,
    ).toBe(false);
    form.setValidationVisibility('all');
    await fixture.whenStable();
    expect(name.errors()).toHaveLength(1);
    expect(page.diagnostics).toEqual([]);
  });

  it.each([false, true])(
    'showing errors does not simulate blur (visible %s)',
    async (active) => {
      const result = compileFormDefinition({
        schema,
        uiSchema: {
          fields: { name: { visibleWhen: { path: ['active'], equals: true } } },
        },
      });
      if (!result.success) throw Error(JSON.stringify(result.diagnostics));
      const { fixture, page, host } = await open(controls, (p) => {
        p.definition = result.definition;
        p.value.set({ active });
      });
      const form = fixture.debugElement
        .query(By.directive(SchemaFormDirective))
        .injector.get(SchemaFormDirective);
      const name = () =>
        form.snapshot()?.fields.find((f) => f.path[0] === 'name');
      const input = host.querySelector('input')!;
      if (active) {
        input.dispatchEvent(new Event('focusin', { bubbles: true }));
        await fixture.whenStable();
      }
      expect(form.setValidationVisibility('all').success).toBe(true);
      await fixture.whenStable();
      expect(page.diagnostics).toEqual([]);
      expect(name()).toMatchObject({
        visible: active,
        focused: active,
        touched: false,
        showIssues: true,
      });
      if (active) {
        expect(input.getAttribute('aria-invalid')).toBe('true');
        input.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
        expect(name()).toMatchObject({ focused: false, touched: true });
      }
    },
  );

  it('retains the final text after rapid input through the bridge', async () => {
    const { fixture, host, page } = await open(controls);
    const input = host.querySelector('input')!;
    for (const value of ['abc', 'abcd', 'abcde']) {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'abcde' });
  });
  it('projects union, map and multi-select choices through the same options input', async () => {
    const data = {
      ...schema,
      properties: {
        size: {
          anyOf: [{ type: 'number' }, { type: 'string', enum: ['grow'] }],
        },
        events: {
          type: 'array',
          uniqueItems: true,
          items: { type: 'string', enum: ['sent', 'paid'] },
        },
        colors: {
          type: 'object',
          additionalProperties: { type: 'string', enum: ['red'] },
        },
      },
      required: [],
    };
    const built = compileFormDefinition({
      schema: data,
      structuredValues: true,
      uiSchema: {
        fields: {
          size: { enumLabels: { grow: 'Crece' } },
          events: { enumLabels: { sent: 'Enviado', paid: 'Pagado' } },
          colors: { enumLabels: { red: 'Rojo' } },
        },
      },
    });
    if (!built.success) throw Error(JSON.stringify(built.diagnostics));
    @Component({
      imports: [SchemaFormDirective],
      template: '<form [schemaForm]="config"></form>',
    })
    class StructuredPage {
      readonly config = {
        definition: built.success ? built.definition : undefined!,
        schema: data,
        value: {},
        baselineValue: {},
        locale: 'es',
        formId: 'custom',
        validator: { validate: () => ({ valid: true as const, issues: [] }) },
      };
    }
    const control = {
      use: Modern,
      inputs: (state: SchemaControlState) => ({ items: state.options() }),
    };
    TestBed.configureTestingModule({
      providers: [
        provideSchemaControls({
          frame: Frame,
          controls: {
            union: control,
            map: control,
            'string-enum-array': control,
          },
        }),
        provideZonelessChangeDetection(),
      ],
    });
    const fixture = TestBed.createComponent(StructuredPage);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(
      Array.from(root.querySelectorAll('test-modern button'), (b) =>
        b.textContent?.trim(),
      ),
    ).toEqual(['Crece', 'Enviado', 'Pagado', 'Rojo']);
  });
  it('conecta un campo del navegador, uno clásico y uno con señales', async () => {
    const { fixture, host, page } = await open(controls);
    const name = host.querySelector('input')!;
    expect(name.value).toBe('Taladro');
    expect(host.querySelector('label')!.htmlFor).toBe(name.id);

    name.value = 'Sierra';
    name.dispatchEvent(new Event('input'));
    host.querySelector<HTMLElement>('test-classic button')!.click();
    host.querySelector<HTMLElement>('test-modern button')!.click();
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'Sierra', active: true, size: 's' });
    expect(host.querySelector('test-modern button')!.textContent).toContain(
      'Pequeña',
    );
  });

  it('enseña el error al salir del campo y quita de los datos lo que se vacía', async () => {
    const { fixture, host, page } = await open(controls);
    const name = host.querySelector('input')!;
    name.dispatchEvent(new Event('focusin', { bubbles: true }));
    name.value = '';
    name.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(page.value()).toEqual({});
    expect(name.getAttribute('aria-invalid')).toBeNull();

    name.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(
      host.querySelector(`#${name.getAttribute('aria-describedby')}`)!
        .textContent,
    ).toBe('schema.errors.required');
  });

  it('sigue a los datos que cambian por fuera', async () => {
    const { fixture, host, page } = await open(controls);
    page.value.set({ name: 'Lijadora', active: true });
    await fixture.whenStable();
    expect(host.querySelector('input')!.value).toBe('Lijadora');
    expect(host.querySelector('test-classic')!.textContent).toContain('true');
    page.value.set({});
    await fixture.whenStable();
    expect(host.querySelector('input')!.value).toBe('');
  });

  it('vuelve al dato si la aplicación no acepta el cambio', async () => {
    const { fixture, host, page } = await open(controls);
    page.locked.set(true);
    const name = host.querySelector('input')!;
    name.value = 'Otro';
    name.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(name.value).toBe('Taladro');
  });

  it('admite un marco que ya lleva el control', async () => {
    const { fixture, host, page } = await open(
      provideSchemaControls({
        frame: Frame,
        controls: { text: { frame: Whole } },
      }),
    );
    const name = host.querySelector<HTMLInputElement>('label input')!;
    expect(name.value).toBe('Taladro');
    name.value = 'Sierra';
    name.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(page.value()).toEqual({ name: 'Sierra' });
  });

  it('deja a schema-engine lo que no está en el mapa', async () => {
    const { host } = await open(controls);
    expect(host.querySelector('schema-number-renderer')).not.toBeNull();
    expect(host.querySelectorAll('schema-generic-field').length).toBe(3);
  });
});
