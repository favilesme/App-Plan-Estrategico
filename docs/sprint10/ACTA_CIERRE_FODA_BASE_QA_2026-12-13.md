# Sprint 10 · Cierre alojado de FODA base en QA

**Verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v5, y su D1 `DB`. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. La decisión de cierre fue tomada por dirección desde su cuenta; Codex verificó el resultado sin ejecutar la acción.

## Resultado verificado

| Control | Evidencia alojada |
| --- | --- |
| Estado del set | `foda_sets.id=b451b5f1-cbe3-4a68-bf6e-1e348743b90d`, versión 1, revisión 4, `frozen`. `frozen_by_user_id=oeTDFBo65ABqWKuOhPNtZMx6XguEalxM3Ehv8XLW8qr6sE6cOFuiHe`, que corresponde a la cuenta de dirección `favilesme@gmail.com`. Cierre `2026-12-14 01:58:56 UTC` = `2026-12-13 20:58:56` en America/Guayaquil. |
| Factores | Las cuatro filas F1, D1, O1 y A1 cambiaron a `approved`, conservando versión 1. Cada texto permanece marcado `[SIMULADO PARA PRUEBA]`. |
| Snapshot histórico | Una fila en `foda_set_snapshots`: `64576ddd-a7fb-477a-88c3-cd21ec2a99c0`, set y versión 1, mismo actor y hora. `validation_ids_json` contiene exactamente las tres validaciones vigentes de Helenita `cad91f8d-a759-4010-a95b-f4508614236b`, Mainesmo `ed54037b-3178-49ce-8cd9-2cb60a55e27a` y dirección `7145456b-2a36-479a-9b53-ed4fbf95c461`. `methodology_version=AP-PE-2026.09-MDEP-1.1`; `consultant_approval_id=null`, coherente con que no hubo duda excepcional. El inicio de `snapshot_json` muestra set, versión, revisión, sujeto diagnóstico y F1 con su evidencia. |
| Auditoría | `audit_events.id=00c29cfa-cfd6-443a-8926-a8c502937577`, `event_type=foda.list_frozen`, actor `favilesme@gmail.com`, mismo set, versión 1, revisión 4, snapshot ID, códigos `F1:v1`, `D1:v1`, `O1:v1`, `A1:v1` y los tres IDs de validación. |
| Progreso | `module_progress.analisis-interno` y `.analisis-externo`: `approved`, 100 %, lista aprobada v1. Las aprobaciones anteriores de filosofía y diagnóstico permanecen en `approvals`; no se creó una aprobación FODA separada allí. El cierre FODA se registra mediante set, snapshot y evento de auditoría. |
| Pantalla alojada | Tras recargar `/modulos/foda`, mostró “Lista v1 · revisión 4 · congelada”, los cuatro factores “Aprobado”, “Versión 1 cerrada para matrices” y una entrada en “Versiones cerradas” con hora y cuatro factores aprobados. Al desplegar esa entrada se leyeron los textos originales F1, D1, O1 y A1. En `/modulos/analisis-interno`, la lista apareció en lectura, sin controles de edición de factores y con “Solicitar corrección a dirección” en F1 y D1. El control de reapertura está disponible para dirección; no se usó. |

La verificación previa del quórum y su autoría está en [acta de validaciones](ACTA_VALIDACIONES_FODA_QA_2026-12-13.md). No hay solicitud de corrección en `foda_change_requests`. La duplicación histórica de la validación de dirección no fue incluida en el snapshot como cuarta participación.

## Alcance y límite de la prueba

Este ensayo acredita **cierre alojado, atribución nominal, transición de estados, existencia del snapshot, vínculo de tres validaciones, visualización de los cuatro textos históricos y auditoría**. El lector D1 del conector truncó `snapshot_json` por tamaño; por ello **no se certifica todavía la comparación byte a byte de todos los campos internos del snapshot**. Falta ensayar solicitud de corrección, reapertura, preservación del snapshot v1 y bloqueo de escrituras obsoletas en el flujo alojado. Tampoco demuestra FODA cuantitativa, línea base, cortes trimestrales ni los PDF finales.

No se alteraron el Site comercial, accesos, datos reales ni aprobaciones previas. Sprint 10 sigue abierto.
