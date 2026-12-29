# SPEC-039: Item editor integration

- **State:** Accepted
- **Version:** 0.1.0

Under [ADR-053](../adrs/053-item-editor.md) the second private trial extends only the following boundaries of SPEC-001, SPEC-003, SPEC-009, SPEC-016, SPEC-018, SPEC-037 and SPEC-038. Other exclusions continue to apply.

1. An identified top-level collection's primitive item leaves, including nested leaves, accept a visibleWhen equality with explicit scope 'item'. Resolve its path from that same item. Require a managed primitive source and compatible literal. Missing sources do not match. Retain the value and validation when hidden. Preserve strict identity and reject inactive field intentions. No implicit, parent or cross-row lookup.
2. A root, object or item UI owner may explicitly use unlisted 'omit' with a local presentation. Preserve all nodes and fields, including validation and operations. Skip only the completeness check at that owner. Without the option preserve the previous diagnostics and fallback. No wizard changes.
3. Accept enumLabels on a structured number/string union with string choices and on a dictionary of string choices. Keep raw values in shape and expose ordered value/label pairs on the field. Project option text through the existing Angular text pipeline.
4. Angular grid items expose reactive visible booleans. Keep native outlets mounted while hiding empty cells. Identified list UI accepts showLabel, showItemLabel, showRemove and showMove booleans, default true. Suppressing native buttons or legends leaves the runtime intact.
5. The Angular root provides provideSchemaControls, SCHEMA_CONTROL, SCHEMA_CONTROLS, SchemaControlOutlet, controlName, controlFor and their configuration and state types. Preserve the consumer frame, directive, native, classic and signal control contract. Use rank 100 for configured controls. Preserve built-in fallbacks for unsupported controls, fixed fields, enabledWhen and nullable fields unless emptyNull opts in. Clearing a mapped field requests removal. A declared empty string choice is a value. A selection can be cleared with null or undefined. Empty free text still requests removal. Showing issues alone never changes interaction state or emits blur. Accept or reject writes through the existing owner.

All additions remain Public, Experimental and Active. Verify the four consumer cases, real full-schema probe, bridge suite, grid changes and collection controls, rejection, consecutive inputs, and the private archives. No public release.
