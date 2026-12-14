# Sprint 10 · Ficha de escenario para diagnóstico QA

**Estado:** fixture creado para el ensayo, 12 de diciembre de 2026, America/Guayaquil. **Organización:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. **Ciclo:** `[SIMULADO PARA PRUEBA] Plan 2026-2027`. Todo el contenido es inventado para probar captura, clasificación, fuente, revisión y trazabilidad. No describe operaciones ni resultados empresariales reales y no constituye aprobación de dirección.

## Datos del escenario sintético

1. **Operativa, período 2026-Q3.** `[SIMULADO PARA PRUEBA] Cada taller ficticio cuenta con una ficha de preparación, una lista de asistencia ficticia y un acta de acuerdos que el facilitador revisa al cierre.` Es un dato del escenario definido en esta ficha; no es evidencia de una empresa real.
2. **Comercial, período 2026-Q3.** `[SIMULADO PARA PRUEBA] Se plantea como hipótesis que pequeñas organizaciones ficticias de Quito podrían valorar talleres con seguimiento verificable. [FALTA] Medición de demanda y ventas.` Clasificación: supuesto, sin fuente externa verificada. La futura estrategia no debe presentar la hipótesis como demanda comprobada.
3. **Financiera, período 2026-Q3.** `[SIMULADO PARA PRUEBA] La planificación del caso usará USD y registrará únicamente presupuesto previsto en el módulo correspondiente. No se capturan gastos ejecutados.` Este dato define el alcance del escenario de ensayo; no declara importes ni ejecución financiera.

## Secuencia de prueba

Registrar primero una fila financiera clasificada como `falta` para observar el estado incompleto; después corregir **esa misma fila** a `dato` con la definición 3 y esta ficha como fuente, conservando versión y auditoría. Registrar la fila operativa como `dato` con esta ficha y la comercial como `supuesto` con fuente pendiente. La revisión del consultor debe distinguir que aprobar la **recopilación** no verifica la hipótesis comercial ni crea cifras reales.

**Referencia de fuente en la aplicación:** `FICHA_ESCENARIO_DIAGNOSTICO_QA_2026-12-12.md, punto 1/3, fixture sintético local`. La ficha queda en la rama privada de Sprint 10. No se copia a la instancia comercial.
