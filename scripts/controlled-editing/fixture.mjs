// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import '@angular/compiler';
import {
  Component,
  Injector,
  afterNextRender,
  Input,
  Output,
  ViewChild,
  inject,
  model,
  signal,
  VERSION,
  ViewEncapsulation,
} from '@angular/core';
import { transformedValue } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  SchemaFormDirective,
  SchemaControlOutlet,
  SCHEMA_CONTROL,
  provideSchemaControls,
  provideSchemaEngineAngularNative,
} from '@rabassoft/schema-engine-angular';
import { SchemaItemDirective } from '@rabassoft/schema-engine-angular/item';
import {
  applyFormOperation,
  compileFormDefinition,
} from '@rabassoft/schema-engine';
import { TableOwner } from './owner.mjs';

const { editor, control, action, delay, step = 'n' } = globalThis.options;
const selected = editor === 'item';
const { kind } = globalThis.options;
const textField = action === 'textEcho' || action === 'saveText';
const wizard = action === 'wizard' || globalThis.options.wizard === true;
const initial = selected
  ? {
      rows: [
        { id: 'a', n: textField ? 'casa' : 5 },
        ...(action === 'revisions' ? [{ id: 'b', n: 9 }] : []),
        ...(action === 'switchDraft' ? [{ id: 'b', n: 5 }] : []),
      ],
    }
  : wizard
    ? textField
      ? { n: 'casa', other: 'casa' }
      : { n: 5, other: 5 }
    : {
        n: textField
          ? kind === 'empty' || kind === 'emptyClick' || kind === 'instantEmpty'
            ? ''
            : 'casa'
          : 5,
        ...(kind === 'cross' ? { other: 5 } : {}),
      };

class Decimal {
  value = model(null);
  text = transformedValue(this.value, {
    parse: (text) =>
      text === ''
        ? { value: null }
        : /^[0-9]+(,[0-9]+)?$/.test(text)
          ? { value: Number(text.replace(',', '.')) }
          : { error: { kind: 'parse', message: 'Incomplete number' } },
    format: (value) => (value == null ? '' : String(value).replace('.', ',')),
  });
}
Input({ isSignal: true, alias: 'value' })(Decimal.prototype, 'value');
Output('valueChange')(Decimal.prototype, 'value');
Component({
  template:
    '<input [value]="text()" (input)="text.set($any($event.target).value)" />',
})(Decimal);
class TextControl {
  value = model('');
}
Input({ isSignal: true, alias: 'value' })(TextControl.prototype, 'value');
Output('valueChange')(TextControl.prototype, 'value');
Component({
  template:
    '<input [value]="value()" (input)="value.set($any($event.target).value)" />',
})(TextControl);
class Frame {
  state = inject(SCHEMA_CONTROL);
  injector = inject(Injector);
  restore() {
    this.state.restore();
    afterNextRender(
      () => {
        if (globalThis.document.activeElement === globalThis.document.body)
          globalThis.document.querySelector('input').focus();
      },
      { injector: this.injector },
    );
  }
}
Component({
  imports: [SchemaControlOutlet],
  template:
    '<ng-container schemaControl />' +
    (action === 'restore'
      ? '<button type="button" id="restore" (click)="state.restore()">Restore</button>'
      : action === 'restoreCursor'
        ? '@if(state.canRestore()){<button type="button" id="restore" (click)="restore()">Restore</button>}'
        : ''),
})(Frame);

const number = {
  type: textField
    ? 'string'
    : action === 'setNull'
      ? ['number', 'null']
      : 'number',
};
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: selected
    ? {
        rows: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id'],
            properties: { id: { type: 'string' }, n: number },
          },
        },
      }
    : wizard
      ? { n: number, other: number }
      : {
          n: number,
          ...(kind === 'cross' ? { other: { type: 'number' } } : {}),
        },
};
const options = selected
  ? {
      collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
      uiSchema: {
        fields: { rows: { item: { presentation: ['n'], unlisted: 'omit' } } },
      },
    }
  : wizard
    ? {
        uiSchema: {
          presentation: [
            {
              id: 'wizard',
              kind: 'wizard',
              label: 'Wizard',
              steps: ['n', 'other'].map((id) => ({
                id,
                kind: 'wizard-step',
                label: id,
                children: [id],
              })),
            },
          ],
        },
      }
    : {};
const built = compileFormDefinition({ schema, ...options });
if (!built.success || built.diagnostics.length)
  throw Error(JSON.stringify(built.diagnostics));
const { definition } = built;
const valueOf = (row) => (Object.hasOwn(row, step) ? row[step] : 'absent');

class Host {
  version = VERSION.full;
  alive = signal(true);
  localValue = signal(initial);
  config = signal({
    formId: 'example',
    schema,
    definition,
    value: initial,
    baselineValue: initial,
    locale: 'es-ES',
    validator: { validate: () => ({ valid: true, issues: [] }) },
    ...(selected
      ? {
          collection: ['rows'],
          itemId: 'a',
          ...(kind === 'refusal'
            ? { acceptItemChange: (op) => op.value !== 57 }
            : {}),
          ...(action === 'revisions'
            ? {
                acceptItemChange: (op) =>
                  this.owner.status(op.target.itemId) !== 'conflict',
              }
            : {}),
        }
      : {}),
    ...(wizard ? { wizardState: { selectedStepId: step } } : {}),
  });
  owner = selected ? new TableOwner(initial.rows) : undefined;
  saves = [];
  edits = [];
  feedback = [];
  intentions = [];
  outstanding = 0;
  replies = [];

