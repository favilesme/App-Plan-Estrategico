# Sprint 10 · Propuestas IA FODA en Site QA

**Fecha:** 14 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`. Todo el escenario es `[SIMULADO PARA PRUEBA]`. Esta acta registra propuestas provisionales; no registra elección, aprobación ni consumo monetario comprobado por el propietario.

## Configuración y despliegue

- El propietario informó que configuró `OPENAI_API_KEY` solo en QA. El conector Sites confirmó el nombre de la variable como **secreto**, con valor oculto, en la revisión de configuración **3**, actualizada `2026-12-14T13:23:44.208824+00:00`. El Site mantuvo acceso `custom`, revisión 1, y versión de fuente **v10**.
- El despliegue anterior `appgdep_6b1f5ca96c548191b6c65776531a2db1` aún usaba la revisión de configuración **1**. Por ello, la matriz alojada seguía mostrando «Preparar propuesta con IA» deshabilitado. Se volvió a desplegar **la misma versión v10**, sin cambios de código ni de audiencia, solo en QA.
- Nuevo despliegue QA `appgdep_6b1fee96f1808191aa17d5b46ee3c8bc`, estado `succeeded`, configuración **revisión 3**, a las `2026-12-14T13:26:51.657668+00:00`. Versión `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_3375892570cc8191a19ae09d9d7048d3`. Tras recargar, el botón quedó habilitado.

## Ensayo alojado y lectura D1

Matriz `f6f3ca1b-7e02-44a4-8a4a-de10e3525f66`, FODA base v2, matriz v1, ligada a snapshot `cbed1904-3f40-4069-9cd7-c7ef59dd872f`. Se solicitó **una propuesta por cruce** desde la sesión propietaria `favilesme@gmail.com` y se comprobó el resultado en la pantalla y en D1.

| Cruce | Propuesta IA | Registro D1 y auditoría |
| --- | --- | --- |
| FO, F1 × O1 | **3**, provisional. La explicación relaciona preparación y cierre documentados de los talleres con la convocatoria ficticia, y advierte que esta no garantiza demanda real. | `foda_cross_scores.id=f42f2104-f87e-4769-b395-0bff7d02b2d8`; evento `foda.ai_suggestion_created` `a3574caf-f1c5-4b3e-8f96-d2bfa09bbb2b` a las `2026-12-14 13:27:06` UTC, actor `favilesme@gmail.com`, modelo registrado `gpt-4.1-mini`, `provisional=true`, dos IDs de evidencia. |
| DA, D1 × A1 | **9**, provisional. La explicación relaciona la falta ficticia de una tabla consolidada con el acortamiento ficticio del plazo y plantea un posible impacto elevado. | `foda_cross_scores.id=021e520a-10fc-40b7-af74-df5f00288769`; evento `foda.ai_suggestion_created` `81f6987c-75c2-441b-854a-56241073dacd` a las `2026-12-14 13:27:22` UTC, mismo actor y modelo, `provisional=true`, dos IDs de evidencia. |

En ambos registros, `final_score` y `final_rationale` permanecen **nulos**, `final_evidence_ids_json=[]` y `updated_by_user_id` es nulo. La matriz pasó de revisión 0 a **2** y permanece `status=draft`, sin `approved_by_user_id` ni `approved_at`. `planning_baselines` y `followup_period_events` siguen con **cero filas**. Por tanto, las llamadas IA no se confundieron con una calificación ni aprobación humana.

## Dictamen y siguiente puerta

**Criterio parcial superado:** la clave configurada como secreto en QA fue aplicada al despliegue; las dos propuestas sintéticas se generaron, mostraron, persistieron y auditaron como provisionales. Esto acredita ejecución de llamadas IA desde este Site, pero **no acredita el coste facturado, saldo, límites ni titularidad de la cuenta API**; ese control corresponde al propietario desde su cuenta, sin compartir claves.

La dirección y los líderes deben **elegir las dos calificaciones finales** con fundamento y evidencia desde sus sesiones nominales; luego se completan FA/DO, votaciones, revisión del consultor y aprobación de dirección. El asistente no tomará esas decisiones humanas por ellos. Los módulos posteriores, los PDF y la accesibilidad completa aún requieren ensayo. El Site comercial no se modificó y Sprint 10 sigue abierto.
