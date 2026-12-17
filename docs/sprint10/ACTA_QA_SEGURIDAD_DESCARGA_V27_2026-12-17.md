# Sprint 10 · Ruta exacta de archivo y regresión de descarga QA

**Fecha de comprobación:** 17-12-2026, 20:09 UTC. **Ámbito:** fuente candidata y Sites QA con datos `[SIMULADO PARA PRUEBA]`. No se amplió ningún acceso ni se publicó en el Site comercial.

## Riesgo y cambio

La ruta de descarga del PDF de planificación y del corte trimestral ya comprobaba rol de dirección, organización, línea base, cierre cuando correspondía, auditorías, tamaño y SHA-256 del archivo R2. Faltaba comprobar que la clave R2 correspondiera **exactamente** al ID de documento, tipo, fuente, ciclo y organización del registro. La migración D1 rechazaba claves fuera de `reports/{organización}/{ciclo}/`, pero su prefijo era más amplio que la ruta específica de cada documento.

La fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO` añadió `exportObjectKeyMatches` y la invoca antes de leer R2 en `GET /api/sprint10/reports/:id`. Una clave inconsistente devuelve 409 sin entregar bytes. El cambio no toca registros, migraciones, lógica de aprobación ni el formato de PDF. Código `7ec8331a82cffde55d13d0ae84c0554d827f9e40`, árbol `496996e6d4f88093fbfb3f1c5f3a8c04bde881dc`, rama pública `codex/sprint10-qa-entrega`.

Antes de desplegar se cotejaron: GitHub `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`, referencia comercial `10_SPRINT_6_SITE_SOURCE` SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`; Site comercial v38 `custom` rev8, QA decisiones v26 `custom` rev1 con tres visitantes externos y QA instalación v3 `custom` rev1 sin visitantes externos. Las cuatro claves R2 archivadas en QA decisiones coincidían exactamente con la ruta nueva.

## Validación y despliegues QA

| Control | Evidencia |
| --- | --- |
| Pruebas de fuente | Caso nuevo acepta ruta exacta y rechaza otro ciclo, tipo, fuente o documento. Después del cambio: **87/87** pruebas Node, TypeScript, lint y build Vinext de cinco fases pasaron. |
| QA decisiones | Código comparado sin diferencias en `app`, `components`, `lib`, `drizzle`, `public`, `scripts`. SHA Site `147caf5185f1c3c74cc6bbe4d1983bd687e6b94e`, árbol `73ac1a143a5379b819b926695359b8cb77c9b645`; v27, archivo `sha256:8804f110eacd4bc086c18bf516ef42999f9824fb0674c724aafe313563885cbf`; despliegue `appgdep_6b24406b18e4819194a44564696ddbf8` **succeeded** a las 20:06:09 UTC. Acceso `custom` rev1, tres visitantes externos. |
| QA instalación | Código comparado sin diferencias en los mismos directorios. SHA Site `a2990adc50e77505e1eaf6742f020866ec8b569c`, árbol `383008badecac2237d600785cc1b69b519145aa9`; v4, archivo `sha256:8b14a6abb17ff58115135f579fe28eabdd764eb130a5d3de632498c46d12c287`; despliegue `appgdep_6b2440616f6c8191a6e44611fac9da68` **succeeded** a las 20:04:55 UTC. Acceso `custom` rev1, solo propietario. |
| Persistencia y errores | Después de ambos despliegues, QA decisiones seguía mostrando los cuatro PDF archivados con sus SHA-256 anteriores; QA instalación conservó la organización ficticia y los dos eventos `organization.created` y `profile.saved`. Los logs consultados devolvieron cero errores recientes. |

La sesión propietaria abrió Exportaciones en QA decisiones v27: línea base nominal v1 y cuatro PDF históricos visibles. La descarga del PDF de planificación v5 `3c04c606-3af9-4647-a636-b57ea796ad2e` desde el navegador integrado produjo **751 908 bytes**, SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`, **86 páginas** y `Tagged: yes`, iguales a D1. D1 registró `sprint10.export.downloaded` `1147fe11-c7eb-4ea7-91c8-bd530dd76973` a las 20:08:37 UTC, actor propietario, mismo documento. Un intento previo en Chrome se bloqueó por el cliente del navegador; no se atribuye ese bloqueo al Site. `Tagged: yes` sigue sin demostrar conformidad PDF/UA.

En la misma vista alojada, `2025-Q5` quedó detenido por validación nativa con «Please match the requested format»; el foco volvió al campo y no hubo navegación. `2025-Q4`, sintácticamente válido pero fuera del ciclo 2026–2027, mostró `[FALTA] Trimestre válido dentro del ciclo.` y ninguna opción de cierre. Son pruebas negativas de interfaz, no de emisión de corte histórico elegible.

**Pendiente:** PDF trimestral elegible, PDF anual, accesibilidad completa, R2 de la instalación nueva y recorrido nominal en ella. La comprobación de ruta exacta solo se desplegó en QA. Sprint 10 continúa abierto.
