# Sprint 10 · Plan para cortes PDF elegibles en instalación QA nueva

**Estado:** plan de ensayo, no aprobación ni resultado. Solo datos `[SIMULADO PARA PRUEBA]`. No copiar D1/R2, auditorías ni aprobaciones de otros Sites. El Site comercial permanece fuera del ensayo.

## Por qué se necesita este escenario

El Site QA histórico tiene cierres 2025-Q4 v1 y v3, pero su planificación es una fixture técnica sin aprobación nominal y muestra 24 condiciones pendientes; el PDF aprobado debe rechazarla. El Site QA de decisiones tiene una línea base nominal v1, pero sus planes inician en 2027 y no existe un trimestre terminado con cobertura de seguimiento. El Site QA de instalación nueva ya contiene una organización y un ciclo sintéticos en borrador; sigue privado y sin visitantes externos. La aplicación registra una sola organización por instancia en `createOrganization`; crear otra en los Sites poblados no es un camino UI disponible.

## Secuencia mínima verificable

1. **Completado técnicamente el 17-12-2026:** la cuenta propietaria creó en el [Site QA de instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/organizacion) una organización y un ciclo ficticios que cubren **2025–2027**. Ese horizonte permite un corte anual de 2025 y los 14 períodos de presupuesto que exige el piloto: 12 meses Y1, Y2 y Y3. Se comprobaron `organization.created`, organización, ciclo, miembro propietario, `module_progress` y persistencia tras recarga y despliegue v2. Se guardó encuadre como borrador, sin decisión estratégica aprobada. Véase el [acta de instalación](ACTA_QA_INSTALACION_LIMPIA_V1_2026-12-17.md).
2. Antes de invitar a terceros a **este Site nuevo**, pedir autorización específica para las tres cuentas nominales ya usadas en otros QA. Configurar acceso de Sites y miembros internos por separado; verificar identidad y rol de cada sesión. No heredar automáticamente las invitaciones del QA histórico.
3. Preparar las fuentes sintéticas por la UI. La [ficha sintética candidata](FICHA_SINTETICA_QA_INSTANCIA_2025_2027.md) organiza cuatro objetivos BSC, cuatro iniciativas, cuatro planes/KPI, tres CMI, **56 importes presupuestarios** (14 por plan) y una matriz de cuatro trimestres. Sigue siendo borrador, no aprobación. Marcar cada texto y evidencia ficticia. Recorrer filosofía, diagnóstico, FODA, MDEP, objetivos y Sprint 7 sin copiar aprobaciones anteriores. Las cuentas de líderes votan, el consultor revisa y dirección aprueba las versiones exactas.
4. Dirección revisa las condiciones de Exportaciones y aprueba una **nueva** línea base nominal. Guardar ID, versión, SHA-256 y evento de auditoría. Un snapshot técnico sin ese evento no satisface la puerta.
5. Para cada trimestre de 2025, el líder responsable registra medición, denominador cuando corresponde, hitos exigibles, avance, desviaciones, evidencia, correcciones y procedencia. Dirección confirma el cierre desde su propia sesión. Comparar cada cierre con la línea base exacta, las últimas revisiones y la auditoría. Se puede probar el PDF trimestral después del primer cierre elegible.
6. Emitir y descargar el PDF trimestral desde Sites. Cotejar ID, bytes, SHA-256, fuentes, regla KPI congelada, ausencia de gasto ejecutado inventado, permisos de dirección/consultor y denegación de otras sesiones. Reabrir un trimestre, comprobar que la versión antigua permanece legible y emitir una revisión nueva solo tras otro cierre.
7. Con Q1–Q4 cerrados, emitir el anual y cotejar sus cuatro cierres. Registrar una revisión de dirección aprobada solo si el equipo decide ensayar ese caso; el PDF no debe incorporar una revisión en borrador. Verificar historia, permisos y bytes del archivo anual.

## Controles de decisión

Las cifras y textos del agente son borradores sintéticos. Ningún paso técnico sustituye el voto de líderes, la revisión del consultor ni las aprobaciones de dirección. Si una condición no puede verificarse en la UI alojada y D1/R2, registrar `[FALTA]` y mantener el criterio abierto. La cuenta propietaria independiente dejó de ser exigencia por decisión de Francisco; el acceso y costo de IA de la cuenta propietaria actual conservan su propia comprobación.
