# Schema Engine — Roadmap

## Completed milestones

- [x] M1 — Compilador mínimo
  - Completado el 13 de julio de 2026.
  - `compileFormDefinition()`, contratos neutrales, diagnósticos, 30 fixtures y 40 tests.
- [x] M2 — Operaciones inmutables
  - Completado el 13 de julio de 2026.
  - Operaciones raíz puras, diagnósticos runtime, 27 fixtures y 82 tests totales.
- [x] M3 — Runtime controlado
  - Completado el 13 de julio de 2026.
  - Estado controlado, validación, snapshots, interacción, scopes, listeners y disposal.
- [x] M4 — Adaptador Angular
  - Completado el 13 de julio de 2026.
  - Adaptador headless Angular 22, Signals, resolución de renderers y outlet con ViewContainerRef.
- [x] M5 — Renderer HTML
  - Completado el 13 de julio de 2026.
  - Renderers nativos accesibles, Signal Forms locales, textos reemplazables y edición numérica localizada y controlada.
- [x] M6 — Enum de strings y select nativo
  - Completado el 14 de julio de 2026 bajo PLAN-006 revisión 1.
  - Enum string y `enumLabels` normalizados, choices y textos resolubles,
    validación estructural segura y select Angular controlado según ADR-011.
- [x] M7 — Limpieza explícita de campos
  - Completado el 14 de julio de 2026 bajo PLAN-007 revisión 2 y ADR-012.
  - Acción nativa accesible y localizable para los cuatro renderers, flujo
    `remove-value` controlado y protección de foco/rutas durante lifecycle.
- [x] M8 — Preparación de la versión experimental 0.1
  - Completado el 14 de julio de 2026 bajo ADR-013 revisión 1 y PLAN-008
    revisión 2, sin publicación.
  - Candidatos privados `0.1.0`, manifests/peers alineados, tarballs
    inspeccionados y consumidores limpios para los extremos Angular 22.

## Gate de revisión completado

### G0 — Cierre formal del prototipo

- **Estado:** completado el 14 de julio de 2026; SPEC-001 v0.1.14 Accepted.
- **Frontera:** revisión y evidencia sobre el comportamiento ya implementado;
  no autoriza cambios funcionales, promoción de APIs ni capacidades diferidas.

- Relacionar todos los criterios de aceptación de SPEC-001 con evidencia
  ejecutable.
- Ejercitar los paquetes construidos desde un consumidor Angular mínimo.
- Revisar SPEC-001 de extremo a extremo y marcarla Accepted solo si supera la
  revisión.
- Mantener todas las APIs públicas como Experimental salvo que una ADR separada
  las promueva.

**Progreso:** la matriz relaciona los 22 criterios con evidencia automatizada;
el consumidor Angular mínimo y la verificación completa con 176 tests han
pasado. Las resoluciones aprobadas de G0-F001 a G0-F003 se incorporaron en
SPEC-001 v0.1.14 y D-038/D-039 sin cambiar producto. La revisión integral
repetida pasó sin hallazgos y cerró G0 con la SPEC Accepted.

G0 solo podrá cerrarse y marcar SPEC-001 como Accepted si toda la evidencia
pasa. Cualquier hallazgo mantendrá la SPEC en Draft y se trasladará a trabajo
separado antes de repetir la revisión.

## Secuencia post-G0

> M7-M18 están completados bajo sus ADR, SPEC y planes aceptados. PLAN-013
> publicó y verificó core/Angular `0.1.0` bajo gates explícitos, sin promover
> APIs a Stable ni hacer público GitHub. M14 y PLAN-014 revision 0 están
> completados localmente. PLAN-015 publicó y verificó core y Angular `0.2.0`;
> ambos `next` y `latest` resuelven al par coordinado. D-011/D-012 y D-043
> permanecen Deferred fuera de los slices expresamente promovidos. D-045
> conserva Angular legacy como trabajo Deferred.

### M9 — Objetos anidados — completado

- D-005 promovido el 14 de julio de 2026 tras aceptar su revisión de promoción;
  implementación autorizada únicamente por SPEC-002 y PLAN-009.
- La revisión conjunta 3 de ADR-014 revisión 1 y ADR-005 revisión 1 pasó sin
  hallazgos ni conflictos documentales; ambas decisiones fueron aceptadas
  coordinadamente para diseño normativo sin activar implementación.
- ADR-014 revisión 2 y SPEC-002 v0.1.2 corrigieron los seis hallazgos de la
  primera revisión, superaron la revisión completa repetida y fueron aceptadas
  explícitamente en ese orden.
- El gate normativo está completado. PLAN-009 revisión 1 corrigió cuatro
  hallazgos de entrega y superó la revisión completa repetida sin hallazgos.
  Ricard lo aprobó explícitamente el 14 de julio de 2026.
- El requisito de revisar ADR-005 antes de implementar quedó satisfecho por su
  revisión 1 Accepted; PLAN-009 revisión 1 satisfizo el último gate y sus siete
  checkpoints están completados.
- Checkpoint 1 completado: contratos Public core, helpers Internal iterativos de
  paths/definiciones, bridge plano, fixtures migradas y matriz completa verde.
- Checkpoint 2 completado: compilación iterativa recursiva de schema/UI,
  diagnósticos profundos, ciclos de ascendencia, definición normalizada y
  fixtures focalizadas con matriz completa verde.
- Checkpoint 3 completado: operaciones estructurales/form profundas iterativas,
  validación compartida de definiciones, materialización/clonado por cadena y
  fixtures migradas con matriz completa verde.
- Checkpoint 4 completado: runtime, snapshots, interacción, scopes y sharing
  anidados con recorrido iterativo y matriz completa verde.
- Checkpoint 5 completado: proyección Angular recursiva, grupos semánticos,
  textos/IDs de objetos y bloqueo de intenciones incompatibles.
- Checkpoint 6 completado: declaraciones, paquetes, documentación, artefactos y
  consumidores construidos/limpios migrados a la frontera anidada.
- Checkpoint 7 completado: corrigió conflictos documentales y huecos de
  evidencia, y la revisión integral repetida más toda la matriz finalizaron sin
  hallazgos.

### M10 — Colecciones homogéneas de objetos — completado

- D-006 fue promovido tras su revisión; ADR-015 revisión 4, ADR-005 revisión 2
  y SPEC-003 v0.1.2 fijaron la frontera normativa aceptada.
- PLAN-010 revisión 0 completó sus siete checkpoints. Los checkpoints 1–6
  entregaron contratos/templates, compiler, operaciones, runtime, proyección
  Angular y migración de paquetes/consumidores; checkpoint 7 revisó los 12
  escenarios SPEC-003, declaraciones y diff M10 completo. Tras corregir solo
  estados documentales obsoletos, la revisión integral repetida y toda la
  matriz pasaron sin hallazgos.
- M10 no activa arrays primitivos/anidados, tuples, composición, layout,
  custom collection renderers, persistencia, publicación ni APIs Stable.

### M11 — Resolución estática local de schemas — completado

- D-041 fue promovido para el slice local estático; ADR-016, ADR-005 revisión 3
  y SPEC-004 v0.1.1 fijaron la arquitectura y el comportamiento aceptados.
- PLAN-011 revisión 0 completó sus cinco checkpoints: fundamentos Internal,
  registry/decoder/resolver descriptor-safe, integración del compiler,
  19 escenarios de conformidad y revisión final completa.
- La revisión 021 corrigió una delimitación de provenance entre referencias de
  item y políticas del array; el ciclo 2 repitió la revisión y toda la matriz
  con cero hallazgos.
- M11 no activa referencias externas/dinámicas, anchors, applicators,
  composición, AST público, I/O, callbacks, publicación ni APIs Stable.

### M12 — Grupos de presentación estáticos — completado

- D-042 fue promovido para el slice estático neutral; ADR-017 revision 0 y
  SPEC-005 v0.1.1 fijaron la arquitectura y el comportamiento aceptados.
- PLAN-012 revision 1 completó contratos/defaults, inspección descriptor-safe,
  proyección Angular fija, paquetes/consumidores y revisión final repetida.
- M12 no activa D-011/D-012, agrupación anidada/item, tabs, wizards, grids,
  estado/acciones de layout, scopes generados ni container renderers custom.

### M13 — Primera publicación experimental — completado

- Review 027 cycle 2 promotes only D-034/D-040 after selecting
  `AGPL-3.0-only` or a separate commercial license.
- Ricardo Rabassó Rodríguez is the legal rights holder, operating as
  Rabassoft; the initial repository remains private pending sanitization.
- ADR-018 revision 3 is Accepted after review 028 cycle 8 closed with zero
  findings. PLAN-013 revision 4 is complete after review 029 cycle 14 closed
  with zero findings.
- Checkpoints 1–7 have accepted local, private-Git, npm identity and live
  publication evidence. Core and Angular `0.1.0` are public with byte-identical
  verified tarballs; `next` and the registry-observed `latest` alias the same
  Experimental versions.
- The release closes under interactive 2FA with no long-lived repository
  credential, private repository URL, provenance or settings mutation. D-043
  defers repository sanitization/publication, OIDC, staged approval, token
  restrictions and provenance as one future decision.

### M14 — Hojas primitivas nullable — completado y publicado

- D-009 fue promovido el 15 de julio de 2026 tras aceptar
  [review 031](../reviews/031-m14-nullable-leaves-promotion-readiness.md), cuyo
  ciclo 3 repitió ocho áreas y cerró sin hallazgos.
- El alcance se limita a una hoja primitiva existente cuyo `type` contenga
  exactamente su tipo y `null`; no habilita unions generales, containers
  nullable, `enum + null`, coerciones ni defaults.
- ADR-019 revisión 1 y ADR-005 revisión 4 fijan conjuntamente la arquitectura
  Accepted. SPEC-006 v0.1.1 fue Accepted tras review 034 ciclo 6 sin hallazgos.
  PLAN-014 revision 0 fue Approved tras review 035 ciclo 3 sin hallazgos y
  autoriza solo sus checkpoints 1–6. Versión y publicación siguen fuera.
- Los checkpoints 1–6 y PLAN-014 revisión 0 están completados tras review 041
  ciclo 2 sin hallazgos. PLAN-015 publicó y verificó el alcance como core y
  Angular `0.2.0`; review 052 cerró la release coordinada sin hallazgos.

### M15 — Plataforma de referencia multi-framework — Completed

- [Review 053](../reviews/053-d044-m15-reference-platform-promotion-readiness.md)
  ciclo 2 pasó diez áreas sin hallazgos y promovió D-044 solo para redactar y
  revisar ADR-020; no es un producto superior D-033.
- La frontera promovida comparte un catálogo privado y neutral de escenarios,
  fixtures, valores, operaciones/issues esperados y metadata explicativa, no
  runtime semantics ni una abstracción UI común a todos los frameworks.
- Cada target mantiene un shell independiente que consume solo entry points
  Public y conserva en la aplicación la propiedad de `value`/`baselineValue`,
  operaciones, persistencia y decisiones de negocio.
- La primera entrega completada incluye el catálogo compartido y el shell
  Angular. Standard/DOM, React, Vue y otros shells requieren antes una frontera
  de integración aceptada para su adapter y entregas posteriores separadas.
- La promoción separa workspace interactivo de consumidores limpios
  tarball/npm, selecciona builder oficial Angular y un smoke
  Playwright/Chromium, y mantiene fixtures/snippets bajo ownership explícito.
- ADR-020 revisión 0 fue Accepted tras review 054 ciclo 3 sin hallazgos y
  autorizó preparar/revisar PLAN-016. PLAN-016 revisión 0 superó review 055
  ciclo 5 sin hallazgos y fue aprobado explícitamente para checkpoints 1–8. La
  implementación completada no activa D-026, D-035 ni D-045.
- PLAN-016 checkpoints 1–8 están completos tras reviews 056–063 sin hallazgos.
  Catálogo, ownership Angular, UI semántica, colección, snippets build-checked
  y una única lane Chromium repetible están presentes. Aislamiento, regresiones,
  artefactos, consumidores y documentación están verificados; review 063 ciclo
  2 repitió la revisión final completa y cerró PLAN-016/M15 sin hallazgos.

### M16 — Shell de referencia Standard/DOM — completado

- [Review 075](../reviews/075-d046-m16-standard-dom-promotion-readiness.md)
  ciclo 1 pasó diez áreas con cero hallazgos y promueve D-046 únicamente para
  redactar y revisar ADR-021.
- La frontera seleccionada es una aplicación privada browser/sin framework que
  consume directamente el core Public y el catálogo neutral; no crea un
  adapter, paquete, entry point, Web Components ni contrato Public nuevos.
- El shell tendrá bootstrap, estado controlado, proyección DOM, lifecycle,
  snippets, build, tests y smoke Chromium independientes y cubrirá los seis
  escenarios actuales con UI idiomática del target.
- React, Vue, D-026, D-035, D-043, D-045, hosting, publicación y cambios de
  SPEC permanecen inactivos. ADR-021 revisión 1 quedó Accepted el 18 de julio
  tras review 090 ciclo 3 sin hallazgos y amplía la paridad privada de
  experiencia/configuración. PLAN-018 revisión 0 conserva su autoridad de
  implementación. PLAN-018 revisión 1 quedó Approved tras review 091 ciclo 3
  sin hallazgos. Los checkpoints 1–8 y D-047/M17 están completos; review final
  095 ciclo 2 repitió catorce áreas y toda la matriz sin hallazgos, cerrando
  PLAN-018 revisión 1 y M16.

### M17 — Validador JSON Schema síncrono reutilizable — completado

- [Review 082](../reviews/082-d047-m17-ajv-validator-promotion-readiness.md)
  ciclo 1 pasó diez áreas con cero hallazgos y promovió D-047 para diseño.
