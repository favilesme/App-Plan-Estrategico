# Sprint 10 · Concurrencia de valores y diagnóstico, QA v4

**Fecha:** 12 de diciembre de 2026, America/Guayaquil. **Alcance:** fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, fuente derivada `16_SPRINT_10_QA_DECISIONES` y Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6`. Todo dato de ensayo es `[SIMULADO PARA PRUEBA]`.

## Defecto y corrección

La acción que guardaba un valor comprobaba su versión antes de la escritura, pero su `UPDATE` no la condicionaba. La acción de diagnóstico tampoco recibía una versión esperada. Dos sesiones podían leer la misma versión, pasar la comprobación y guardar sucesivamente, con pérdida silenciosa de una edición. Las respuestas de filosofía ya tenían un control atómico; se aplicó el mismo criterio a los valores y al diagnóstico:

- El formulario de diagnóstico envía la versión visible (`0` para alta). El servidor valida un entero no negativo y compara con la versión leída.
- Los dos `UPDATE` exigen `WHERE ... version = ?`; una escritura obsoleta no cambia filas. D1 agrupa escritura y evento de auditoría; este se inserta solo cuando `changes() = 1`.
- Si la versión cambia antes de escribir, la interfaz vuelve al registro vigente con un aviso `role="alert"`: «Este contenido fue modificado por otra persona. Revisa la versión actual antes de guardar.»
- Los permisos y el ciclo de la organización se siguen comprobando en el servidor. No hubo migraciones ni cambios en las aprobaciones.

## Pruebas de código

En la fuente principal se ejecutaron dos carreras SQLite con los `UPDATE` extraídos del código: **2/2 pasaron**, con una sola escritura ganadora, versión 2 y un solo evento por carrera. En Miniflare/D1 se ejercitaron los SQL de valores y diagnóstico: una escritura con versión 1 produjo `[1, 1]` (registro y auditoría), la siguiente con versión obsoleta produjo `[0, 0]`; **2/2 pruebas D1 pasaron** contando la prueba de respuestas de filosofía. TypeScript dirigido y `git diff --check` pasaron en ambas fuentes; el build completo de la fuente QA pasó las cinco fases. Las pruebas locales de carrera no sustituyen el recorrido alojado con usuarios nominales distintos.

## Publicación y ensayo alojado

La fuente QA se guardó en commit `17699828b437ec0b11efdd654c610f7d24665500`, árbol `312dbd0c0f242b29dea8cc6bec17bcedeb0c6779`. Sites guardó **v4**, ID `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_cf1fe3c4d51c81918c8bce567c940745`, archivo SHA-256 `993d7f153254e3943d6a0dd2ee80fdcf5f312cce7e131b2137c7c184a71716f9` (7 505 920 bytes, 210 archivos). El despliegue QA `appgdep_6b1e0e097f6881919f2f75b2c12da3ca` devolvió `succeeded` a las `2026-12-13T03:16:31Z` (22:16 del 12 de diciembre en Guayaquil), en `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site`.

Se abrieron dos pestañas de la misma sesión propietaria sobre la fila financiera `ef66cce2-d911-4004-addf-f52ec60b796c`, ambas desde v2. La primera guardó **sin alterar el texto sintético**, para crear v3. La segunda intentó guardar la versión antigua y recibió el aviso de conflicto; la lista mostró v3. D1 confirmó exactamente tres eventos `diagnostic.input_saved` para esa fila (alta, cambio v1→v2 y ensayo v2→v3); el nuevo evento es `8fa89f20-31bf-4e4f-b4fd-aee4ba4d584d`, atribuido a `favilesme@gmail.com`. El intento obsoleto no creó v4 ni otro evento. Las otras dos filas siguen en v1 y mantienen clasificación y `[FALTA]`.

Tras el ensayo, D1 mostró solo las dos aprobaciones anteriores de misión v3 y visión v4; `module_progress.organizacion` sigue 93 % pendiente de valores y `module_progress.diagnostico` 75 % pendiente de revisión. `planning_baselines` y `followup_period_events` están vacías. El Site comercial continúa en v38; no hubo publicación comercial, ampliación de accesos ni uso de datos reales.

## Límite y siguiente puerta humana

El ensayo alojado ejercitó dos pestañas de **una misma cuenta**, no dos identidades concurrentes; el ensayo nominal anterior cubrió las respuestas de filosofía. Queda pendiente el recorrido con roles distintos en valores, diagnóstico, línea base y períodos. Dirección y líderes deben decidir si los tres valores sintéticos del [acta de etapa 6](ACTA_ETAPA_6_VALORES_DIAGNOSTICO_QA_2026-12-12.md) representan el escenario de prueba; luego el consultor `faviles@animapraxis.org` debe revisarlos desde su cuenta, y revisar la recopilación diagnóstica conservando el supuesto comercial como `[FALTA]`. Estas decisiones no se infieren de las pruebas técnicas. Sprint 10 permanece abierto.
