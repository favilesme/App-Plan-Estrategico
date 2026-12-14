# Sprint 10 · Reapertura y corrección alojadas de FODA en QA

**Verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v5, y su D1 `DB`. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. Dirección decidió reabrir; Codex aplicó después la redacción sintética aceptada desde la sesión QA de propietario. El evento de edición se atribuye técnicamente a `favilesme@gmail.com`, **no constituye una afirmación de que Francisco haya tecleado esa edición**.

## Reapertura decidida por dirección

La lista `b451b5f1-cbe3-4a68-bf6e-1e348743b90d` pasó de **v1, revisión 4, `frozen`** a **v2, revisión 0, `draft`** el `2026-12-14 02:10:37 UTC` (`2026-12-13 21:10:37` local). El evento `audit_events.id=208b1d3c-636e-4b2d-a549-ce2f413409fe`, `foda.list_reopened`, identifica a `favilesme@gmail.com`, versión previa 1, nueva 2, el motivo `[SIMULADO PARA PRUEBA]` registrado y la solicitud nominal `b243e5e3-76e6-4b8b-a3fe-af55e920c4f8` de Helenita. Los cuatro factores retornaron a `proposed`; los módulos `analisis-interno` y `analisis-externo` bajaron de aprobado 100 % a `in_progress` 75 %. No hay matriz cuantitativa creada.

El snapshot histórico v1 **permanece como una única fila** `64576ddd-a7fb-477a-88c3-cd21ec2a99c0`, con la misma hora de congelación, los mismos tres IDs de validación y el mismo tamaño visible de `snapshot_json` (1894 caracteres en la proyección del lector). Las validaciones guardadas siguen asociadas a **v1, revisión 4** y no cuentan para la v2. Tras recargar `/modulos/foda`, la UI mostró **“Lista v2 · revisión 0 · borrador”**, **0/3 participaciones válidas**, solicitud D1 “de una versión anterior” y “Versiones cerradas: Versión 1”. La lectura del conector trunca el JSON largo; esta comparación de metadatos y tamaño no equivale a cotejo íntegro byte a byte.

## Corrección aplicada a D1

Siguiendo la propuesta aceptada, Codex usó el formulario `Editar D1` del Site QA, cambió **solo** el texto de `Factor específico` y guardó:

> `[SIMULADO PARA PRUEBA] Los compromisos de los talleres ficticios se registran en actas separadas y no se consolidan en una tabla única de seguimiento.`

D1 confirmó factor `3c038719-9aac-4da8-8257-845a433d8f8e` **v2, `proposed`**, set **v2, revisión 1, `draft`**, a `2026-12-14 02:12:05 UTC` (`2026-12-13 21:12:05` local). Área, justificación de clasificación y evidencia conservaron sus valores; la evidencia permanece v1. F1, O1 y A1 conservaron sus textos y versiones de factor v1. El evento `audit_events.id=18dde096-52ee-4717-8a4f-3a2c98dfac71`, `foda.factor_updated`, contiene el texto anterior, el nuevo y `setVersion=2`, atribuido a la sesión `favilesme@gmail.com`. La UI mostró D1 v2 con la nueva redacción y luego “Lista v2 · revisión 1 · borrador”, **0/3** y el historial v1 todavía presente.

## Estado y próxima puerta

La reapertura y la edición alojadas demuestran separación entre la versión histórica y el borrador nuevo, trazabilidad del motivo y pérdida correcta del quórum anterior. **La v2 no está aprobada**: los tres miembros nominales deben revisar la revisión 1 y registrar nuevas decisiones desde sus cuentas. Después, dirección podrá decidir si congela v2; se comprobará un segundo snapshot y la conservación de v1. No se ha probado aún una escritura obsoleta alojada contra v1 ni la lectura íntegra del JSON histórico.

No se tocaron el Site comercial, accesos, datos reales ni aprobaciones previas de filosofía o diagnóstico. Sprint 10 sigue abierto.
