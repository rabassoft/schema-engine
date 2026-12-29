import { NgTemplateOutlet } from '@angular/common';
import { By } from '@angular/platform-browser';

import {
  Component,
  type TemplateRef,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  compileFormDefinition,
  type Diagnostic,
} from '@rabassoft/schema-engine';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  SchemaFormDirective,
  provideSchemaControls,
  type SchemaWizardModel,
  type AngularControlledFormConfig,
  provideSchemaEngineAngular,
} from '../dist/index.js';
import { WizardHostFactory, WizardStepHostFactory } from '../dist/wizard.js';

const compiled = compileFormDefinition({
  schema: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      review: { type: 'string' },
    },
  },
  uiSchema: {
    presentation: [
      {
        kind: 'wizard',
        id: 'onboarding',
        label: 'Onboarding',
        steps: [
          {
            kind: 'wizard-step',
            id: 'identity',
            label: 'Identity',
            children: ['name'],
          },
          {
            kind: 'wizard-step',
            id: 'review',
            label: 'Review',
            children: ['review'],
          },
        ],
      },
    ],
  },
});
if (!compiled.success) throw new Error('Wizard fixture compilation failed.');
const wizardDefinition = compiled.definition;

const validator = Object.freeze({
  validate: () => Object.freeze({ valid: true as const, issues: [] }),
});

function config(): AngularControlledFormConfig<Record<string, unknown>> {
  return {
    formId: 'wizard-host-failure',
    definition: wizardDefinition,
    schema: {},
    value: { name: 'Ada', review: 'ready' },
    baselineValue: { name: 'Ada', review: 'ready' },
    locale: 'en',
    validator,
    wizardState: { selectedStepId: 'identity' },
  };
}

@Component({
  standalone: true,
  imports: [SchemaFormDirective],
  template: `<div
    [schemaForm]="config()"
    (schemaDiagnostics)="diagnostics.push($event)"
  ></div>`,
})
class WizardFailureHost {
  readonly config = signal(config());
  readonly diagnostics: (readonly Diagnostic[])[] = [];
}

describe('Angular wizard projection failures', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it.each([
    [
      'wizard',
      WizardHostFactory,
      'WIZARD_HOST_INSTANTIATION_FAILED',
      { wizardId: 'onboarding' },
      'Wizard host could not be instantiated.',
    ],
    [
      'step',
      WizardStepHostFactory,
      'WIZARD_STEP_HOST_INSTANTIATION_FAILED',
      { wizardId: 'onboarding', stepId: 'identity' },
      'Wizard step host could not be instantiated.',
    ],
  ] as const)(
    'suppresses and cleans an atomically failed %s host',
    (_kind, token, code, parameters, fallbackMessage) => {
      TestBed.configureTestingModule({
        imports: [WizardFailureHost],
        providers: [
          provideZonelessChangeDetection(),
          provideSchemaEngineAngular(),
          {
            provide: token,
            useValue: {
              create() {
                throw new Error('unsafe');
              },
            },
          },
        ],
      });
      const fixture = TestBed.createComponent(WizardFailureHost);
      fixture.detectChanges();
      TestBed.tick();

      expect(
        (fixture.nativeElement as HTMLElement).querySelector('.schema-wizard'),
      ).toBeNull();
      expect(fixture.componentInstance.diagnostics).toEqual([
        [
          {
            code,
            severity: 'error',
            source: 'runtime',
            parameters,
            fallbackMessage,
          },
        ],
      ]);
    },
  );
});

it('reprojects wizard and step labels on local callback replacement in the same locale', async () => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngular(), provideZonelessChangeDetection()],
  });
  const fixture = TestBed.createComponent(WizardFailureHost);
  const host = fixture.componentInstance;
  const original = host.config();
  const translate = (tag: string) => ({
    ...original,
    text: (key: string) => tag + key,
  });
  host.config.set(translate('A-'));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  expect(root.querySelector('h2')?.textContent).toBe('A-Onboarding');
  expect(root.textContent).toContain('A-Identity');
  host.config.set(translate('B-'));
  await fixture.whenStable();
  expect(root.querySelector('h2')?.textContent).toBe('B-Onboarding');
  expect(root.textContent).toContain('B-Identity');
  for (const key of ['next', 'previous', 'complete', 'position', 'unvisited'])
    expect(root.textContent).toContain('B-wizard.' + key);
  expect(root.textContent).not.toContain('A-Identity');
});

