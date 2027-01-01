# Visión General del Proyecto: Rabassoft Schema Engine

## 1. Propósito y Objetivos

Rabassoft Schema Engine es un ecosistema neutral respecto al framework para
compilar metadata en definiciones de interfaz validadas y normalizadas y
ejecutarlas mediante runtimes controlados. La
[filosofía del proyecto](../project/PROJECT-PHILOSOPHY.md) conserva la respuesta
canónica y no normativa sobre qué es Schema Engine, sus capas conceptuales y
la separación obligatoria entre visión y alcance actual.

El primer vertical implementado es el runtime de formularios controlados. Las
tablas, los productos property inspector, las variantes contextuales y la
proyección sensible a autorización son candidatos futuros registrados en
[D-048](../roadmap/deferred-decisions.md#d-048-proyección-multi-vista-validada-y-contextual),
no capacidades activas ni paquetes actuales. Las familias de vista podrán
compartir fundamentos demostrados sin presuponer un único motor lógico, runtime
o UI Schema universal.

## 2. Principios de Diseño Fundamentales

- **Agnosticismo de Framework (Capa 0):** La lógica pura (validación, recursividad, máquinas de estado) sobrevive a migraciones de tecnología.
- **Desacoplamiento Visual (Headless UI):** El motor lógico no está atado a ninguna librería de componentes. La interfaz visual se "conecta" al motor.
- **Principio Abierto/Cerrado (Open/Closed):** Permite la inyección de editores/componentes personalizados desde el exterior.
- **Adopción de Estándares Modernos:** Aprovechamiento de arquitecturas Zoneless, reactividad granular y funciones Standalone.

## 3. Índice de Decisiones Arquitectónicas (ADRs Globales)

Las decisiones a continuación aplican a **todo** el ecosistema. Las decisiones específicas de implementación para un framework residen en `.ai-docs/adrs/<framework>/`.

Estos ADRs son anteriores a `SPEC-001`. Conservan contexto histórico, pero los marcados para revisión no son autoritativos cuando entren en conflicto con la especificación.

1. [ADR 001: Desacoplamiento del framework reactivo (Core en Vanilla TS)](./001-agnosticismo-framework-core.md) — Pre-SPEC; dirección alineada, estado formal pendiente de normalización; el nombre provisional del paquete queda sustituido por ADR-006.
2. [ADR 002: Estrategia de Versionado (Lockstep) y Compatibilidad](./002-versionado-lockstep.md) — **Superseded por ADR-010.**
3. [ADR 003: Arquitectura Headless y Desacoplamiento de Interfaz (UI)](./003-arquitectura-headless-ui.md) — Pre-SPEC; estado formal pendiente de normalización.
4. [ADR 004: Estrategia de Renderizado Dinámico (Patrón Registry Agnóstico)](./004-renderizado-dinamico-registry.md) — **Superseded por ADR-007.**
5. [ADR 005: Política de dialecto y compatibilidad de JSON Schema](./005-politica-dialecto-json-schema.md) — **Accepted revision 13, including the M36 and M37 grammar in sections 21–22.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).
6. [ADR 006: Límite y nombre público del paquete inicial](./006-limite-paquete-inicial.md) — **Accepted.**
7. [ADR 007: Resolución de renderers mediante testers puntuados](./007-resolucion-renderers-testers.md) — **Accepted.**
8. [ADR 008: Instanciación inline de renderers Angular con ViewContainerRef](./008-instanciacion-renderers-angular.md) — **Accepted.**
9. [ADR 009: Límite de API pública y política de estabilidad](./009-politica-api-publica-estabilidad.md) — **Accepted.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).
10. [ADR 010: Versionado independiente, SemVer Stable y compatibilidad explícita](./010-versionado-semver-compatibilidad.md) — **Accepted.**
11. [ADR 011: Enum de strings normalizado y renderer select nativo](./011-enum-string-normalizado-select-nativo.md) — **Accepted; revision 1 superó las ocho áreas de revisión y promueve D-008.**
12. [ADR 012: Limpieza explícita de campos nativos](./012-limpieza-explicita-campos.md) — **Accepted, revision 1; promueve D-010/M7.**
13. [ADR 013: Preparación verificable de artefactos experimentales 0.1](./013-preparacion-artefactos-experimentales-0-1.md) — **Accepted revision 1; prepara candidatos locales M8 sin autorizar publicación.**
14. [ADR 014: Normalized nested-object model and deep controlled paths](./014-modelo-objetos-anidados-paths-profundos.md) — **Accepted revision 2; implemented by completed PLAN-009 after final zero-finding review.**
15. [ADR 015: Collection templates, stable item identity and controlled structural operations](./015-modelo-colecciones-identidad-operaciones.md) — **Accepted revision 4; implemented by completed PLAN-010 after final repeated review with zero findings.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).
16. [ADR 016: Same-document static JSON Schema reference resolution](./016-resolucion-referencias-locales.md) — **Accepted; ADR-005 revision 3 and SPEC-004 v0.1.1 completed its normative follow-up gates after zero-finding reviews.**
17. [ADR 017: Static neutral presentation groups](./017-grupos-presentacion-estaticos.md) — **Accepted revision 0 after review 023 cycle 3 passed all eight areas with zero findings; SPEC preparation only is authorized.**
18. [ADR 018: Dual AGPL/commercial licensing and public experimental publication](./018-licencia-dual-publicacion-experimental.md) — **Accepted revision 7 coordinated with ADR-026 revision 1; review 179 cycle 2 accepts M23's exact stage-only metadata PATCH boundary with zero findings.**
19. [ADR 019: Nullable primitive leaves and explicit null intention](./019-hojas-primitivas-nullable.md) — **Accepted revision 1 after review 033 cycle 2 preserved SPEC-003 collection diagnostics with zero findings; SPEC-006 v0.1.1 is now Accepted.**
20. [ADR 020: Private multi-framework reference platform](./020-plataforma-referencia-multiframework.md) — **Accepted revision 0 after review 054 cycle 3; separately approved PLAN-016 revision 0 completed the private catalog and first Angular 22 shell after final review 063 cycle 2 passed with zero findings.**
21. [ADR 021: Private Standard/DOM direct-core reference shell](./021-shell-standard-dom-core-directo.md) — **Accepted revision 1 after review 090 cycle 3 passed twelve areas with zero findings; it requires a reviewed PLAN-018 revision before checkpoint 5 resumes.**
22. [ADR 022: Reusable synchronous Ajv validator package](./022-validador-ajv-sincrono-reutilizable.md) — **Accepted revision 3; reviews 210/219 coordinate the bounded M24 format and M25 primitive-`const` assertions while completed PLAN-019 remains its private baseline.**
23. [ADR 023: Static neutral tabs, accordion and logical-grid containers](./023-contenedores-layout-neutral-estatico.md) — **Accepted revision 1 after review 099 cycle 3 passed ten areas with zero findings; review 100 and accepted ADR-024 completed its separate Angular-kit architecture gate.**
24. [ADR 024: Angular presentation-container SPI and Angular Aria pilot](./024-spi-contenedores-angular-y-piloto-angular-aria.md) — **Accepted revision 1 after review 101 cycle 4 passed eleven areas with zero findings; SPEC-008 remains authoritative and completed PLAN-020/review 113 delivered M18.**
25. [ADR 025: Recursive local presentation forests for nested objects and collection items](./025-bosques-presentacion-locales-objetos-items.md) — **Accepted revision 0 after review 134 cycle 4; accepted SPEC-009 v0.1.0 and completed PLAN-022 now implement the narrow M20 decision after final review 144 cycle 3.**
26. [ADR 026: Sanitized public history and secure release automation](./026-public-repository-and-secure-releases.md) — **Accepted revision 1; M22 remains completed and review 179 cycle 2 accepts M23 stage-only trusted-publication architecture. PLAN-025 and every external action remain gated.**
27. [ADR 027: Neutral semantic string formats and official assertion](./027-formatos-semanticos-string.md) — **Accepted revision 0 after review 210 cycle 3; coordinates ADR-005 revision 5 and ADR-022 revision 2 for the bounded D-037/M24 slice.**
28. [ADR 028: Primitive const normalization and fixed presentation](./028-const-primitivo-presentacion-fija.md) — **Accepted revision 0 after review 219 cycle 2; coordinates ADR-005 revision 6 and ADR-022 revision 3 for the bounded D-036/M25 slice.**
29. [ADR 029: Controlled asynchronous validation lifecycle](./029-validacion-asincrona-controlada.md) — **Accepted revision 0 after review 236 cycle 2; accepted SPEC-012 and completed PLAN-028 implement its bounded M26 lifecycle while integrations retain debounce/transport ownership.**
30. [ADR 030: Pure scope-to-baseline confirmation](./030-confirmacion-parcial-baseline-scope.md) — **Accepted revision 0 after review 246 cycle 2; accepted SPEC-013 v0.1.1 and completed PLAN-029 revision 1 implement its bounded M27 contract after final review 257 cycle 2 passed with zero findings.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).
31. [ADR 031: Static object composition with `allOf`](./031-static-object-allof-composition.md) — **Accepted revision 0 for bounded D-007/M28 after review 259 cycle 5; completed PLAN-030 implements the decision under ADR-005 revision 7 and SPEC-014 v0.1.0 after final review 268 cycle 2.**
32. [ADR 032: Explicit schema-default candidate derivation](./032-explicit-schema-default-candidate.md) — **Accepted revision 0 after review 270 cycle 2; accepted SPEC-015 and completed PLAN-031 implement bounded D-039/M29 after final review 278 cycle 2.**
33. [ADR 033: Controlled conditional primitive-field state](./033-controlled-conditional-primitive-field-state.md) — **Accepted revision 0 after review 280 cycle 2; accepted SPEC-016 v0.1.1 and completed PLAN-032 revision 1 implement its bounded M30 decision after final review 291 cycle 1.**
34. [ADR 034: Controlled homogeneous string-enum array field](./034-controlled-homogeneous-string-enum-array-field.md) — **Accepted revision 0 after review 293 cycle 3 passed all twelve areas with zero findings; accepted SPEC-017 and completed PLAN-033 implement its bounded M31 decision after final review 303 cycle 2.**
35. [ADR 035: Flat compound conditions for controlled primitive-field state](./035-flat-compound-field-conditions.md) — **Accepted revision 0 after review 305 cycle 2 passed all twelve areas with zero findings; accepted SPEC-018 and completed PLAN-034 implement its bounded M32 decision after final review 313 cycle 2.**
36. [ADR 036: Controlled discriminated nested-object alternatives](./036-controlled-discriminated-object-alternatives.md) — **Accepted revision 1; completed PLAN-035 revision 2 implements the bounded M33 architecture after final review 326 cycle 3 passed with zero findings.**
37. [ADR 037: Controlled linear declarative wizard and neutral step progress](./037-controlled-linear-declarative-wizard.md) — **Accepted revision 0 after review 328 cycle 5 passed all fifteen areas with zero findings; SPEC-020 v0.1.0 and completed PLAN-036 revision 0 implement bounded M34 after final review 336 cycle 2.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).
38. [ADR 038: First client-rendered React adapter and independent reference shell](./038-first-react-adapter-and-reference-shell.md) — **Accepted revision 0 after review 339 cycle 5 passed all eighteen areas with zero findings; it authorizes SPEC-021 preparation and review only.** The [bounded PLAN-040 extension](../plans/040-nested-identified-collections.md) was implemented in M38 and passed [integration review 366](../reviews/366-plan-040-integration-review.md).

