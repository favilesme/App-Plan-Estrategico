# Sprint 10 · Informe final de QA en curso

- **PROYECTO:** Strategia Praxis · Anima Praxis
- **SPRINT:** 10
- **ESTADO DEL SPRINT:** NO CERRADO
- **ESTADO DE QA:** NO APROBADO
- **ESTADO DEL PRODUCTO:** NO LISTO PARA CLIENTES
- **DECISIÓN DE LANZAMIENTO:** NO-GO
**Corte:** 19-12-2026, 16:14 UTC.

**Actualización:** el commit de código `0cbebf4` registra en auditoría los tokens que devuelve Responses para propuestas IA válidas, sin inferir coste. Pasaron 97/97 pruebas Node, TypeScript, ESLint y builds de fuente y ambos QA. QA decisiones v48 e instalación v27 están `succeeded`, con acceso `custom` rev1 y datos previos conservados. La instalación nueva aún carece de `OPENAI_API_KEY`; no se ha comprobado allí una solicitud IA. Esta actualización y su [acta](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md) prevalecen sobre los SHAs, versiones y conteos anteriores de este documento. **NO-GO.**

## Resumen ejecutivo

La fuente principal es `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama GitHub `codex/sprint10-qa-entrega` de `favilesme/App-Plan-Estrategico`. El código de ejecución desplegado proviene de `0cbebf43cb4a2700c6e54157b24c6903f769b84d`, confirmado con Git local y remoto. Las correcciones de concurrencia y trazabilidad de tokens están desplegadas solo en QA. La fuente comercial `10_SPRINT_6_SITE_SOURCE` y el Site comercial no se editaron. Los checkouts de Sprints 7–9 se usaron solo como evidencia histórica, no como fuente de producción.

El acuerdo humano de calendario y asignaciones ya estaba [guardado y auditado](ACTA_QA_CALENDARIO_ACORDADO_INSTALACION_2026-12-19.md). D1 de la nueva instalación verifica aprobaciones nominales del consultor de misión y visión v3; los tres valores v1 son borradores. No existe aún una línea base ni un corte en esa D1. La versión candidata no puede considerarse apta para clientes por estas puertas de negocio, PDFs, permisos, accesibilidad y recuperación pendientes.

## Matriz de trazabilidad

| Área evaluada | Prueba realizada | Resultado | Evidencia | Riesgo pendiente |
| --- | --- | --- | --- | --- |
| Fuente y versiones | `git ls-remote`, HEAD, árboles y Sites `get_site` | Aprobado | [Acta de carrera](ACTA_QA_ORGANIZACION_UNICA_V47_V26_2026-12-19.md), [acta IA](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md); QA decisiones v48 e instalación v27 `succeeded`; comercial v38 | Replicar el commit final en candidata tras cierre. |
| Instalación reproducible | Site nuevo sin copiar D1/R2, migraciones y guardado tras despliegues | Parcial | [Acta instalación](ACTA_QA_INSTALACION_LIMPIA_V1_2026-12-17.md), [acta R2](ACTA_QA_R2_INSTALACION_V7_V8_2026-12-17.md) | Recorrido completo y restauración alojada no comprobados. La [restauración SQLite local](ACTA_QA_RESTAURACION_SQLITE_LOCAL_2026-12-19.md) pasó; el propietario independiente dejó de ser criterio de salida por decisión del usuario. |
| Roles y privacidad | Cuentas diferenciadas, puertas anónimas 401, regla común de PDF y rechazo SQL de escritura cruzada entre dos organizaciones y ciclos | Parcial | [Vinculación nominal](ACTA_QA_VINCULACION_NOMINAL_INSTALACION_2026-12-17.md), [puerta PDF](ACTA_QA_PUERTA_PDF_PROPIETARIO_V44_V23_2026-12-19.md), [acta de aislamiento](ACTA_QA_SEPARACION_INSTANCIAS_2026-12-19.md) | Denegación alojada entre roles autenticados pendiente. La separación de D1 entre Sites se observó; la UI admite una organización por instancia; la prueba SQL local no sustituye una prueba HTTP. |
| Filosofía | 10/10 respuestas, misión/visión v3 y auditorías de aprobación | Parcial | [Acta actual](ACTA_QA_FILOSOFIA_APROBADA_VALORES_Y_UI_V45_V24_2026-12-19.md) | Tres valores v1 sin revisión. |
| Diagnóstico y FODA | Tres supuestos, seis factores, error de envío inválido | Parcial | [Acta diagnóstico](ACTA_QA_DIAGNOSTICO_TRES_SUPUESTOS_INSTALACION_2026-12-17.md), [acta actual](ACTA_QA_FILOSOFIA_APROBADA_VALORES_Y_UI_V45_V24_2026-12-19.md) | Sin revisión del consultor ni tres validaciones nominales. |
| Objetivos, ejecución, KPI y seguimiento | Recorridos de QA decisiones e histórico; reglas y pruebas Node | Parcial | [Dictamen vigente](DICTAMEN_QA_SPRINT_10_VIGENTE_2026-12-17.md) | Falta repetir la cadena completa en la instalación nueva y cotejar sus registros. |
| Cierre y reapertura | Q4 v1, reapertura y cierre v3 en QA histórico | Aprobado para ese QA | [Acta de cierre](ACTA_QA_PDF_ETIQUETADO_V25_2026-12-17.md) | No hay corte elegible asociado a línea base nominal en la instalación nueva. |
| Informes PDF | Planificación archivada descargada y huella cotejada; corte local | Parcial | [Seguridad de descarga](ACTA_QA_SEGURIDAD_DESCARGA_V27_2026-12-17.md), [dictamen](DICTAMEN_QA_SPRINT_10_VIGENTE_2026-12-17.md) | No existen PDFs de corte trimestral y anual elegibles alojados, ni accesibilidad PDF certificada. La descarga de planificación archivada se repitió tras v46 y conservó 751908 bytes y su SHA-256. |
| Accesibilidad y UX | Teclado 215 controles, reflujo 320 px, nombres, errores puntuales, corrección de procedencia IA y árbol accesible estático de Exportaciones QA v48 | Parcial | [Teclado](ACTA_QA_TECLADO_18_RUTAS_V21_2026-12-19.md), [reflujo](ACTA_QA_REFLOW_320_INSTALACION_V20_2026-12-19.md), [acta IA y vista QA](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md) | Falta WCAG 2.2 AA completa, otros roles y lector de pantalla. |
| IA | Panel agregado de uso, secreto aislado y validación local de tokens | Parcial | [Panel](ACTA_QA_PANEL_CONSUMO_IA_2026-12-17.md), [acta IA](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md) | Consumo/coste no atribuible a la instalación nueva; no se probó allí la llamada IA; límite de consumo pendiente. |
| Regresión de código, esquema y dependencias | Node 97/97 y TypeScript, ESLint y tres builds tras el cambio IA; Python 22/22 y SQL `0000`–`0024` en el corte anterior, sin cambio de esquema | Aprobado para los cambios ejecutados | [Acta IA](ACTA_QA_TRAZABILIDAD_TOKENS_IA_V48_V27_2026-12-19.md), [acta de carrera](ACTA_QA_ORGANIZACION_UNICA_V47_V26_2026-12-19.md); [acta de dependencias](ACTA_QA_ACTUALIZACION_DEPENDENCIAS_V46_V25_2026-12-19.md): 0 alertas de producción, 8 moderadas de desarrollo/compilación | No equivale a end-to-end alojado completo ni validación de todas las superficies. |

## Defectos y cobertura real

En el corte anterior se corrigió **1 defecto P2** de UI: procedencia IA presentada como si la decisión humana siguiera pendiente tras aprobar misión/visión. Se reprodujo en la instancia nueva, se corrigió en la fuente principal, se compiló en ambos QA y se verificó la pantalla alojada. También se corrigió **1 defecto P3** de la salida del script SQL, que anunciaba `0000-0022` después de aplicar también `0023`; la repetición confirmó `0000-0023`. En el corte actual se resolvió **1 hallazgo de dependencias con prioridad P1**: el lockfile tenía alertas críticas y altas de npm audit; la actualización dejó 0 hallazgos de producción y 8 moderados de desarrollo/compilación. No se acreditó explotación en la aplicación. También se corrigió **1 defecto P1 de integridad potencial**: dos creaciones concurrentes podían superar la lectura inicial de D1 vacía. La migración `0024` reserva un slot único dentro del mismo lote y conserva el mensaje de conflicto. La carrera pasó en Miniflare D1 y SQLite; falta repetirla en un Site alojado vacío. **Conteo de correcciones documentadas: P0 0, P1 2 (dependencias e integridad), P2 1, P3 1.** No se afirma ausencia global de defectos P0/P1: la verificación de seguridad y los flujos obligatorios sigue incompleta.

Pruebas automatizadas tras el último cambio: **97 Node aprobadas, 0 fallidas**; además, ESLint, TypeScript y 3 builds (fuente y dos QA). En el corte anterior pasaron **22 Python** y el script SQL de migraciones `0000`–`0024`; el cambio actual no alteró esquema ni SQL. La cobertura porcentual de requisitos o código es **[FALTA]**: no hay medición integral. Escenarios obligatorios todavía no ejecutados en la nueva instancia: al menos línea base y su PDF; cuatro cierres y cortes históricos; revisión anual; denegación multirol; restauración; auditoría WCAG/PDF accesible. Los ensayos parciales no se cuentan como aprobaciones de esos escenarios.

Las referencias de calidad usadas como **criterios**, sin afirmar certificación, son [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/downloads/) y [WCAG 2.2](https://www.w3.org/TR/WCAG22/). No hay evidencia de auditoría exhaustiva de estos estándares ni dictamen legal de privacidad.

## Dictamen

**NO-GO.** Las condiciones de negocio y los informes de corte aún no se han demostrado en una misma instancia nueva. La evidencia automatizada y los despliegues QA respaldan el código probado, no una liberación comercial. [Control de cierre](SPRINT_10_QA_CLOSURE.md).
