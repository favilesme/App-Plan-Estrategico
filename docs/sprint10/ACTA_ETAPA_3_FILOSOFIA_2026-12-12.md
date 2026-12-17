# Sprint 10 · Etapa 3: nueve respuestas de filosofía en QA

**Corte:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** Site QA privado, organización y ciclo `[SIMULADO PARA PRUEBA]`. **Dictamen:** captura nominal y coincidencia textual de las nueve respuestas verificadas en D1; Francisco confirmó el acuerdo humano previo en el chat, mientras que las declaraciones de misión/visión siguen sin crear ni aprobar.

## Estado de superficies antes de redactar

- Fuente principal `09`: rama `codex/sprint10-qa-entrega` limpia, SHA local/remoto `abb1e10aace745be4d12afbd992fe46d062f7350`, árbol `7604b0200b7dd5988d871aa50b3e119c50fd3dc1`. GitHub privado `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`.
- Referencia comercial `10`: `main` limpio, SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial activo en v38, acceso `custom` revisión 8, D1 `DB` con 42 tablas. Sin edición ni publicación Sprint 10.
- Fuente del Site QA `16`: `main` limpio, SHA `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`. Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6` activo en v2 con esa fuente, despliegue `appgdep_6b109156b6608191be5d009c76d5c1c7` `succeeded`, acceso `custom` revisión 1, D1 `DB` con 44 tablas.

## Procedencia y verificación

Francisco informó: «los nueve textos se usaron tal como aparecen en el guion y fueron ingresados por los líderes». Ante una pregunta específica, confirmó después: «Si hubo acuerdo previo», referido al acuerdo de dirección y ambos líderes sobre esos nueve textos antes de ingresarlos. Ambas afirmaciones son **declaraciones del usuario**; el acuerdo humano no se infiere de D1. La lectura de D1 confirmó de forma independiente diez filas en `philosophy_answers`: `mission_who` conserva texto y versión **3** del ensayo anterior, y las otras nueve son nuevas, cada una en versión **1**. La comparación exacta, carácter por carácter, de estas nueve filas con `GUION_NUEVE_RESPUESTAS_QA_2026-12-02.md` dio **9/9 coincidencias**. Todas empiezan con `[SIMULADO PARA PRUEBA]`.

| Clave | ID de respuesta | Autor nominal vinculado | Hora local de guardado |
| --- | --- | --- | --- |
| `mission_what` | `ebbd2bd9-8214-4044-a83a-fef461505116` | `[CORREO RESERVADO · LÍDER A]` | 13:42:52 |
| `mission_how` | `875ecab3-2ca2-4f32-b495-056c4bc813dd` | `[CORREO RESERVADO · LÍDER A]` | 13:43:11 |
| `mission_for_whom` | `8ffbf931-099f-4bae-a4bd-ef379d7a3da3` | `[CORREO RESERVADO · LÍDER A]` | 13:43:31 |
| `vision_aspiration` | `087d81dc-a7fe-4f2d-a0a0-ed75c8e43925` | `[CORREO RESERVADO · LÍDER B]` | 13:46:37 |
| `vision_future` | `813e6dee-b4dc-4461-ac05-f8d51fa23fa6` | `[CORREO RESERVADO · LÍDER B]` | 13:46:55 |
| `vision_destination` | `7618a021-5c42-4918-b642-3f6038d93ae1` | `[CORREO RESERVADO · LÍDER B]` | 13:47:13 |
| `vision_internal` | `bc773a19-5859-4dcc-b12e-88a903b4d8e3` | `[CORREO RESERVADO · LÍDER B]` | 13:47:31 |
| `vision_external` | `707adbed-d12a-46f0-9cd3-c5bb22163774` | `[CORREO RESERVADO · LÍDER B]` | 13:47:52 |
| `vision_when` | `ceec6251-1b5c-450d-8797-ff6f26302e5b` | `[CORREO RESERVADO · LÍDER B]` | 13:48:10 |

Las nueve filas tienen un evento `philosophy.answer_saved` correspondiente, con el mismo autor, ID de respuesta y hora de guardado; no se observó una revisión extra de ninguna de estas respuestas. `module_progress` de `organizacion` quedó `in_progress`, **79 %**, resumen «10/10 respuestas · 0/2 enunciados aprobados · valores pendientes», sin aprobador ni fecha de aprobación. `philosophy_statements` y `approvals` tienen **cero filas**. No se observó la pantalla de dirección durante los contadores intermedios 4/10 o 10/10; el estado final proviene de D1.

## Límite y siguiente puerta

- El acuerdo previo de dirección y ambos líderes quedó **confirmado por Francisco en el chat**. Esta constancia identifica la fuente humana de la decisión; D1 acredita por separado texto, autor y versión de cada guardado.
- El guion de 2 de diciembre menciona `mission_who` versión 2 como condición histórica; el ensayo de 12 de diciembre la llevó a versión 3 sin cambiar su texto. La presente verificación toma la versión 3 como vigente.
- **10/10 respuestas no equivale a filosofía aprobada.** Antes de avanzar la puerta de esta sección, el equipo debe redactar los enunciados de misión y visión, incorporar valores y conductas, y obtener revisión nominal del consultor. La cuenta y autorización para invitar al consultor solo a QA siguen `[FALTA]`.
