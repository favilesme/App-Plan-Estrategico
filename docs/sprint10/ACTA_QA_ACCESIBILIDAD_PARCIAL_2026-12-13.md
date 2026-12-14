# Sprint 10 · Muestra de accesibilidad en QA v4

**Fecha:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones v4, sesión propietaria `favilesme@gmail.com`. Muestra: `/modulos/foda` y `/modulos/analisis-interno`. La muestra no es una auditoría completa ni acredita accesibilidad para todas las cuentas.

## Comprobaciones ejecutadas

1. En FODA base, el árbol de accesibilidad expuso un `h1`, secciones `h2`, cuatro títulos de factor `h3`, enlaces con nombre, selector «Tu decisión sobre la lista completa», campo «Fundamento o duda concreta» y botón «Registrar mi participación». La muestra DOM de los **7 controles visibles dentro de `main`** no encontró controles sin nombre estimado ni IDs duplicados. La revisión de versión y el bloqueo diagnóstico eran texto visible.
2. Con el navegador a **1343 px**, FODA base tuvo `scrollWidth` **1328 px**; no hubo desbordamiento horizontal. A **390 × 844 px**, tuvo `scrollWidth` **375 px**. La captura visual del primer tramo mostró título, explicación y tarjetas legibles en una columna; la barra flotante del editor de Sites cubrió una pequeña zona inferior de la captura, fuera del contenido propio de la app.
3. A **390 × 844 px**, el formulario de análisis interno tuvo **11 controles visibles** y `scrollWidth` **375 px**, sin IDs duplicados. Los campos de factor, clasificación, evidencia, fuente, período y vínculo diagnóstico tenían nombre en el árbol accesible observado durante la captura FODA. Se restauró el tamaño normal del navegador al terminar.
4. En el ensayo de concurrencia de diagnóstico v4, el aviso de contenido modificado apareció como `alert`; el éxito del guardado apareció como `status`. Esto prueba la semántica de esos avisos en la muestra, no su lectura efectiva por tecnología asistiva.

## Pendiente para el criterio de salida

Faltan recorrido completo con teclado y foco visible, contraste calculado por estado, zoom, lector de pantalla, errores de todos los formularios, tamaños adicionales y cuentas de los distintos roles. El Site comercial no se modificó. Sprint 10 sigue abierto.

**Avance posterior:** la [matriz FODA cuantitativa en QA v6](ACTA_QA_ACCESIBILIDAD_MATRIZ_V6_2026-12-13.md) ya expone nombres distintos para las interpretaciones FA y DO. Esta corrección puntual no completa el criterio de accesibilidad.

**Corte posterior:** el [recorrido y la muestra ampliada de accesibilidad en QA v10](ACTA_RECORRIDO_POSTERIOR_Y_ACCESIBILIDAD_QA_V10_2026-12-13.md) cubren 19 rutas visibles y documentan tanto las correcciones alojadas como las pruebas que siguen pendientes.
