# SPEC-054: Selected runtime distribution

- **State:** Accepted
- **Version:** 0.1.0

M56 extends [SPEC-042](042-modular-item.md), [SPEC-043](043-artifact-freshness.md) and [SPEC-053](053-item-acceptance.md) for the owner-approved optimization on develop. Additions are Public, Experimental and Active under [ADR-068](../adrs/068-selection-runtime.md) and [PLAN-058](../plans/058-selection-runtime.md).

## Distribution and behavior

Core /selection provides the same loadFormDefinition and createItemSession functions and a synchronous createSelectionRuntime for a projected document. It shares the controlled runtime's definition checks, validator, snapshot, external state, interaction, subscription and item leaf operation semantics. Its typed surface omits root edits, structural and child actions, scope administration, asynchronous validation and wizard navigation. An enclosing wizard must not take over a selected presentation. The application supplies issues through the session. Use the full runtime for full forms. Preserve manual definition inspection, immutable graph admission, v1 compatibility, v2 expectations and producer 11.

Angular /item binds this narrower runtime for both loaded and dynamically compiled definitions. Keep all existing Angular and core entry points functional. Existing providers retain registered containers. The optional provideSchemaItemControls from /item includes native sections and grids and accepts the same application controls. Tabs and accordions require application renderers or the existing provider. Missing presentations remain observable. Retain the root native fallback, strict whole-document checks, field identity, stale rejection, consecutive writes, synchronous acceptance, restoration, issue summaries, localization and selection isolation. No change to layout, schema dialect or renderer contracts.

## Measurement

Measure cold static dependencies with gzip level 9 per file in isolated and multi-route production builds. Preserve the existing isolated limit and exclude the compiler, full runtime, general dispatcher, child operations, native field fallback and wizard/list views from the optimized route. Include Angular Forms in a separate production comparison using the five pilot import sets. Check the aggregate, full routes and compiler availability. No artificial preloading or subtraction of selected features. Target 85,000 bytes including definition and integration on the actual template with 83,000 as an engineering aim. Only the external comparison can confirm the integrated figure.
