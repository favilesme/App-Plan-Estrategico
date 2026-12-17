# Ficha de presupuesto previsto · ensayo sintético QA

**Estado:** borrador de prueba preparado por el agente el 14 de diciembre de 2026. No contiene cotizaciones, compromisos, precios ni gasto ejecutado reales. Todos los importes son `[SIMULADO PARA PRUEBA]` y solo ejercitan captura, suma, versiones y revisión de las fichas del Site QA de decisiones. Los cuatro planes comienzan en 2027 y el ciclo declarado va del 1 de enero de 2026 al 31 de diciembre de 2027.

El [plan de Sprints](../../../PLAN_SPRINTS_SITES_MULTIUSUARIO_2026-09-29.md) exige **12 meses para el año 1 y totales anuales para los años 2 y 3**. Por ello, el formulario demanda 14 períodos por plan aunque este ciclo QA acabe tras el año 2. Para no fabricar gasto antes del inicio ni extender el ciclo, el ensayo registra `0` USD en cada mes de 2026 y `0` USD en 2028, con explicación explícita. La presentación de un año 3 fuera del ciclo sigue siendo una **ambigüedad UX a resolver antes de usar estos informes con un cliente**.

| Plan D1 | Año 1 · 2026, cada mes `Y1-M01`–`Y1-M12` | Año 2 · 2027, `Y2` | Año 3 · 2028, `Y3` | Fundamento de `Y2` |
| --- | ---: | ---: | ---: | --- |
| Financiero `3fc3027e-edd9-48d1-8cb1-0fd0cd21790c` | `0` USD | `100` USD | `0` USD | `[SIMULADO PARA PRUEBA] Cinco horas de preparación de la ficha de recursos × USD 20/h ficticios. Es el recurso previsto para **el plan de estimación**, distinto del coste hipotético por taller del KPI financiero.` |
| Cliente `c2971dcb-9f0d-4cca-b71c-8d5bf18cc00d` | `0` USD | `80` USD | `0` USD | `[SIMULADO PARA PRUEBA] Cuatro horas para guion y registro de entrevistas ficticias × USD 20/h supuestos. No financia entrevistas reales ni acredita interés comercial.` |
| Procesos `cc3d1370-c76a-4223-af8d-9dc129745657` v2 | `0` USD | `120` USD | `0` USD | `[SIMULADO PARA PRUEBA] Seis horas para prototipo de tabla y cotejo de actas ficticias × USD 20/h supuestos. No representa implementación operativa.` |
| Aprendizaje `032afe02-ce89-472e-9c5e-33ee9745d043` | `0` USD | `60` USD | `0` USD | `[SIMULADO PARA PRUEBA] Tres horas para preparar y observar el ejercicio ficticio × USD 20/h supuestos. No equivale a formación real.` |

**Sustento para los 12 meses del año 1:** `[SIMULADO PARA PRUEBA] Importe previsto 0 USD: este plan QA comienza en 2027; el mes de 2026 está antes de su inicio. Cero presupuesto previsto no equivale a cero gasto ejecutado.`

**Sustento para el año 3:** `[SIMULADO PARA PRUEBA] Importe previsto 0 USD: 2028 está fuera del ciclo QA declarado para captura (2026–2027). Se completa el campo porque el formulario de demostración exige 14 períodos; no se amplía el ciclo ni se afirma actividad en 2028.`

**Total propuesto para los cuatro planes en 2027:** `100 + 80 + 120 + 60 = 360` USD **previstos y ficticios**. Este total no debe compararse con el KPI de USD 350 por taller: ese KPI estima el coste hipotético de **un taller**, mientras aquí se estiman recursos para **preparar cuatro planes de ensayo**. Ninguno es gasto incurrido, precio, ingreso o margen. Si dirección no acepta los supuestos, corregir antes de votar; cada edición debe dejar nueva versión.
