# Sprint 10 · Integridad del cierre FODA en QA v5

**Fecha:** 13 de diciembre de 2026, America/Guayaquil. **Alcance:** solo fuente Sprint 10 y Site QA de decisiones; caso `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. El Site comercial permanece fuera de esta publicación.

## Defecto y corrección

La acción `freezeFodaSet` de la fuente anterior actualizaba el set a `frozen` **antes** de iniciar el batch que guardaba factores aprobados, snapshot y auditoría. Si el segundo paso fallaba, D1 podía conservar un set cerrado sin snapshot histórico. `reopenFodaSet` ya usaba batch, pero un segundo intento obsoleto podía ejecutar sentencias posteriores aunque la transición de versión no cambiara ninguna fila.

En `app/foda-actions.ts` se agrupó el cambio de estado, el snapshot, el estado de los factores y el evento de auditoría del cierre en **un solo `D1Database.batch()`**. Las sentencias posteriores comprueban la versión/revisión esperada o la existencia del snapshot creado; se verifica que las filas de transición, snapshot y auditoría se escribieron. En reapertura, el cambio de versión, los factores y la auditoría usan batch, guardas de versión y un control contra eventos duplicados. La historia cerrada se conserva al reabrir.

## Pruebas y publicación QA

| Control | Resultado |
| --- | --- |
| Miniflare/D1 con SQL extraído de la acción real | **3/3**: fallo forzado al insertar snapshot revierte el cierre completo; revisión obsoleta escribe 0 filas; cierre correcto crea un snapshot y un evento; reapertura correcta crea un evento y el reintento obsoleto escribe 0 filas. |
| Regresión FODA relacionada | **12/12** contando las tres pruebas anteriores, reglas de quórum, cobertura F/D/O/A, duplicados y cruces. |
| TypeScript | `tsc --noEmit -p tsconfig.sprint9-check.json` pasó en fuente principal y fuente QA. |
| Build QA | Vinext/Vite completó las cinco fases con Node independiente del runtime. El Node del shell no pudo cargar el binding nativo Rolldown de la dependencia instalada; no se reinstalaron paquetes ni se borraron dependencias. |
| Fuente QA | `16_SPRINT_10_QA_DECISIONES`, commit `40893e7425ebb2d1dd2069b17a6589f87e02fdc1`, mismo archivo `app/foda-actions.ts` que la candidata principal. |
| Site QA | v5 `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_eae2fe37383081918e87b12268537b8f`, despliegue `appgdep_6b1edea0e7748191b5c2767607a31cd3` **succeeded**, URL QA sin cambio. Archivo desplegado `sha256:fcd40bc09fe14b97b67dd5bf5873d5bad893799924f90850f5a6e5da9ba9bb6d`. |
| Accesos | `custom`, revisión 1; propietario, consultor y dos líderes nominales, sin modificaciones. |

Tras desplegar, D1 conservaba siete aprobaciones, incluida `diagnostic.review` aprobada; tres antecedentes diagnósticos; FODA set v1 revisión 4 `draft`, cuatro factores, cero validaciones y cero snapshots; cero líneas base y cero eventos de cierre trimestral. La pantalla FODA recargó y mostró los cuatro factores y **0/3 participaciones válidas**, dirección pendiente.

**Límite:** estas pruebas acreditan atomicidad local y ausencia de regresión visible al cargar QA v5. Falta ejercer un **cierre y una reapertura reales alojados** con decisiones nominales y comprobar snapshot, versiones y auditoría en D1. No se ha emitido ningún PDF. El equipo debe decidir sobre los cuatro factores antes de cerrar; el consultor solo interviene en la revisión excepcional si surge una duda. Sprint 10 sigue abierto.
