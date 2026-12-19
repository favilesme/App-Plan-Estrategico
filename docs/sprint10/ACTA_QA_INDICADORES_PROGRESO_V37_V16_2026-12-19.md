# Sprint 10 · Indicadores de progreso accesibles · QA v37/v16

**Fecha:** 19-12-2026 UTC. **Ámbito:** fuente principal y dos Sites QA privados. Datos alojados `[SIMULADO PARA PRUEBA]`.

## Hallazgo

En una lectura alojada de **19 rutas** del QA de instalación, desde la sesión propietaria, se inventariaron los controles visibles (`input`, `textarea`, `select`, `button` y `progressbar`) y sus nombres obtenibles de etiquetas o atributos. Cuatro indicadores de progreso carecían de nombre: portada, diagnóstico, análisis interno y análisis externo. El árbol de accesibilidad de Diagnóstico confirmó `progress indicator 75` sin descripción. Los demás controles visibles inspeccionados tenían nombre por etiqueta, texto o atributo; esta búsqueda no cubre formularios ocultos por puertas pendientes ni prueba por sí sola su uso con lector de pantalla.

Se asignó un nombre específico a cada indicador. El de Filosofía ya estaba nombrado en QA v36/v15; se conservó.

Fuente principal publicada en GitHub: commit de código `db723adf6a7d6bf115d069619800a8e8e16dfd1f`, árbol `56eb252a1aec7825491544914ec57f7f23f7320d`. Los **212 archivos de código** de cada fuente QA coincidieron por SHA-256 con la fuente principal.

| Site QA | Versión, fuente y árbol | Archivo de despliegue | Despliegue |
| --- | --- | --- | --- |
| Instalación nueva | v16, `7ca13057c46b22ed70a39712be8d28cd4dfdac79`, árbol `58f36f03ef22e6c32def9dcce56ac28b65a0fd1c` | `sha256:f8a0cf209ac8c9ada08e45e527226b886b0afe652bea827a7ffe039b2d45f324` | `appgdep_6b2689a2fcc48191a584386392b5bd2a`, `succeeded` 19-12-2026 13:41:59 UTC |
| Decisiones | v37, `ed93e68043f7d46bfa6eb3328e8ff929d55263fe`, árbol `9544ce34c53b926e44d44668f9308fd3e6bd2bcb` | `sha256:b340ba58d15c5d7c3b711249744967b6bf67a234743ac445d34fd81d7224a75d` | `appgdep_6b26899d3c9c81918495bcc6c93fe084`, `succeeded` 19-12-2026 13:41:53 UTC |

## Comprobaciones posteriores

- TypeScript, ESLint dirigido, build Vinext y `git diff --check` pasaron en las tres fuentes; el cambio solo añadió nombres a los indicadores.
- El árbol de accesibilidad alojado mostró «Avance del ciclo estratégico» (23 %), «Cobertura del diagnóstico estratégico» (75 %), «Avance del análisis interno» (75 %), «Avance del análisis externo» (75 %) y «Respuestas de filosofía completadas» (100 %).
- Tras desplegar, ambos QA siguieron `active`, acceso `custom` rev1 y tres visitantes externos. En D1 del QA nuevo persistieron diez respuestas, seis factores FODA y cero enunciados, aprobaciones o líneas base. El Site comercial siguió `active` en v38, acceso `custom` rev8, cinco visitantes, sin despliegue Sprint 10.

**[FALTA]** repetir auditoría con las puertas posteriores abiertas, sesiones de líder y consultor, teclado completo, foco, zoom en formularios, lector de pantalla y validación de los PDF. Esta acta no acredita accesibilidad integral.
