# Sprint 10 · Acta de implementación y comprobación del corte anual QA v22

**Fecha:** 17 de diciembre de 2026, America/Guayaquil. **Datos:** `[SIMULADO PARA PRUEBA]`. **Estado:** ensayo parcial; Sprint 10 abierto.

## Fuentes y despliegue

| Elemento | Verificación |
| --- | --- |
| Fuente principal | `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`, commit y remoto GitHub `59d81916e40262e55e1d7dd7a995bb8da0641129` |
| Site QA de decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6`, [URL alojada](https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site/modulos/exportaciones), fuente `8706428cbf0e2bba3bce0d8ca422e2a0abc0d419`, v22, despliegue `appgdep_6b242a9075308191972f2bbbf3a21d50` con estado `succeeded` |
| Acceso | `custom` revisión 1, tres visitantes externos; sin ampliación |
| D1 | Binding `DB`, 46 tablas; `annual_cut_documents` presente con 0 filas tras despliegue |
| Site comercial | Sin cambios de Sprint 10; v38 en la última revalidación |

## Comprobaciones realizadas

1. Migraciones `0000`–`0019` aplicadas en SQLite temporal. La prueba insertó un corte anual válido, rechazó UPDATE/DELETE y rechazó una nueva emisión que citaba un trimestre reabierto.
2. Se ejecutaron 25 pruebas Sprint 10, TypeScript, lint dirigido y build Vinext de cinco fases. La prueba local renderizó un PDF anual multipágina con cuatro trimestres y la marca `[SIMULADO PARA PRUEBA]` en cada página.
3. Tras el despliegue, la sesión propietaria abrió la vista de exportaciones. La sección «Corte anual · ensayo QA» aparece con nombre accesible de título, etiqueta para el año y lista de cuatro cierres `[FALTA]`; no muestra el formulario de emisión porque no hay cuatro cierres elegibles y el año 2026 aún no concluye.
4. Una petición sin sesión al recurso anual recibió HTTP 401 desde la puerta de acceso del Site. No se probó una descarga autorizada porque no existe documento anual.
5. D1 del QA histórico conserva el primer cierre v1, reapertura v2 y segundo cierre v3 de 2025-Q4. La auditoría del segundo cierre coincide en actor, revisiones Plan 1 v3 y Plan 2 v6 y huella `c9dbaa3627777f00a808b9d18e028800a882e97c144dec54beff3773ccbb8c25`. El QA histórico no tiene línea base nominal ni cuatro cierres del año: no es fuente elegible para el PDF anual.
6. Regresión del PDF anterior: la sesión propietaria descargó nuevamente el informe de planificación archivado desde QA v22. El archivo obtenido conserva **312951 bytes** y SHA-256 `8cd5880d0eba6b80d94344478c77a65091da387af42462157a137f5c533c1e5c`, idénticos al registro D1 y a la descarga previa a v22.

## Criterios pendientes

- `[FALTA]` Emitir y descargar en Sites un PDF trimestral desde un ciclo con línea base nominal aprobada y trimestre concluido; cotejar secciones, fuente, manifiesto y bytes con D1/R2.
- `[FALTA]` Crear en QA cuatro cierres trimestrales elegibles de un año completo, emitir y descargar el PDF anual, y comprobar que una reapertura posterior conserva el archivo anterior mientras obliga a una revisión nueva.
- `[FALTA]` Probar permisos desde cuentas de distintos roles y aislamiento entre organizaciones/ciclos en las rutas PDF, manejo de errores y accesibilidad integral de app y PDFs, incluida navegación por teclado y lector de pantalla.
- `[FALTA]` Verificación observada del coste IA en la cuenta propietaria y ensayo reproducible de instalación/configuración. Francisco dispensó la instancia con propietario independiente como criterio de calidad.

No se publicó Sprint 10 en el Site comercial ni se usaron datos reales.
