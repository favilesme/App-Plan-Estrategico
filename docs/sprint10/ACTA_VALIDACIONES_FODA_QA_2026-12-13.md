# Sprint 10 · Participaciones nominales en FODA base QA

**Fecha de verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, versión desplegada v5; D1 `DB` del mismo Site. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. Esta acta registra validaciones y elegibilidad; **no constituye aprobación ni cierre de la lista por dirección**.

## Lista evaluada

Set `b451b5f1-cbe3-4a68-bf6e-1e348743b90d`, **v1, revisión 4, `draft`**, con cuatro factores propuestos F1, D1, O1 y A1 y una evidencia por factor. El diagnóstico antecedente cuenta con aprobación nominal del consultor, documentada en [acta diagnóstica](ACTA_APROBACION_DIAGNOSTICO_QA_2026-12-13.md). No existen todavía puntajes FODA cuantitativos ni una versión FODA congelada.

## Verificación de participaciones y auditoría

La consulta de `foda_validations` encontró **cuatro filas** sobre la misma versión/revisión, todas `validated`. Corresponden a **tres miembros nominales distintos**: la cuenta de dirección guardó dos veces la misma decisión. Los cuatro eventos `foda.list_validated` de `audit_events` atribuyen cada escritura al miembro y correo correspondientes, con `version=1`, `revision=4`, decisión, fundamento e ID de validación coincidentes. Las fechas D1 están en UTC y, para este caso, corresponden a la noche del 13 de diciembre en America/Guayaquil.

| Participante nominal | Rol en `members` | Validación vigente / evento de auditoría | Fundamento registrado |
| --- | --- | --- | --- |
| `favilesme@gmail.com` | Propietario, líder y dirección | `7145456b-2a36-479a-9b53-ed4fbf95c461` / `63cd510e-45c8-434e-970c-a1224b0f40a2` | `[SIMULADO PARA PRUEBA] Se aprueba para simulación.` |
| `[CORREO RESERVADO · LÍDER B]` | Líder | `cad91f8d-a759-4010-a95b-f4508614236b` / `661cce14-39f3-4897-91fd-fd699e2e9ed2` | `[SIMULADO PARA PRUEBA] Valido para simulacion.` |
| `[CORREO RESERVADO · LÍDER A]` | Líder | `ed54037b-3178-49ce-8cd9-2cb60a55e27a` / `2c2fd4d6-95c0-4416-81a5-67f3c9494537` | `[SIMULADO PARA PRUEBA] Validado para simulación.` |

La primera fila histórica de dirección es `6f299f62-3bcc-41e9-9ada-a80c0f675d47`, auditada en `00cddeb0-28d6-4288-bf38-235c16754f8b`. **No cuenta como una cuarta persona ni una cuarta participación vigente.** No se observó una solicitud de cambios ni una duda que active revisión excepcional del consultor. Las tres cuentas están activas y sus roles en `members` corresponden a las participaciones registradas.

Tras recargar `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site/modulos/foda`, la UI alojada mostró **“3/3 participaciones válidas · director incluido”**, los tres nombres y fundamentos, lista **v1 revisión 4 borrador**, y **“La dirección ya puede aprobar y congelar la lista”** con el botón `Aprobar y congelar FODA base`. Esa observación confirma que la UI deduplica la participación vigente por miembro para el quórum. No se pulsó el botón.

## Estado y siguiente decisión

`foda_set_snapshots` sigue vacío; no hay aprobación FODA en `approvals`; el set permanece `draft` y `module_progress.analisis-interno` y `.analisis-externo` permanecen en 75 % `in_progress`. El quórum habilita **una decisión humana de dirección**, pero no la sustituye. La cuenta `favilesme@gmail.com` debe revisar los cuatro factores y sus evidencias y, si está de acuerdo, ejecutar el cierre desde su propia sesión. Después se comprobarán snapshot, factores, versión, historial y auditoría en D1; luego podrá ensayarse una solicitud de corrección y reapertura sin borrar el cierre previo.

No se modificaron el Site comercial, accesos, datos reales ni aprobaciones anteriores. Sprint 10 continúa abierto.