39. [ADR 039: Controlled Free Primitive Array Field](./039-controlled-free-primitive-array-field.md) — **Accepted revision 0.**

40. [ADR 040: Nullable String Enums](./040-nullable-string-enums.md) — **Accepted revision 0.**

41. [ADR 051: Controlled configuration fields and immediate confirmation](./051-controlled-configuration-fields.md) — **Accepted revision 0.**

42. [ADR 052: Visual editing within a single controlled field](./052-visual-structured-drafts.md) — **Accepted revision 0.**

43. [ADR 053: Item editor integration](./053-item-editor.md) — **Accepted revision 0.**

44. [ADR 054: Flyweight and a controlled single-item projection](./054-selected-item.md) — **Accepted revision 0.**
45. [ADR 055: Share section projection and preserve structural field identity](./055-compact-sections.md) — **Accepted revision 0.**

46. [ADR 056: Explicit modules and verified portable definitions](./056-modular-item.md) — **Accepted revision 0.**
47. [ADR 057: Runtime imports and producer metadata](./057-artifact-freshness.md) — **Accepted revision 0.**
48. [ADR 058: Packaged Node command and separate metadata comparisons](./058-definition-cli.md) — **Accepted revision 0.**
49. [ADR 059: Application-owned validation and visual composition](./059-editor-scenarios.md) — **Accepted revision 0.**
50. [ADR 060: Resume by validation and type the application wrappers](./060-wizard-resume.md) — **Accepted revision 0.**
51. [ADR 061: Preserve unrelated projections and report corrected wizard starts](./061-incremental-projection.md) — **Accepted revision 0.**
52. [ADR 062: MIT source and effective editor defaults](./062-release-candidate.md) — **Accepted revision 0.**
53. [ADR 063: Separate validation-only conjunction from static composition](./063-editor-stabilization.md) — **Accepted revision 0.**
54. [ADR 064: Check external constraints against the editable catalog](./064-external-constraints.md) — **Accepted revision 1.**
55. [ADR 065: Check constraints against the available editor](./065-editable-boundaries.md) — **Accepted revision 1.**
56. [ADR 066: Preserve JSON presence in mapped Angular controls](./066-json-control-values.md) — **Accepted revision 1.**
57. [ADR 067: Decide selected edits before confirmation](./067-item-acceptance.md) — **Accepted revision 0.**
58. [ADR 068: Separate selected execution from full form actions](./068-selection-runtime.md) — **Accepted revision 0.**
59. [ADR 069: Freeze the verified RC.13 implementation for 0.5.0](./069-local-final-pair.md) — **Accepted revision 0.**
60. [ADR 070: Separate the active MIT pair from the historical release targets](./070-release-preparation.md) — **Accepted revision 0.**
61. [ADR 071: Derive restoration from saved field presence](./071-field-restoration.md) — **Accepted revision 1.**
62. [ADR 072: Compare the two owner documents by identity](./072-form-changes.md) — **Accepted revision 0.**
63. [ADR 073: Effective control visibility and selected transfer](./073-control-visibility.md) — **Accepted revision 0.**
64. [ADR 074: Snapshot field inspection](./074-field-inspection.md) — **Accepted revision 1.**
65. [ADR 075: Compose validity at the editor boundary](./075-input-validation.md) — **Accepted revision 1.**
66. [ADR 076: Version only definitions carrying new metadata](./076-control-config.md) — **Accepted revision 1.**
67. [ADR 077: Separate field location from optional DOM navigation](./077-field-navigation.md) — **Accepted revision 0.**
68. [ADR 078: Serialize numeric intent at the full form boundary](./078-ordered-numeric-input.md) — **Accepted revision 0.**
69. [ADR 079: Separate input validity from outstanding confirmations](./079-pending-edits.md) — **Accepted revision 1.**
70. [ADR 080: Test ordered editing and owner revisions outside the packages](./080-controlled-editing.md) — **Accepted revision 0.**
71. [ADR 081: Bind a late refusal to the outstanding numeric operation](./081-pending-rejection.md) — **Accepted revision 0.**
72. [ADR 082: Resolve numeric decisions in the Angular reference owner](./082-reference-editing.md) — **Accepted revision 0.**
73. [ADR 083: Decide destructive transitions in the Angular reference owner](./083-draft-transitions.md) — **Accepted revision 0.**
74. [ADR 084: Keep selection with the live editor](./084-input-selection.md) — **Accepted revision 0.**
75. [ADR 085: Keep private verification outside the release workflow](./085-private-candidates.md) — **Accepted revision 0.**
76. [ADR 086: Observe delivery before owner actions](./086-input-readiness.md) — **Accepted revision 0.**
77. [ADR 087: Keep JSON keys outside the Angular field tree](./087-json-leaves.md) — **Accepted revision 0.**
78. [ADR 088: Measure shared modules before reducing transfer](./088-route-transfer.md) — **Accepted revision 0.**
79. [ADR 089: Bind strict local acceptance to the active Angular output](./089-local-acceptance.md) — **Accepted revision 0.**
80. [ADR 090: Observe the browser selection at the editing boundary](./090-editing-context.md) — **Accepted revision 0.**
81. [ADR 091: Keep the order preview and save simulation in the application](./091-order-columns.md) — **Accepted revision 0.**
82. [ADR 092: Bound comparison reuse to the current query](./092-comparison-performance.md) — **Accepted revision 0.**
83. [ADR 093: Keep bounded document history in the order editor owner](./093-order-history.md) — **Accepted revision 0.**
84. [ADR 094: Measure and isolate order editor view updates](./094-order-interaction.md) — **Accepted revision 0.**
85. [ADR 095: Track explicit refusals for the lifetime of the editable draft](./095-unresolved-refusals.md) — **Accepted revision 0.**
86. [ADR 096: Share the refusal policy across Angular wizard controls and requests](./096-wizard-refusals.md) — **Accepted revision 0.**
87. [ADR 097: Resolve navigation from the active wizard snapshot](./097-wizard-decisions.md) — **Accepted revision 0.**
88. [ADR 098: Route document issues through the selected order column](./098-order-issues.md) — **Accepted revision 0.**
89. [ADR 099: Keep property filtering in the selected order editor](./099-order-filter.md) — **Accepted revision 0.**
90. [ADR 100: Store role contributions separately from effective order values](./100-order-sources.md) — **Accepted revision 0.**

## 4. ADRs específicos de Angular

1. [Angular ADR 001: Proveedores Funcionales y Registro Reactivo Zoneless](./angular/001-angular-proveedores-funcionales-signals.md) — **Requiere revisión**; contiene afirmaciones pre-SPEC sobre Signals, RxJS, Zone.js y zoneless.
2. `Angular ADR 002: Instanciación mediante ViewContainerRef` — **Placeholder histórico vacío**; sustituido por ADR-008.
