import {
  Component,
  computed,
  inject,
  model,
  afterNextRender,
  ElementRef,
  DestroyRef,
  signal,
  Injectable,
  Injector,
} from '@angular/core';
import { OrderFilter } from './order-filter.js';
import { transformedValue } from '@angular/forms/signals';
import {
  provideSchemaControls,
  SCHEMA_CONTROL,
  SchemaControlOutlet,
} from '@rabassoft/schema-engine-angular';

// A button or checkbox can be activated without taking keyboard focus.
// Only group changes to the focused text input's own selected-item path.
@Injectable()
export class OrderTyping {
  path: string | undefined;
  switching = false;

  focus(target: EventTarget | null, path: readonly (string | number)[]) {
    this.path =
      target instanceof HTMLInputElement && target.type === 'text'
        ? JSON.stringify(path.slice(2))
        : undefined;
  }

  restore(action: () => void) {
    const previous = this.path;
    this.path = undefined;
    try {
      action();
    } finally {
      this.path = previous;
    }
  }
}

@Component({
  selector: 'order-number',
  template: `<input
    type="text"
    inputmode="decimal"
    [id]="state.id"
    [value]="text()"
    [attr.aria-invalid]="state.invalid()"
    [attr.aria-describedby]="state.describedBy()"
    (input)="edit($event.target)"
  />`,
})
class NumericInput {
  readonly state = inject(SCHEMA_CONTROL);
  private readonly typing = inject(OrderTyping);
  edit(input: EventTarget | null) {
    if (!(input instanceof HTMLInputElement)) return;
    if (this.typing.switching) input.value = this.text();
    else this.text.set(input.value);
  }
  readonly value = model<number | null>(null);
  readonly text = transformedValue(this.value, {
    format: (value) => (value == null ? '' : String(value)),
    parse: (text) =>
      text === ''
        ? { value: null }
        : /^-?\d+(?:[.,]\d+)?$/.test(text) &&
            Number.isFinite(Number(text.replace(',', '.')))
          ? { value: Number(text.replace(',', '.')) }
          : { error: { kind: 'parse', message: 'Enter a number.' } },
  });
}

@Component({
  selector: 'order-swatch',
  template: `<select
      [id]="state.id"
      [value]="value()"
      [attr.aria-describedby]="state.describedBy()"
      [attr.aria-invalid]="state.invalid()"
      (change)="choose($event.target)"
    >
      @for (choice of choices(); track choice.value) {
        <option [value]="choice.value" [selected]="value() === choice.value">
          {{ choice.label }}
        </option>
      }</select
    ><span aria-hidden="true" [attr.data-tone]="value()">●</span>`,
})
class Swatch {
  readonly state = inject(SCHEMA_CONTROL);
  private readonly typing = inject(OrderTyping);
  choose(control: EventTarget | null) {
    if (!(control instanceof HTMLSelectElement)) return;
    if (this.typing.switching) control.value = this.value();
    else this.value.set(control.value);
  }
  readonly value = model('');
  readonly choices = computed(() => {
    const config = this.state.config();
    const palette =
      config && typeof config === 'object' && 'palette' in config
        ? config.palette
        : null;
    return this.state
      .options()
      .filter((o) => Array.isArray(palette) && palette.includes(o.value));
  });
}

@Component({
  selector: 'order-field',
  imports: [SchemaControlOutlet],
  template: ` <div
    class="property"
    [hidden]="!shown()"
    [class.changed]="state.dirty()"
    (focusin)="focused.set(true); typing.focus($event.target, state.path())"
    (focusout)="focused.set(false); typing.path = undefined"
  >
    <label [for]="state.id">{{ state.label() }}</label>
    @switch (state.control()) {
      @case ('boolean') {
        <input
          [id]="state.id"
          type="checkbox"
          [checked]="state.value() === true"
          (change)="choose($event.target)"
        />
      }
      @case ('select') {
        <select
          [id]="state.id"
          [value]="state.value()"
          [attr.aria-describedby]="state.describedBy()"
          [attr.aria-invalid]="state.invalid()"
          (change)="choose($event.target)"
        >
          @for (option of state.options(); track option.value) {
            <option
              [value]="option.value"
              [selected]="state.value() === option.value"
            >
              {{ option.label }}
            </option>
          }
        </select>
      }
      @default {
        <ng-container schemaControl />
      }
    }
    @if (state.canRestore()) {
      <button
        class="restore"
        type="button"
        [attr.aria-label]="'Restore ' + state.label()"
        (click)="restore()"
      >
        Restore
      </button>
    }
    @if (state.invalid()) {
      <span class="problem" role="alert" [id]="state.errorId">{{
        state.errors().join(' ') || 'Check this value.'
      }}</span>
    }
  </div>`,
})
class PropertyFrame {
  readonly typing = inject(OrderTyping);
  readonly state = inject(SCHEMA_CONTROL);
  readonly focused = signal(false);
  private readonly restoring = signal(false);
  readonly shown = inject(OrderFilter).attach(
    this.state,
    computed(() => this.focused() || this.restoring()),
    inject(DestroyRef),
  );
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  choose(control: EventTarget | null) {
    // A stale event may be refused while the next column has the same
    // value. Angular then has no binding change to undo the native edit.
    if (control instanceof HTMLInputElement) {
      if (this.typing.switching) control.checked = this.state.value() === true;
      else this.state.formField().value.set(control.checked);
    } else if (control instanceof HTMLSelectElement) {
      if (this.typing.switching) control.value = String(this.state.value());
      else this.state.formField().value.set(control.value);
    }
  }
  restore() {
    // The disappearing restore button can blur before focus returns to the input.
    this.restoring.set(true);
    this.typing.restore(() => this.state.restore());
    afterNextRender(
      () => {
        const doc = this.root.nativeElement.ownerDocument;
        if (doc.activeElement === doc.body)
          doc.getElementById(this.state.id)?.focus();
        this.restoring.set(false);
        this.focused.set(this.root.nativeElement.contains(doc.activeElement));
      },
      { injector: this.injector },
    );
  }
}
export function orderControls() {
  return provideSchemaControls({
    frame: PropertyFrame,
    controls: {
      text: { use: 'input' },
      number: NumericInput,
      boolean: {},
      select: {},
      swatch: Swatch,
    },
  });
}
