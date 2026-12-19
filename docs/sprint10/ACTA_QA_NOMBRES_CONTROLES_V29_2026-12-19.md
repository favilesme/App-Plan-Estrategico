# Sprint 10 · Cribado de nombres de controles en QA instalación v29

**Fecha:** 19-12-2026, 16:47 UTC. **Entorno:** Site QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v29, acceso `custom` rev1. **Sesión:** propietaria. Ensayo de solo lectura, sin envíos de formularios ni cambios D1.

Se abrieron las cuatro rutas indicadas en el navegador autenticado y se leyó su árbol de accesibilidad. Un cribado DOM contó controles visibles (`a`, `button`, `input`, `select`, `textarea`) y buscó un nombre por `aria-label`, `aria-labelledby`, `label`, texto o `title`; omitió controles ocultos. El resultado es una comprobación de nombres estimados, no una auditoría de WCAG ni una prueba con lector de pantalla.

| Ruta | Controles visibles | Sin nombre en el cribado |
| --- | ---: | ---: |
| `/diagnostico` | 33 | 0 |
| `/organizacion/filosofia#valores` | 49 | 0 |
| `/modulos/foda` | 25 | 0 |
| `/modulos/exportaciones` | 24 | 0 |
| **Total de controles observados** | **131** | **0** |

La página de filosofía mostró los tres valores sintéticos v1 como **pendientes de revisión**. Esta lectura no prueba la accesibilidad de botones y estados que aparecerán después de aprobación, línea base, cierre o emisión de PDF. Tampoco comprueba orden de lectura real, anuncios dinámicos, contraste por estado, zoom, navegación por teclado de otros roles ni PDF/UA. Por ello, el criterio de accesibilidad integral permanece **parcial** y el Sprint conserva **NO-GO**. Las pruebas anteriores de teclado, foco, reflujo y contraste se documentan por separado en el [informe QA](FINAL_QA_REPORT.md).
