# Sprint 10 · Registro nominal del seguimiento histórico QA

**Ámbito:** solo [Site QA histórico privado](https://anima-praxis-qa-historico-20261217.favilesme.chatgpt.site/modulos/seguimiento?quarter=2025-Q4). La organización, los planes, los KPI, las cifras y las evidencias son `[SIMULADO PARA PRUEBA]`. La línea base de este Site es una **fixture técnica**, no una aprobación humana de planificación. No utilizar el Site QA de decisiones ni el comercial para estos textos.

1. Cada líder abre el enlace desde **su propia cuenta invitada**, inicia sesión y confirma en el selector y dentro del formulario **«Trimestre que vas a guardar: 2025-Q4»**. Si aparece `2025-Q1`, cambiar a `2025-Q4` y pulsar **Ver período** antes de escribir. Al entrar por primera vez, la app debe vincular la identidad nominal al miembro previamente registrado.
2. Abrir **Registrar seguimiento** únicamente en el plan asignado que se indica abajo. En **Medición KPI**, registrar el **porcentaje final calculado** (`80` o `60`), no el numerador `4` o `3`: la versión actual de la app clasifica el valor ingresado contra la meta y exige el denominador, pero no ejecuta la fórmula escrita. Dejar **Procedencia** en `[SIMULADO PARA PRUEBA]` y **Archivo de evidencia** en «Sin archivo». Guardar una sola vez; si hay un aviso de revisión obsoleta, recargar y revisar antes de repetir.
3. Avisar al finalizar ambos registros. Codex verificará actor, plan, revisión, evidencia, regla KPI congelada y auditoría en D1 antes de pedir a dirección el cierre. Estos valores no acreditan desempeño empresarial.

## Líder B · Plan histórico QA 1

| Campo | Texto o valor listo para registrar |
| --- | --- |
| Avance observado | `[SIMULADO PARA PRUEBA] En el escenario ficticio se completaron 4 de 5 actividades previstas para 2025-Q4. El hito ficticio del 15 de diciembre se marca cumplido solo para probar el corte.` |
| Medición KPI · resultado calculado 4 ÷ 5 × 100 | `80` |
| Denominador medido | `5` |
| Resultado del hito | `Cumplido con evidencia` |
| Evidencia del hito | `[SIMULADO PARA PRUEBA] Acta ficticia QA-H1 del 15-12-2025; documento no emitido por un cliente.` |
| Desviaciones | `[SIMULADO PARA PRUEBA] Sin desviación respecto de la meta ficticia: cálculo 4 ÷ 5 × 100 = 80 %.` |
| Bloqueos | `[SIMULADO PARA PRUEBA] No se declaran bloqueos en este escenario de ensayo.` |
| Cambios externos | `[SIMULADO PARA PRUEBA] No se declaran cambios externos reales.` |
| Decisión propuesta (no aprobada) | `[SIMULADO PARA PRUEBA] Conservar el plan de ensayo para el siguiente período; propuesta sin aprobación.` |
| Medida correctiva propuesta | `[SIMULADO PARA PRUEBA] No se propone corrección para este plan ficticio.` |
| Objetivo de la corrección | `[SIMULADO PARA PRUEBA] Mantener la trazabilidad de la meta ficticia del 80 %.` |
| Fuente o descripción de evidencia | `[SIMULADO PARA PRUEBA] Ficha QA-H1 y acta ficticia; no existe medición de cliente ni archivo real.` |

## Líder A · Plan histórico QA 2

| Campo | Texto o valor listo para registrar |
| --- | --- |
| Avance observado | `[SIMULADO PARA PRUEBA] En el escenario ficticio se completaron 3 de 5 actividades previstas para 2025-Q4. El hito ficticio del 20 de diciembre queda pendiente en esta primera revisión.` |
| Medición KPI · resultado calculado 3 ÷ 5 × 100 | `60` |
| Denominador medido | `5` |
| Resultado del hito | `Pendiente` |
| Evidencia del hito | Dejar vacío mientras el hito figure pendiente. |
| Desviaciones | `[SIMULADO PARA PRUEBA] Cálculo 3 ÷ 5 × 100 = 60 %, veinte puntos porcentuales bajo la meta ficticia del 80 %.` |
| Bloqueos | `[SIMULADO PARA PRUEBA] Falta consolidar un insumo ficticio del hito QA-H2.` |
| Cambios externos | `[SIMULADO PARA PRUEBA] No se declara un cambio de mercado real.` |
| Decisión propuesta (no aprobada) | `[SIMULADO PARA PRUEBA] Revisar el hito QA-H2 después del cierre inicial; la propuesta no aprueba una corrección.` |
| Medida correctiva propuesta | `[SIMULADO PARA PRUEBA] Consolidar el insumo ficticio y registrar una nueva revisión si dirección reabre el período.` |
| Objetivo de la corrección | `[SIMULADO PARA PRUEBA] Dejar trazable la diferencia entre la primera y la segunda revisión del corte.` |
| Fuente o descripción de evidencia | `[SIMULADO PARA PRUEBA] Ficha QA-H2 ficticia; sin archivo ni medición de cliente.` |

**Después de guardar:** `80` y `60` son cálculos de QA hechos a partir de los numeradores ficticios `4` y `3` y el denominador `5`; la app solo clasifica esos valores finales con la regla KPI vigente. El cálculo y la procedencia deben quedar expresos en el texto de avance o desviaciones. La elección de cerrar, reabrir y confirmar de nuevo corresponde solo a dirección y se probará en otra etapa. No se genera ni descarga PDF en esta fase. Si ya se guardó `4` o `3` como medición, avisar antes del cierre para corregir con una revisión nominal y motivo.

**Incidencia detectada el 17 de diciembre:** ambos líderes ya guardaron un registro inicial en `2025-Q4`, pero en **Medición KPI** escribieron los numeradores `4` y `3`. La app no convierte automáticamente esas cantidades a porcentajes. Cada líder debe abrir **«Corregir con nueva revisión»** dentro de su propio plan de `2025-Q4` y cambiar el campo a su resultado final: Líder B, Plan 1, `80`; Líder A, Plan 2, `60`. Deben conservar denominador `5`, textos y evidencia ficticia, e indicar en **Motivo de corrección** que la v1 contenía el numerador y que `4 ÷ 5 × 100 = 80 %` o `3 ÷ 5 × 100 = 60 %`. D1 debe mostrar una **v2 de Q4** por cada plan, con autor nominal, `prior_id` de su v1 y auditoría `sprint8.followup.corrected` antes del cierre. El registro accidental de Líder A en `2025-Q1` se conserva como antecedente de QA y no pertenece al corte Q4.