- La frontera selecciona un paquete workspace privado
  `@rabassoft/schema-engine-validator-ajv`, Ajv 8.20.0/Draft 2020-12, factory
  síncrona sustituible y normalización immutable al contrato core existente.
- Los shells Angular y Standard lo consumirán para que constraints soportados
  añadidos en schemas editados participen en la validación real.
- ADR-022 revisión 1 y SPEC-007 v0.1.0 están Accepted. PLAN-019 revisión 1 está
  Completed tras review 089 ciclo 2 sin hallazgos.
- El paquete privado, ambos shells, lazy Angular bootstrap, 7 tests propios,
  package smoke, builds y Chromium están verificados. Async, formats,
  referencias remotas, publicación, release y core changes permanecen fuera.

### M18 — Layout neutral avanzado — completado

- Ricard seleccionó madurar core/Angular/Standard y la portabilidad hacia
  librerías UI antes de iniciar React/Vue.
- [Review 098](../reviews/098-d011-m18-advanced-layout-promotion-readiness.md)
  ciclo 2 pasó doce áreas con cero hallazgos y promueve solo tabs estáticos,
  accordions estáticos y grid lógico estático root-only sobre el bosque de
  presentación aceptado.
- El estado de selección/expansión pertenece al target; core/runtime, scopes,
  operaciones, datos, workflow y persistencia no cambian.
- ADR-023 revisión 1 está Accepted tras review 099 ciclo 3 con cero hallazgos.
  Review 100 ciclo 4 promovió solo el seam Angular Experimental de contenedores,
  fallback nativo y un piloto opcional. ADR-024 revisión 1 está Accepted tras
  review 101 ciclo 4 con cero hallazgos y selecciona Angular Aria 22 como único
  piloto. SPEC-008 v0.1.0 está Accepted tras review 102 ciclo 5 sin hallazgos;
  PLAN-020 revisión 0 fue Approved tras review 103 ciclo 2 sin hallazgos y
  autorizó sus ocho checkpoints. Checkpoint 1 completa los contratos Public
  core, compilador y fixtures tras review 104 ciclo 3 sin hallazgos. Checkpoint
  2 completa validación manual e invariancia runtime tras review 105 ciclo 3;
  checkpoint 3 completa el SPI Angular base y la proyección nativa tras review
  106 ciclo 3; checkpoint 4 completa la proyección Standard independiente y el
  escenario compartido tras review 107 ciclo 5. La preparación local del
  checkpoint 5 pasa review 108 ciclo 3 y su resolución exacta Aria/CDK pasa
  review 109 ciclo 1. Checkpoint 6 completa el piloto aislado tras review 110
  ciclo 2. La porción local de checkpoint 7 pasa review 111 ciclo 3 y su lane
  latest-compatible completa el checkpoint tras review 112 ciclo 1. El frozen
  install y la matriz final pasan; review 113 ciclo 2 repite catorce áreas y
  las 22 filas sin hallazgos, completando checkpoint 8, PLAN-020 y M18.
- Wizards, acciones, D-012, D-018, nested/item layout, breakpoints arbitrarios,
  dependencias UI y React/Vue permanecen Deferred. Release quedó fuera de M18;
  M19 la selecciona después solo para diseño normativo bajo gates propios.

### M19 — Release coordinada Experimental 0.3 — completada

- Ricard seleccionó publicar el valor completado de M18 antes de acumular otro
  milestone funcional o framework target.
- [Review 114](../reviews/114-m19-coordinated-0-3-release-promotion-readiness.md)
  ciclo 2 pasó doce áreas sin hallazgos y promueve solo la release coordinada de
  core/base Angular `0.3.0` más el primer piloto Angular Aria `0.1.0` para
  diseño normativo.
- SPEC-008 ya fija versiones, peers, exports y contrato observable; ADR-010
  permite las líneas independientes y no requiere revisión.
- ADR-018 revisión 4 está Accepted tras review 115 ciclo 4 sin hallazgos. Admite
  exactamente los tres paquetes, publicación `next` dependency-first,
  transición `latest` dependent-first, observación del primer tag del piloto y
  recuperación immutable.
- PLAN-021 revisión 0 está Approved tras review 116 ciclo 3, que repitió
  catorce áreas y documentación de cierre sin hallazgos. Autoriza solo sus
  checkpoints locales 1–3. Checkpoint 1 completa el descriptor desigual de
  tres paquetes, tooling/evidence y modos consumidores tras review 117 ciclo 2
  sin hallazgos. Checkpoint 2 completa release notes, onboarding y checks
  documentales exactos tras review 118 ciclo 3. Checkpoint 3 completa el gate
  local, los tres candidatos dirty-tree deterministas, dry runs neutrales y las
  22 filas tras review 119 ciclo 5 sin hallazgos. Checkpoint 4 fija y sube el
  commit privado `ce3ef3d`, reconstruye limpio y selecciona los tres bytes
  idénticos tras review 120 ciclo 3. Checkpoint 5 publica/verifica core `0.3.0`
  bajo `next` tras review 122 ciclo 3; `latest` permanece `0.2.0` y base/piloto
  siguen sin publicar. Checkpoint 6 publica/verifica base `0.3.0` bajo `next`
  tras review 124 ciclo 2; ambos `latest` permanecen `0.2.0` y el piloto sigue
  ausente. Checkpoint 7 pre-publication pasa review 125 ciclo 5 y la publicación
  exacta del piloto completa checkpoint 7 tras review 126 ciclo 4. Los tres
  paquetes resuelven la línea inspeccionada bajo `next`; npm creó además
  `latest: 0.1.0` para el piloto. Checkpoint 8 lo reobserva y retiene sin
  mutación tras review 127 ciclo 2. Checkpoint 9 pre-transition pasa review 128
  ciclo 1 y la transición base completa checkpoint 9 tras review 129 ciclo 1.
  Base queda `next/latest: 0.3.0`, piloto `next/latest: 0.1.0` y core conserva
  `next: 0.3.0`, `latest: 0.2.0` en la ventana mixta prevista. Checkpoint 10
  pre-transition pasa review 130 ciclo 1 y la transición core completa
  checkpoint 10 tras review 131 ciclo 1. Core/base quedan
  `next/latest: 0.3.0`, piloto `next/latest: 0.1.0`; `latest` y unqualified
  consumers pasan. Checkpoint 11 repite finalmente workspace, artefactos,
  source, seguridad, registro, consumers y las 22 filas SPEC-008; review 132
  ciclo 1 corrige el store offline y documentación activa obsoleta; ciclo 2
  corrige la versión pnpm del borrador; ciclo 3 corrige una afirmación obsoleta
  sobre `latest`, y ciclo 4 pasa toda la revisión sin hallazgos, completando
  PLAN-021/M19.
- Repositorio público/OIDC/provenance, D-043, Stable, nuevas capacidades,
  React/Vue y Angular legacy permanecen fuera. No hay tarea de implementación
  activa ni acción externa autorizada.

### M20 — Layout estático local en objetos e items — completado

- Ricard seleccionó continuar madurando core/Angular/Standard antes de
  React/Vue mediante el slice restante de D-011 más próximo al contrato M18:
  bosques de presentación estáticos dentro de objetos anidados e items de
  colecciones homogéneas.
- [Review 133](../reviews/133-d011-m20-nested-item-layout-promotion-readiness.md)
  ciclo 3 pasó doce áreas sin hallazgos. Promueve solo secciones, tabs,
  accordions y grid lógico ya aceptados sobre los hijos directos de cada
  propietario estructural local.
- Los labels, supporting text, issues y acciones fijas de objeto/colección/item
  permanecen fuera del bosque. El layout no crea scopes, workflow, condiciones,
  operaciones, persistencia ni estado controlado.
- Cada template de item conserva una única definición estática, mientras cada
  instancia posee estado visual efímero ligado a su ID estable; el movimiento
  preserva el host y la eliminación lo destruye.
- ADR-025 revisión 0 está Accepted tras review 134 ciclo 4 sin hallazgos. Fija
  el modelo genérico con especialización de templates, bosques requeridos,
  namespaces/keys locales, IDs por instancia estable, fallback local, cache de
  textos y migración mínima del SPI Angular.
- SPEC-009 v0.1.0 está Accepted tras review 135 ciclo 6 sin hallazgos. Cierra
  gramática local, contratos genéricos, diagnósticos/fallback, identidad/estado,
  ciclo de vida, SPI, native/Aria/Standard y la matriz de conformidad M20.
- PLAN-022 revisión 0 completó sus ocho checkpoints tras reviews 137–144. La
  revisión final 144 ciclo 3 repitió la matriz congelada completa y las 27 filas
  SPEC-009 con cero hallazgos.
- M20 implementa bosques locales en core, Angular native, Standard y el piloto
  Angular Aria sin cambiar dependencias, versiones, release, Git ni estado
  externo. Los artefactos publicados conservan su contrato anterior hasta una
  release futura separadamente aprobada.
- Wizards, acciones, slots, D-012, D-018, theming general, React/Vue, Angular
  legacy, SSR/hydration y layouts responsivos continúan Deferred.

### M21 — Entrega Experimental coordinada de M20 — completado

- Ricard seleccionó la opción A de
  [review 145](../reviews/145-post-m20-milestone-selection.md): entregar M20
  antes de acumular otro milestone funcional o framework.
- [Review 146](../reviews/146-m21-coordinated-m20-release-promotion-readiness.md)
  ciclo 3 pasó catorce áreas sin hallazgos y promueve solo diseño normativo para
  core/base Angular `0.4.0` y Angular Aria `0.2.0`.
- Los peers Schema Engine previstos son core `^0.4.0` desde base y base
  `^0.4.0` desde el piloto. Angular permanece `>=22.0.6 <23.0.0`; Aria/CDK
  permanecen `>=22.0.5 <23.0.0`.
- ADR-018 revisión 5 está Accepted tras review 147 ciclo 5 sin hallazgos. Fija
  los tres paquetes ya existentes, publicación `next` dependency-first,
  transición `latest` piloto/base/core, fallos parciales y gates.
- PLAN-023 revisión 0 está Approved tras review 148 ciclo 2 sin hallazgos.
  Autoriza solo checkpoints locales 1–3; checkpoint 4, Git y toda lectura o
  mutación de registry permanecen gated.
- Checkpoint 1 queda completado tras review 149 ciclo 2: descriptor M21,
  manifests `0.4.0`/`0.4.0`/`0.2.0`, peers empaquetados, tooling y regresiones
  M19/M20 pasan sin candidato ni acción externa.
- Checkpoint 2 queda completado tras review 150 ciclo 5: las notas `0.4.0`, el
  onboarding fuente/live, la migración/compatibilidad, recuperación exacta y
  checks fail-closed pasan doce áreas sin hallazgos. No se ha seleccionado
  candidato ni cambiado lockfile, Git, npm, tags, repositorio, D-043 o estado
  externo.
- Checkpoint 3 queda completado tras review 151 ciclo 2: la matriz congelada,
  las 27 filas SPEC-009, artefactos/source/security, consumidores lower/latest,
  tres candidatos dirty-tree deterministas y dry runs neutrales pasan sin
  hallazgos. La evidencia conserva `sourceCommit: null`; no son candidatos
  seleccionados para publicar y no hubo Git, registry ni acción externa.
- Checkpoint 4 queda completado tras review 152 ciclo 3: el scope de 128
  archivos excluye `angular.json`, commit privado `07755b4` está en
  `origin/develop` y la reconstrucción limpia selecciona tres candidatos
  byte-idénticos con `sourceCommit` exacto. No hubo registry, publicación, tag
  ni cambio de settings.
- El primer intento read-only de checkpoint 5 confirma registry oficial/npm
  10.9.8 y se pausa fail-closed porque identidad, perfil, organización y acceso
  devuelven `E401`. No se consultaron paquetes/versiones/tags ni hubo mutación.
- Ricard restaura la sesión y review 153 ciclo 3 completa el preflight de
  checkpoint 5 con cero hallazgos: identidad/2FA/autoridad, settings, M19
  inmutable, ausencia M21 y core seleccionado coinciden. Publicar sigue gated.
- Ricard publica core `0.4.0`; review 154 ciclo 5 verifica bytes, firma,
  metadata, source/licencia, `next: 0.4.0`, `latest: 0.3.0` y consumidores
  exact/`next`. Base/piloto/aliases restantes no cambian.
- Review 155 ciclo 1 completa el preflight de base Angular `0.4.0`: core live,
  candidato/peers/source, ausencia, aliases, consumidores lower/latest y dry
  run neutral pasan sin hallazgos. Publicar base sigue gated.
- Ricard publica base Angular `0.4.0`; review 156 ciclo 2 verifica bytes, firma,
  metadata, peers/source/licencia, el par core/base bajo `next` y consumidores
  exact/`next` lower/latest. Ambos `latest` siguen `0.3.0`; piloto no cambia.
- Review 157 ciclo 2 completa el preflight del piloto `0.2.0`: autoridad, par
  core/base live, candidato/peer/source/exports/styles, ausencia, aliases,
  consumidores lower/latest y dry run neutral pasan sin hallazgos. Publicar el
  piloto sigue gated.
- Ricard publica piloto `0.2.0`; review 158 ciclo 2 verifica bytes, firma,
  metadata, peers/exports/source/licencia, los tres paquetes bajo `next` y las
  matrices M20 exact/`next` lower/latest. Todos los `latest` quedan sin cambios.
- Review 159 ciclo 1 completa el preflight read-only de checkpoint 8: identidad/
  autoridad, M21 exact/`next`, defaults M19, aliases/settings y matrices
  exact/`next` lower/latest pasan sin hallazgos; no hubo mutación.
