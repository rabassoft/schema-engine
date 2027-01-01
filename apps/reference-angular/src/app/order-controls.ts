import {
  Component,
  computed,
  inject,
  model,
  afterNextRender,
  ElementRef,
  Injectable,
  Injector,
} from '@angular/core';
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
    (input)="text.set($any($event.target).value)"
  />`,
})
class NumericInput {
  readonly state = inject(SCHEMA_CONTROL);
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
      (change)="value.set($any($event.target).value)"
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
    [class.changed]="state.dirty()"
    (focusin)="typing.focus($event.target, state.path())"
    (focusout)="typing.path = undefined"
  >
    <label [for]="state.id">{{ state.label() }}</label>
    @switch (state.control()) {
      @case ('boolean') {
        <input
          [id]="state.id"
          type="checkbox"
          [checked]="state.value() === true"
          (change)="state.formField().value.set($any($event.target).checked)"
        />
      }
      @case ('select') {
        <select
          [id]="state.id"
          [value]="state.value()"
          [attr.aria-describedby]="state.describedBy()"
          [attr.aria-invalid]="state.invalid()"
          (change)="state.formField().value.set($any($event.target).value)"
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
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  restore() {
    this.typing.restore(() => this.state.restore());
    afterNextRender(
      () => {
        const doc = this.root.nativeElement.ownerDocument;
        if (doc.activeElement === doc.body)
          doc.getElementById(this.state.id)?.focus();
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
