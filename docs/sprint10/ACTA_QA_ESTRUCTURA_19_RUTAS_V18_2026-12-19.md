# Sprint 10 · Cribado estructural de accesibilidad · 19-12-2026

**Entorno:** [QA instalación v18](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/) desde la sesión propietaria, antes de las 14:05 UTC. Lectura de DOM y árbol de accesibilidad alojados; no se guardaron datos ni se modificaron accesos.

## Alcance y resultado

Se recorrieron las 19 rutas ya inventariadas en el [acta de reflujo](ACTA_QA_REFLOW_19_RUTAS_200_2026-12-17.md): portada, Equipo, Organización, Filosofía, Diagnóstico, Análisis interno y externo, FODA base y matriz, Formulación, Porter, Objetivos, Iniciativas, Ejecución, KPI, Seguimiento, Revisión, Informe y Exportaciones `2025-Q4`. En cada carga se comprobó el árbol de accesibilidad y se hizo un cribado DOM de elementos **visibles** del contenido principal.

| Comprobación | Resultado en las 19 rutas |
| --- | --- |
| Encabezado principal | Un `h1` visible por ruta; ningún salto ascendente de más de un nivel entre encabezados consecutivos. |
| Imágenes | Ningún `img` visible sin atributo `alt`. El logotipo de portada aparece con nombre en el árbol accesible. |
| Controles y enlaces | Ningún control visible sin indicio de nombre por etiqueta asociada, texto, título o atributos ARIA. |
| IDs | Ningún ID duplicado en las páginas cargadas. |
| Contenido principal | En Equipo, `#contenido-principal` es un elemento `MAIN`. |
| Tablas de datos | No había tablas visibles en estas vistas y puertas; no se puede dictaminar su estructura accesible. |

El primer barrido señaló dos `input[type=checkbox]` sin nombre en Equipo. La inspección específica mostró `aria-hidden="true"` y `tabindex="-1"`: son inputs auxiliares del componente, no controles visibles ni navegables. El árbol accesible muestra en cambio dos casillas nominales: «Integra el Equipo de Alto Nivel» y «Gerente general o máximo director». No se cambió código por estos dos hallazgos falsos.

**Límites:** el cribado de nombres es heurístico y no equivale al cálculo completo del nombre accesible; no cubre modales, controles tras aprobaciones, estados de error, cuentas de otros roles, lectores de pantalla ni PDF. La ausencia de candidatos en esta muestra no cierra la accesibilidad integral del Sprint 10. Los Sites QA permanecen v39/v18 y el comercial v38 según la última lectura de Sites de este turno.