- Ricard mueve solo piloto `latest` a `0.2.0`; review 160 ciclo 3 verifica el
  alias, bytes/firma/metadata y ausencia de drift. Core/base `latest` siguen
  `0.3.0`; la ventana mixta no aporta evidencia default coordinada.
- Review 161 ciclo 1 corrige una expresión obsoleta demasiado amplia de
  ROADMAP; ciclo 2 corrige el formato del acta, ciclo 3 corrige un marcador
  documental, ciclo 4 estabiliza el segundo marcador y ciclo 5 repite el
  preflight read-only completo de checkpoint 9 sin hallazgos ni mutación.
- Ricard mueve solo base Angular `latest` a `0.4.0`; review 162 ciclo 2
  verifica el alias, bytes/firma/contrato y ausencia de drift. Base/piloto son
  M21 bajo `latest`; core `latest` sigue `0.3.0`, por lo que no existe evidencia
  default coordinada.
- Antes de completar el preflight separado de checkpoint 10, la primera
  observación encuentra core `latest: 0.4.0`; no se revierte ni se muta nada
  más. Review 163 ciclo 3 verifica core/base `next/latest: 0.4.0`, piloto
  `next/latest: 0.2.0` y las ocho matrices exact/`next`/`latest`/unqualified sin
  hallazgos.
- Checkpoint 11 y PLAN-023 revisión 0 quedan completados tras review 164 ciclo 3. La revisión final repite identidad/autoridad npm, bytes y contratos
  públicos, M19 inmutable, matriz local, 27 filas SPEC-009, regresión M18, los
  ocho consumidores registrales y toda la documentación con cero hallazgos.
  M21 queda Public + Experimental + Active sin autorizar otra acción externa.

### M22 — Repositorio público y preparación de releases seguras — completado

- Ricard seleccionó D-043 como siguiente milestone el 21 de julio de 2026.
- [Review 165](../reviews/165-d043-m22-repository-publication-promotion-readiness.md)
  ciclo 2 promueve únicamente diseño normativo y rechaza publicar el repositorio
  actual tal cual.
- La auditoría inicial observa 62 commits alcanzables con una sola identidad,
  ningún secreto por heurística y una ruta local histórica; los 235 documentos
  `.ai-docs`, ramas, políticas y settings requieren clasificación y saneamiento
  fail-closed.
- Ricard seleccionó conservar el historial tras saneamiento y publicar
  `.ai-docs` solo después de su clasificación/saneamiento completos.
- ADR-026 revision 0 y ADR-018 revisión 6 están Accepted tras review 166 ciclo 3
  sin hallazgos. Autorizan preparar/revisar PLAN-024, no implementación,
  reescritura, workflow, cambio de visibilidad/settings, metadata, release,
  commit ni push.
- PLAN-024 revisión 0 está Approved tras review 167 ciclo 3 sin hallazgos. Solo
  autorizó checkpoint 1 local.
- Checkpoint 1 quedó completado tras review 168 ciclo 3 sin hallazgos no
  resueltos: políticas públicas, guardas del árbol/historial/documentación y
  preparación npm fail-closed pasan en sus modos esperados. El historial actual
  conserva exactamente la ruta local histórica ya clasificada.
- Checkpoint 2 quedó completado tras review 169 ciclo 3: herramientas oficiales
  verificadas, fixtures redactados/deterministas y workflows con SHA completo,
  mínimo privilegio y publicación fail-closed pasan sin hallazgos pendientes.
- Checkpoint 3 publicó el baseline privado `300eb78`; review 170 ciclo 1 detectó
  que un checkout limpio necesitaba build antes de lint. El commit correctivo
  normal `a594f73` quedó en private `develop`; ciclo 2 verificó ese hash remoto
  exacto desde un worktree detached limpio y pasó la matriz completa sin
  hallazgos. `main`, visibilidad y settings permanecen sin cambios.
- Checkpoint 4 quedó completado tras review 171 ciclo 1: el mirror privado
  owner-only congeló refs y 2.778 objetos; las nueve capas de secretos, rutas,
  identidad, artefactos, binarios, derechos, contenido e inventario pasaron sin
  hallazgos pendientes. Solo permanece la ruta histórica ya clasificada que
  checkpoint 5 deberá reemplazar localmente si se autoriza.
- Checkpoint 5 quedó completado tras review 172 ciclo 3: dos mirrors producen
  la misma reescritura/mapa de 65 commits y el mismo commit de evidencia; solo
  cambia la ruta clasificada, el historial saneado y la matriz completa pasan
  sin hallazgos y el remoto continúa intacto.
- Checkpoint 6 ejecutó el bundle privado verificado, reemplazo atómico con
  leases exactos y adopción local sobre `1431e45`; reviews 173 ciclos 1–2
  corrigieron frases activas obsoletas y el ciclo 3 repitió el clon remoto,
  saneamiento y matriz completa sin hallazgos. El ciclo 4 verifica el commit de
  cierre/fast-forward atómico autorizado y completa el checkpoint.
- Checkpoint 7 ejecutó solo la transición autorizada a visibilidad pública tras
  publicar la corrección de review 174. El acceso Git/HTTP anónimo, las refs
  exactas, el linaje saneado, las políticas, npm sin cambios y la matriz completa
  desde un clon público pasan review 175 ciclo 4 sin hallazgos. El cierre
  `4b729df` expuso solo un timeout de stress en ambos CI; la corrección dirigida
  `329d1a4` conserva profundidad/aserciones y pasa ambos CI. Review 175 ciclo 6
  repite refs anónimas, scans, políticas y documentación sin hallazgos, completa
  checkpoint 7 y mantiene todos los settings en checkpoint 8.
- Checkpoint 8 aplicó por grupos independientes el ruleset sin bypass, permisos
  Actions mínimos, allowlist con SHA completo, entorno `npm-publish`, reporte
  privado y topología merge/squash. Review 176 ciclo 7 verifica el boundary
  completo sin hallazgos. PR #1 y ambos CI publican la evidencia en
  `develop@59f7122`; queda cerrar este estado y promover/reconciliar mediante
  PRs protegidas antes de completar el checkpoint.
- Review 176 ciclos 10–11 verifica el cierre protegido, promoción por merge
  commit a `main@bed5dfd`, reconciliación en `develop@c9b60f9`, árboles idénticos
  y todos los CI correctos. Checkpoint 8 queda completo; checkpoint 9 no ha
  empezado y exige autorización independiente.
- Checkpoint 9 repite desde un clon anónimo todos los scans, mapa/historial,
  acceso público, controles GitHub, aislamiento npm y la matriz completa.
  Review 177 ciclo 1 corrige el onboarding privado obsoleto y la resolución de
  parches Angular publicados de forma escalonada; ciclo 2 corrige la invocación
  final y el selector E2E posicional; ciclo 3 repite la revisión completa sin
  hallazgos. PR #9 publica el registro en `develop@049160e8`, PR #10 lo
  promueve a `main@7f22dbd` y PR #11 reconcilia `main` en
  `develop@d4d44d4`; los seis CI requeridos/post-merge pasan, ambos árboles son
  idénticos y `main` es ancestro de `develop`. PLAN-024/M22 queda
  canónicamente completado.

### M23 — Publicación trusted stage-only con provenance — completado

- Review 178 ciclo 2 pasa sin hallazgos y Ricard selecciona opción A.
- ADR-026 revisión 1 y ADR-018 revisión 7 quedan Accepted tras review 179 ciclo
  2 pasar dieciséis áreas sin hallazgos.
- La frontera selecciona solo core/base `0.4.1` y piloto `0.2.1`, metadata
  pública exacta, peer floors `^0.4.0`, trusted publisher stage-only,
  aprobaciones 2FA por paquete, provenance automática y transición `latest`
  piloto/base/core.
- PLAN-025 revisión 0 quedó Approved tras review 180 ciclo 2 sin hallazgos.
  Checkpoint 1 completa descriptor y tooling fail-closed tras review 181 ciclo
  2 sin hallazgos. Checkpoint 2 completa manifests, onboarding y workflow
  stage-only tras review 182 ciclo 2 sin hallazgos. Checkpoint 3 completa la
  matriz local, candidatos deterministas metadata-only, source rebuilds,
  consumidores y auditoría tras review 183 ciclo 2 sin hallazgos.
- Checkpoint 4 entrega el alcance mediante PR protegida #13, pasa CI requerida
  y post-merge, y reconstruye dos veces desde `develop@39a0d60` tras review 184
  ciclo 1 sin hallazgos. Los candidatos son byte-idénticos a checkpoint 3 y
  registran ese `sourceCommit` limpio.
- `main`, npm, staging, aprobaciones, aliases y restricciones de tokens
  permanecen inactivos. Checkpoint 5 promueve mediante PR #15/merge commit a
  `main@4bcb6ea`, reconcilia mediante PR #17 a `develop@6d00ed0` y selecciona
  candidatos byte-idénticos tras review 185 ciclo 4 sin hallazgos.
- Checkpoint 6 completa las observaciones públicas y autenticadas sin mutación.
  Review 186 ciclo 3 corrige y valida la matriz histórica acumulativa; ciclo 5
  confirma las tres listas trust vacías y repite el boundary completo sin
  hallazgos.
- Checkpoint 7 configura y post-observa las relaciones stage-only de core y
  base Angular y Angular Aria por separado. Review 187 ciclo 1 repite las siete
  áreas sin hallazgos; los tres stages y las versiones M23 siguen ausentes.
- Review 188 ciclo 2 completa el gate read-only previo a checkpoint 8 sin
  hallazgos; source, workflow, entorno, trust, candidatos y registro son
  exactos. Run `30304490264` pasa verify/stage, pero review 189 ciclo 1 bloquea
  checkpoint 8: los TAR son exactos y los `.tgz` difieren por gzip macOS/Linux.
- Ricard selecciona conservar identidad `.tgz` exacta. Review 190 ciclo 3
  valida sin hallazgos la normalización gzip pura JavaScript, determinista e
  independiente de plataforma. La corrección conserva los TAR protegidos
  exactos y `fflate@0.8.3` MIT queda fijada solo como herramienta de desarrollo,
  no empaquetada. Entrega protegida, reselección, rechazo de los tres stages y
  nuevo staging permanecen separados.
- PR #18 entrega la corrección a `develop@5e60796`; CI requerida y post-merge
  pasan. Review 191 ciclo 2 valida dos generaciones limpias byte-idénticas,
  evidencia con `sourceCommit` exacto, dry-runs neutrales, Corresponding Source
  de los tres paquetes y seguridad sin hallazgos. Promoción a `main`, selección
  publicable y rechazo de stages permanecen separados.
- PR #19 entrega esa evidencia a `develop@e99193b`; CI requerida y post-merge
  pasan. Review 192 ciclo 6 verifica refs, protección, payload y límites sin
  hallazgos. Su evidencia documental debe entregarse primero a `develop` y
  reobservarse el nuevo SHA; la promoción protegida a `main` requiere después
  una decisión separada.
- PR #20 entrega review 192 a `develop@84d72f9`; CI requerida y post-merge
  pasan. Review 193 ciclo 2 reconcilia el estado durable: tras entregar esta
  evidencia y reobservar el SHA exacto, la promoción a `main` es la siguiente
  decisión separada.
- PR #21 entrega review 193 como `develop@ed1cd2d`; PR #22 promueve mediante
  merge commit a `main@028a98c` y PR #23 reconcilia a `develop@0933924`. Las
  cuatro CI requerida/post-merge pasan. Review 194 ciclo 3 reproduce dos veces
  los bytes corregidos desde el `main` exacto y los selecciona sin hallazgos.
  Ricard autoriza por separado y completa el rechazo de los tres stages
  obsoletos. Las versiones M23 siguen ausentes y los aliases no cambian.
- Review 195 ciclo 2 repite el gate read-only completo de checkpoint 8 tras los
  rechazos. Source, workflow, entorno, trust, candidatos reproducidos, registro
  y policy pasan sin hallazgos; el dispatch exacto sigue separado.
- Ricard autoriza el dispatch exacto del run `30377052519` sobre
  `main@028a98c`. `verify-release` pasa en 5m04s y el job `stage` queda
  `waiting` ante la aprobación separada del entorno `npm-publish`; aún no existe
  ningún replacement stage.
- Ricard aprueba por separado el entorno. El run completa `stage` en 1m58s y
  review 196 ciclo 1 verifica los tres downloads byte-idénticos a los candidatos
  seleccionados, source/licencias/seguridad y registro sin hallazgos. Checkpoint
  8 queda completo.
- Ricard aprueba por separado solo el stage core. Review 197 ciclo 2 verifica
  core `0.4.1` público exacto bajo `next`, firma, provenance desde
  `main@028a98c`, source y consumidores sin hallazgos. `latest` permanece
  `0.4.0`.
- Tras restaurar la sesión npm y completar el 2FA por operación, Ricard aprueba
  por separado solo el stage base. Review 198 ciclo 1 verifica base `0.4.1`
  pública exacta bajo `next`, peer core `^0.4.0`, firma, provenance, source y
  consumidores exact/`next` en Angular 22.0.6/22.0.7 sin hallazgos. `latest`
  permanece `0.4.0`.
- Ricard aprueba por separado solo el stage piloto. Review 199 ciclo 1 corrige
  la invocación M23 y deriva transitoria `@emnapi/*` del arnés efímero; ciclo 2
  verifica piloto `0.2.1` público exacto bajo `next`, exports/styles, peers,
  firma, provenance y los cuatro consumidores native/piloto exact/`next` sin
  hallazgos. Los tres `latest` permanecen en M21.
