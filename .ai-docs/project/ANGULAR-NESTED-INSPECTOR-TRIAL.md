# Ensayo Angular de dos inspectores

**Resultado.** La referencia Angular de M35 permite editar dos niveles de colecciones de objetos con identidad estable mediante dos formularios controlados y la API existente. El coste para el host es resolver al padre en el documento vigente, aplicar la operación local, reintegrar el resultado y traducir las rutas de validación. Para este caso se puede continuar con la composición. D-048 conserva su estado diferido.

## Reproducir la edición

1. Desde el workspace, ejecutar `pnpm reference:dev` y abrir `/#nested-inspector` en la referencia Angular. Desde el catálogo también se puede elegir **Nested inspector trial**.
2. En **Group A**, escribir en el primer campo `caption` de **Entries inspector**. Seleccionar **Group B** con el teclado y pulsar **Confirm pending**. Los dos grupos tienen una entrada con el mismo identificador y nombre. Volver a A y comprobar el texto en el campo, en la vista previa y en el documento. B conserva su entrada original.
3. Mover el primer grupo hacia abajo desde **Groups inspector** y confirmar. En A, vaciar el texto y confirmar. El error queda en `groups[1].entries[0].caption`. Mover la primera entrada hacia abajo y confirmar. El error pasa a `groups[1].entries[1].caption`.
4. Usar **Commit baseline** para aceptar el documento actual como referencia de cambios. **Reset trial** restaura los datos iniciales del ejemplo.

## Cómo se conserva el destino

El host posee el documento y su baseline. El formulario exterior compila una colección `groups` con identidad `id`; el interior compila una colección `entries` cuya raíz es el grupo seleccionado. El host suministra al inspector interior el grupo de referencia con la misma identidad, incluso si su posición ha cambiado. Para un grupo nuevo, la referencia local parte de una lista de entradas vacía.

Cada operación interior conserva el identificador de su formulario emisor y la operación M10, con la identidad del hijo y las precondiciones que corresponden al tipo de operación. Al confirmar, el host exige que el padre aparezca exactamente una vez en el documento actual. Llama a `applyFormOperation` sobre ese grupo y sólo reintegra un resultado que haya cambiado. Los hermanos y los datos adicionales conservan su valor. El host vuelve a validar el documento exterior y las listas interiores; antepone la posición actual del grupo a cada ruta interior. Así también puede informar de errores en grupos que están fuera de la selección.

## Qué ocurre mientras se escribe

El host admite una propuesta pendiente. El inspector recibe una proyección de esa propuesta para que las pulsaciones sucesivas, incluso deshacer hasta el texto original, se comparen con lo que el usuario ve. La operación conserva la expectativa de la primera edición. El panel pendiente identifica el padre, el hijo, el campo y el valor cuando se edita una hoja. Cambiar a B y volver a A permite recuperar el borrador. La vista previa y el JSON muestran el documento confirmado; cancelar descarta la propuesta.

Si el usuario intenta editar otro campo antes de decidir, el host conserva la primera propuesta y vuelve a montar el formulario que emitió la segunda. Esto descarta el texto competidor y puede interrumpir el foco dentro de ese formulario.

Los controles pueden validar el borrador. La lista **Validation paths in document** refleja el documento confirmado. Esto permite señalar dónde está el error después de confirmar, aunque el usuario haya cambiado de grupo o el host haya reordenado los elementos.

## Evidencia y límites

