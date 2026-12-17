# Sprint 10 · Seguimiento Q4 histórico y candidato PDF

**Fecha de lectura D1:** 17 de diciembre de 2026, 16:37 UTC. **Instancia:** Site QA histórico privado `appgprj_6b2405d84940819183cd61c5d0936b57`, v7, despliegue `appgdep_6b240d25078481919e1c2082e40a59bb`. Organización `b7bb8e71-18e2-4388-9192-f73219eac35e`; ciclo `7207ba1b-2248-4f0b-a217-15eb680cc9c6`; período `2025-Q4`. Todos los contenidos de negocio son `[SIMULADO PARA PRUEBA]`.

## Revisiones nominales comprobadas

| Plan | Revisión vigente en Q4 | Valor KPI | Denominador | `prior_id` y evento de auditoría | Resultado |
| --- | --- | ---: | ---: | --- | --- |
| Plan 1, Líder B | v2 `c38b2dc7-9214-4fbb-8766-044ca406ecb8` | 80 | 5 | v1 `148b1932-67e5-4135-8acf-9e7c7e3e9092`; `sprint8.followup.corrected` `05281481-de32-47a5-8eb6-b699a9c597c4` | Actor nominal de Plan 1, hito cumplido con evidencia ficticia y regla `A / B * 100` congelada. |
| Plan 2, Líder A | v2 `6b283d34-37d1-4229-b200-15e1596cb8ad` | 60 | 5 | v1 `9fa00ffc-8788-441a-b8ea-eeb99b4d5ef3`; `sprint8.followup.corrected` `66649b56-aebc-476b-8af3-d5b355f12d24` | Actor nominal distinto, hito pendiente y evidencia ficticia; misma regla con KPI propio. |

En ambos casos la v1 conserva el numerador `4` o `3` en el campo que espera el valor final. La v2 corrige la cifra, pero su campo **motivo** contiene una instrucción copiada de la guía (incluida «D1 debe mostrar…»), menciona ambos cálculos y no porta la marca `[SIMULADO PARA PRUEBA]`. Es un defecto de calidad del ensayo, no una alteración del cálculo. Se pidió a cada líder una v3 nominal que conserve sus demás campos y reemplace ese motivo por una declaración propia y marcada. **No pedir cierre a dirección hasta verificar ambas v3, `prior_id`, autoría, auditoría y cero `[FALTA]` de cobertura.**

El registro accidental de Plan 2 en `2025-Q1` `f7499ec7-ea21-413f-a95c-51d2b701a435` permanece como antecedente aislado y no pertenece al corte Q4. `followup_period_events` estaba vacío en la lectura: ningún cierre o reapertura se ha atribuido a dirección.

## Candidato técnico de exportación en la fuente principal

Se incorporó generación de PDF con una fuente incorporada, archivo R2, lectura de regreso, huella SHA-256 de bytes y registro D1 inmutable por fuente. La ruta exige rol de dirección activo, ciclo y organización del actor, línea base íntegra con auditoría nominal; el corte exige además cierre íntegro y auditoría de dirección. El informe de planificación se ensambla desde el snapshot de la línea base, sin seguimiento; el corte desde el snapshot exacto del evento. La interfaz solo muestra botones de **ensayo interno** cuando `SPRINT10_PDF_QA_ENABLED=1` y el actor es propietario con facultad de dirección. La descarga valida otra vez fuentes, permisos y bytes R2. No se ha configurado esa variable en Sites ni desplegado esta rama en QA o comercial.

**Pruebas locales ejecutadas:** TypeScript dirigido Sprint 10; build Vinext de cinco fases; 17 pruebas dirigidas de política y PDF; migraciones `0000`–`0015` aplicadas a SQLite temporal (45 tablas), con prueba de puerta nominal, unicidad, rol e inmutabilidad del archivo; extracción de texto con PDF.js desde un PDF multipágina sintético, con tildes y flecha conservadas; render reproducible de la misma captura y rechazo de un glifo ausente. No se ha probado aún el ensamblaje de las 204 filas reales del QA de decisiones ni el flujo alojado D1/R2/descarga. La fuente PDF no produce estructura etiquetada para lector de pantalla: accesibilidad de esos PDF **[FALTA]**. El corte anual con revisión de dirección aprobada **[FALTA]**. Ninguno de los dos informes se declara entregable.
