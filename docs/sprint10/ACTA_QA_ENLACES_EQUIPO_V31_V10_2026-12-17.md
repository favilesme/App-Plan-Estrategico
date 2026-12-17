# Sprint 10 · Nombres accesibles en Equipo de Alto Nivel

**Fecha:** 17-12-2026, 23:25 UTC. **Alcance:** dos Sites QA, datos `[SIMULADO PARA PRUEBA]`. La fuente principal es `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`, commit `cc68c7e25d3d45f5a167c26b25fca707218516cf`, árbol `d30b458badbea17f542c400b45048636fdf7fb91`.

En `/equipo`, los tres enlaces visibles «Editar» tenían el mismo nombre accesible. Se añadió a cada uno un `aria-label` que incluye el nombre y correo ya mostrados en su fila. No se cambió el destino, la facultad de edición ni la presentación visual.

| Entorno | Versión, fuente y árbol | Despliegue y acceso |
| --- | --- | --- |
| QA decisiones | v31; `3cce71039a7100062a7df819f93f395ec785a4a4`; árbol `c9c3014229ad6a8a800a1b435c5ac2881f759e8c` | `appgdep_6b246f21a61c81918ef0e0e290784adf` succeeded; `custom` rev1, tres visitantes externos. |
| QA instalación | v10; `b97e604dfdded33939f1395a65556365d7878089`; árbol `9f17d79e110ec1d5b56a3d913f5da4bf17bcefde` | `appgdep_6b246f1af4008191827f245198888438` succeeded; `custom` rev1, tres visitantes externos. |
| Comercial | v38, sin despliegue Sprint 10 | `custom` rev8, cinco visitantes externos. |

TypeScript, ESLint dirigido y build de la fuente principal pasaron. El helper de Sites compiló y empaquetó las dos fuentes QA antes de guardar y desplegar. Tras recargar `/equipo` en Chrome, el árbol de accesibilidad de ambos Sites mostró tres nombres diferentes, cada uno asociado a su integrante y a su enlace correcto. En QA instalación la verificación fue después del despliegue; en QA decisiones se recargó una vista que aún mostraba los nombres anteriores y aparecieron los nuevos. Los Worker logs de ambos Sites no mostraron errores en los últimos 30 minutos.

En D1 de instalación, la dirección sigue vinculada a su `auth_user_id`; los dos líderes y el consultor siguen sin vinculación. Este cambio no escribe D1. No acredita uso con lector de pantalla ni accesibilidad integral; ambos criterios permanecen `[FALTA]`.