- Ricard autoriza por separado el preflight read-only de checkpoint 12. Review
  200 ciclo 1 verifica identidad, bytes, firmas/provenance, aliases, contrato,
  consumidores aplicables y recuperación sin hallazgos ni mutación. Solo el
  comando exacto de `latest` piloto permanece gated.
- Ricard autoriza solo el `latest` piloto. La observación previa al comando ya
  encuentra `latest: 0.2.1`, por lo que no se repite la mutación. Review 201
  ciclos 1–2 corrige cinco afirmaciones documentales/políticas y de estado;
  ciclo 3 verifica el tarball exacto y el estado mixto previsto: piloto
  `latest: 0.2.1`, core/base `latest: 0.4.0`.
- Ricard ejecuta solo el `latest` base Angular autorizado. Review 202 ciclos
  1–2 corrige dos textos obsoletos y ciclo 3 revisa base
  `next/latest: 0.4.1`, piloto `next/latest: 0.2.1`, core
  `next: 0.4.1`/`latest: 0.4.0` y el tarball base byte-idéntico al candidato
  seleccionado sin hallazgos.
- Ricard ejecuta solo el `latest` core autorizado. Review 203 ciclos 1–2 corrige
  cuatro textos obsoletos y ciclo 3 revisa core/base `next/latest: 0.4.1`,
  piloto `next/latest: 0.2.1`, core byte-idéntico, firmas/attestations y ocho
  invocaciones exact/`next`/`latest`/unqualified lower/current native/piloto sin
  hallazgos.
- Ricard autoriza solo el preflight read-only de checkpoint 15. Review 204
  ciclo 1 detecta y corrige el gate obsoleto de este ROADMAP; ciclo 2 corrige
  formato y ciclo 3 verifica identidad, 2FA, cero tokens, acceso público,
  trusted publishers stage-only, política actual y aliases sin mutación ni
  hallazgos.
- Ricard ejecuta solo `mfa=publish` para core. Review 205 ciclo 1 verifica la
  política estricta del core, trusted publisher, acceso público, cero tokens y
  aliases sin drift; base y piloto conservan la política anterior.
- Ricard ejecuta solo `mfa=publish` para base Angular. Review 206 ciclo 1 corrige
  el recuento documental obsoleto de STATUS y ciclo 2 verifica las políticas
  estrictas core/base, trusted publishers, acceso, cero tokens y aliases sin
  drift; el piloto conserva la política anterior.
- Ricard ejecuta solo `mfa=publish` para Angular Aria. Review 207 ciclo 1
  verifica las tres políticas estrictas, trusted publishers, acceso, cero
  tokens y aliases sin drift; checkpoint 15 queda completo.
- Review 208 ciclo 1 corrige cuatro hallazgos finales de reproducibilidad,
  verificación histórica, auditoría y política de historial. El ciclo 2 corrige
  el último wording Approved en presente; ciclo 3 elimina la reproducción de
  una ruta local rechazada por la policy; ciclo 4 repite la revisión completa
  y pasa sin hallazgos: PLAN-025 revisión 0 y M23 quedan completados.

### Orden de dependencias a más largo plazo

### M24 — Formatos semánticos string — completado

- D-037 queda promovida únicamente para `email`, `date` y `date-time` tras
  review 209 ciclo 1 sin hallazgos.
- ADR-027 revision 0, ADR-005 revision 5 y ADR-022 revision 2 están Accepted;
  SPEC-010 v0.1.0 está Accepted y PLAN-026 revision 0 Completed.
- El incremento normaliza presentación neutral, activa assertion determinista
  en el validador oficial y proyecta Angular/Standard sin cambiar estado
  controlado, versiones ni publicación.
- Todos los demás formatos y capacidades diferidas permanecen inactivos.
- Review 217 ciclo 4 repitió instalación congelada, documentación, lint, tipos,
  705 pruebas, builds, paquetes/fuentes, políticas/seguridad, 550 límites y
  ambos suites Chromium sin hallazgos; M24 queda completado sin release.

### M25 — `const` primitivo y presentación fija — completado

- Ricard selecciona D-036 como siguiente capacidad funcional.
- Review 218 ciclo 1 delimita el slice primitivo y Ricard acepta presentación
  fija estática más rechazo temprano de contradicción `const`/string-`enum`.
- ADR-028 revision 0, ADR-005 revision 6 y ADR-022 revision 3 quedan Accepted
  tras review 219 ciclo 2 sin hallazgos.
- SPEC-011 v0.1.0 queda Accepted tras corregir ocho hallazgos y repetir en
  review 220 ciclo 4 sus diecisiete áreas y la reconciliación de estado sin
  hallazgos.
- PLAN-027 revision 1 queda Completed. Su corrección operativa limita la red a
  artefactos fijados por el lockfile y conserva cero drift como gate.
- Review 234 ciclo 3 repite instalación congelada, documentación, lint, tipos,
  744 pruebas, builds, paquetes/fuentes, políticas/seguridad, 572 límites y
  ambas suites Chromium sin hallazgos. M25 queda completado sin release.

El gate posterior de M25 seleccionó D-003 como M26 mediante review 235. Las
acciones Git/release externas y las demás capacidades continuaron separadas.

### M26 — Validación asíncrona controlada — completado

- Review 235 ciclo 1 compara D-003 con defaults explícitos, localización
  avanzada, nuevas políticas de errores, composición, definiciones dinámicas y
  un segundo framework.
- D-003 queda promovida para el slice acotado de puerto asíncrono suministrado
  por la aplicación, composición de issues y lifecycle pending/cancel/stale.
- No se activan Ajv `$async`, carga remota de schemas, HTTP, debounce propiedad
  del runtime, versión ni release.
- ADR-029 revision 0 queda Accepted tras corregir cuatro hallazgos y repetir
  catorce áreas en review 236 ciclo 2 sin hallazgos. Core posee orchestration,
  generations y snapshot state; la integración posee effects y transporte.
- SPEC-012 v0.1.0 queda Accepted tras corregir cuatro hallazgos y repetir
  dieciocho áreas en review 237 ciclo 2 sin hallazgos.
- PLAN-028 revision 0 queda Approved tras corregir cuatro hallazgos y repetir
  dieciocho áreas en review 238 ciclo 2 sin hallazgos.
- Checkpoint 1 queda completado tras corregir la representación TypeScript del
  `undefined` propio y repetir nueve áreas en review 239 ciclo 2 sin hallazgos.
- Checkpoint 2 queda completado tras corregir la doble lectura hostil de `then`
  y la retención tras completion; review 240 ciclo 2 repite doce áreas sin
  hallazgos.
- Checkpoint 3 queda completado tras corregir la copia profunda de parámetros,
  la validez unscoped, los traps hostiles y el aislamiento de la normalización
  síncrona, además del estado documental obsoleto; review 241 ciclo 2 repite
  quince áreas y las 516 pruebas core sin hallazgos.
- Checkpoint 4 queda completado tras review 242 ciclo 2: forwarding, Signal,
  retry, recreación/destrucción, 131 pruebas Angular y dos consumidores pasan
  sin hallazgos de código; el deadlock esbuild del host Codex queda aislado de
  un build de operador correcto.
- Checkpoint 5 queda completado tras review 243 ciclo 5: escenario compartido,
  efectos deterministas independientes, bloqueo/cancelación/stale/fallo/retry,
  52+27+60 pruebas, 593 límites y Chromium 11+9 pasan sin hallazgos.
- Checkpoint 6 y PLAN-028 revision 0 quedan completados tras review 244 ciclo 2.
  La pasada final restaura el grafo congelado sin drift y repite formato,
  documentación, lint, tipos/builds, 803 pruebas, paquetes/fuentes,
  tooling/políticas/seguridad, ocho snippets, 593 límites, Chromium 11+9 y
  diff hygiene sin hallazgos.
- Las versiones y artefactos publicados M23 permanecen sin cambios. Los avisos
  de tamaño inicial/CommonJS de Ajv en Angular y chunk de Vite en Standard son
  observaciones de optimización no bloqueantes.

1. **Immediate gate:** evaluar el registro Deferred restante y seleccionar la
   siguiente capacidad funcional acotada antes de preparar otra ADR/SPEC/plan.
2. **External gates:** commit, push, versión, release, publicación y otras
   acciones externas siguen separados.

Las demás entradas diferidas continúan condicionadas a demanda. M26 no activa
Ajv `$async`, transporte HTTP propiedad del runtime, definiciones dinámicas,
plugins, persistencia, productos ni trabajo comercial.

### M27 — Confirmación parcial del baseline por scope — completado

- Review 245 ciclo 1 selecciona D-038 frente a defaults, visibilidad adicional,
  composición, batches y trabajo multi-framework amplio.
- El slice se limita a diseñar una utilidad pura neutral que construya un
  baseline candidato para targets válidos de un `FormScope`; la aplicación
  conserva persistencia y aplicación explícita mediante estado externo.
- No se activan mutación del runtime, autosave, HTTP, submit, transacciones,
  scopes declarativos, defaults, versión ni release.

1. **Architecture gate completed:** ADR-030 revision 0 cerró
   firma/frontera, ausencia, solapamientos, colecciones estables, sharing y
   diagnósticos; superó review 246 ciclo 2 con cero hallazgos y está Accepted.
2. **Contract and implementation gates completed:** SPEC-013 v0.1.1 resolvió
   C-001 y superó review 250 ciclo 1 con cero hallazgos. PLAN-029 revision 1
   superó review 251 ciclo 1 con cero hallazgos y quedó Completed tras review
   final 257 ciclo 2. Sus seis checkpoints, el helper Public, conformance de
   paquete y evidencia independiente Angular/Standard pasan la matriz completa
   con cero hallazgos.

### M28 — Composición estática de objetos con `allOf` — completado

- Review 258 ciclos 1–2 compara los candidatos restantes, corrige cuatro
  resúmenes obsoletos de M27 y recomienda únicamente un slice estático de
  D-007. Ricard acepta esa selección el 3 de agosto de 2026.
- La frontera admite solo una definición object derivable estáticamente a
  partir de contribuciones `allOf`; alternativas, condicionales, composición
  primitiva/array, `$ref` siblings, recursos externos/dinámicos y un AST público
  permanecen Deferred.
- ADR-031 revision 0 está Accepted. Fija contribuciones con propiedades
  disjuntas, unión de `required`, reducción no ambigua de textos, una única UI
  Schema de use site, schema original para el validator y cero símbolos Public
  nuevos. Review 259 ciclo 5 repite sus catorce áreas con cero hallazgos y
  Ricard la acepta formalmente el 3 de agosto de 2026.

1. **Architecture gate completed:** ADR-031 revision 0 está Accepted y autoriza
   únicamente preparar y revisar ADR-005 revision 7.
2. **Normative-policy gate completed:** ADR-005 revision 7 Accepted cierra
   catálogos, diagnostics/provenance, orden y stopping; review 260 ciclo 5 pasa
   once áreas sin hallazgos.
3. **Contract gate completed:** SPEC-014 v0.1.0 Accepted cierra el contrato y
   sus 21 filas de conformance/evidencia; review 261 ciclo 5 pasa catorce áreas
   sin hallazgos.
4. **Plan gate completed:** PLAN-030 revision 0 Approved distribuye las 21 filas
   en seis checkpoints ordenados tras review 262 ciclo 2 sin hallazgos.
5. **Checkpoint 1 completed:** clasificación wrapper, exterior descriptor-safe,
   ubicaciones, precedencia `$ref`/`allOf` y stopping pasan review 263 ciclo 4
   con cero hallazgos y 587 tests core.
6. **Checkpoints 2–3 completed:** reducción ordenada, referencias,
   required/textos, provenance, ciclos, colecciones, UI, validator original y
   filas core 1–19 pasan reviews 264–265 ciclo 3 con 612 tests core.
7. **Checkpoint 4 completed:** declaraciones/exports, paquete, consumidor
   limpio, reconstrucción source y grafo exactos pasan review 266 ciclo 1 y la
   fila 20 sin hallazgos.
8. **Checkpoint 5 completed:** un escenario compartido y sus proyecciones
   independientes Angular/Standard pasan review 267 ciclo 3 y la fila 21 sin
   hallazgos.
9. **Checkpoint 6 and milestone completed:** review 268 ciclo 2 repite la
   matriz congelada completa, las 21 filas y la reconciliación documental con
   cero hallazgos. Dependencia, versión, release, publicación y Git permanecen
   inactivos y separados.

### M29 — Candidato explícito de defaults del schema — completado

- Review 269 ciclo 1 compara las direcciones post-M28 con cero hallazgos y
  recomienda D-039 si la prioridad es funcionalidad core. Ricard selecciona
  esa dirección el 3 de agosto de 2026.
- El slice propuesto se limita a una utilidad core pura y activada por la
  aplicación que deriva un candidato para defaults de hojas primitivas bajo
  árboles object, incluidas referencias locales y composición M28.
- La aplicación conserva la aceptación, value, baseline y validación. Arrays,
  container defaults, factories, mutación implícita y el resto de D-039
  permanecen Deferred.

1. **Architecture gate completed:** ADR-032 revision 0 cierra helper puro,
   raw-schema/Internal cursor, hojas primitivas, presencia, materialización,
   atomicidad y exclusión de arrays. Review 270 ciclo 2 repite catorce áreas con
   cero hallazgos y la ADR queda Accepted.
2. **Contract gate completed:** SPEC-015 v0.1.0 cierra firma/resultado,
   pipeline, defaults, presencia, diagnósticos, materialización, sharing,
   paquetes y 21 filas de conformidad. Review 271 ciclo 1 pasa catorce áreas
   con cero hallazgos y la SPEC queda Accepted.
