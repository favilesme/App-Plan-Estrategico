# Sprint 10 · puerta anónima en la instalación QA

**Fecha:** 19-12-2026, 15:05 UTC. **Site:** `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v22, acceso `custom` rev1; D1 aislada. Se usaron únicamente registros `[SIMULADO PARA PRUEBA]`. No se modificaron accesos, datos ni despliegues.

## Ensayo HTTP sin sesión

Se realizaron peticiones GET sin credenciales a la URL publicada del Site QA nuevo. No se siguió ninguna operación de escritura.

| Ruta | Resultado | Tipo y tamaño recibido |
| --- | --- | --- |
| `/modulos/exportaciones?quarter=2025-Q4` | HTTP **401** | `text/html; charset=utf-8`, 7 589 bytes |
| `/api/sprint10/reports/00000000-0000-4000-8000-000000000000` | HTTP **401** | `text/html; charset=utf-8`, 7 609 bytes |

El HTML de ambas respuestas contiene la invitación a iniciar sesión; no contiene la marca `SIMULADO PARA PRUEBA` ni el nombre sintético usado en la organización. Es evidencia de que la **puerta de Sites** negó estas dos lecturas anónimas. La segunda URL usa un ID inexistente, de modo que **no demuestra** la protección de un PDF real ni la respuesta de la aplicación para un documento archivado.

Una navegación autenticada desde la sesión propietaria intentó abrir en la instalación QA el ID de un PDF archivado en el QA de decisiones. El navegador solo informó `net::ERR_HTTP_RESPONSE_CODE_FAILURE`; no expuso el código HTTP. Por ello, el aislamiento de descarga HTTP entre Sites **sigue pendiente de una comprobación concluyente**. La separación de D1 entre instancias se documentó antes en el [acta de separación](ACTA_QA_SEPARACION_INSTANCIAS_2026-12-19.md).

## Estado de la fuente final

La lectura D1 de esta instalación mantiene misión y visión v3, cero filas en `approvals`, cero en `planning_baselines` y cero en `export_documents`. El calendario sintético acordado persiste en `project_profiles`. No hay aún un PDF propio elegible para ensayar su descarga por rol o desde otra instancia.

**Siguiente puerta:** revisión nominal del consultor sobre misión y visión v3; luego decisiones y línea base de la propia instalación. Más adelante, con un PDF elegible archivado, ensayar acceso autenticado por roles, acceso anónimo al ID real y lectura cruzada entre instancias con resultado HTTP y auditoría verificables.