| Prueba                                                                    | Observación                                                                                                                                              |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seleccionar B con una edición de A pendiente                              | La confirmación modifica únicamente el hijo de A aunque ambos hijos coincidan en identificador y valor inicial.                                          |
| Mover padres e hijos                                                      | Las operaciones alcanzan el elemento por identidad y los errores se muestran en la posición vigente.                                                     |
| Eliminar o duplicar el padre o el hijo, o cambiar antes el valor esperado | La confirmación rechaza la edición y conserva la raíz vigente. Al eliminar el grupo seleccionado se retira su inspector.                                 |
| Añadir, mover y eliminar                                                  | Ambos niveles usan las operaciones públicas de colección. El host suministra los identificadores y los valores iniciales para el alta.                   |
| Propiedad opcional `caption`                                              | El esquema genera el control, la edición y la validación. Una cadena vacía infringe `minLength`; retirar la propiedad opcional conserva la ausencia.     |
| Baseline y datos ajenos a la edición                                      | Cambiar de selección recupera el estado modificado del grupo correcto. Confirmar una edición conserva el baseline hasta que el host decide actualizarlo. |

El ensayo usa dos definiciones, dos niveles y claves estables dentro de cada lista. Presupone que una identidad sigue designando el mismo elemento durante la vida de una propuesta. Si el host recicla un identificador tras borrar un elemento, necesita invalidar las propuestas anteriores o aportar una revisión propia. Quedan fuera una definición recursiva única, las listas sin identidad estable, la transferencia de hijos entre padres y las reglas de negocio entre grupos, como exigir nombres de campo globalmente únicos. La validación demostrada combina reglas locales de ambas definiciones. Un consumidor que necesite restricciones sobre el documento completo debe proporcionarlas. El ensayo tampoco selecciona una herramienta para generar tipos.

La tercera revisión independiente completa terminó sin hallazgos funcionales pendientes. Pasaron los 15 casos del ensayo en Angular y sus tres recorridos en Chromium, incluidos en las 49 pruebas unitarias y los 23 recorridos de la referencia.

