# Sprint 10 · Preparación de lanzamiento

**Actualización 21-12-2026, 14:23 UTC:** [FODA v1 congelada y matriz v1 abierta](ACTA_QA_FODA_CONGELADA_MATRIZ_MANUAL_V54_V33_2026-12-21.md) en QA instalación v33; QA decisiones v54 incorpora la misma corrección de puntuación manual sin IA. La fuente es `7e50bf4`. La matriz no tiene notas finales; quedan el recorrido nominal y las puertas de salida descritas abajo. Comercial v38 sin cambios. **NO-GO.**

**Actualización 19-12-2026, posterior a v53/v32:** el [clon limpio de `f1405c8`](ACTA_QA_PRIVACIDAD_PDF_V53_V32_2026-12-19.md) instaló 708 paquetes y pasó build, lint, tipos, 99 Node, 22 Python y migraciones `0000`–`0027`. Su audit dio 0 vulnerabilidades de producción y 8 moderadas de desarrollo/compilación. Esta prueba acredita reproducibilidad técnica de la fuente v8, sin cubrir las puertas nominales y los cortes alojados. **NO-GO.**

**Actualización 19-12-2026, 17:15 UTC:** [privacidad del PDF v8](ACTA_QA_PRIVACIDAD_PDF_V53_V32_2026-12-19.md) verificada en QA decisiones v53 e instalación v32; descarga real cotejada con D1 y PDF/UA-1 automático sin fallos. La puerta de informes históricos, roles autenticados, IA y recorrido completo de la instalación nueva sigue pendiente. Comercial v38. **NO-GO.**

**Actualización 19-12-2026, 17:04 UTC:** [PDF de planificación v7 en QA](ACTA_QA_PDF_UA_XMP_V52_V31_2026-12-19.md) verificó descarga, SHA de D1 y 521 110 comprobaciones PDF/UA-1 sin fallo; QA decisiones v52 e instalación v31 `succeeded`. No cubre cortes, lectura humana ni puertas nominales de la instalación nueva. Comercial v38 sin cambios. **NO-GO.**

**Resultado:** NO-GO al 19-12-2026, 16:54 UTC. [Informe QA](FINAL_QA_REPORT.md) y [control de cierre](SPRINT_10_QA_CLOSURE.md).

**Actualización 16:54 UTC:** código `7b97491`, QA decisiones v51 e instalación v30 `succeeded`, accesos `custom` rev1; comercial v38. La [validación MDEP IA](ACTA_QA_VALIDACION_EVIDENCIA_MDEP_IA_V51_V30_2026-12-19.md) pasó 99 Node, tipos, lint focal y build. El ensayo de clon limpio anterior acredita el commit `99de7de`; el nuevo código se probó y compiló en fuente y ambos QA, sin nueva instalación limpia. **NO-GO** por las puertas alojadas y nominales pendientes.

**Actualización 16:49 UTC:** un [clon limpio del commit `99de7de`](ACTA_QA_CLON_LIMPIO_COMMIT_ACTUAL_2026-12-19.md) instaló el bloqueo y pasó build, tipos, lint, 98 Node, 22 Python y migraciones SQLite `0000`–`0025`. Esta evidencia satisface la comprobación local de instalación y regresión del commit; el recorrido alojado y las puertas de salida siguen pendientes. **NO-GO.**

**Actualización 16:42 UTC:** fuente `63e2bc3`, QA decisiones v50 e instalación v29 `succeeded`; acceso `custom` rev1 sin cambios y comercial v38. La [corrección de privacidad FODA IA](ACTA_QA_PRIVACIDAD_IA_FODA_V50_V29_2026-12-19.md) pasó 98/98 Node, tipos, lint focal y builds, pero no completa las pruebas alojadas de corte, multirol, accesibilidad, restauración ni coste IA. Las cifras anteriores de la tabla son históricas. **NO-GO.**

**Actualización histórica:** fuente de código `15bdafc10cb71eb0f13feab7b99dbb1cd90e9c8c`, QA decisiones v49 e instalación v28 `succeeded`, acceso `custom` rev1, migraciones hasta `0025`. El [PDF de planificación LB-1 v6](ACTA_QA_PDF_PLANIFICACION_V6_2026-12-19.md) pasó emisión, descarga y huella D1/R2 en QA decisiones; no acredita los informes de corte ni el recorrido completo en la instalación nueva. Esta actualización prevalece sobre las cifras históricas de la tabla. **NO-GO.**

**Corte posterior, 16:14 UTC:** código `0cbebf4`; QA decisiones v48 e instalación v27 `succeeded`, acceso `custom` rev1. Los tokens de propuestas IA válidas se registrarán en D1 tras una llamada; el secreto aún falta en la instalación nueva. [Acta](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md). Las cifras anteriores de versión y pruebas son históricas. **NO-GO.**

| Control de entrega | Estado comprobado | Condición para GO |
| --- | --- | --- |
| Fuente identificable | GitHub `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`, código `f1405c87c245f0c9761ddcf6696a3cf580f68d18` antes de esta actualización documental. | Etiquetar o fijar el commit final después de todas las pruebas. |
| Despliegues representativos | QA decisiones v48 y QA instalación v27, ambos `succeeded`, acceso `custom` rev1. Comercial permanece v38. | Validar candidata exacta tras el recorrido de salida; pedir autorización comercial separada. |
| Dependencias | Auditoría npm del nuevo lockfile: 0 alertas en producción, 8 moderadas en desarrollo/compilación. [Acta](ACTA_QA_ACTUALIZACION_DEPENDENCIAS_V46_V25_2026-12-19.md). | Evaluar avisos restantes y repetir auditoría en candidata final. |
| Base de datos | Migraciones `0000`–`0024` en la fuente y ambos QA; [acta de carrera](ACTA_QA_ORGANIZACION_UNICA_V47_V26_2026-12-19.md); instalación limpia y persistencia observadas. | Probar respaldo, restauración y migración sobre copia representativa antes de cliente. La UI admite una organización por instancia y el slot D1 impide dos creaciones concurrentes; el aislamiento SQL entre organizaciones conserva sus pruebas. |
| Variables y secretos | `OPENAI_API_KEY` presente solo en QA decisiones, ausente en instalación nueva; puerta PDF QA allí. | Instalar secreto en cuenta propietaria de prueba y comprobar solicitud, tokens y coste atribuibles, sin exponer clave. |
| PDF y archivo histórico | Informe de planificación de QA decisiones descargado y cotejado. | Emitir/descargar planificación, trimestre y anual elegibles de la **misma** instancia y comprobar versiones, permisos y bytes. |
| Monitorización y recuperación | Hay auditoría de acciones y logs de Worker disponibles; no se ensayó restauración operativa. La [restauración SQLite local](ACTA_QA_RESTAURACION_SQLITE_LOCAL_2026-12-19.md) pasó con integridad y restricciones conservadas. El conector Sites disponible expone lectura D1, sin herramienta de respaldo o restauración. | Procedimiento con responsable, alerta, respaldo y prueba de restauración. |
| Accesibilidad | Cribados de teclado, foco y reflujo; sin certificación. | Recorrer flujos esenciales por rol y lector de pantalla, errores y PDFs accesibles. |
| Manual por rol y guía de formación | Documentos de Sprint 10 existentes, pendientes de cotejar con candidata final. | Validación operativa sobre versión final y flujo real de instalación. |

La decisión de no requerir propietario independiente elimina ese criterio organizativo. **No elimina** la comprobación técnica en cuenta propietaria ni la necesidad de probar roles y coste de IA. La autorización del Sprint 9 no cubre la publicación comercial del Sprint 10.
