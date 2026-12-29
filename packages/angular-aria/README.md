# @rabassoft/schema-engine-angular-aria

Angular Aria 22 presentation-container pilot for Schema Engine.

This MIT workspace pilot is outside the RC. The published 0.2.1 requires the earlier Angular adapter line (use 0.4.1). Its archived terms remain unchanged. Current source tracks the workspace adapter.

Verified tuples use Angular core `22.0.6` and `22.0.7`, with Angular Aria
`22.0.5` and Angular CDK `22.0.5`. The resolved Aria peer must require the same
exact CDK patch.

Register the pilot after the mandatory native base providers:

```ts
import { provideSchemaEngineAngularNative } from '@rabassoft/schema-engine-angular';
import { provideSchemaEngineAngularAriaContainers } from '@rabassoft/schema-engine-angular-aria';

bootstrapApplication(AppComponent, {
  providers: [
    provideSchemaEngineAngularNative(),
    provideSchemaEngineAngularAriaContainers(),
  ],
});
```

Import `@rabassoft/schema-engine-angular-aria/styles.css` explicitly when the
pilot visual baseline is wanted. Behavior remains usable without it: hidden
panels stay mounted and inaccessible, and grid content falls back to source
order in one column. Applications own light/dark selectors and may set only:

```text
--se-aria-container-surface
--se-aria-container-text
--se-aria-container-border
--se-aria-container-accent
--se-aria-container-radius
--se-aria-container-gap
```

Tabs use Angular Aria follow-focus/wrapping with preserved content. Section,
accordion and logical grid intentionally retain native semantics.

The workspace also projects these containers for nested objects and collection items.

## License and source

See `LICENSE`, `NOTICE.md` and `SOURCE.md` for rights and reproducible build instructions.
