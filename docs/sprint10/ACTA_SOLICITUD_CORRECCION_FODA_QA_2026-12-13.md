# Sprint 10 · Solicitud nominal de corrección FODA en QA

**Verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v5, y D1 `DB`. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. Este registro no equivale a una decisión de dirección de reabrir o cambiar la lista.

## Solicitud y autoría

`foda_change_requests.id=b243e5e3-76e6-4b8b-a3fe-af55e920c4f8`, set `b451b5f1-cbe3-4a68-bf6e-1e348743b90d`, versión **1**, factor D1 `3c038719-9aac-4da8-8257-845a433d8f8e`, miembro `6865fcf0-a148-44e2-abb0-756c0b7f37c0`. `members` vincula ese ID a `helenitaarevalo235@gmail.com`, rol líder activo. La solicitud se creó `2026-12-14 02:03:28 UTC` (`2026-12-13 21:03:28` en America/Guayaquil). Los campos `reason` y `proposed_change` coinciden exactamente con los dos textos `[SIMULADO PARA PRUEBA]` facilitados para el ensayo; describen la falta de una tabla consolidada, sin atribuirla a un cliente real.

El evento `audit_events.id=b44f7a3d-1b58-4528-82bc-12f476370eb3`, `foda.correction_requested`, está atribuido a `helenitaarevalo235@gmail.com`; su `subject_id` es D1 y el payload contiene el mismo request ID, set v1, factor v1, razón y propuesta. Tras recargar el Site QA, “Solicitudes de corrección” mostró **“D1 · lista v1 · por revisar por dirección”**, el nombre de Helenita y ambos textos.

## Inmutabilidad comprobada en este paso

La solicitud **no modificó la aprobación anterior**: `foda_sets` permanece `frozen`, versión 1, revisión 4, con la hora y el actor de cierre originales. D1 conserva la descripción aprobada original, estado `approved`, factor v1. `foda_set_snapshots` mantiene una sola fila, ID `64576ddd-a7fb-477a-88c3-cd21ec2a99c0`, versión 1 y los mismos tres IDs de validación; sus metadatos de congelación no cambiaron. Los módulos `analisis-interno` y `analisis-externo` siguen `approved`, 100 %. La [verificación del cierre](ACTA_CIERRE_FODA_BASE_QA_2026-12-13.md) conserva el estado previo para comparar.

## Próxima puerta

La dirección debe leer la solicitud y decidir desde `favilesme@gmail.com` si abre una nueva versión. Si decide reabrir, registrará un motivo explícito `[SIMULADO PARA PRUEBA]`. Después se comprobarán versión 2 borrador, evento `foda.list_reopened`, referencia a esta solicitud, preservación del snapshot v1 y bloqueo de modificaciones obsoletas. La propuesta de Helenita **no se aplica automáticamente**. La comparación íntegra de `snapshot_json` aún está limitada por el truncamiento del lector D1; el historial visible muestra los cuatro textos de v1.

No se modificaron el Site comercial, accesos, datos reales ni aprobaciones anteriores. Sprint 10 sigue abierto.
