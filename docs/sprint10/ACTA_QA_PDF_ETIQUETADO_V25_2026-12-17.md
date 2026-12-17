# Sprint 10 · Acta QA de PDF etiquetado y paginación · 17-12-2026

**Ámbito:** Site QA de decisiones, datos `[SIMULADO PARA PRUEBA]`. No se publicó Sprint 10 en el Site comercial. Este acta distingue el archivo PDF emitido, las pruebas locales y la descarga realmente inspeccionada.

## Entornos, fuente y despliegue

| Elemento | Estado comprobado |
| --- | --- |
| Fuente principal | `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`, commit `3eff506b679aa337bf810fb52644f123173bad18`, árbol `825bc08cc9897417c3e012a351732a386e29231c`. La rama se publicó en GitHub. |
| QA decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v25, fuente `aea5b829bc9d113a65dc04daced1f8e80f5e9772`, despliegue `appgdep_6b2430d85538819183480a1fd93c2e89` **succeeded** a las 18:58:38 UTC, archivo `sha256:831d28d1ff0698dc8df0479f331be1006ffb5a13aa323da5b4d7b8e4de9adc9a`. Acceso custom revisión 1, tres visitantes externos; no se amplió. |
| QA histórico | `appgprj_6b2405d84940819183cd61c5d0936b57`, v8, acceso custom revisión 1. Conserva el cierre 2025-Q4 v1, la reapertura v2 y el cierre v3. La planificación de ese Site es una fixture técnica sin aprobación nominal. |
| Comercial | `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, v38, acceso custom revisión 8. Sin despliegue Sprint 10. |

## Cierre histórico verificado

Dirección confirmó en QA histórico el segundo cierre `098dcce4-90a8-4820-8a75-b9d6139ef49a`, revisión 3 de 2025-Q4, a las 17:52:41 UTC. Su `prior_id` es la reapertura v2 `f1d31bb0-8c8b-40de-8286-0172bc24655b`. Fija Plan 1 v3 y Plan 2 v6, con SHA-256 de instantánea `c9dbaa3627777f00a808b9d18e028800a882e97c144dec54beff3773ccbb8c25`. El evento de auditoría `ed0e1408-b8cc-442f-8044-104ef8dff873` coincide en revisión, IDs de seguimiento, línea base, huella y actor de dirección. El primer cierre `f18f4293-f256-4c8f-bc27-ff9f40cd6203` conserva SHA-256 `9391da16b449e0ecf0ccbffdb73f3178e55448e7b35895f6439206b298bdc6c5`.

## PDF de planificación en QA

La línea base nominal es `25478462-ba9d-4be6-8b41-fb1919ac68b1`, snapshot SHA-256 `ffbab6614141a87b94dacf80dc458e99689cc11b0e0a44b7cf3ebd270dbc07e5`. D1 conserva cuatro archivos del **mismo origen** con distintas versiones de render; ninguno sobrescribió al anterior:

| Render | Archivo D1 | Bytes | SHA-256 PDF | Comprobación |
| --- | --- | ---: | --- | --- |
| v1 | `157853e8-ecfb-4758-b913-2ed481108b5a` | 312 951 | `8cd5880d0eba6b80d94344478c77a65091da387af42462157a137f5c533c1e5c` | Dos descargas anteriores coincidieron; PDF sin etiquetas. |
| v3 | `22bcfcc2-554c-4b8a-98e1-4d24c93ef1e1` | 751 855 | `8c64f6c7b7bc3a9947a90cc37b1f43f5ab9a27b825d75dc5b2cb24b554fcbec7` | Descarga local coincidió con D1; 86 páginas, etiquetado. Una línea aislada en la página final. |
| v4 | `b6a51e33-570a-4280-9774-cfc3e0924038` | 751 884 | `8438204a0667bb00ced90499c0a3d7c1518cdc4b20e8ab7dd0d1d90da6c5ee39` | Descarga local coincidió con D1; 86 páginas, etiquetado. Última página con dos entradas: mejora insuficiente. |
| v5 | `3c04c606-3af9-4647-a636-b57ea796ad2e` | 751 908 | `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b` | La descarga local finalmente apareció tras agotarse la espera del navegador. Bytes y huella coinciden con D1; 86 páginas, etiquetado básico. Última página inspeccionada: nueve entradas de manifiesto, sin línea aislada. |

Las v3, v4 y v5 descargadas tienen exactamente el mismo texto extraído, tras quitar pies de página y normalizar espacios: 251 027 caracteres cada una. `pdfinfo` indicó `Tagged: yes` en las tres. La estructura v3/v4 observada con PDF.js contiene `Document`, `H1`, `H2` y `P`; el pie se marca como artefacto. Esto prueba etiquetado básico, **no** conformidad PDF/UA ni lectura correcta con VoiceOver. La v5 equilibra la última página a un mínimo de 16 fragmentos en la simulación local; la prueba unitaria del caso corto pasó y la página alojada descargada se inspeccionó visualmente. Aún queda espacio blanco en el último folio del manifiesto; no se considera un defecto bloqueante de fidelidad de contenido.

La emisión v5 tiene auditoría `68a57fe3-b7f0-4d7b-9b2a-8d64159fa473`; las solicitudes de descarga `d8393933-f2be-4ef5-b992-f00a7fd7c82c` y `532d7414-3757-4820-9726-e4725c2950c5` registran la huella del PDF. El navegador reportó antes `ERR_BLOCKED_BY_CLIENT` y luego una espera agotada; pese a ello, el archivo apareció en Descargas y su SHA-256 y longitud coincidieron con D1. El bloqueo anterior no se atribuye al servidor.

## Verificaciones de código

- Migraciones SQLite `0000`–`0022`: pasaron la coexistencia de renders v1/v3/v4/v5, restricciones nominales e inmutabilidad de archivos.
- 11 pruebas dirigidas de política anual y PDF pasaron; TypeScript sin errores; build Vinext de cinco fases del QA v25 pasó.
- El render v5 incluye idioma `es-EC`, árbol de estructura, título de documento y pies como artefactos. Rechaza caracteres sin glifo y limita el tamaño del PDF.

## Dictamen parcial y pasos pendientes

**Listo en QA:** cierre/reapertura históricos inmutables; emisión de planificación nominal versionada; descarga y fidelidad textual de v3/v4/v5, huella y paginación final v5 verificadas; despliegue v25 sin ampliar acceso. **[FALTA]** PDF trimestral desde una línea base nominal con cierre elegible, PDF anual desde cuatro cierres elegibles y revisión anual aprobada cuando proceda, accesibilidad integral y ensayo de instalación final. El Site histórico muestra 24 condiciones de planificación pendientes; su cierre técnico no puede convertirse en informe aprobado. Sprint 10 sigue abierto.