3. **Plan gate completed:** PLAN-031 revision 0 distribuye las 21 filas entre
   seis checkpoints. Review 272 corrige una duplicidad de ownership en ciclo 1
   y ciclo 2 pasa diez áreas con cero hallazgos; el plan queda Approved.
4. **Checkpoint 1 completed:** helper/export Public, roots, dialecto y defaults
   primitivos directos pasan review 273 ciclo 2 con cero hallazgos; core queda
   en 38 ficheros/624 tests.
5. **Checkpoint 2 completed:** presencia nested, materialización selectiva y
   reconstrucción inmutable pasan review 274 ciclo 2 y las filas 12–16/18 con
   cero hallazgos; core queda en 39 ficheros/634 tests.
6. **Checkpoint 3 completed:** referencias locales, composición object
   disjunta, barreras array y orden schema-before-data pasan review 275 ciclo 2
   y las filas 8–11/17/19 con cero hallazgos; core queda en 40 ficheros/641
   tests.
7. **Checkpoint 4 completed:** declaraciones, export exacto, paquete,
   consumidor limpio y reconstrucción source pasan review 276 ciclo 1 y la
   fila 20 con cero hallazgos.
8. **Checkpoint 5 completed:** escenario compartido y estado/candidate
   independiente Angular/Standard pasan review 277 ciclo 2 y la fila 21 con
   cero hallazgos; Chromium queda en 14+12 tests.
9. **Checkpoint 6 and milestone completed:** review 278 ciclo 2 repite la
   matriz congelada completa, las 21 filas y la reconciliación documental con
   cero hallazgos. Dependencia, versión, release, publicación y Git permanecen
   inactivos y separados.

### M30 — Estado condicional controlado de campos — completado

- Ricard selecciona el 3 de agosto de 2026 el incremento D-018 recomendado.
  Review 279 ciclo 2 pasa doce áreas sin hallazgos y promueve únicamente el
  diseño de visibilidad y estado enabled para campos primitivos ordinarios.
- El slice propuesto usa como máximo un predicado de igualdad por efecto sobre
  otro path primitivo ordinario y el `value` controlado. Ausencia o rama
  bloqueada no coincide; no existe callback, lenguaje general ni grafo de
  dependencias.
- Hidden/disabled no modifica value, baseline, dirty, validación, issues,
  scopes ni layout. Los targets retienen el host, pero core conserva la última
  barrera de interacción.
- Templates/items de colección, objetos/arrays, contenedores de presentación,
  composición booleana, required/computed/default dinámico, validación
  condicional, versiones, release, publicación y Git permanecen inactivos.

1. **Promotion gate completed:** review 279 ciclo 2 pasa consumidor,
   prerrequisitos, ownership, runtime/layout, colecciones, validación,
   compatibilidad y exclusiones con cero hallazgos; reserva ADR-033 solo para
   arquitectura. El snapshot compartido puede añadir defaults true para items
   sin admitir condiciones de template.
2. **Architecture gate completed:** ADR-033 revision 0 cierra gramática,
   normalización, evaluación lineal, snapshots, acciones, targets, colecciones
   y migración. Review 280 ciclo 1 corrige tres ambigüedades; ciclo 2 pasa doce
   áreas sin hallazgos y la ADR queda Accepted.
3. **Contract gate completed:** SPEC-016 v0.1.1 cierra contratos Public,
   compilación, definiciones manuales, evaluación controlada, snapshots,
   acciones, proyección y 24 filas. Review 281 corrige siete defectos en los
   ciclos 1–2; el ciclo 3 pasa diecisiete áreas y las 24 filas sin hallazgos.
   Review 283 ciclo 1 resuelve C-002 y repite el contrato completo sin
   hallazgos.
4. **Plan gate completed:** PLAN-032 revision 1 distribuye las 24 filas entre
   compilador, definiciones manuales, runtime, Angular, Standard/escenario,
   paquetes y cierre. Review 284 ciclo 1 pasa doce áreas, el acuerdo de
   ejecución autónoma y ownership exacto sin hallazgos; checkpoints 1–7 quedan
   autorizados en orden.
5. **Checkpoints 1–6 completed:** reviews 285–290 ciclo 2 completan compilador,
   definiciones manuales, runtime, Angular, escenario/proyección Standard y la
   frontera de paquetes/consumidores para las 24 filas sin hallazgos.
6. **Checkpoint 7 and milestone completed:** review 291 ciclo 1 repite el
   grafo congelado, matriz completa, 24 filas, ambos Chromium y reconciliación
   documental sin hallazgos. PLAN-032 revision 1 y M30 quedan Completed; la
   siguiente capacidad requiere una nueva selección/promoción.

### M31 — Campo atómico de array enum-string — completado

- Ricard selecciona el 3 de agosto de 2026 un nuevo slice estrecho de D-006.
  Review 292 ciclo 3 pasa catorce áreas sin hallazgos y promueve únicamente su
  diseño arquitectónico.
- La frontera exige un array ordinario con `uniqueItems: true`, items string y
  enum cerrado, tratado como un único campo controlado. El valor neutral sigue
  siendo un array JSON ordenado; la UI no puede ordenarlo o canonicalizarlo
  silenciosamente.
- Ausencia, `[]`, array compatible ordenado y valor incompatible permanecen
  distintos. La aplicación conserva `value`, `baselineValue`, aceptación y
  persistencia; la validación sigue siendo reemplazable.
- No se activan identidad estable, operaciones incrementales de colección,
  arrays libres/numéricos/nullable/nested, templates, otros keywords, targets
  adicionales, dependencias, versión, release, publicación ni Git.

1. **Promotion gate completed:** review 292 ciclo 3 repite consumidor,
   compatibilidad normativa, ownership, presencia/orden, runtime, validación,
   targets, accesibilidad, migración y exclusiones con cero hallazgos.
2. **Architecture gate completed:** ADR-034 revision 0 cierra definición
   atómica, orden/inserción, vacío/ausencia, operaciones, dirty, validación,
   M30, textos y targets. Review 293 ciclo 3 repite doce áreas tras cinco
   correcciones y pasa sin hallazgos.
3. **Normative-policy gate completed:** ADR-005 revision 8 cierra clasificación
   M10/M31, catálogos, `uniqueItems`, enum, UI, orden y branch stopping. Review
   294 ciclo 2 repite diez áreas tras cinco correcciones y pasa sin hallazgos.
4. **Contract gate completed:** SPEC-017 v0.1.0 cierra contratos Public,
   compiler/runtime, operaciones, dirty, validación, textos, targets, packages
   y 26 filas. Review 295 ciclo 2 repite nueve áreas y toda la matriz tras seis
   correcciones, sin hallazgos.
5. **Plan gate completed:** PLAN-033 revision 0 distribuye las 26 filas entre
   siete checkpoints ordenados. Review 296 ciclo 2 repite siete áreas tras una
   corrección, sin hallazgos; checkpoints 1–7 quedan autorizados en orden.
6. **Checkpoints 1–6 completed:** reviews 297–302 completan compiler,
   definiciones manuales/operaciones, runtime, Angular, escenario/proyección
   Standard y packages/consumidores tras revisiones repetidas sin hallazgos.
7. **Checkpoint 7 and milestone completed:** review 303 ciclo 2 repite el
   grafo congelado, matriz completa, las 26 filas y ambos Chromium en secuencia
   tras corregir una interferencia de ejecución paralela. PLAN-033 revision 0
   y M31 quedan Completed; la siguiente capacidad requiere una nueva
   selección/promoción. Dependencias, versiones, release, publicación y Git
   permanecen separados.

### M32 — Condiciones compuestas declarativas — completado

- Ricard selecciona el 3 de agosto de 2026 continuar madurando funcionalidad
  neutral antes de React: M32 condiciones compuestas, después M33 alternativas
  de objeto discriminadas, M34 wizard declarativo y finalmente el primer
  adapter React. En ese gate solo M32 quedó promovido; los gates posteriores
  completaron M33/M34 y React conserva su gate propio.
- Review 304 ciclo 2 pasa catorce áreas sin hallazgos. Promueve únicamente un
  predicado M30 existente o un grupo plano no vacío con exactamente `all` o
  `any` para `visible`/`enabled` en campos primitivos ordinarios.
- Se conservan los snapshots booleanos, estado controlado, evaluación lineal,
  seguridad de acciones y proyección neutral. No se activan expresiones
  recursivas, dependency graph, condiciones de colecciones/M31, required/
  computed/default dinámico, `oneOf`, wizard, React ni release.

1. **Promotion gate completed:** review 304 ciclo 2 revisa autoridad, valor,
   gramática acotada, ownership, evaluación, targets, colecciones/M31,
   validación/operaciones, diagnósticos, migración, dependencias, secuencia
   futura y siguiente gate con cero hallazgos.
2. **Architecture gate completed:** ADR-035 revision 0 cierra formas raw/
   normalizada, descriptor safety, diagnostics, evaluación completa lineal,
   compatibilidad Public Experimental, targets y matriz mínima. Review 305
   ciclo 1 corrige seis ambigüedades; ciclo 2 pasa doce áreas sin hallazgos y
   la ADR queda Accepted.
3. **Contract gate completed:** SPEC-018 v0.1.0 cierra declaraciones, gramática
   raw/manual, normalización, diagnósticos, evaluación, invariantes, targets,
   paquetes/migración y 22 filas. Review 306 ciclo 1 corrige siete defectos;
   ciclo 2 pasa quince áreas y todas las filas sin hallazgos.
4. **Plan gate completed:** PLAN-034 revision 0 distribuye las 22 filas una
   sola vez entre seis checkpoints buildable. Review 307 corrige una carencia
   de evidencia completa para la compatibilidad M30 y cinco ficheros sin
   formato; ciclo 3 repite doce áreas y todas las filas sin hallazgos. El plan
   queda Approved para ejecución autónoma en orden.
5. **Implementation sequence opened:** checkpoint 1 inició los tipos Public,
   compilador completo y compatibilidad integral de predicados M30.
6. **Checkpoint 1 completed:** review 308 ciclo 2 repite doce áreas y las filas
   1–9 sin hallazgos tras cuatro correcciones. Los cuatro tipos Public, la
   gramática/normalización/diagnósticos/linking completos y la compatibilidad
   M30 pasan 47/784 core y el build/typecheck completo del workspace.
7. **Checkpoint 2 completed:** review 309 ciclo 2 repite doce áreas y las filas
   10–17 sin hallazgos tras corregir la retención runtime de descriptores no
   enumerables. Definiciones manuales, evaluación all/any completa, schedule,
   sharing, focus/actions e invariantes pasan 49/803 core y build/typecheck
   completo del workspace.
8. **Checkpoint 3 completed:** review 310 ciclo 1 pasa diez áreas y la fila 18
   sin hallazgos. Angular prueba transiciones all/any, montaje, accesibilidad,
   focus, stale outputs, locale, replacement y lifecycle consumiendo solo
   flags del snapshot; 18/148 y 714 fronteras pasan.
9. **Checkpoint 4 completed:** review 311 ciclo 2 pasa doce áreas y las filas
   19–20 sin hallazgos. El escenario compartido profundamente congelado,
   Standard 7/70, Angular 4/31 y Chromium secuencial 14+17 pasan.
10. **Checkpoint 5 completed:** review 312 ciclo 3 pasa doce áreas y la fila 21
    sin hallazgos tras corregir evidencia de verdad runtime y dos defectos del
    consumidor limpio. Declaraciones/export inventory, package smoke,
    consumidor construido, reconstrucción source y lower/latest native/pilot
    pasan sin drift de manifests, dependencias, lockfile o versiones.
11. **Checkpoint 6 and M32 completed:** review 313 ciclo 2 repite el grafo y la
    matriz completos, las 22 filas, consumidores y Chromium secuencial 14+17
    sin hallazgos tras instalar con autorización las dos herramientas externas
    requeridas. PLAN-034 revision 0 queda Completed sin drift ni release/Git.
12. **Next promotion completed:** review 314 ciclo 2 pasa quince áreas tras
    dos correcciones. Ricard acepta únicamente la pregunta arquitectónica M33
    acotada y reserva ADR-036; SPEC, plan, implementación, dependencias,
    versión, release y Git siguen gated.

### M33 — Alternativas discriminadas de objeto anidado — completado

- Review 314 ciclo 2 recomienda y Ricard acepta el 3 de agosto de 2026 solo
  una propiedad object ordinaria, raíz o nested, con un discriminador
  string-enum requerido y controlado por la aplicación, y al menos dos ramas
  `oneOf` en correspondencia biyectiva mediante `const` string.
- Documento raíz, colecciones/items, arrays, alternativas recursivas,
  composición dentro de alternativas, evaluación general, mutación de valores,
  wizard y React permanecen fuera.

1. **Promotion gate completed:** review 314 repite autoridad, gramática,
   ownership, runtime, validación, UI, migración, exclusiones y documentación
   con cero hallazgos después de corregir cardinalidad y accessors.
2. **Architecture gate completed:** ADR-036 revision 0 cierra representación
   estática/activa, selección controlada, estado, operaciones, issues, UI,
   defaults/conditions, targets y migración Experimental. Review 315 ciclo 2
   pasa quince áreas sin hallazgos tras dos correcciones y la ADR queda
   Accepted.
3. **Dialect-policy gate completed:** ADR-036 revision 1 preserva el warning
   unmanaged-required y ADR-005 revision 9 cierra catálogo, exterior,
   discriminator seed/bijection, conflicts, UI, references, ordering y helper
   M29. Review 316 ciclo 2 pasa dieciséis áreas tras cinco correcciones; ambas
   revisiones quedan Accepted.
