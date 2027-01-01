// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { inject } from '@angular/core';
import { FormBinding } from '../form-binding.js';
import { currentFieldSnapshot, type FieldInstanceContext } from './common.js';

// Keep this readback with the native renderers. Only selected decisions
// and failed local full-form writes need the live field before repaint.
export function injectSelectedField(context: FieldInstanceContext | null) {
  const form = inject(FormBinding, { optional: true });
  return (send?: () => void, refuseText?: () => boolean) => {
    let refused = false;
    if (send) {
      if (form?.dispatchRefused)
        refused = form.dispatchRefused(send, refuseText);
      else send();
    }
    return context && form && (refused || form.selectedItemMode())
      ? currentFieldSnapshot(form, context, context.snapshot())
      : undefined;
  };
}
