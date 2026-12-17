# Sprint 10 · Ensayo alojado de dos guardados simultáneos

**Preparado:** 2 de diciembre de 2026, America/Guayaquil. **Estado:** ejecución con las dos cuentas nominales `[FALTA]`. Solo en el Site QA privado v2 `appgprj_6b0de6e68e708191a2781e4bb16177b6`.

## Condición inicial verificada

`mission_who` tiene el texto `[SIMULADO PARA PRUEBA]` acordado para el ensayo y **versión 2** (fila `8cebc370-4d18-4092-9486-4781a7928745`). El código v2 exige esa versión en la escritura SQL y condiciona la auditoría al éxito. Las cuentas `[CORREO RESERVADO · LÍDER A]` y `[CORREO RESERVADO · LÍDER B]` son líderes activos vinculados. Antes de empezar, confirmar otra vez en la UI/D1 que la versión sigue siendo 2; si cambió, registrar la versión real y adaptar el resultado esperado sin sobrescribir otra edición.

## Pasos para las dos personas

1. Cada cuenta abre en su sesión propia `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site/organizacion/filosofia?q=mission_who` y espera a que vea **el mismo número de versión**. No actualizar la página después de este punto.
2. No cambiar una sola letra del texto. Así se prueba la competencia por la versión sin introducir una nueva afirmación empresarial; el guardado ganador generará una revisión técnica y un evento de auditoría.
3. Acordar una cuenta regresiva y pulsar **Guardar respuesta** lo más simultáneamente posible. Cada persona anota si vio «Información guardada» o el aviso de contenido modificado; no repetir el clic ni recargar hasta comunicar ambos resultados.
4. Si **ambas** ven guardado, si aparece un error distinto o si ninguna consigue guardar, detener el ensayo y comunicarlo. No intentar corregirlo con nuevos envíos.

## Verificación por Codex después del aviso

Leer `philosophy_answers`, `audit_events`, `members` y la UI. Resultado esperado desde versión 2: **una sola** versión nueva (3), **un solo** evento `philosophy.answer_saved` nuevo, texto idéntico y autor igual a la cuenta ganadora. El otro envío debe mostrar el aviso de versión obsoleta y no generar auditoría ni invalidar enunciados. Guardar ID, hora, actor, versión y resultado informado de ambas pantallas; no copiar tokens de sesión. Si ya existe un enunciado de misión, comprobar también que su versión no cambió porque el texto de la respuesta era idéntico.

**Límite metodológico:** dos clics humanos próximos en el tiempo no prueban que ambos servidores hayan pasado la lectura previa antes del primer guardado. El test local `tests/sprint10_philosophy_concurrency.py` sí fuerza dos lectores de la misma versión y prueba el SQL con dos conexiones SQLite. El ensayo alojado confirma el comportamiento visible y persistido bajo competencia real, pero la simultaneidad interna exacta queda `[FALTA]` sin instrumentación adicional. No declarar resuelta la concurrencia alojada si la evidencia no alcanza ese nivel.