  report(diagnostics) {
    for (const d of diagnostics)
      this.feedback.push([
        d.code,
        d.severity,
        d.dataPath,
        d.parameters?.action,
      ]);
  }

  // G: publish the accepted row immediately. Only the persistence reply waits.
  change(row) {
    this.edits.push(valueOf(row));
    if (action === 'revisions') {
      const save = this.owner.edit(row);
      this.config.update((c) => ({ ...c, value: { rows: this.owner.rows } }));
      this.saves.push(save);
      return;
    }
    if (textField || action === 'switchDraft') {
      this.config.update((c) => ({
        ...c,
        value: {
          rows: c.value.rows.map((current) =>
            current.id === row.id ? row : current,
          ),
        },
      }));
      return;
    }
    // Separate compatibility stress case: the original ordered delayed echoes.
    this.schedule(() =>
      this.config.update((c) => ({ ...c, value: { rows: [row] } })),
    );
  }

  selectB() {
    this.owner.reorder(['b', 'a']);
    this.config.update((c) => ({
      ...c,
      itemId: 'b',
      value: { rows: this.owner.rows },
    }));
  }

  operation(op) {
    this.edits.push(op.type === 'remove-value' ? 'absent' : op.value);
    if (kind === 'refuseDraft') {
      if (!this.editor.rejectOperation(op, { nativeText: true }))
        throw Error('Expected an explicit refusal');
      return;
    }
    if (globalThis.options.local) {
      const result = this.editor.applyOperation(op, this.localValue);
      if (!result.success) throw Error(JSON.stringify(result.diagnostics));
      this.config.update((c) => ({ ...c, value: this.localValue() }));
      return;
    }
    if (
      (['refusal', 'supersede'].includes(kind) && this.edits.length === 1) ||
      (action === 'late' && this.edits.length <= 2)
    ) {
      this.decline = () => this.editor.rejectPendingOperation(op);
      return;
    }
    if (action === 'burst' && this.edits.length <= 3) {
      if (!this.editor.rejectOperation(op)) throw Error('Refusal failed');
      return;
    }
    if (this.edits.length === 1) {
      if (action === 'reject') {
        this.refused = this.editor.rejectOperation(op);
        return;
      }
      if (action === 'ignore') return;
    }
    this.schedule(() => {
      const c = this.config();
      const result = applyFormOperation(definition, c.value, op);
      if (!result.success) throw Error(JSON.stringify(result.diagnostics));
      this.config.set({ ...c, value: result.value });
      if (
        action === 'reject' ||
        action === 'restore' ||
        action === 'saveText'
      ) {
        if (!this.editor.confirmOperation(op, result.value).success)
          throw Error('Stale confirmation');
      }
    });
  }

  schedule(apply) {
    this.outstanding++;
    const reply = () => {
      this.outstanding--;
      if (!this.alive()) return false;
      apply();
      return true;
    };
    if (
      ['textEcho', 'close', 'teardown', 'wizard', 'emptyReturn'].includes(
        action,
      )
    )
      this.replies.push(reply);
    else if (delay) globalThis.setTimeout(reply, delay);
    else reply();
  }
  reply() {
    const result = this.replies.shift()();
    globalThis.app.tick();
    return result;
  }
  idle() {
    return this.outstanding === 0 && !this.editor.hasPendingInput?.();
  }
  canLeave() {
    return (
      this.editor.snapshot()?.valid === true &&
      this.idle() &&
      !this.editor.unresolvedRefusals?.().length
    );
  }
  unmount() {
    this.owner?.destroy();
    this.alive.set(false);
  }
  submissions = [];
  submit(event) {
    event.preventDefault();
    this.submissions.push(
      this.canLeave() ? valueOf(this.config().value) : 'blocked',
    );
  }
  close() {
    if (!this.canLeave()) return false;
    this.unmount();
    return true;
  }
  navigate() {
    return step === 'n'
      ? this.editor.requestWizardNext()
      : this.editor.requestWizardComplete();
  }
  state() {
    const value = this.config().value;
    return {
      edits: this.edits,
      rows: (selected ? value.rows : [value]).map(valueOf),
      feedback: this.feedback,
      refused: this.refused,
      intentions: this.intentions.length,
      valid: this.editor.snapshot()?.valid,
      errors: this.editor.parseErrors().length,
      pending: this.editor.pendingEdits?.() ?? [],
      canLeave: this.canLeave(),
    };
  }
}
ViewChild('editor')(Host.prototype, 'editor');
Component({
  selector: 'editing-app',
  ...(kind === 'shadow' ? { encapsulation: ViewEncapsulation.ShadowDom } : {}),
  imports: [selected ? SchemaItemDirective : SchemaFormDirective],
  template:
    '@if(alive()){<form (submit)="submit($event)" (schemaDiagnostics)="report($event)" ' +
    (selected
      ? '#editor="schemaItem" [schemaItem]="config()" (itemChange)="change($event)"'
      : '#editor="schemaForm" [schemaForm]="config()" (schemaOperation)="operation($event)" (schemaWizardIntention)="intentions.push($event)"') +
    '></form><button id="nextControl">Next</button>}',
})(Host);
void bootstrapApplication(Host, {
  providers: [
    control !== 'native'
      ? provideSchemaControls({
          frame: Frame,
          controls: {
            text: {
              use:
                control === 'custom'
                  ? TextControl
                  : control === 'textarea'
                    ? 'textarea'
                    : 'input',
            },
            number: { use: Decimal },
          },
        })
      : provideSchemaEngineAngularNative(),
  ],
}).then((app) => {
  globalThis.app = app;
  globalThis.host = app.components[0].instance;
  app.isStable.subscribe((stable) => {
    globalThis.host.stable = stable;
  });
});
