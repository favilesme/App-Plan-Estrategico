# Sprint 10 · Ensayo nominal de dos guardados próximos en Site QA

**Corte:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** exclusivamente Site QA privado y datos `[SIMULADO PARA PRUEBA]`. **Dictamen:** comportamiento visible y persistido conforme al conflicto de versión esperado; la simultaneidad interna exacta de ambas peticiones permanece `[FALTA]`.

## Condición inicial y superficies

- Antes de recibir las capturas, la D1 QA tenía una sola respuesta `mission_who` (ID `8cebc370-4d18-4092-9486-4781a7928745`) en **versión 2** y dos eventos previos `philosophy.answer_saved`. Tres miembros estaban activos: propietario `favilesme@gmail.com` y líderes `[CORREO RESERVADO · LÍDER A]` y `[CORREO RESERVADO · LÍDER B]`.
- Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6`: activo, acceso `custom` revisión 1, v2 `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_76133086ac5481919e68ae2be23b642a`, fuente `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, despliegue `appgdep_6b109156b6608191be5d009c76d5c1c7` `succeeded`, D1 `DB` con 44 tablas.
- Fuente principal `09`: rama `codex/sprint10-qa-entrega` limpia antes de redactar esta acta, SHA local/remoto `361e7ae3f2d256dae1295495f85095d04348f100`, árbol `a2a79042ef03554db78e1993fee6c9fdd7c36985`; GitHub privado `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`. Referencia comercial `10`: SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`.
- Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`: activo, v38, fuente `28f81a91a36c90667b6b597e041037b54f46fb26`, despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` `succeeded`, acceso `custom` revisión 8 y D1 `DB` con 42 tablas. Se conservaron sus accesos previos; no se editó ni desplegó.

## Evidencia del ensayo

Francisco atribuyó la primera captura a `[CORREO RESERVADO · LÍDER A]` y la segunda a `[CORREO RESERVADO · LÍDER B]`. Las imágenes muestran, respectivamente, «Información guardada.» y «Este contenido fue modificado por otra persona. Revisa la versión actual antes de guardar o aprobar.» La atribución de pantalla procede de Francisco; las capturas recortadas **no** muestran correo, número de versión ni hora del clic.

| Captura preservada | Mensaje visible | SHA-256 |
| --- | --- | --- |
| [`01_mainesmo_guardado.png`](../../../EVIDENCIA_SPRINT_10_QA/2026-12-12_concurrencia/01_mainesmo_guardado.png) | Información guardada | `6a6011c75ffea50fb23e733ac4a9a4928802bc2780fab42a5610339777f8caa5` |
| [`02_helenita_obsoleto.png`](../../../EVIDENCIA_SPRINT_10_QA/2026-12-12_concurrencia/02_helenita_obsoleto.png) | Contenido modificado por otra persona | `2e0f8b7f089f47638d30162ec834f3241230e75b877287914a3817b5d584f210` |

La lectura posterior de D1 confirma que `mission_who` quedó en **versión 3**, con `updated_by_user_id` vinculado al miembro `[CORREO RESERVADO · LÍDER A]`, a las **18:26:16 UTC / 13:26:16 America/Guayaquil**. Apareció exactamente **un** evento nuevo `philosophy.answer_saved`, ID `4174fef3-1491-4852-a13d-c75159d51944`, con esa cuenta como actor, el mismo ID de respuesta y la misma hora. El `payload_json` conserva la respuesta anterior en versión 2 y muestra que el texto guardado es idéntico al anterior. El total de eventos de este tipo pasó de dos a tres. No hay un nuevo evento de guardado por `[CORREO RESERVADO · LÍDER B]`; `philosophy_statements` permanece sin filas, por lo que no hubo un enunciado existente cuya invalidación pudiera observarse.

## Dictamen y límite

**Conforme para el comportamiento visible y D1 en este intento:** una cuenta guardó, la otra recibió el aviso de versión obsoleta, la respuesta avanzó una sola versión y la auditoría añadió un solo evento, con autoría coherente. Esta prueba complementa los ensayos locales de concurrencia y D1 `batch()` registrados en `ACTA_ETAPA_2_CONCURRENCIA_2026-12-02.md`.

**[FALTA] simultaneidad interna demostrada:** las dos capturas y el resultado final no prueban que las dos peticiones hayan superado al mismo tiempo la lectura previa del servidor. No se instrumentaron marcas de tiempo de entrada a esa sección. Tampoco se verificó invalidación de un enunciado, pues no existía uno. El resultado no equivale a aprobar filosofía, línea base, cierre trimestral ni Sprint 10.

**Siguiente tramo:** dirección y ambos líderes deben acordar el texto exacto de las nueve respuestas restantes del guion sintético antes de guardarlas desde cuentas nominales. Sigue `[FALTA]` la cuenta y autorización del consultor para QA.
