# Sprint 10 · Acta QA de privacidad en propuestas FODA con IA

**Corte:** 19-12-2026, 16:42 UTC. **Resultado del cambio:** aprobado en código y despliegue QA. **Dictamen del Sprint:** NO-GO.

## Hallazgo y corrección

La solicitud FODA enviada a OpenAI incluía los UUID internos de los factores y de sus evidencias. Además, el botón «Preparar propuesta con IA» no explicaba qué contenido se compartía. La fuente principal ahora sustituye esos identificadores por referencias temporales E1, E2, etc. y códigos F1/O1 o D1/A1. Valida las referencias de la respuesta y las convierte en IDs internos únicamente dentro del Site antes de guardar el borrador. La pantalla indica que se envían las descripciones de los factores, el enunciado, tipo, detalle de fuente y período de las evidencias; recuerda comprobar autorización de la organización y que el resultado es un borrador.

Esta minimización **no oculta a OpenAI el contenido textual de los factores y las evidencias**. La decisión de enviar contenido del cliente y su base de autorización siguen siendo condiciones de uso. No se hizo una nueva llamada a OpenAI en este ensayo.

## Evidencia técnica

| Superficie | Commit / árbol | Versión y despliegue |
| --- | --- | --- |
| Fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, GitHub `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega` | `63e2bc3b607c2d63103962fcc6bd376ce23b331d` / `cee5f84bb4f316dedb5485959e65495aa76a0d7a` | Código enviado a GitHub; sin publicación comercial. |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | `2bd348b491efd65a0de047bafedaf1680795681b` / `90dbf4c302426c29c1ad42777edf806d277e3bdd` | v50, `succeeded`, 19-12-2026 16:41:26 UTC; archivo `sha256:937eb3743e1ef1349fe7c25ecc85b882d8920423693f2b0bf88ff222389d7c7f`. |
| QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | `48e885264ddabbf641392a13cd7f7794b650df08` / `d6f42efca8f0b05d22af6a3f7b964a10838baf7e` | v29, `succeeded`, 19-12-2026 16:41:20 UTC; archivo `sha256:2f91a623493057e28d93ed07ea9d75df3d1f710a70392a45e2ec2c0cd42484b0`. |
| Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | Sin cambio Sprint 10 | v38; acceso `custom` rev8. |

Los dos Sites QA conservaron acceso `custom` rev1 y las cuatro cuentas autorizadas anteriores, sin nuevas invitaciones. No hubo cambios de esquema ni migración. La fuente comercial `10_SPRINT_6_SITE_SOURCE` no se modificó.

## Pruebas y límites

- Fuente principal: 98/98 pruebas Node, ESLint de los archivos afectados, TypeScript y build aprobados.
- Cada checkout QA: prueba focal de referencias, TypeScript y build aprobados antes del empaquetado; ambas versiones se publicaron con su commit y archivo correspondientes.
- Browser QA: QA decisiones v50 mostró la matriz FODA previamente aprobada con sus evidencias y votos intactos. QA instalación v29 mostró la puerta «Abrir la matriz» porque la FODA base aún no está congelada. Por estas puertas **no se pudo observar el nuevo aviso junto al botón en un flujo alojado editable**, ni ejecutar una nueva propuesta IA sin alterar el ensayo. La verificación de ese aviso y del tratamiento de una respuesta real permanece pendiente.
- No se alteraron D1, las aprobaciones ni los datos comerciales mediante este cambio.
- Lectura D1 posterior al despliegue en QA instalación (`DB`): `approvals=2` (solo misión y visión v3), `planning_baselines=0`, `followup_period_events=0`, `export_documents=0` y un set FODA en borrador. La configuración confirmó que `OPENAI_API_KEY` sigue ausente en esta instalación; permanece como secreto solo en QA decisiones. No se leyó ni expuso valor de secreto.

El cambio reduce identificadores transmitidos y aclara el contenido compartido; no acredita privacidad integral, control de consumo ni cierre del Sprint. Véanse [defectos y límites](KNOWN_ISSUES.md) y [control de cierre](SPRINT_10_QA_CLOSURE.md).
