import {
  provideZonelessChangeDetection,
  type ApplicationConfig,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideSchemaEngineAngularNative,
  provideSchemaTextResolver,
} from '@rabassoft/schema-engine-angular';
import { wizardText } from './app/reference-wizard-text.js';
import { AppComponent, ORDER_DEMO } from './app/app.component.js';
import { REFERENCE_SCHEMA_VALIDATOR } from './app/reference-validator.js';

const { createAjvSchemaValidator } =
  await import('@rabassoft/schema-engine-validator-ajv');

const config: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    new URLSearchParams(document.location.search).has('orders')
      ? [
          (await import('./app/order-controls.js')).orderControls(),
          {
            provide: ORDER_DEMO,
            useValue: (await import('./app/order-demo.component.js'))
              .OrderDemoComponent,
          },
        ]
      : provideSchemaEngineAngularNative(),
    provideSchemaTextResolver({
      resolve(text, context) {
        if (context.locale !== 'es') return text;
        if ('wizard' in context) {
          if (context.member === 'position')
            return `Paso ${context.position} de ${context.count}`;
          return wizardText(text, context.locale);
        }
        return (
          (
            {
              'Missing value': 'Valor ausente',
              'Unavailable value': 'Valor no disponible',
              'Incompatible value': 'Valor incompatible',
              'Null value': 'Valor nulo',
              Clear: 'Limpiar',
              'No value provided.': 'No se ha proporcionado ningún valor.',
              'No values selected.': 'No hay valores seleccionados.',
            } as Readonly<Record<string, string>>
          )[text] ?? text
        );
      },
    }),
    {
      provide: REFERENCE_SCHEMA_VALIDATOR,
      useValue: createAjvSchemaValidator(),
    },
  ],
};

void bootstrapApplication(AppComponent, config);
