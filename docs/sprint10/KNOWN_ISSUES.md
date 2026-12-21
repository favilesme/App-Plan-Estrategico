# Sprint 10 · Defectos y límites abiertos

**Actualización 21-12-2026, 14:13 UTC:** S10-G1 queda pendiente únicamente de la decisión de dirección de congelar FODA v1/revisión 6; valores, diagnóstico, quórum y duda consultiva se verificaron. [Acta](ACTA_QA_VALORES_Y_QUORUM_FODA_2026-12-21.md). **NO-GO.**

**Actualización 20-12-2026, 02:39 UTC:** S10-G1 se redujo: el diagnóstico tiene aprobación nominal y auditoría; faltan las tres revisiones individuales de valores y los votos FODA. [Acta](ACTA_QA_REVISION_DIAGNOSTICA_Y_FODA_PENDIENTE_2026-12-20.md). **NO-GO.**

**Actualización 19-12-2026, 17:15 UTC:** [PDF v8](ACTA_QA_PRIVACIDAD_PDF_V53_V32_2026-12-19.md) retiró los IDs internos de cuenta observados en el PDF v7 alojado y mantuvo fuente/auditoría trazables; QA v53/v32. La revisión de texto libre y los bloqueantes S10-G1 a S10-G6 continúan. **NO-GO.**

**Actualización 19-12-2026, 17:04 UTC:** el defecto PDF/UA-1 de metadatos XMP se corrigió en [render v7](ACTA_QA_PDF_UA_XMP_V52_V31_2026-12-19.md) y se verificó en el PDF real de planificación de QA decisiones v52. La revisión con lector de pantalla, los PDF de corte elegibles y la seguridad multirol alojada siguen abiertos; QA instalación v31 y comercial v38. **NO-GO.**

**Corte:** 19-12-2026, 16:54 UTC. Los elementos `[FALTA]` son condiciones de salida sin prueba suficiente, no defectos de código demostrados. Prioridad de riesgo para liberación, no severidad inventada de un incidente.

**Actualización 16:54 UTC:** fuente `7b97491`, QA decisiones v51 e instalación v30. MDEP IA rechaza ahora referencias de evidencia duplicadas y respuestas incompletas antes de guardar el borrador. [Acta](ACTA_QA_VALIDACION_EVIDENCIA_MDEP_IA_V51_V30_2026-12-19.md). La llamada IA real en la instalación nueva y las puertas S10-G1 a S10-G6 siguen pendientes. **NO-GO.**

**Actualización 16:42 UTC:** fuente `63e2bc3`, QA decisiones v50 e instalación v29. Se eliminaron UUID internos del contexto de evidencia enviado a OpenAI para FODA y se añadió un aviso de contenido compartido. [Acta](ACTA_QA_PRIVACIDAD_IA_FODA_V50_V29_2026-12-19.md). La prueba del aviso en cruce editable alojado y una solicitud IA real siguen pendientes. Los bloqueantes S10-G1 a S10-G6 y el NO-GO permanecen.

**Actualización 16:14 UTC:** código `0cbebf4`, QA v48/v27, 97/97 pruebas Node. El registro de tokens mejora la atribución futura, pero la solicitud real, el coste y el límite de consumo siguen pendientes en la instalación nueva. [Acta](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md). Las versiones y conteos anteriores son históricos.

**Actualización 19-12-2026, 16:30 UTC:** código `15bdafc`, QA decisiones v49 e instalación v28. La [planificación LB-1 v6](ACTA_QA_PDF_PLANIFICACION_V6_2026-12-19.md) pasó emisión y descarga alojada con huella coincidente, paginación completa y etiquetado básico. Persisten S10-G1 a S10-G6: ningún PDF de corte elegible en la instalación nueva, denegación autenticada multirol ni accesibilidad integral. El Site comercial sigue v38. Las cifras anteriores son cortes históricos.