[Implementación Angular](../../apps/reference-angular/src/app/nested-inspector.component.ts) · [Pruebas del host y del DOM](../../apps/reference-angular/test/nested-inspector.test.ts) · [Recorrido en Chromium](../../apps/reference-angular/e2e/nested-inspector.spec.ts) · [Estudio de viabilidad](./CONFIGURATION-EDITOR-STUDY.md#0-probar-el-inspector-con-la-api-disponible).

## Contraste con el primer consumidor Angular

En el consumidor observado, la plantilla sigue cada sección por `section.id` y guarda con esa misma clave su estado de colapso. Sigue cada campo por `field.field` dentro de la sección. El constructor recorre todas las secciones y coloca los controles en un único `FormGroup`, con `field.field` como nombre. El campo carece de otro identificador editorial. Reordenar la configuración conserva estas claves; el tipo `string` por sí solo no garantiza su unicidad ni impide renombrarlas o reciclarlas.

| Qué identifica la clave                      | Ámbito de unicidad que debe validar el host                                                                                                | Ejemplo                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Una sección                                  | Todas las secciones de la configuración.                                                                                                   | Dos secciones con igual clave también compartirían la entrada del mapa de colapso.                         |
| Un campo en la vista                         | Todos los hermanos de su sección, incluidos los elementos de presentación.                                                                 | Un separador y un campo con la misma clave dentro de una sección hacen ambigua la selección.               |
| Un control Angular                           | Todos los controles explícitos y generados del formulario. También cuentan los campos ocultos o deshabilitados y las secciones colapsadas. | Dos campos de entrada llamados `alias` en grupos distintos intentan ocupar la misma entrada.               |
| El control de confirmación de una contraseña | El mismo conjunto de nombres de control. Cada contraseña reserva su clave y la clave derivada con el sufijo `_confirm`.                    | Una contraseña `access` y un campo explícito `access_confirm` colisionan en cualquiera de los dos órdenes. |

En la comprobación en memoria del constructor del consumidor, al repetir un nombre de control prevaleció el último. Los elementos exclusivamente de presentación (`divider` y `html`) no registran controles; pueden reutilizar una clave en secciones distintas. El sufijo `_confirm` está disponible para un campo explícito cuando ningún generador reclama ese nombre. Los títulos y las etiquetas pueden repetirse.

### Decisión del host y prueba neutral

**Decisión para la primera integración.** El inspector debe permitir editar el título de la sección y la etiqueta del campo, y proteger `section.id` y `field.field` una vez asignadas. El ensayo cubre selección, edición y reordenación con claves estables. El contrato del primer consumidor distingue títulos y etiquetas de esas claves. Se aceptan cadenas no blancas y se comparan por su valor exacto, incluidas las mayúsculas. [Identidad de colecciones en SPEC-003](../specs/003-collection-runtime.md).

Cambiar la clave de una sección afectaría al seguimiento de su vista, al estado de colapso, a la selección del inspector y a las propuestas dirigidas a sus hijos. El constructor registra los controles por nombre de campo en un formulario plano, por lo que cambiar solo la sección conserva esos nombres. Cambiar la clave de un campo también afectaría a la búsqueda de su valor inicial, al valor serializado, a los errores de dominio y, en una contraseña, al nombre de su confirmación. En el contraste con el constructor, cargar los valores bajo el nombre anterior dejó al nuevo control con su valor por defecto.

Si un flujo futuro exige renombrar, el host tendrá que migrar esas referencias y los valores en edición, comprobar las colisiones y resolver las propuestas cuyo destino o referencia de posición use la clave antigua. Las reglas entre campos requieren revisar tanto los nombres declarados como el código que lee el registro de valores. Las condiciones y dependencias declaradas por otros modelos solo cuentan cuando la integración las consume.

El fixture representa las secciones con `groups[]` y los campos con `fields[]`. Usa `key` como identidad protegida en ambas colecciones. Comprueba las claves antes de construir el formulario y al confirmar una propuesta sobre el documento vigente. Un diagnóstico de colisión identifica las dos ubicaciones y, si interviene una confirmación generada, el campo que la genera. Un rechazo conserva el documento, el formulario y el baseline aceptados. La regla de unicidad global pertenece al host que construye el formulario plano. En el ensayo genérico sigue siendo válido repetir una identidad de hijo en dos grupos diferentes.

La caracterización del consumidor se hizo en memoria con ejemplos neutrales. La prueba versionada monta un `FormGroup` independiente para verificar qué nombres se registrarían. Tras una edición válida de la configuración reconstruye los controles vacíos. La migración de valores introducidos en un formulario en uso queda fuera del ensayo. [Validación del host](../../apps/reference-angular/src/app/field-key-host.ts) y [casos de prueba](../../apps/reference-angular/test/field-key-host.test.ts).

### Qué ocurre si otro campo reutiliza una clave

En el fixture neutral se abre un borrador de etiqueta y el host acepta una actualización externa antes de confirmarlo. El campo sustituto tiene la misma clave y la misma etiqueta inicial. Ambas coincidencias satisfacen las precondiciones de la operación de edición. Por eso el host comprueba además la continuidad del campo desde la primera pulsación hasta la confirmación.

Si el campo desaparece en una versión aceptada o el host recibe otro objeto en su lugar, el borrador pierde su destino. Aunque vuelva la clave o el usuario siga escribiendo, el inspector rechaza la confirmación. El rechazo conserva el documento vigente, su formulario de vista previa con los valores que contiene y el baseline. Al cancelar, el control vuelve a mostrar la etiqueta aceptada del sustituto y permite iniciar una edición nueva. Una reordenación que conserva el campo permite confirmar la propuesta original.

Esta política se aplica al host plano del ensayo. En una actualización (`loadLatest`), el host comprueba que el mismo objeto de campo sigue dentro de la sección con la clave original. Para mover un campo antes o después de otro, comprueba también el objeto que sirve de referencia de posición. Una recarga que reconstruye los campos desde JSON interrumpe el borrador, aunque el contenido sea idéntico. Una carga completa aceptada (`load`) inicia una sesión de edición nueva. Un consumidor que necesite conservar borradores durante esas recargas tendría que aportar evidencia de continuidad entre versiones.

Desde la raíz del workspace se pueden repetir las pruebas del fixture y del inspector con

```sh
pnpm --filter @schema-engine-internal/reference-angular exec vitest run test/field-key-host.test.ts test/nested-inspector.test.ts
```

### Ciclo de vida del formulario en el primer consumidor

El componente padre monta el formulario compartido en una rama condicional del diálogo. Le entrega las secciones de la definición preparada para el renderer y, por separado, el grupo de controles. Durante la apertura puede transformar la configuración de origen, normalizar campos y completar sus textos de ayuda. Al añadir una ayuda crea un objeto nuevo para ese campo; en las demás ramas de ese recorrido devuelve el campo recibido. Filtrar una lista conserva los objetos que pasan el filtro. La comparación de referencias del inspector debe partir de la definición que finalmente se muestra. El componente examinado prepara esa definición al abrir y carece de un flujo general de recarga periódica de configuración.

Con el diálogo abierto se observaron dos resultados de una consulta asíncrona. Si la respuesta vigente actualiza el valor de un control, el padre conserva la definición y el borrador puede seguir pendiente. Si la respuesta vigente obliga a usar el formulario alternativo, el padre retira la definición compartida y sustituye el grupo de controles. El inspector que se integre deberá cerrar su sesión en esa transición y al cerrar el diálogo. El padre descarta las respuestas antiguas de esa consulta comprobando la revisión y si el componente sigue vivo.

El fixture neutral reproduce la diferencia entre editar un valor de vista previa y terminar la sesión con una propuesta pendiente. El piloto siguiente comprueba la escritura en el documento de origen cuando la preparación ha copiado el campo. [Pruebas del host](../../apps/reference-angular/test/field-key-host.test.ts) y [pruebas del inspector](../../apps/reference-angular/test/nested-inspector.test.ts).

### Piloto de una etiqueta desde la vista hasta el origen

En la ruta estudiada, la aplicación proporciona la configuración al abrir el diálogo. El padre obtiene una configuración resuelta, prepara una definición para el renderer y construye los controles a partir de esa definición. Al añadir una ayuda puede copiar el campo manteniendo su clave y etiqueta. El piloto conserva como fuente el documento que la aplicación proporcionaría al abrir de nuevo el diálogo. La pareja de claves protegidas de sección y campo permite localizar allí la etiqueta cuando la preparación conserva ambas claves y el significado de `label`.

Se comprobó esa ruta en memoria con el método de inicialización y el constructor reales, datos neutrales y servicios locales sustitutos. Se usó una configuración suministrada directamente, sin transformación de la etiqueta, y un campo que recibe una ayuda al preparar la vista. Cambiar solo el texto de la copia visible hizo que recuperase la etiqueta antigua en la siguiente inicialización. En cambio, aplicar la operación de etiqueta a la sección del documento de origen y volver a inicializar con la nueva raíz produjo otra copia con la etiqueta confirmada. La ayuda siguió siendo exclusiva de la vista, el documento inicial conservó la etiqueta anterior y el campo hermano mantuvo su referencia.

Esta comprobación cubre una correspondencia de uno a uno. Para un campo sintetizado, una clave transformada o una etiqueta que el host sobrescriba al preparar la vista, el consumidor tendrá que identificar el origen editable antes de habilitar la confirmación. El piloto verifica la reconstrucción en memoria; la persistencia entre procesos pertenece a la aplicación.

**Reproducir en Angular.** Ejecutar `pnpm reference:dev`, abrir `/#nested-inspector` y elegir **Projected label**.

1. Elegir **Edit Alpha / Access**. Escribir una etiqueta y pulsar **Rebuild projected view** antes de confirmarla. La vista y el JSON de **Authoritative source** conservan la etiqueta aceptada. **Cancel projected edit** vuelve a mostrar ese valor en el inspector.
2. Escribir una etiqueta nueva y pulsar **Confirm projected edit**. El campo visible y el documento de origen muestran el cambio. En Beta hay otro elemento con la misma clave y la misma etiqueta inicial: su etiqueta se conserva. La ayuda generada aparece solo en la vista.
3. Volver a pulsar **Rebuild projected view**. Iniciar otro borrador y salir a **Nested groups** sin confirmarlo. Al volver a **Projected label**, se monta otro inspector desde la fuente que conserva el padre. Reaparece la etiqueta confirmada y el borrador anterior ha caducado.

El [recorrido de Chromium](../../apps/reference-angular/e2e/projected-label.spec.ts) comprueba el JSON del propietario, la etiqueta accesible del campo y la desconexión del nodo de vista anterior. El [inspector de etiqueta](../../apps/reference-angular/src/app/projected-label-inspector.component.ts) genera el control desde el esquema para editar el campo seleccionado y la operación estricta del host para confirmar en el origen.

### Reproducir la colisión en el inspector visual

1. Ejecutar `pnpm reference:dev` y abrir `/#nested-inspector`. Elegir **Flat control names**. El ejemplo empieza con un documento válido: en **Alpha**, `access` es un campo de texto; en **Beta**, `access_confirm` es un campo explícito.
2. En **Alpha**, cambiar el tipo de `access` a `password`. Ese tipo necesita un control de confirmación llamado `access_confirm`. Durante la edición, el inspector señala tanto el campo que genera la clave (`groups[0].fields[0].key`) como el que ya la declara (`groups[1].fields[0].key`). Aunque se pulse **Confirm pending**, el documento conserva su última configuración válida y los valores ya escritos en el formulario de vista previa se mantienen.
3. Cancelar la propuesta o corregir el tipo. Confirmar una edición válida actualiza el documento y la vista previa. Las claves de grupo y campo siguen protegidas.

Para probar dos nombres explícitos, elegir **Beta** y cambiar a `text` el segundo campo, cuya clave `access` se usa inicialmente solo para presentación. Ahora compite con el control `access` de **Alpha**. Ambos casos se pueden provocar con las identidades protegidas. Si el host carga una configuración válida más reciente mientras hay una edición pendiente, el inspector vuelve a calcular el conflicto y las dos rutas sobre esa versión. La confirmación comprueba la misma versión vigente.

[Inspector del ejemplo](../../apps/reference-angular/src/app/flat-control-inspector.component.ts) · [Prueba del recorrido visual en Chromium](../../apps/reference-angular/e2e/field-key-inspector.spec.ts).

## Comprobación de colecciones con el candidato local

En un piloto privado de desarrollo se instalaron los archivos de core y del
adaptador Angular `0.5.0-lab.0` con un lockfile propio y Angular `22.2.5` del
consumidor. Las huellas coinciden con el [manifiesto del candidato](../../scripts/local-lab-candidate.json).
Una repetición aislada del piloto pasó nueve pruebas de sesión y dos recorridos
con Chromium, además de la comprobación de tipos y la compilación Angular.

El recorrido de colecciones abrió primero la vista previa Material original.
Desde el arnés se abrió un inspector para todo el documento. Se editó la
etiqueta de un campo numérico, se movió una sección por delante de su hermana y
se adelantó el campo dentro de su propia sección. Antes de confirmar, la
configuración propietaria seguía igual. La confirmación emitió el documento
completo por `valueChange` y el anfitrión lo devolvió al editor.

La comparación del documento completo comprobó las claves, la etiqueta y los
dos órdenes. También comprobó los metadatos de los hermanos y las dos reglas
de mínimo, incluidos sus valores, mensajes y orden. Al reabrir el inspector y
la vista previa Material se crearon controles nuevos y ambas vistas reflejaron
la configuración aceptada. El recorrido usó datos sintéticos y llega al
documento en memoria del editor. La entrada habitual, la persistencia y el
ciclo de sustitución del borrador anidado quedan como
[criterios de integración del consumidor](./CONFIGURATION-EDITOR-STUDY.md#del-piloto-instalado-al-editor-habitual).
