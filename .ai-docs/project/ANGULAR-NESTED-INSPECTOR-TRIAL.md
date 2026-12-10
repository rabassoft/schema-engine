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