| ID | Prioridad de liberación | Estado y efecto | Próxima comprobación |
| --- | --- | --- | --- |
| S10-G1 | Bloqueante | Valores v1 y diagnóstico aprobados; FODA v1/revisión 6 con 3/3 participaciones y duda resuelta. Aún no existe snapshot congelado. | Dirección revisa y congela desde su sesión; cotejar snapshot, votos y auditoría en D1. |
| S10-G2 | Bloqueante | No hay línea base ni cierres en la instalación nueva. | Completar plan sintético y decisión de dirección; ensayar cuatro períodos, reapertura e historial. |
| S10-G3 | Bloqueante | No se verificaron PDF trimestral y anual elegibles de la misma instancia, ni denegación de descarga por roles autenticados. | Emitir solo tras elegibilidad; comparar fuentes/versiones, huellas y permisos. |
| S10-G4 | Bloqueante | Accesibilidad integral WCAG 2.2 AA y PDF accesible sin verificar. | Ensayo con teclado y lector de pantalla en flujos posteriores y otros roles. |
| S10-G5 | Bloqueante | El consumo/coste de IA no está atribuido a la instalación nueva; allí falta el secreto. | Cuenta propietaria configura secreto solo en QA y coteja solicitud y panel por proyecto/fecha. |
| S10-G6 | Bloqueante | Respaldo y restauración alojados y seguridad multirol sin prueba completa; la [restauración SQLite local](ACTA_QA_RESTAURACION_SQLITE_LOCAL_2026-12-19.md) pasó. La separación entre Sites se observó; falta probar denegación autenticada entre instancias. | Ensayos aislados sin datos reales, plan de reversión y evidencia de recuperación. |
| S10-P1-02 | Corregido en fuente y QA; carrera alojada vacía pendiente | Dos creaciones podían superar la comprobación inicial de D1 vacía. El slot de `0024` reserva la organización primaria dentro del lote; la segunda operación revierte. | [Acta](ACTA_QA_ORGANIZACION_UNICA_V47_V26_2026-12-19.md): prueba D1/SQLite y migración alojada en QA v47/v26. Repetir carrera en Site nuevo vacío antes de GO. |
| S10-SEC-01 | Resuelto en código y QA | El lockfile anterior tenía 1 alerta crítica y 3 altas en dependencias de producción según npm audit; no se demostró explotación. | Actualización de paquetes en `6ff1c78`, regresión y despliegues QA v46/v25. Auditoría de producción ahora 0 hallazgos; quedan 8 moderados en dependencias de desarrollo/compilación. [Acta](ACTA_QA_ACTUALIZACION_DEPENDENCIAS_V46_V25_2026-12-19.md). |
| S10-P2-01 | Resuelto | La procedencia IA decía «decisión humana pendiente» cuando los enunciados estaban aprobados. | Corregido en fuente `483c91d` y QA v45/v24; ver [acta](ACTA_QA_FILOSOFIA_APROBADA_VALORES_Y_UI_V45_V24_2026-12-19.md). |
| S10-P2-02 | Resuelto en código y QA; UI editable alojada pendiente | FODA IA enviaba UUID internos de factores y evidencias y no explicaba el contenido compartido. Ahora usa referencias temporales y muestra un aviso previo. El texto de factores y evidencias sí se comparte cuando se solicita la propuesta. | [Acta](ACTA_QA_PRIVACIDAD_IA_FODA_V50_V29_2026-12-19.md); verificar el aviso en un cruce editable y una respuesta real solo después de completar las puertas nominales. |
| S10-P2-03 | Resuelto en código y QA; solicitud alojada pendiente | La respuesta IA MDEP podía repetir una referencia de evidencia y guardarla dos veces en un borrador. Ahora la validación rechaza duplicados, referencias ajenas y direcciones repetidas. | [Acta](ACTA_QA_VALIDACION_EVIDENCIA_MDEP_IA_V51_V30_2026-12-19.md); repetir en el flujo alojado cuando la instalación nueva llegue a MDEP. |
| S10-P2-04 | Resuelto en código y QA para planificación | El PDF v7 incluía IDs internos de cuenta en campos y auditoría; v8 conserva el evento trazable y omite esos IDs, incluso dentro de JSON. | [Acta de privacidad PDF](ACTA_QA_PRIVACIDAD_PDF_V53_V32_2026-12-19.md); repetir comprobación en cortes alojados cuando sean elegibles. |
| S10-P3-01 | Resuelto | El script SQL de prueba imprimía `0000-0022` aunque aplicaba también `0023`. | Mensaje derivado de la última migración y nueva ejecución satisfactoria; la secuencia actual llega a `0000-0024`. |
| S10-PRIV-01 | Pendiente de decisión | Dos correos de líderes sintéticos permanecen en commits anteriores de la rama pública. El contenido actual evita repetirlos. | Evaluar purga del historial con autorización específica y coordinación de SHA; no reescribir Git sin ella. |

No se declara cero defectos P0/P1 de toda la aplicación mientras las comprobaciones obligatorias de seguridad e integridad sigan pendientes. El [dictamen de QA](FINAL_QA_REPORT.md) conserva NO-GO.
