# Ficha de definiciones KPI · escenario numérico sintético QA

**Estado:** borrador preparado por el agente el 14 de diciembre de 2026 para probar la captura y las reglas de Sprint 7 del Site QA de decisiones. Todos los números y denominadores de esta ficha son **[SIMULADO PARA PRUEBA]**; no son mediciones, metas ni umbrales de una empresa real. La aprobación de objetivos v1 definió los nombres, unidades y propósitos, pero **no aprobó estos números**. El registro en el formulario será un borrador para revisión humana posterior. Ningún gasto ejecutado se infiere de un coste previsto.

| KPI del objetivo aprobado v1 | Datos base ficticios para el ensayo | Línea base a registrar | Meta propuesta QA | Límite de atención QA | Sentido |
| --- | --- | ---: | ---: | ---: | --- |
| Coste previsto por taller con seguimiento · USD/taller | Supuesto de un taller: preparación 4 h × USD 20 = 80; taller 6 h × USD 20 = 120; seguimiento 3 h × USD 20 = 60; materiales previstos USD 90. Total **USD 350**. No son tarifas, compras ni gastos reales. | `350` | `350` | `400` | Menos es mejor |
| Respuestas favorables al seguimiento documentado · % | S3 contiene **dos respuestas ficticias favorables de dos**. `2 ÷ 2 × 100 = 100 %`. Muestra de prueba insuficiente para inferir demanda. | `100` | `100` | `50` | Más es mejor |
| Compromisos consolidados con origen trazable · % | S2 supone actas separadas sin tabla consolidada; para probar el denominador se definen **cuatro compromisos ficticios**, cero aún en tabla. `0 ÷ 4 × 100 = 0 %`. Los cuatro compromisos son un dato adicional del guion QA, no una lectura de actas reales. | `0` | `100` | `75` | Más es mejor |
| Responsables que completan el ejercicio de seguimiento · % | Se definen **tres responsables ficticios** para el ejercicio futuro; ninguno lo ha completado. `0 ÷ 3 × 100 = 0 %`. No mide formación ni capacidad real. | `0` | `100` | `66.67` | Más es mejor |

## Campos propuestos para cada formulario

### Financiera · objetivo `2c6fc031-cb4d-4f62-bd98-9c0318a4f7d3`

- **Fórmula:** `Suma de recursos previstos de preparación, taller, seguimiento y materiales (USD) / número de talleres previstos del mismo alcance`.
- **¿Requiere denominador?:** Sí. **Denominador:** `Número de talleres ficticios previstos con seguimiento en el mismo alcance; para la base QA, 1.`
- **Fuente:** `[SIMULADO PARA PRUEBA] Modelo de recursos de FICHA_KPI_QA_2026-12-14.md: 80 + 120 + 60 + 90 = USD 350 para un taller. Es presupuesto hipotético, no gasto ejecutado ni precio de mercado. [FALTA] contraste de tiempos y tarifas reales.`
- **Línea base:** `350`. **Meta:** `350`. **Frecuencia:** `Trimestral`. **Responsable QA:** dirección. **Sentido:** Menos es mejor. **Límite de atención:** `400`.
- **Fundamento de tolerancia:** `[SIMULADO PARA PRUEBA] El límite USD 400 es un umbral arbitrario de ensayo, situado del lado desfavorable de la meta USD 350 para probar la regla de interpretación. No es una política de costes aprobada ni prueba rentabilidad; dirección debe evaluarlo antes de aprobar el conjunto.`

### Cliente · objetivo `abea7113-0f17-4f90-a0f0-3f4a2e5c156c`

- **Fórmula:** `Respuestas ficticias válidas que declaran útil el seguimiento / total de respuestas ficticias válidas × 100`.
- **¿Requiere denominador?:** Sí. **Denominador:** `Total de respuestas ficticias válidas del ejercicio; excluir respuestas vacías o duplicadas. En S3, 2.`
- **Fuente:** `[SIMULADO PARA PRUEBA] FICHA_MDEP_QA_2026-12-14.md, S3: dos participantes ficticios valoran el seguimiento; 2/2 = 100 %. El dato solo prueba el cálculo y no demuestra demanda, preferencia o disposición a pagar reales.`
- **Línea base:** `100`. **Meta:** `100`. **Frecuencia:** `Trimestral`. **Responsable QA:** Helenita. **Sentido:** Más es mejor. **Límite de atención:** `50`.
- **Fundamento de tolerancia:** `[SIMULADO PARA PRUEBA] 50 % es un umbral artificial de QA para probar un aviso por debajo de la meta 100 %. Una base de 2 respuestas inventadas no justifica fijar una meta comercial; cualquier criterio real requiere muestra y decisión posterior.`

### Procesos · objetivo `1465dba0-4930-4716-9911-2a70c409dd09`

- **Fórmula:** `Compromisos ficticios presentes en la tabla con referencia verificable al acta / total de compromisos ficticios en las actas del mismo corte × 100`.
- **¿Requiere denominador?:** Sí. **Denominador:** `Total de compromisos distintos de las actas ficticias del corte; el guion QA usa 4. No incluir duplicados.`
- **Fuente:** `[SIMULADO PARA PRUEBA] S2 de FICHA_MDEP_QA_2026-12-14.md supone actas separadas y ninguna tabla. Este guion agrega 4 compromisos ficticios para probar 0/4 = 0 %. No acredita que existan cuatro compromisos en una organización real.`
- **Línea base:** `0`. **Meta:** `100`. **Frecuencia:** `Trimestral`. **Responsable QA:** Mainesmo. **Sentido:** Más es mejor. **Límite de atención:** `75`.
- **Fundamento de tolerancia:** `[SIMULADO PARA PRUEBA] 75 % sitúa el umbral de atención en tres de cuatro compromisos ficticios trazables frente a la meta 100 %. Es un umbral de ensayo; no autoriza omitir compromisos en operación real.`

### Aprendizaje · objetivo `c0aacdd4-b44e-42f4-8ffa-5bcb79a03430`

- **Fórmula:** `Responsables ficticios designados que completan el ejercicio según la guía QA / total de responsables ficticios designados para el ejercicio × 100`.
- **¿Requiere denominador?:** Sí. **Denominador:** `Responsables ficticios designados para este ejercicio; el guion QA usa 3.`
- **Fuente:** `[SIMULADO PARA PRUEBA] Guion QA de FICHA_KPI_QA_2026-12-14.md: tres responsables ficticios designados y ninguno con ejercicio completado; 0/3 = 0 %. No mide competencia ni desempeño real.`
- **Línea base:** `0`. **Meta:** `100`. **Frecuencia:** `Trimestral`. **Responsable QA:** Helenita. **Sentido:** Más es mejor. **Límite de atención:** `66.67`.
- **Fundamento de tolerancia:** `[SIMULADO PARA PRUEBA] 66,67 % representa aproximadamente dos de tres participantes ficticios y permite probar el límite de atención. Es un umbral artificial de ensayo; terminar el ejercicio no demuestra dominio del procedimiento.`

**Control:** los valores porcentuales solo son calculables con denominador positivo. Si no hay respuestas, compromisos o participantes válidos en un corte, registrar `[FALTA]` y no sustituir el dato con cero. El presupuesto previsto de planes y cualquier medición trimestral son registros distintos; este documento no aporta gastos ejecutados.
