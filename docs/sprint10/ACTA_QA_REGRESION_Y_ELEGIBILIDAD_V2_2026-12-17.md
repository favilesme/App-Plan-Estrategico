# Sprint 10 · Regresión y puerta negativa de exportación · 17-12-2026

**Ámbito:** fuente candidata `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`; instancia privada QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, versión 2. Datos `[SIMULADO PARA PRUEBA]`. El Site comercial no intervino.

## Regresión local de la fuente

El 17-12-2026, después del último cambio de código `4bc3b6d42258d37f7f472b61addb4519dc695e24`, se ejecutaron desde la fuente principal:

- `node --experimental-strip-types --test tests/*.test.mjs`: **86/86** pruebas pasaron; cero fallos u omisiones. Cubren políticas de Sprints 7–10, fórmulas KPI, versiones, puertas de línea base/corte, PDF local y varias regresiones.
- `tsc --noEmit`: exit 0.
- Siete scripts Python de SQLite y fuentes: **19/19** casos `unittest` pasaron; el script adicional `sprint10-export-sql.py` aplicó migraciones `0000`–`0022` y pasó las restricciones de aprobación nominal, archivos inmutables, render v5 y corte anual.

Estas verificaciones prueban la lógica ejercitada por sus casos y la secuencia SQLite local; no sustituyen D1/R2 alojados ni sesiones de distintos roles.

## Interfaz alojada de Exportaciones

La sesión propietaria abrió `/modulos/exportaciones?quarter=2025-Q4` en QA instalación v2. La vista mostró **34 condiciones de planificación pendientes**, **una condición del trimestre pendiente** (`[FALTA] Planes aprobados para el trimestre`), un manifiesto preliminar de **4 filas en 38 familias**, y el texto «La emisión PDF no está habilitada». No se observó control de emisión ni se creó documento. El contador de fuentes desplegado mostró una organización, un ciclo, un miembro, un progreso y un encuadre; las demás fuentes estratégicas siguen vacías. Esto confirma una **puerta negativa** en este estado, no la emisión fiel de un informe elegible.

En una muestra de teclado, `Tab` movió el foco del campo de trimestre a «Revisar cobertura» y después a «Cobertura de fuentes». `Enter` abrió esa sección y el foco quedó visible con contorno azul en la captura. Es una comprobación puntual de teclado y foco de esta vista; **[FALTA]** accesibilidad integral de todas las vistas, roles, zoom, lector de pantalla y PDF/UA. El intento posterior de comprobar un trimestre inválido no tuvo resultado observable por interrupción del navegador; no se registra como prueba pasada ni como fallo de la aplicación.

## Próxima puerta

La instancia nueva solo permite al propietario actualmente (`custom` rev1, cero visitantes externos). Antes de invitar a las dos cuentas de líderes y a la cuenta del consultor se requiere autorización explícita para **este** Site. Luego se podrá completar la planificación ficticia, obtener decisiones nominales nuevas y probar PDF trimestral y anual con la línea base exacta, sin reutilizar aprobaciones de otro QA.