4. **Contract gate completed:** SPEC-019 v0.1.0 cierra cinco exports,
   definición estática/snapshot activo, manual definitions, state, inactive
   operations, issues, scopes, targets, migration y 17 filas. Review 317 ciclo
   2 pasa quince áreas y todas las filas tras tres correcciones; queda Accepted.
5. **Plan gate completed:** PLAN-035 revision 0 distribuye las 17 filas una
   sola vez entre seis checkpoints buildable. Review 318 ciclo 2 pasa doce
   áreas sin hallazgos tras corregir los README; queda Approved.
6. **Implementation gate completed:** checkpoints 1–6 se ejecutan en orden
   bajo el acuerdo autónomo. Dependencias, versión, release, publicación y Git
   permanecen sin autorización.
7. **Owner-relative diagnostic correction completed:** durante checkpoint 1 se
   detecta que un descendiente outer/common no puede aportar el `branchIndex`
   obligatorio de revision 9. Ricard acepta omitirlo solo para outer/common y
   conservarlo obligatorio para branch. ADR-005 revision 10, SPEC-019 v0.1.1 y
   PLAN-035 revision 1 pasan review 319 ciclo 1 sin hallazgos; checkpoint 1 se
   reanuda sin ampliar alcance.
8. **Presentation compatibility correction completed:** una prueba
   descriptor-safe expone que M33 contradice la familia
   `INVALID_UI_PRESENTATION` ya Accepted por SPEC-005/SPEC-009. Ricard acepta
   preservarla para todo forest owner inválido y reservar
   `INCOMPATIBLE_UI_OPTION` para un forest válido. ADR-005 revision 11,
   SPEC-019 v0.1.2 y PLAN-035 revision 2 pasan review 320 ciclo 2 con cero
   hallazgos; checkpoint 1 se reanuda sin cambio de graph, release o Git.
9. **Checkpoint 1 completed:** review 321 ciclo 2 pasa catorce áreas y las
   filas 1–7 tras corregir cinco defectos de compiler/presentation/evidence;
   tipos Public y compilador completo quedan congelados.
10. **Checkpoint 2 completed:** review 322 ciclo 2 pasa catorce áreas y las
    filas 8–12 tras cinco correcciones; definiciones manuales, selección,
    estado controlado y defensas inactivas quedan completos.
11. **Checkpoint 3 completed:** review 323 ciclo 2 pasa catorce áreas y las
    filas 13–14 tras corregir scopes e issue ownership; validators y helper M29
    conservan entradas y autoridad.
12. **Checkpoint 4 completed:** review 324 ciclo 2 pasa catorce áreas y la fila
    15; escenario compartido e implementaciones Angular/Standard independientes
    pasan unit y Chromium.
13. **Checkpoint 5 completed:** review 325 ciclo 2 pasa catorce áreas y la fila
    16 tras cinco correcciones de evidence/tooling; declarations, packages,
    consumidores y source reconstruction pasan sin graph/version drift.
14. **Checkpoint 6 and M33 completed:** review 326 ciclo 3 repite la matriz
    completa y las 17 filas con cero hallazgos tras alinear los locators
    numéricos de Chromium. PLAN-035 revision 2 queda Completed; M1–M33 y G0
    están implementados sin release ni mutación Git.

### M34 — Wizard declarativo lineal controlado — completado

- Ricard acepta el 4 de agosto de 2026 review 327 ciclo 8: un único wizard
  root-only, al menos dos steps estáticos, scopes derivados, selección
  confirmada por la aplicación y progreso neutral visited/attempted/passed.
- En el gate de promoción solo quedó promovida la pregunta arquitectónica y se
  reservó ADR-037; los gates posteriores aceptaron arquitectura y SPEC y
  aprobaron el plan sin autorizar dependencias, versión, release, Git ni estado
  externo.
- ADR-037 revisión 0 queda Accepted. Ricard selecciona la excepción
  síncrona/provisional de `next`: datos futuros pueden mantener async global
  `blocked` sin impedir un step actual síncronamente válido; pending/failed
  bloquean y complete exige validez total. Review 328 ciclo 5 pasa las quince
  áreas sin hallazgos tras trece correcciones; solo autoriza preparar/revisar
  SPEC-020.
- SPEC-020 v0.1.0 cierra dieciocho exports exactos, protocolo
  controlado, snapshot/progreso, diagnósticos y 24 filas. Review 329 ciclo 2
  pasa quince áreas y todas las filas sin hallazgos y queda Accepted.
- PLAN-036 revision 0 distribuye las 24 filas una vez en seis
  checkpoints; review 330 ciclo 3 pasa doce áreas sin hallazgos. Checkpoint 1
  queda completo tras review 331 ciclo 3; checkpoint 2 queda completo tras
  review 332 ciclo 3; checkpoint 3 queda completo tras review 333 ciclo 1 y
  checkpoint 4 tras review 334 ciclo 3. Checkpoint 5 queda completo tras review
  335 ciclo 2. Review 336 ciclo 2 repite la matriz completa y las 24 filas con
  cero hallazgos; PLAN-036 y M34 quedan Completed sin release ni mutación Git.
- Wizards nested/item/dinámicos, selección directa, branching, persistencia,
  workflow, React/Vue y el resto de D-011/D-012 permanecen Deferred.

### M35 — Primer adaptador React y shell de referencia — completado

- Ricard acepta el 4 de agosto de 2026 review 338 ciclo 2 tras una revisión
  completa de dieciséis áreas con cero hallazgos. Solo queda promovida la
  pregunta arquitectónica D-026/D-044 para un adaptador React client-only y su
  shell privado independiente; ADR-038 queda reservado.
- La frontera seleccionada exige un paquete Public + Experimental, renderers
  HTML nativos y proyección completa de la superficie neutral implementada
  hasta M34, sin importar lifecycle, controllers, templates o estilos de
  Angular/Standard.
- SSR, hydration, Server Components, portals, Suspense/lazy renderers,
  capability negotiation, UI libraries, theming compartido, Vue, dependencias,
  versiones, release, publicación y Git permanecen inactivos.
- ADR-038 revision 0 queda Accepted tras review 339 ciclo 5 repetir dieciocho
  áreas con cero hallazgos después de doce correcciones y aceptación de Ricard
  el 4 de agosto de 2026. Solo autoriza preparar y revisar SPEC-021; PLAN-037 y
  toda implementación requieren sus gates posteriores.
- SPEC-021 v0.1.0 queda Accepted tras review 340 ciclo 2 repetir dieciocho áreas
  y 36 filas con cero hallazgos después de siete correcciones y aceptación de
  Ricard el 4 de agosto de 2026. Solo autoriza preparar/revisar PLAN-037; toda
  implementación sigue inactiva.
- PLAN-037 revision 0 queda Approved por Ricard el 6 de agosto de 2026 tras
  review 341 ciclo 2 repetir quince áreas y ownership exacto de las 36 filas en
  diez checkpoints con cero hallazgos después de cinco correcciones. Checkpoint
  1 local queda autorizado; la resolución de dependencias conserva un gate de
  ejecución separado.
- Ricard autoriza el gate de dependencias el 6 de agosto de 2026. Checkpoint 1
  queda completo tras review 343 ciclo 4 pasar catorce áreas con cero hallazgos:
  dos proyectos privados, grafo exacto React/DOM `19.2.8`, siete records nuevos,
  tres importers y fronteras TSX congeladas.
- Checkpoint 2 queda completo tras review 344 ciclo 3 pasar quince áreas y las
  filas 5–13 con cero hallazgos: hook controlado, bridge externo, fachada
  completa, reconciliación y replay Strict Mode. Checkpoint 3 queda activo para
  registry, caché de proyección y aislamiento de renderer, sin ampliar contrato
  ni resolver otra dependencia.
- Checkpoint 3 queda completo tras review 345 ciclo 4 pasar dieciséis áreas y
  las filas 2/14–18 con cero hallazgos: inventario raíz exacto, registry opaco,
  resolución, caché post-commit, props y error boundaries. Checkpoint 4 queda
  activo solo para los seis leaves nativos, textos y semántica primitiva de las
  filas 19–20.
- Checkpoint 4 queda completo tras review 346 ciclo 2 pasar dieciséis áreas y
  las filas 19–20 con cero hallazgos: seis registrations nativas cerradas,
  buffers primitivos controlados, texto cacheado, IDs UTF-16 y semántica
  accesible. Checkpoint 5 queda activo solo para objetos, colecciones,
  alternativas, presentación y condiciones de las filas 21–25.
- Checkpoint 5 queda completo tras review 347 ciclo 3 pasar dieciséis áreas y
  las filas 21–25 con cero hallazgos: árboles normalizados recursivos,
  identidad estable de ítems/buffers, ramas discriminadas, condiciones y hosts
  Internal de section/tabs/accordion/grid. Checkpoint 6 queda activo solo para
  validación, scopes/baseline y wizard controlado de las filas 26–28.
- Checkpoint 6 queda completo tras review 348 ciclo 3 pasar dieciséis áreas y
  las filas 26–28 con cero hallazgos: validación síncrona/asíncrona neutral,
  scopes/baseline y wizard controlado con pasos retenidos. Checkpoint 7 queda
  activo solo para el shell React de referencia independiente de las filas
  29–30.
- Checkpoint 7 queda completo tras review 349 ciclo 3 pasar dieciséis áreas y
  las filas 29–30 con cero hallazgos: shell independiente bajo Strict Mode, 18
  escenarios, edición, evidencia/snippets, tema/copia y 4/4 jornadas Chromium.
  Checkpoint 8 queda activo solo para inventarios, artefactos y consumidores
  React aislados lower/current de las filas 4 y 31, repitiendo la fila 2.
- Checkpoint 8 queda completo tras review 350 ciclo 3 pasar dieciséis áreas y
  las filas 4/31 más la fila 2 repetida con cero hallazgos: inventario raíz,
  tarball privado, reconstrucción de fuentes y consumidores React/DOM
  `19.2.0`/`19.2.8` pasan online/offline.
- Checkpoint 9 queda completo tras review 351 ciclo 2 repetir dieciséis áreas y
  las filas 32–35 con cero hallazgos: workspace, packages, artefactos,
  consumidores, tres referencias, Chromium secuencial, políticas, seguridad y
  documentación pasan desde el grafo congelado.
- Final review 352 ciclo 1 audita ownership exacto y repite las 36 filas y
  dieciocho áreas con cero hallazgos. Checkpoint 10, PLAN-037 revision 0 y M35
  quedan Completed sin versión pública React, release, publicación ni mutación
  Git; el alcance más amplio D-026/D-044 permanece Deferred.

### M36 — Listas primitivas ordenadas — completado

[PLAN-038](../plans/038-controlled-free-primitive-array-field.md) y [SPEC-022](../specs/022-controlled-primitive-array-field.md) entregan en el workspace listas de strings y números finitos en propiedades ordinarias. Una edición reemplaza el campo completo y conserva duplicados y orden. La [revisión 353](../reviews/353-ordered-primitive-lists.md) cerró el incremento.

### M37 — Enum string anulable — completado

[PLAN-039](../plans/039-nullable-string-enums.md) y [SPEC-023](../specs/023-nullable-string-enums.md) cubren propiedades directas y campos de una plantilla de colección. La aplicación distingue ausencia, null, cadena vacía y cada string del catálogo. Los mapas, las variantes generales y la recursión quedan pendientes de un caso concreto.

La [revisión 354](../reviews/354-nullable-string-enums.md) cerró M37 en el workspace.

### M38 — Dos niveles de colecciones identificadas — completado

[PLAN-040](../plans/040-nested-identified-collections.md) entrega en el workspace dos niveles de colecciones de objetos identificados en un único runtime controlado, con proyecciones Angular, React y Standard. La aplicación aporta identidades y nuevos elementos. Las revisiones completas [361 ciclo 12](../reviews/361-plan-040-core-implementation-review.md) y [366 ciclo 4](../reviews/366-plan-040-integration-review.md) finalizaron con cero hallazgos. Niveles adicionales, mapas, variantes generales y recursión siguen diferidos; no se ha publicado una nueva versión.

### M39 — Edición de configuraciones y confirmación síncrona — completado en el workspace

[PLAN-041](../plans/041-controlled-configuration-fields.md) y [SPEC-037](../specs/037-controlled-configuration-fields.md) añaden valores estructurados opcionales y confirmación inmediata de operaciones aceptadas por el propietario Angular. Las listas identificadas conservan sus políticas. La generalización de variantes y recursión sigue diferida.

### M40 — Edición visual de valores estructurados — completado en el workspace

[PLAN-042](../plans/042-visual-structured-drafts.md), [SPEC-038](../specs/038-visual-structured-drafts.md) y [ADR-052](../adrs/052-visual-structured-drafts.md) incorporan borradores inmutables y controles visuales para mapas, listas, registros, alternativas y valores libres. Angular permite personalizar controles escalares a cualquier profundidad. La [revisión 370](../reviews/370-visual-structured-drafts.md) verifica la sustitución atómica y los eventos consecutivos durante la reordenación.

### M41 — Integración del editor de columnas — completado en el workspace

[PLAN-043](../plans/043-item-editor.md), [SPEC-039](../specs/039-item-editor.md) y [ADR-053](../adrs/053-item-editor.md) incorporan condiciones dentro de un elemento, disposiciones parciales, etiquetas para opciones estructuradas, visibilidad de celdas, supresión de controles de colección y registro de controles de aplicación en Angular. La comparación de costes corresponde al consumidor.

### M42 — Edición de un elemento y preparación compartida — completado en el workspace

[PLAN-044](../plans/044-selected-item.md), [SPEC-040](../specs/040-selected-item.md) y [ADR-054](../adrs/054-selected-item.md) incorporan Flyweight para definiciones compiladas, reutilización de filas inalteradas, una sesión controlada y la proyección Angular con textos por formulario. La [revisión 373](../reviews/373-selected-item.md) compara los costes con M41. La sintaxis abreviada se aborda en M43.

