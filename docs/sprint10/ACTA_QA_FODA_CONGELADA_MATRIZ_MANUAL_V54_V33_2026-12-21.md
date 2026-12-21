# Sprint 10 · FODA congelada y matriz manual habilitada en QA

**Corte:** 21-12-2026, 14:23 UTC. **Ámbito:** solo Sites QA y datos `[SIMULADO PARA PRUEBA]`. Fuente principal: `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`, código `7e50bf4a10f8f389e396249b98f0fc6f8e615264`, árbol `663618ce2a2a174eee26c78e62c4eef0b9520657`. La fuente comercial y el Site comercial v38 no se modificaron.

## Decisión humana y persistencia

Dirección informó que aprobó y congeló FODA base. La D1 de [QA instalación nueva](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda) confirma la lista `a6d1f0d2-1ad0-4201-9d70-cc4aff981e9f`, **v1/revisión 6**, estado `frozen`, `frozen_at=2026-12-21 14:16:06 UTC`, por el miembro de dirección `oeOd…`. El snapshot `bda98c01-5588-4af2-bf51-c1e9ad9292d5` guarda los IDs de las tres participaciones vigentes (`fed5ffc8…`, `ebbbd695…`, `86943736…`) y de la resolución consultiva `8c81eb5d…`. El evento de auditoría `foda.list_frozen` `cb6eb049-a33d-4e89-bbe1-9c32849f47e4` atribuye el cierre a dirección y relaciona los seis factores F1, F2, D1, D2, O1 y A1. Los módulos de análisis interno y externo figuran `approved`. La lectura del campo JSON extenso del snapshot quedó truncada por el conector; no se declara una comparación íntegra byte a byte de ese JSON.

## Defecto y corrección

La página y la acción de guardado de la matriz exigían una sugerencia IA para registrar la nota final. Esa obligación contradecía el flujo documentado: la IA **puede** proponer un borrador y el Equipo de Alto Nivel define la calificación con fundamento y evidencia. En la instalación nueva, que carece de `OPENAI_API_KEY`, la puerta bloqueaba de hecho el avance. El commit `7e50bf4` deja la propuesta IA opcional y conserva validación de escala 0/1/3/9, justificación, evidencia del par, versión, auditoría y revisión humana.

La corrección pasó TypeScript, ESLint dirigido, 5/5 pruebas focales de matriz, 99/99 pruebas Node y build en fuente principal. Los dos checkouts QA pasaron TypeScript, lint dirigido, pruebas focales y build. No cambió el esquema D1. Estos controles no prueban por sí solos el guardado alojado de una nota final.

| Site | Despliegue verificado | Fuente Site |
| --- | --- | --- |
| QA instalación nueva `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | v33 `appgdep_6b29359cedb88191b51f7fdce4b454d5`, `succeeded` | `920b160fa1a873a0513738127ca0d00a39629c95` |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | v54 `appgdep_6b2935c73560819195048723b95d1321`, `succeeded` | `7c346214dc715ebd55e9b258c9c5ec0e947c8ff3` |

En [la matriz alojada del QA nuevo](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda/matriz?matrix=dacc9ae1-811a-42da-b078-9b4260ef7b23), el operador QA propietario abrió un borrador **sin atribuir una calificación al equipo**. D1 confirma matriz `dacc9ae1-811a-42da-b078-9b4260ef7b23`, lista v1, matriz v1/revisión 0, `status=draft`, snapshot fuente exacto y `module_progress.foda=in_progress`, FO 0/2 y DA 0/2. La interfaz muestra el botón IA deshabilitado por falta de secreto y, simultáneamente, el formulario manual de calificación final con justificación y evidencia. Las tablas de notas finales y zonas cualitativas siguen vacías. Se comprobó disponibilidad del formulario, **no** un guardado final ni aprobación de matriz.

**Prueba negativa alojada, 14:27 UTC:** al intentar «Guardar calificación final» sin seleccionar nota, la validación nativa enfocó «Calificación final del equipo» y mostró «Please select an item in the list». D1 conservó la matriz en revisión 0 y `foda_cross_scores` vacía. Esta prueba cubre solo el campo requerido de nota en la sesión propietaria; no cubre errores de justificación/evidencia ni el guardado válido por un líder.

## Siguiente puerta

La [guía de matriz](GUIA_MATRIZ_FODA_INSTALACION_NUEVA_2026-12-21.md) propone notas y fundamentos sintéticos para lectura y acuerdo del equipo. Después, los líderes deben registrar las notas desde sus sesiones, dirección revisarlas y el consultor revisar la versión vigente. La solicitud IA en la instalación nueva, su atribución de tokens/coste, la línea base, los cortes y PDF históricos, permisos multirol, recuperación y accesibilidad integral siguen `[FALTA]`. **Sprint 10 continúa NO-GO.**
