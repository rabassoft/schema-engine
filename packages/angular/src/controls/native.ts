// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { Component, input } from '@angular/core';

const host = {
  '[attr.id]': 'id()',
  '[attr.placeholder]': 'placeholder() ?? " "',
  '[attr.aria-describedby]': 'ariaDescribedby()',
  '[attr.aria-invalid]': 'ariaInvalid()',
};

@Component({
  selector: 'input[schemaNative]',
  template: '',
  host: { ...host, '[attr.type]': 'type()', autocomplete: 'off' },
})
export class SchemaNativeInput {
  readonly id = input<string>();
  readonly type = input('text');
  readonly placeholder = input<string>();
  readonly ariaDescribedby = input<string | null>(null, {
    alias: 'aria-describedby',
  });
  readonly ariaInvalid = input<boolean | null>(null, { alias: 'aria-invalid' });
}

@Component({
  selector: 'textarea[schemaNative]',
  template: '',
  host,
})
export class SchemaNativeTextarea {
  readonly id = input<string>();
  readonly placeholder = input<string>();
  readonly ariaDescribedby = input<string | null>(null, {
    alias: 'aria-describedby',
  });
  readonly ariaInvalid = input<boolean | null>(null, { alias: 'aria-invalid' });
}