### M43 — Apartados compactos y campos anidados — completado en el workspace

[PLAN-045](../plans/045-compact-sections.md), [SPEC-041](../specs/041-compact-sections.md) y [ADR-055](../adrs/055-compact-sections.md) permiten declarar columnas y elementos directamente en el apartado, colocar campos de objetos anidados y registrar el componente de apartado en Angular. El candidato privado .6 reúne M42 y M43. La distribución modular y la serialización de definiciones requieren una decisión aparte.

### M44 — Edición modular y definiciones portátiles — completado en el workspace

[PLAN-046](../plans/046-modular-item.md), [SPEC-042](../specs/042-modular-item.md) y [ADR-056](../adrs/056-modular-item.md) separan compilación, ejecución y edición con controles propios. La pareja privada .7 avisa de las ediciones descartadas al cambiar de selección y muestra las incidencias sin campo visible. La [revisión 375](../reviews/375-modular-item.md) registra el peso aislado y las verificaciones. La medición de producción queda a cargo del piloto.

### M45 — Aislamiento entre páginas y vigencia de las definiciones — completado en el workspace

[PLAN-047](../plans/047-artifact-freshness.md), [SPEC-043](../specs/043-artifact-freshness.md) y [ADR-057](../adrs/057-artifact-freshness.md) mantienen el compilador fuera de la ruta ligera al compartir código con el formulario completo. La pareja privada .8 comprueba las entradas y la revisión del productor, y reduce el tiempo de carga. La [revisión 376](../reviews/376-artifact-freshness.md) documenta las medidas aisladas. Queda medir el peso de producción en el piloto.

### M46 — Generación integrada y equivalencia de esquemas — completado en el workspace

[PLAN-048](../plans/048-definition-cli.md), [SPEC-044](../specs/044-definition-cli.md) y [ADR-058](../adrs/058-definition-cli.md) incorporan el comando de generación y comprobación a la pareja privada .9. El productor 2 conserva la disposición compilada al cargar esquemas con claves reordenadas. La [revisión 377](../reviews/377-definition-cli.md) registra las verificaciones y los límites de la medición. Queda medir el coste de integración en los pilotos.

### M47 — Editores de aplicación y validación por paso — completado en el workspace

[PLAN-049](../plans/049-editor-scenarios.md), [SPEC-045](../specs/045-editor-scenarios.md) y [ADR-059](../adrs/059-editor-scenarios.md) añaden validación externa opcional, condiciones de editor, validación asíncrona del paso actual, textos locales, contenedores Angular, lectura de propiedades vecinas y borrado explícito al cambiar de alternativa. La comparación de producción corresponde al template.

### M48 — Reanudación y composición del asistente — completado en el workspace

[PLAN-050](../plans/050-wizard-resume.md), [SPEC-046](../specs/046-wizard-resume.md) y [ADR-060](../adrs/060-wizard-resume.md) permiten retomar un borrador hasta el primer paso pendiente, traducen las incidencias globales y tipan los cinco modelos de Angular. La [revisión 380](../reviews/380-wizard-resume.md) documenta la pareja privada .12 y los límites de la medición.

### M49 — Proyección incremental y corrección del paso inicial — completado en el workspace

[PLAN-051](../plans/051-incremental-projection.md), [SPEC-047](../specs/047-incremental-projection.md) y [ADR-061](../adrs/061-incremental-projection.md) conservan las filas ajenas a una edición, comunican el paso inicial corregido y verifican las plantillas estrictas. La [revisión 382](../reviews/382-incremental-projection.md) registra las mediciones de la pareja privada .14 y el objetivo de producción pendiente.

### M50 — Candidata MIT y perfiles del compilador — completado en el workspace

[PLAN-052](../plans/052-release-candidate.md), [SPEC-048](../specs/048-release-candidate.md) y [ADR-062](../adrs/062-release-candidate.md) preparan core y Angular 0.5.0-rc.2. El perfil externo pasa a ser el predeterminado. El modo estricto queda disponible de forma explícita. Las definiciones v2 requieren regeneración con el productor 5. La [revisión 385](../reviews/385-release-candidate-2.md) cubre los dos paquetes locales. Sigue pendiente cualquier decisión de publicación.

### M51 — Estabilización de editores y RC.4 — completado en el workspace

[PLAN-053](../plans/053-editor-stabilization.md), [SPEC-049](../specs/049-editor-stabilization.md) y [ADR-063](../adrs/063-editor-stabilization.md) permiten delegar restricciones de `allOf` junto a propiedades declaradas, identifican las condiciones erróneas y unifican las opciones omitidas. La [revisión 387](../reviews/387-m51-corrections.md) cubre las correcciones de propiedades anidadas, referencias y destinos de condiciones con el productor 7 y la candidata local 0.5.0-rc.4. El template confirmó la integración de la RC.4. Sigue pendiente la decisión de publicación.

### M52 — Restricciones externas y RC.5 — completado en el workspace

[PLAN-054](../plans/054-external-constraints.md), [SPEC-050](../specs/050-external-constraints.md) y [ADR-064](../adrs/064-external-constraints.md) unifican la comprobación de propiedades en condiciones y dependencias, incluyen objetos de `const` y `enum`, localizan referencias y propiedades ausentes y admiten anotaciones en las ramas. La [revisión 389](../reviews/389-m52-corrections.md) cubre las condiciones sobre campos compuestos y variantes, los esquemas booleanos, los predicados anidados y las consecuencias inactivas con el productor 9 y la candidata local 0.5.0-rc.6. El template confirmó los cinco escenarios y detectó una regresión fuera de ellos.

### M53 — Controles de valores completos y RC.8 — completado en el workspace

[PLAN-055](../plans/055-editable-boundaries.md), [SPEC-051](../specs/051-editable-boundaries.md) y [ADR-065](../adrs/065-editable-boundaries.md) conservan los mapas y controles de valor completo al aplicar restricciones. Se comprueban las dependencias de campos fijos y se admiten prohibiciones literales y anotaciones en las consecuencias. La [revisión 391](../reviews/391-m53-corrections.md) cubre las cinco correcciones posteriores a la RC.7, el productor 11 y la candidata local 0.5.0-rc.8. El template verificó los cinco escenarios y midió 97.330 bytes gzip en rbTable.

### M54 — Escritura de valores JSON en Angular y RC.10 — completado en el workspace

[PLAN-056](../plans/056-json-control-values.md), [SPEC-052](../specs/052-json-control-values.md) y [ADR-066](../adrs/066-json-control-values.md) incorporan la opción de control `jsonValues: true`. El valor nulo y la cadena vacía se conservan. Solo undefined solicita borrar la propiedad. La [revisión 392](../reviews/392-json-control-values.md) verifica la compatibilidad con el productor 11 de la RC.8 y la pareja local RC.9. La [revisión 393](../reviews/393-m54-corrections.md) cubre el valor inicial ausente, las actualizaciones funcionales y las escrituras consecutivas en la RC.10. El template verificó los cinco escenarios y midió 97.591 bytes gzip en rbTable.

### M55 — Decisión síncrona sobre la edición de una fila y RC.11 — completado en el workspace

[PLAN-057](../plans/057-item-acceptance.md), [SPEC-053](../specs/053-item-acceptance.md) y [ADR-067](../adrs/067-item-acceptance.md) permiten vetar una operación antes de su confirmación con `acceptItemChange`. Se mantiene la aceptación automática por defecto. La [revisión 394](../reviews/394-item-acceptance.md) cubre los dos puntos de entrada, la restauración de controles y la pareja local RC.11. Falta medir la integración en el template.

### M56 — Motor de selección y RC.13 — integración verificada

[PLAN-058](../plans/058-selection-runtime.md), [SPEC-054](../specs/054-selection-runtime.md) y [ADR-068](../adrs/068-selection-runtime.md) separan la carga y edición de una fila del formulario completo. La [revisión 396](../reviews/396-selection-compatibility.md) registra las correcciones de compatibilidad, el coste de las cinco rutas y la verificación de la candidata local. La [revisión 397](../reviews/397-rbtable-integration.md) confirma 81.799 bytes gzip en rbTable con la definición incluida, por debajo del objetivo de 85.000. El conjunto de las cinco rutas crece en 2.275 bytes.

### M57 — Versión local 0.5.0 — integración verificada

[PLAN-059](../plans/059-local-final-pair.md), [SPEC-055](../specs/055-local-final-pair.md) y [ADR-069](../adrs/069-local-final-pair.md) conservan la implementación de la RC.13 y el productor 11. La [revisión 398](../reviews/398-local-final-pair.md) verifica los paquetes definitivos, la instalación y las cinco definiciones. La [revisión 400](../reviews/400-final-integration.md) confirma la integración en el template con 81.804 bytes gzip en rbTable.

### M58 — Preparación local de la publicación de 0.5.0 — verificada

[PLAN-060](../plans/060-release-preparation.md), [SPEC-056](../specs/056-release-preparation.md) y [ADR-070](../adrs/070-release-preparation.md) limitan la entrega a core y Angular. La [revisión 401](../reviews/401-release-preparation.md) verifica las dos guías empaquetadas, las huellas reproducibles, los consumidores y el ensayo local. La [guía operativa](../releases/0.5.0.md) recoge los controles pendientes en main, las aprobaciones por paquete con next y la decisión posterior sobre latest.

### M59 — Restauración de propiedades guardadas — core y Angular 0.6.0 publicados en npm

