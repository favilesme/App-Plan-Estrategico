# Sprint 10 · Validación de referencias de evidencia MDEP con IA

**Corte:** 19-12-2026, 16:54 UTC. **Resultado:** defecto P2 corregido en fuente y dos Sites QA; el recorrido IA alojado de la instalación nueva sigue pendiente. **Sprint:** NO-GO.

## Defecto y corrección

La validación de la respuesta MDEP aceptaba una lista como `E1, E1` dentro de una afinidad. Esas referencias se convertirían al mismo ID de evidencia y podrían presentarse dos veces en un borrador IA. El validador ahora exige tres direcciones distintas, puntuaciones permitidas, fundamento no vacío, referencias conocidas y **sin duplicados** antes de guardar. La propuesta sigue siendo provisional y no modifica por sí misma la decisión humana ni aprobaciones anteriores. Los borradores históricos conservan su lector compatible; no hubo migración.

## Código, pruebas y despliegues

| Superficie | Commit / árbol | Resultado |
| --- | --- | --- |
| Fuente principal, GitHub `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega` | `7b9749169c2a964cd1c675afcf62770db8b8c431` / `ca29e6dce87901d4991061af8870af0e7498c0c4` | 99/99 Node, 4/4 pruebas focales, ESLint focal, TypeScript y build aprobados. |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | `737c52e19ceca8af34f28758dc94277fdaabb90e` / `0bc2453beaef2ed995a2d14b3da636641fb397a9` | v51, `succeeded`, 19-12-2026 16:54:06 UTC; archivo `sha256:98d4487cc93b0ed5067e1ead4d4900b5595ce259954452ebd74d1e091302baf6`. |
| QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | `1527c787c6c76daa79eaef1e524a9bc546a0783f` / `ff31428ffaf605689ac13d02827db2003c9c777c` | v30, `succeeded`, 19-12-2026 16:53:59 UTC; archivo `sha256:a489a7c39d34416d3544ec2a82862697ef22a6bba70ea45f9912212c35448321`. |
| Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | Sin cambio Sprint 10 | v38, acceso `custom` rev8. |

Ambos QA conservan acceso `custom` rev1. La instalación nueva conservó en D1 `approvals=2`, `planning_baselines=0`, `followup_period_events=0` y `export_documents=0` tras el despliegue. No se usaron datos reales ni se emitió una nueva propuesta IA. Por ello, la prueba focal demuestra el rechazo local de respuestas incorrectas y la compilación del cambio en QA; **no demuestra** aún una llamada MDEP real, consumo/coste ni revisión nominal en esa instalación.

La lectura de logs de Worker de ambos QA a las 16:55 UTC, filtrada a errores de los 15 minutos anteriores, devolvió **0 eventos**. Esto no sustituye una solicitud MDEP alojada ni garantiza ausencia de errores en rutas no recorridas.

La [reproducibilidad del clon limpio anterior](ACTA_QA_CLON_LIMPIO_COMMIT_ACTUAL_2026-12-19.md) se probó antes de este cambio; la nueva fuente se compiló y ejecutó en los checkouts indicados. El [control de cierre](SPRINT_10_QA_CLOSURE.md) permanece abierto.
