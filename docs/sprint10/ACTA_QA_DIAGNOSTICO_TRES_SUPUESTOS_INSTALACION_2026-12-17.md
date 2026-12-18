# Sprint 10 · Captura de diagnóstico en la instalación QA nueva

**Comprobación:** 17-12-2026, hora de Ecuador; los eventos D1 se registraron entre `2026-12-18 00:00:11` y `00:02:40` UTC. **Site:** instalación QA `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v12, ciclo sintético `b41775fa-e0cd-4201-9703-258138ea829f`. No se usó el Site comercial.

Se registraron mediante la UI tres antecedentes derivados de la [ficha sintética candidata](FICHA_SINTETICA_QA_INSTANCIA_2025_2027.md), uno por ámbito. Cada texto, período y referencia comienza con `[SIMULADO PARA PRUEBA]`; los tres se clasificaron **`supuesto`**, no `dato`. La ficha es una propuesta de ensayo, no evidencia independiente de una empresa o mercado.

| Ámbito | ID y versión D1 | Contenido y límite |
| --- | --- | --- |
| Operativa | `c4525b29-6e15-44b3-9a0a-42f767c4c401` v1 | Lista de preparación/cierre y actas separadas como hipótesis de F1/D1; falta comprobar prácticas fuera del ensayo. |
| Comercial | `4823652f-b656-41e0-8d5e-91351f17aebc` v1 | Solicitud ficticia O1; no acredita demanda, contratación ni aceptación real. |
| Financiera | `8dbba458-8c1e-479c-b08f-bc213284b5be` v1 | Estimaciones sin ficha común D2; ningún importe ni gasto ejecutado se presentó como hecho. |

La UI mostró sucesivamente 1/3, 2/3 y 3/3 ámbitos; al final mostró **75 % de progreso** y «revisión pendiente». D1 `diagnostic_inputs` contiene las tres filas v1, cada una con `source_type=documento`, período sintético, referencia concreta a la ficha y autoría de la cuenta propietaria como operador QA. `audit_events` contiene tres `diagnostic.input_saved` con mismo sujeto, actor, fecha y contenido actual que cada fila. `approvals` seguía vacía en esta instalación al cotejarla.

**Resultado:** captura, clasificación, persistencia y auditoría comprobadas. **[FALTA]** revisión del consultor sobre estas versiones y cualquier evidencia empresarial real; no se presume aprobación metodológica. Los supuestos no se convierten en datos verificados por llenar los tres ámbitos.
