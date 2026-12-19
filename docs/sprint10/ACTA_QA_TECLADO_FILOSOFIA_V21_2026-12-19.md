# Sprint 10 · Teclado en Filosofía · QA instalación v21

**Fecha:** 19-12-2026, aproximadamente 14:44 UTC. **Entorno:** [Filosofía del Site QA de instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/organizacion/filosofia), v21, sesión propietaria. Misión y visión estaban en v3 sin aprobación. No se editó ni guardó ningún dato.

## Recorrido observado

1. Activar con Enter «Saltar al contenido principal» cambió el fragmento a `#contenido-principal` y enfocó el elemento `MAIN` con ese ID.
2. Desde allí, Tab recorrió los **25 elementos interactivos** visibles del contenido principal en secuencia: menú, regreso a Información de la empresa, respuesta actual, navegación de preguntas, las diez preguntas de la ruta, los dos resúmenes de respuestas, campos de misión y visión, sus selectores de procedencia y botones de guardado, y el enlace a Diagnóstico. Cada elemento medido tuvo rectángulo visible y un ancho de contorno CSS distinto de cero en el momento de foco. Tras el último enlace, el foco salió al cuerpo del documento; no se observó un bucle dentro del formulario.
3. Enter sobre el resumen «Ver las 4 respuestas de Misión» abrió el bloque (`details.open = true`); otro Enter lo cerró (`details.open = false`).

Esta prueba confirma operación básica con teclado de la pantalla en el estado propietario actual. No mide contraste visual del indicador de foco en todos los controles, lectura por lector de pantalla, orden de lectura dentro de los bloques abiertos, formularios de consultor y líderes, errores, menú lateral expandido ni vistas posteriores a la aprobación. La accesibilidad integral sigue **[FALTA]**.
