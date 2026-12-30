// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  createSelectionRuntime,
  type ControlledFormRuntimeOptions,
} from '@rabassoft/schema-engine/selection';
import { SchemaFormDirective } from '@rabassoft/schema-engine-angular';

type Rows = { rows: { id: string }[] };
type Options = Omit<
  ControlledFormRuntimeOptions<Rows>,
  'asyncValidator' | 'wizardState'
>;

// Export inferred types, as a wrapper library would do when emitting declarations.
export const factory = createSelectionRuntime<Rows>;
export function create(options: Options) {
  return createSelectionRuntime(options);
}

export class ExtendedForm extends SchemaFormDirective<Rows> {
  retry() {
    return this.runBoundAction('retry', (runtime) =>
      runtime.retryAsyncValidation(),
    );
  }
  currentLocale() {
    return this.runtime?.getSnapshot().locale;
  }
}

export function check(
  options: Options,
  asyncValidator: NonNullable<
    ControlledFormRuntimeOptions<Rows>['asyncValidator']
  >,
) {
  const withWizard = { ...options, wizardState: { selectedStepId: 'rows' } };
  const withAsync = { ...options, asyncValidator };
  // @ts-expect-error Projected editors do not own wizard navigation.
  factory(withWizard);
  // @ts-expect-error Asynchronous validation belongs to the owner.
  factory(withAsync);
  const created = create(options);
  if (!created.success) return;
  const { runtime } = created;
  const update = {
    value: options.value,
    wizardSelection: { requestId: 1, selectedStepId: 'rows' },
  };
  // @ts-expect-error Keep mixed updates from being rejected at runtime.
  runtime.updateExternalState(update);
  runtime.updateExternalState({ value: options.value, locale: 'en' });
}
