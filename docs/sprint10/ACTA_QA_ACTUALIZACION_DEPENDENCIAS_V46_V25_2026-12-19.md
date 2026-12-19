# Sprint 10 · Acta de actualización de dependencias y regresión QA

**Corte:** 19-12-2026, 15:47–15:50 UTC. **Ámbito:** fuente principal y dos Sites QA. No se modificó el Site comercial ni sus datos.

## Fuente, causa y corrección

- Repositorio activo: `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`. `git ls-remote` y HEAD local coincidieron en `6ff1c782504fb8b14ee58564510a64f637a1c951`; árbol `5430c5ec4d0453f1031ab32601c3a4f1edca0bf8`.
- El análisis npm de la fuente anterior arrojó **1 alerta crítica, 3 altas y 3 moderadas en dependencias de producción**; el análisis completo arrojó **4 críticas, 14 altas, 18 moderadas y 1 baja**. Son avisos de paquetes, no prueba de explotación de la aplicación.
- Se actualizaron Next.js, React, React Server DOM, Zod, Sharp, Vinext, Vite, Wrangler y dependencias relacionadas, con lockfile fijado. Se adaptaron cinco pruebas D1 a la API de Miniflare v5, conservando sus aserciones de concurrencia y atomicidad. El cambio está en el commit anterior.
- Sobre el nuevo lockfile, el mismo análisis npm dio **0 alertas de producción**. El análisis completo dio **0 críticas, 0 altas y 8 moderadas** en dependencias de desarrollo/compilación. Las moderadas siguen bajo seguimiento; cero avisos en producción no demuestra ausencia total de vulnerabilidades.

## Validación reproducible

| Comprobación | Resultado observado |
| --- | --- |
| `npm ci` con lockfile fijado | Satisfactorio en fuente y dos checkouts QA. |
| Node `--experimental-strip-types --test tests/*.test.mjs` | 95/95 satisfactorias, 0 fallidas. |
| Python unittest | 19/19 satisfactorias, 0 fallidas. |
| Migraciones SQL | Script aplicó `0000`–`0023` en ensayo local. |
| ESLint, TypeScript, build Vinext | Satisfactorios en fuente; TypeScript y build satisfactorios también en ambos checkouts QA. |
| Smoke alojado, instalación nueva | Filosofía cargó con 10/10 respuestas, misión y visión v3 aprobadas y tres valores v1 pendientes; Exportaciones mostró 28 condiciones faltantes y ninguna emisión. |
| Smoke alojado, QA decisiones | Exportaciones cargó con LB-1 archivada y cuatro PDF de planificación. Descarga del PDF `3c04c606-3af9-4647-a636-b57ea796ad2e` exitosa: **751908 bytes**, SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`, igual a la UI y al registro D1 previo. |

## Despliegues y persistencia

| Site | Versión, fuente y despliegue | Estado |
| --- | --- | --- |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | v46; SHA `5be52d6bec94c3a2f91a3043c02cf45250178a38`; `appgdep_6b26a71a5b908191ab0034c5255be158`; 19-12-2026 15:47:44 UTC | `succeeded`, acceso `custom` rev1, 3 visitantes. D1: 1 línea base, 4 PDF archivados. |
| QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | v25; SHA `cb5e4ed14214c0cf757b69bce1b6c56b8a497b2f`; `appgdep_6b26a721ad20819191cae57b0861f09b`; 19-12-2026 15:47:51 UTC | `succeeded`, acceso `custom` rev1, 3 visitantes. D1: 2 aprobaciones de misión/visión, 3 valores y 3 diagnósticos, 0 validaciones FODA, 0 líneas base, 0 cierres y 0 PDF. |
| Comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | v38 | Sin despliegue Sprint 10; acceso `custom` rev8, 5 visitantes. |

La comparación D1 posterior al despliegue verificó las cantidades anteriores; las filas de valores y diagnósticos conservaron versión 1. El smoke alojado prueba carga de esas dos pantallas y una descarga propietaria, no el recorrido completo ni la denegación de otros roles. La instalación nueva sigue sin línea base ni cortes elegibles. **Sprint 10 permanece NO CERRADO / NO-GO.**

**Comprobación adicional, 15:55 UTC:** `get_site_worker_logs` para ambos QA, `errors_only=true`, ventana de 30 minutos y límite de 25 eventos, devolvió **0 eventos de error** en cada Site. La ausencia de eventos en esa ventana no demuestra ausencia general de fallos ni sustituye monitorización continuada.