[PLAN-061](../plans/061-field-restoration.md), [SPEC-057](../specs/057-field-restoration.md) y [ADR-071](../adrs/071-field-restoration.md) cubren la comparación con el valor guardado, el resumen de campos cambiados y una operación controlada por propiedad. La [RC.2](../reviews/405-m59-integration.md) pasó la integración en rbTable con 83 893 bytes gzip y sin cambios por control. La [0.6.0](../releases/0.6.0.md) conserva el productor 12 y el código de la RC.2. Ricard confirmó la integración final. Los dos paquetes de la [ejecución 52640925616](https://github.com/rabassoft/schema-engine/actions/runs/52640925616) están verificados por versión exacta, con next y sin indicar versión. En el lanzamiento, latest y next apuntaban a la 0.6.0. El historial, la herencia y el restablecimiento global quedan fuera.

### M60 — Informe de cambios del documento completo — 0.7.0 publicada en npm

[PLAN-062](../plans/062-form-changes.md), [SPEC-058](../specs/058-form-changes.md) y [ADR-072](../adrs/072-form-changes.md) incorporan getFormChanges en core, /runtime y /selection. Compara los documentos completos por identidad, incluyendo contenedores vacíos, propiedades adicionales, altas, bajas y orden relativo. El consumidor decide cómo combinar y guardar. La [revisión 408](../reviews/408-form-changes.md) registra las pruebas locales, el coste residual sin importar la consulta y la entrega. La [integración](../reviews/409-m60-integration.md) confirma el uso para resumir cambios. rbTable conserva su comparador para combinar mapas por clave.

### M61 — Visibilidad efectiva y peso del editor — 0.7.0 publicada en npm

[PLAN-063](../plans/063-control-visibility.md), [SPEC-059](../specs/059-control-visibility.md) y [ADR-073](../adrs/073-control-visibility.md) incorporan la señal visible en SCHEMA_CONTROL y reducen la descarga del editor de selección. La [revisión 410](../reviews/410-control-visibility.md) distingue las mediciones locales del objetivo de 85 000 bytes en rbTable. La [integración de RC.2](../reviews/411-m61-integration.md) midió un ahorro de 2 127 bytes y un total de 83 117 bytes con filtro y consulta. La [verificación local](../reviews/412-m61-final-pair.md) cubre los paquetes definitivos de la [0.7.0](../releases/0.7.0.md) con M60 y M61. El filtro y los avisos sobre errores ocultos corresponden a la aplicación. La [integración final](../reviews/413-m61-final-integration.md) midió 81 091 bytes. Los archivos publicados coinciden con los de la [fase A](../reviews/414-m61-release-rehearsal.md). La [pareja 0.7.0](../releases/0.7.0.md#published-pair) se verificó por versión exacta, con `next` y sin indicar versión.

### M62 — Explicación de campos e incidencias sin control visible — 0.8.0 publicada en npm

[PLAN-064](../plans/064-field-inspection.md), [SPEC-060](../specs/060-field-inspection.md) y [ADR-074](../adrs/074-field-inspection.md) cubren la explicación de las condiciones y la consulta de incidencias sin representación. Tras la [revisión 415](../reviews/415-field-inspection.md) y el [dictamen sobre la RC.1](../reviews/416-m62-integration.md), la [RC.2 privada](../reviews/417-m62-closure.md) permite delegar el aviso accesible, reexporta el tipo de la instantánea y reduce el peso del editor. La [integración de la RC.2](../reviews/418-m62-rc2-integration.md) cumplió ambos objetivos de peso en rbTable con 83 936 bytes gzip para la explicación y 84 214 al añadir la restauración. Continúan en la aplicación las decisiones de presentación, corrección y guardado.

La [0.8.0 definitiva](../releases/0.8.0.md) conserva el código de la RC.2. La [revisión 419](../reviews/419-m62-final-pair.md) identifica la pareja para la comprobación final en el template. La [revisión 420](../reviews/420-m62-release-rehearsal.md) documenta el ensayo local con los archivos originales. Los [paquetes publicados](../releases/0.8.0.md#published-pair) coinciden con esos archivos. Se verificaron las firmas, la procedencia y la instalación conjunta por versión exacta, con `next` y sin indicar versión.

### M63 — Entradas numéricas pendientes

[PLAN-065](../plans/065-input-validation.md), [SPEC-061](../specs/061-input-validation.md) y [ADR-075](../adrs/075-input-validation.md) cubren la primera candidata privada. Los errores de lectura afectan a la validez del editor y el documento conserva su valor aceptado.

### M64 — Controles configurados

[PLAN-066](../plans/066-control-config.md), [SPEC-062](../specs/062-control-config.md) y [ADR-076](../adrs/076-control-config.md) cubren la segunda candidata. El formato de productor 13 se reserva a las definiciones configuradas. La [verificación local](../reviews/421-private-input-controls.md) separa las mediciones del modelo de las del piloto.

### M65 — Ubicación de campos y navegación explícita

[PLAN-067](../plans/067-field-navigation.md), [SPEC-063](../specs/063-field-navigation.md) y [ADR-077](../adrs/077-field-navigation.md) cubren la resolución por identidad, la apertura de paneles y la gestión del foco en Angular. La [revisión 422](../reviews/422-field-navigation.md) recoge la comprobación de la candidata acumulativa privada 0.10.0-rc.1.

[PLAN-068](../plans/068-input-reconciliation.md) incorpora las correcciones de M63 y M64 sobre M65 en la pareja privada 0.10.0-rc.2. Las confirmaciones se contrastan por campo y el descarte de una recarga intencionada es explícito. La [revisión 423](../reviews/423-input-reconciliation.md) distingue la medición local del presupuesto del piloto.

### M66 — Edición numérica con confirmación diferida

[PLAN-069](../plans/069-ordered-numeric-input.md), [SPEC-064](../specs/064-ordered-numeric-input.md) y [ADR-078](../adrs/078-ordered-numeric-input.md) cubren la vuelta al valor inicial, el borrado y las rutas de los campos. La [revisión 424](../reviews/424-ordered-numeric-input.md) recoge las pruebas y las medidas de la 0.10.0-rc.3 privada.

### M67 — Ediciones numéricas pendientes de confirmación

[PLAN-070](../plans/070-pending-edits.md), [SPEC-065](../specs/065-pending-edits.md) y [ADR-079](../adrs/079-pending-edits.md) cubren la señal pendingEdits del formulario Angular y el bloqueo de Siguiente y Finalizar mientras se confirma la edición correspondiente. La aplicación controla el guardado y el cierre. La [revisión 425](../reviews/425-pending-edits.md) cubre la RC.4 y la [revisión 426](../reviews/426-numeric-rejection.md) incorpora el rechazo síncrono de una propuesta numérica y el aviso al salir en la RC.5.

### M68 — Verificación de la edición controlada

[PLAN-071](../plans/071-controlled-editing.md), [SPEC-066](../specs/066-controlled-editing.md) y [ADR-080](../adrs/080-controlled-editing.md) cubren la matriz de edición en Chromium, el ejemplo de guardado por revisión de fila y la comparación de peso. La [revisión 427](../reviews/427-controlled-editing.md) recoge también la corrección del control transformado cuando se rechazan varias entradas y se pierde el foco antes del repintado. La RC.5 conserva sus archivos originales.

### M69 — Rechazo de una edición numérica pendiente

[PLAN-072](../plans/072-pending-rejection.md), [SPEC-067](../specs/067-pending-rejection.md) y [ADR-081](../adrs/081-pending-rejection.md) permiten rechazar una operación numérica concreta después del evento en el formulario Angular. Se conservan las ediciones posteriores y los borradores de otros campos. La [revisión 429](../reviews/429-pending-rejection.md) distingue este trabajo de la RC.6 privada.

### M70 — Edición controlada en la aplicación Angular de referencia

[PLAN-073](../plans/073-reference-editing.md), [SPEC-068](../specs/068-reference-editing.md) y [ADR-082](../adrs/082-reference-editing.md) integran la confirmación y los dos modos de rechazo. La aplicación distingue las decisiones pendientes de las ediciones numéricas en espera y protege el guardado en memoria y el cierre. La [revisión 432](../reviews/432-reference-editing.md) recoge las pruebas de la aplicación y la conservación de la RC.7.

### M71 — Protección de borradores al cambiar de configuración o de escenario

[PLAN-074](../plans/074-draft-transitions.md), [SPEC-069](../specs/069-draft-transitions.md) y [ADR-083](../adrs/083-draft-transitions.md) protegen los borradores locales de la aplicación Angular de referencia. El aviso identifica el trabajo que se descartará. Cancelar mantiene el formulario y devuelve el foco. La [revisión 433](../reviews/433-draft-transitions.md) recoge los casos de regresión.

### Publicación de la 0.10.0 — M63 a M69

El [dictamen sobre la RC.7 corregida](../reviews/434-rc7-integration.md) permite preparar la [pareja definitiva](../releases/0.10.0.md) con el código de `497fc7e`. M70 y M71 se limitan a la aplicación de referencia y su documentación. Los [paquetes publicados](../releases/0.10.0.md#published-pair) coinciden con la [revisión 435](../reviews/435-final-010.md). Se verificaron las firmas, la procedencia y la instalación conjunta por versión exacta, con `next` y sin especificar versión.

### M72 — Selección durante la edición controlada

[PLAN-075](../plans/075-input-selection.md), [SPEC-070](../specs/070-input-selection.md) y [ADR-084](../adrs/084-input-selection.md) cubren la selección al volver al campo, confirmar texto, rechazar números y descartar borradores antes del repintado. La [revisión 437](../reviews/437-input-selection.md) separa las pruebas de los tres motores de navegador de las medidas del piloto. La aplicación conserva la responsabilidad de aplicar cada fila localmente por identidad y ordenar las respuestas de persistencia.

### M73 — Preparación y verificación local de candidatas privadas

[PLAN-076](../plans/076-private-candidates.md), [SPEC-071](../specs/071-private-candidates.md) y [ADR-085](../adrs/085-private-candidates.md) cubren la generación del ZIP y la comprobación de los dos paquetes instalados. La [revisión 438](../reviews/438-private-candidates.md) distingue las pruebas del repositorio de las medidas de integración. La publicación y el flujo protegido quedan fuera del hito.

### M74 — Comprobar la entrada antes de guardar o cerrar

[PLAN-077](../plans/077-input-readiness.md), [SPEC-072](../specs/072-input-readiness.md) y [ADR-086](../adrs/086-input-readiness.md) cubren la señal `hasPendingInput()` del formulario Angular, la navegación del asistente y las comprobaciones en la aplicación de referencia. La [revisión 440](../reviews/440-input-readiness.md) distingue la entrega del control de las decisiones que siguen a cargo de la aplicación.

### M75 — Valores JSON en controles Angular

[PLAN-078](../plans/078-json-leaves.md), [SPEC-073](../specs/073-json-leaves.md) y [ADR-087](../adrs/087-json-leaves.md) mantienen cada valor JSON libre u opaco como un campo en los dos editores. La [revisión 441](../reviews/441-json-leaves.md) recoge las pruebas con claves anidadas, objetos congelados, sustitución externa y restauración en las dos versiones de Angular.

### M76 — Reducir el peso inicial del editor de elementos

[PLAN-079](../plans/079-route-transfer.md), [SPEC-074](../specs/074-route-transfer.md) y [ADR-088](../adrs/088-route-transfer.md) incorporan el desglose de módulos por ruta y unifican la comprobación de nodos, la construcción de filas y las operaciones sobre colecciones. La [revisión 442](../reviews/442-route-transfer.md) compara los mismos recorridos de M75 con y sin enlaces, incluidos los archivos compartidos.

### M77 — Aceptación local en formularios Angular

[PLAN-080](../plans/080-local-acceptance.md), [SPEC-075](../specs/075-local-acceptance.md) y [ADR-089](../adrs/089-local-acceptance.md) permiten aplicar y confirmar cada operación de un formulario completo sobre la señal de la aplicación antes del siguiente repintado. La [revisión 443](../reviews/443-local-acceptance.md) cubre los cambios consecutivos, las decisiones anidadas y la recuperación tras un rechazo.

### M78 — Edición al cambiar de contexto

[PLAN-081](../plans/081-editing-context.md), [SPEC-076](../specs/076-editing-context.md) y [ADR-090](../adrs/090-editing-context.md) separan la aplicación inmediata de una fila del guardado diferido. La [revisión 445](../reviews/445-editing-context.md) recoge qué se selecciona al volver con el teclado y cómo reproducir un cambio de valor entre el foco y la siguiente tecla.

### M79 — Editor de columnas de pedidos

[PLAN-082](../plans/082-order-columns.md), [SPEC-077](../specs/077-order-columns.md) y [ADR-091](../adrs/091-order-columns.md) incorporan al ejemplo Angular un editor de propiedades con vista previa y guardados simulados. La [revisión 446](../reviews/446-order-columns.md) recoge las pruebas y las mediciones de Chromium con 50, 200 y 1.000 columnas.

### M80 — Rendimiento de la comparación y la vista previa

[PLAN-083](../plans/083-comparison-performance.md), [SPEC-078](../specs/078-comparison-performance.md) y [ADR-092](../adrs/092-comparison-performance.md) reducen el trabajo repetido al comparar documentos y editar columnas. La [revisión 447](../reviews/447-comparison-performance.md) separa las mediciones del núcleo y de Chromium. El objetivo de 10 ms por tecla con 1.000 columnas se retoma en M82.

### Publicación de la 0.11.0 — M72 a M80

Los [paquetes publicados](../releases/0.11.0.md#published-pair) coinciden con la [revisión 452](../reviews/452-final-011.md). Se verificaron las firmas, la procedencia y la instalación conjunta por versión exacta, con `next` y sin especificar versión. M81 y M82 afectan al ejemplo privado.

### M81 — Deshacer y rehacer en el ejemplo de pedidos

[PLAN-084](../plans/084-order-history.md), [SPEC-079](../specs/079-order-history.md) y [ADR-093](../adrs/093-order-history.md) incorporan hasta 50 acciones al editor privado. La [revisión 448](../reviews/448-order-history.md) documenta la integración con los guardados pendientes y el coste medido en Chromium. La API de los paquetes se mantiene.

### M82 — Tiempo de respuesta del editor de pedidos

[PLAN-085](../plans/085-order-interaction.md), [SPEC-080](../specs/080-order-interaction.md) y [ADR-094](../adrs/094-order-interaction.md) actualizan la vista del ejemplo privado al terminar de procesar cada edición o movimiento. La [revisión 450](../reviews/450-order-interaction.md) compara los tiempos con M81 y explica cómo repetir las mediciones sin cambiar los paquetes.

### M83 — Borradores rechazados en el formulario Angular

[PLAN-086](../plans/086-unresolved-refusals.md), [SPEC-081](../specs/081-unresolved-refusals.md) y [ADR-095](../adrs/095-unresolved-refusals.md) permiten identificar los campos cuyo borrador rechazado sigue visible. El ejemplo protege el guardado y el cierre hasta corregir o reconciliar el campo. La [revisión 455](../reviews/455-unresolved-refusals.md) recoge las comprobaciones locales.

### M84 — Rechazos pendientes de resolver en el asistente Angular

[PLAN-087](../plans/087-wizard-refusals.md), [SPEC-082](../specs/082-wizard-refusals.md) y [ADR-096](../adrs/096-wizard-refusals.md) protegen Siguiente y Finalizar mientras se edita un borrador rechazado. La aplicación de referencia conserva el foco antes de cambiar de escenario o configuración. La [revisión 456](../reviews/456-wizard-refusals.md) identifica la candidata privada 0.12.0-rc.1 con M83 y M84.

### Publicación de la 0.12.0 — M83 y M84

Los [paquetes publicados](../releases/0.12.0.md#published-pair) coinciden con los archivos de la [revisión 462](../reviews/462-final-012.md). Se verificaron ambas firmas, la procedencia y la instalación conjunta por versión exacta, con `next` y sin indicar versión. M85–M88 corresponden al ejemplo privado.

### M85 — Navegación pendiente en el asistente de referencia

[PLAN-088](../plans/088-wizard-decisions.md), [SPEC-083](../specs/083-wizard-decisions.md) y [ADR-097](../adrs/097-wizard-decisions.md) permiten confirmar o rechazar Siguiente y Anterior en el ejemplo Angular. La aplicación protege el guardado, el cierre y el reemplazo del formulario mientras espera la decisión. La [revisión 457](../reviews/457-wizard-decisions.md) recoge las comprobaciones y la identidad de la candidata privada.

### M86 — Navegación global de errores en el editor de pedidos

[PLAN-089](../plans/089-order-issues.md), [SPEC-084](../specs/084-order-issues.md) y [ADR-098](../adrs/098-order-issues.md) agrupan los errores por columna y permiten volver al campo afectado o al control que lo oculta. La [revisión 458](../reviews/458-order-issues.md) recoge los recorridos y la comparación con M85.

### M87 — Búsqueda y filtrado de propiedades de una columna

[PLAN-090](../plans/090-order-filter.md), [SPEC-085](../specs/085-order-filter.md) y [ADR-099](../adrs/099-order-filter.md) permiten buscar por etiqueta o ruta y consultar las propiedades modificadas o con errores en el ejemplo Angular. La [revisión 459](../reviews/459-order-filter.md) recoge las pruebas y la comparación con M86.

### M88 — Procedencia y personalización de propiedades por rol

[PLAN-091](../plans/091-order-sources.md), [SPEC-086](../specs/086-order-sources.md) y [ADR-100](../adrs/100-order-sources.md) muestran qué aporta cada nivel y permiten fijar una propiedad del rol aunque tenga el mismo valor que en el grupo. La [revisión 460](../reviews/460-order-sources.md) recoge las pruebas y la comparación con M87.
