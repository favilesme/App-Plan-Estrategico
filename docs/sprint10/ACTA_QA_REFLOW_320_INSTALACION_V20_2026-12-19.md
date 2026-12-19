# Sprint 10 · Cribado de reflujo a 320 px · QA instalación v20

**Fecha:** 19-12-2026, aproximadamente 14:30 UTC. **Entorno:** [Site QA de instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/), v20, despliegue `appgdep_6b26937200ec81918362300438f95bb7`. Sesión propietaria. No se modificaron datos, roles ni accesos; el ancho temporal de la ventana se restauró al terminar.

## Método y resultado

Se cargaron de manera individual 19 rutas conocidas de la aplicación, esperando en cada una el `h1` visible antes de medir. Con ventana CSS de **320 × 800 px**, se leyó `document.documentElement.scrollWidth` y se buscaron enlaces, botones, campos y selectores visibles cuyo rectángulo quedara fuera del ancho de la ventana. La portada, Equipo, Organización, Filosofía, Diagnóstico, Análisis interno y externo, FODA base y matriz, Formulación, Porter, Objetivos, Iniciativas, Ejecución, KPI, Seguimiento, Revisión, Informe y Exportaciones `2025-Q4` devolvieron un ancho documental entre **305 y 320 px** y **cero controles interactivos** fuera de la ventana. La vista de Filosofía mostró los dos borradores sintéticos v2; Exportaciones mostró 29 condiciones de planificación pendientes y la emisión PDF deshabilitada.

La primera pasada sin esperar el encabezado dio lecturas de carga incompleta; se descartó. Los números anteriores pertenecen exclusivamente a la segunda pasada, con los 19 encabezados cargados.

## Alcance

Este cribado acredita ausencia de desbordamiento horizontal del documento y de controles detectados fuera de pantalla en las vistas y estado actuales de la cuenta propietaria. No verifica lectura de todo el contenido a 320 px, foco, navegación completa por teclado, mensajes de error, ventanas modales, vistas posteriores a las aprobaciones, otros roles, lector de pantalla ni conformidad WCAG/PDF-UA. La accesibilidad integral sigue **[FALTA]**.
