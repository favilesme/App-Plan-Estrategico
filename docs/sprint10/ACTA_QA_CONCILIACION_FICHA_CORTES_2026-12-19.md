# Sprint 10 · Conciliación previa de presupuesto y cortes sintéticos · 19-12-2026

**Alcance:** revisión de la [ficha candidata 2025–2027](FICHA_SINTETICA_QA_INSTANCIA_2025_2027.md) y su [CSV de presupuesto](PRESUPUESTO_SINTETICO_QA_56.csv). No se importaron filas a D1 ni se atribuyeron mediciones o decisiones a líderes y dirección. Todo permanece `[SIMULADO PARA PRUEBA]`.

## Comprobación reproducible

Se leyó el CSV con `csv.DictReader` y se comparó cada par `(plan_codigo, period_key)` con el conjunto esperado `Y1-M01` a `Y1-M12`, `Y2` y `Y3`. Se revisaron duplicados, importes, `USD` y la marca sintética con la negación explícita de gasto ejecutado. Después se extrajeron las 16 celdas de seguimiento de Q1–Q4 y se recalculó `A / 5 × 100` frente al resultado final propuesto.

| Criterio | Resultado |
| --- | --- |
| Presupuesto | 56/56 pares plan-período únicos, 14 por cada uno de P1–P4, sin faltantes ni importes contradictorios. |
| Sumas previstas de tres años | P1: USD 3 600; P2: USD 4 320; P3: USD 2 880; P4: USD 2 160. Total: **USD 12 960 previstos para ensayo**, USD 4 320 por año. No son gastos ni cotizaciones. |
| Procedencia | 56/56 filas en USD y con `[SIMULADO PARA PRUEBA]`; el sustento dice que no es gasto ejecutado. |
| Seguimiento propuesto | 16/16 porcentajes concordaron con su numerador sobre cinco oportunidades ficticias; cuatro trimestres y cuatro planes cubiertos. Por ejemplo, 3/5 = 60 %, 4/5 = 80 % y 5/5 = 100 %. |

**Límite:** la consistencia aritmética de un borrador no prueba que los presupuestos, planes, KPI o mediciones se hayan guardado en la instalación QA. Tampoco aprueba una línea base ni habilita cortes PDF. Falta verificar las versiones y fuentes exactas en el flujo alojado después de las decisiones nominales.
