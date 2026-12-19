# Sprint 10 · Preparación de lanzamiento

**Resultado:** NO-GO al 19-12-2026, 15:25 UTC. [Informe QA](FINAL_QA_REPORT.md) y [control de cierre](SPRINT_10_QA_CLOSURE.md).

| Control de entrega | Estado comprobado | Condición para GO |
| --- | --- | --- |
| Fuente identificable | GitHub `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`, código `483c91dc35932ba247e6fdeb0e4c2347161cfbf6`. | Etiquetar o fijar el commit final después de todas las pruebas. |
| Despliegues representativos | QA decisiones v45 y QA instalación v24, ambos `succeeded`, acceso `custom` rev1. Comercial permanece v38. | Validar candidata exacta tras el recorrido de salida; pedir autorización comercial separada. |
| Base de datos | Migraciones `0000`–`0023` en la fuente; instalación limpia y persistencia observadas. | Probar respaldo, restauración y migración sobre copia representativa antes de cliente. |
| Variables y secretos | `OPENAI_API_KEY` presente solo en QA decisiones, ausente en instalación nueva; puerta PDF QA allí. | Instalar secreto en cuenta propietaria de prueba y comprobar solicitud, tokens y coste atribuibles, sin exponer clave. |
| PDF y archivo histórico | Informe de planificación de QA decisiones descargado y cotejado. | Emitir/descargar planificación, trimestre y anual elegibles de la **misma** instancia y comprobar versiones, permisos y bytes. |
| Monitorización y recuperación | Hay auditoría de acciones y logs de Worker disponibles; no se ensayó restauración operativa. | Procedimiento con responsable, alerta, respaldo y prueba de restauración. |
| Accesibilidad | Cribados de teclado, foco y reflujo; sin certificación. | Recorrer flujos esenciales por rol y lector de pantalla, errores y PDFs accesibles. |
| Manual por rol y guía de formación | Documentos de Sprint 10 existentes, pendientes de cotejar con candidata final. | Validación operativa sobre versión final y flujo real de instalación. |

La decisión de no requerir propietario independiente elimina ese criterio organizativo. **No elimina** la comprobación técnica en cuenta propietaria ni la necesidad de probar roles y coste de IA. La autorización del Sprint 9 no cubre la publicación comercial del Sprint 10.