@Component({
  inputs: ['model', 'content'],
  imports: [NgTemplateOutlet],
  template: `<aside role="alert">
      @for (issue of model.globalIssues; track $index) {
        <p
          [attr.data-code]="issue.code"
          [attr.data-version]="issue.parameters['version']"
          [textContent]="issue.message"
        ></p>
      }
    </aside>
    <ng-container *ngTemplateOutlet="content" />`,
})
class CustomWizard {
  readonly model!: SchemaWizardModel;
  readonly content!: TemplateRef<unknown>;
}

it.each([false, true])(
  'resolves global messages once with custom wizard %s',
  async (custom) => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideSchemaControls({
          frame: WizardFailureHost,
          controls: {},
          ...(custom ? { wizard: CustomWizard } : {}),
        }),
      ],
    });
    const fixture = TestBed.createComponent(WizardFailureHost);
    const host = fixture.componentInstance;
    const original = {
      ...config(),
      validator: {
        validate: (_: unknown, data: unknown) =>
          (data as { name: string }).name === 'OK'
            ? { valid: true, issues: [] }
            : {
                valid: false,
                issues: [
                  {
                    path: [],
                    code: 'taken',
                    parameters: {
                      version: (data as { review: string }).review,
                    },
                    fallbackMessage: 'Occupied',
                  },
                  { path: [], code: 'other', parameters: {} },
                ],
              },
      },
    };
    host.config.set(original);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const directive = fixture.debugElement
      .query(By.directive(SchemaFormDirective))
      .injector.get(SchemaFormDirective);
    expect(directive.requestWizardNext().effects.intentionEmitted).toBe(true);
    directive.confirmWizardSelection({
      requestId: 1,
      selectedStepId: 'review',
    });
    await fixture.whenStable();
    expect(root.textContent).not.toContain('Occupied');
    directive.requestWizardComplete();
    await fixture.whenStable();
    const messages = () =>
      Array.from(root.querySelectorAll('[role=alert] p'), (p) => p.textContent);
    expect(messages()).toEqual(['Occupied', 'other']);
    expect(!!root.querySelector('.schema-wizard-global-issues')).toBe(!custom);
    if (custom)
      expect(root.querySelector('aside [data-code=taken]')?.textContent).toBe(
        'Occupied',
      );
    host.config.set({
      ...original,
      text: (key: string, fallback: string) =>
        key === 'issue.taken' ? 'Ocupado' : fallback,
    });
    await fixture.whenStable();
    expect(messages()).toEqual(['Ocupado', 'other']);
    host.config.set({
      ...original,
      text: (key, fallback) => (key === 'issue.taken' ? ' ' : fallback),
    });
    await fixture.whenStable();
    expect(messages()).toEqual(['Occupied', 'other']);
    let translations = 0;
    host.config.set({
      ...original,
      locale: 'es',
      text: (key: string, fallback: string) => {
        if (key === 'issue.taken') {
          translations++;
          throw Error('failed');
        }
        return fallback;
      },
    });
    await fixture.whenStable();
    expect(messages()).toEqual(['Occupied', 'other']);
    directive.focus(['review']);
    await fixture.whenStable();
    directive.blur(['review']);
    await fixture.whenStable();
    directive.requestWizardPrevious();
    await fixture.whenStable();
    host.config.set({
      ...host.config(),
      value: { name: 'Ada', review: 'revised' },
    });
    await fixture.whenStable();
    expect(
      host.diagnostics
        .flat()
        .filter((d) => d.code === 'TEXT_RESOLUTION_FAILED'),
    ).toHaveLength(1);
    expect(translations).toBe(1);
    if (custom)
      expect(
        root
          .querySelector('aside [data-code=taken]')
          ?.getAttribute('data-version'),
      ).toBe('revised');
    host.config.set({ ...host.config(), locale: 'fr' });
    await fixture.whenStable();
    expect(translations).toBe(2);
    host.config.set({ ...original, value: { name: 'OK', review: 'ready' } });
    await fixture.whenStable();
    expect(messages()).toEqual([]);
  },
);
