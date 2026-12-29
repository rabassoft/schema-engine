import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { it, expect, afterEach } from 'vitest';
import {
  compileFormDefinition,
  type ValidationResult,
  type Diagnostic,
} from '@rabassoft/schema-engine';
import {
  provideSchemaEngineAngular,
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '../dist/index.js';
const ids = ['a', 'b', 'c'];
const schema = {
  type: 'object',
  properties: Object.fromEntries(ids.map((id) => [id, { type: 'string' }])),
};
const compiled = compileFormDefinition({
  schema,
  uiSchema: {
    presentation: [
      {
        id: 'wizard',
        kind: 'wizard',
        label: 'Wizard',
        steps: ids.map((id) => ({
          id,
          kind: 'wizard-step',
          label: id,
          children: [id],
        })),
      },
    ],
  },
});
if (!compiled.success) throw Error(JSON.stringify(compiled.diagnostics));
const { definition } = compiled;
const invalid = (name: string) => ({
  valid: false,
  issues: [{ code: 'required', path: [name], parameters: {} }],
});
@Component({
  imports: [SchemaFormDirective],
  template: `<div
    #form="schemaForm"
    [schemaForm]="config()"
    (schemaWizardSelectionCorrected)="
      record($event, form.snapshot()?.wizard?.selectedStepId)
    "
    (schemaDiagnostics)="messages.push($event)"
    (schemaWizardIntention)="intentions.push($event)"
  ></div>`,
})
class Host {
  readonly messages: (readonly Diagnostic[])[] = [];
  readonly corrections: unknown[] = [];
  readonly intentions: unknown[] = [];
  readonly config = signal<AngularControlledFormConfig<object>>({
    schema,
    definition,
    value: {},
    baselineValue: {},
    formId: 'restore',
    wizardState: { selectedStepId: 'c' },
    validator: { validate: () => invalid('b') },
  });
  record(
    change: { requestedStepId: string; effectiveStepId: string },
    current: string | undefined,
  ) {
    this.corrections.push([change, current]);
  }
}
afterEach(() => TestBed.resetTestingModule());
it('emits each effective initial correction once with the installed snapshot', async () => {
  TestBed.configureTestingModule({ providers: [provideSchemaEngineAngular()] });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  let finish!: (value: ValidationResult) => void;
  const work = new Promise<ValidationResult>((resolve) => {
    finish = resolve;
  });
  host.config.update((c) => ({
    ...c,
    asyncValidator: { validate: () => work },
  }));
  fixture.detectChanges();
  const first = [{ requestedStepId: 'c', effectiveStepId: 'b' }, 'b'];
  expect(host.corrections).toEqual([first]);
  host.config.update((c) => ({ ...c, locale: 'es' }));
  fixture.detectChanges();
  finish(invalid('a'));
  await work;
  await Promise.resolve();
  await fixture.whenStable();
  expect(host.corrections).toEqual([
    first,
    [{ requestedStepId: 'c', effectiveStepId: 'a' }, 'a'],
  ]);
  expect(host.intentions).toEqual([]);
});
it('does not correct a valid request or forward a superseded response', async () => {
  TestBed.configureTestingModule({ providers: [provideSchemaEngineAngular()] });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  let finish!: (value: ValidationResult) => void;
  const work = new Promise<ValidationResult>((resolve) => {
    finish = resolve;
  });
  const valid = { valid: true, issues: [] };
  const seed = {};
  host.config.update((c) => ({
    ...c,
    value: seed,
    validator: { validate: () => valid },
    asyncValidator: {
      validate: (_, v) => (v === seed ? work : Promise.resolve(valid)),
    },
  }));
  fixture.detectChanges();
  host.config.update((c) => ({ ...c, value: { a: 'new' } }));
  fixture.detectChanges();
  finish(invalid('a'));
  await work;
  await Promise.resolve();
  await fixture.whenStable();
  expect(host.corrections).toEqual([]);
});
it('discards late feedback after a rejected replacement and accepts the next draft', async () => {
  TestBed.configureTestingModule({ providers: [provideSchemaEngineAngular()] });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  const initial = host.config();
  let finish!: (value: ValidationResult) => void;
  const work = new Promise<ValidationResult>((resolve) => {
    finish = resolve;
  });
  host.config.update((c) => ({
    ...c,
    validator: { validate: () => ({ valid: true, issues: [] }) },
    asyncValidator: { validate: () => work },
  }));
  fixture.detectChanges();
  host.config.update((c) => ({
    ...c,
    formId: 'other',
    value: { a: 'new' },
    wizardState: { selectedStepId: 'missing' },
  }));
  fixture.detectChanges();
  expect(
    host.messages.flat().some((d) => d.code === 'INVALID_WIZARD_STATE'),
  ).toBe(true);
  finish(invalid('a'));
  await work;
  await Promise.resolve();
  await fixture.whenStable();
  expect(host.corrections).toEqual([]);
  host.config.set({ ...initial, formId: 'other' });
  fixture.detectChanges();
  await fixture.whenStable();
  expect(host.corrections).toEqual([
    [{ requestedStepId: 'c', effectiveStepId: 'b' }, 'b'],
  ]);
});
