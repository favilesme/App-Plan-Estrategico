# Sprint 10 · Dictamen QA vigente · 17-12-2026

**Estado: abierto.** Solo se usaron datos `[SIMULADO PARA PRUEBA]`. La decisión posterior de Francisco retiró la exigencia de otra persona propietaria; la instalación bajo `favilesme@gmail.com` cuenta para la prueba técnica. No hay autorización para publicar Sprint 10 en el Site comercial, ampliar accesos del Site QA nuevo ni usar datos reales.

Este dictamen sustituye como **lectura de estado** las adendas cronológicas del [dictamen anterior](DICTAMEN_QA_SPRINT_10_2026-12-17.md). Las actas enlazadas conservan evidencia e historia de cada versión.

## Entornos y fuente

| Elemento | Estado observado |
| --- | --- |
| Fuente principal y GitHub | `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama pública `codex/sprint10-qa-entrega`. Último cambio de código: `e4ef9ca5497f888cc90b6787f00d00b200ddcd95`, árbol `5f77c29b84e7577c4f7d630c0aef85dca34e5be3`; los commits posteriores son documentales. El código de QA decisiones v26 quedó equiparado en `app`, `components`, `lib`, `drizzle`, `public` y `scripts`. |
| QA decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v26, fuente `7c5c608e2a6eb183caa7f76930cfe7b698ea7044`, árbol `00ba24a9aa1b0572d6cfe82724af3c4e99f2efd7`, despliegue `appgdep_6b243c7109d48191bc099703bc81fc27` **succeeded** el 17-12-2026 a las 19:48:07 UTC. Acceso `custom` rev1, tres visitantes externos. |
| QA histórico | `appgprj_6b2405d84940819183cd61c5d0936b57`, v8, acceso `custom` rev1, tres visitantes externos. D1 aislada. |
| QA instalación limpia | `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v3, fuente `34a539ea2456d2754965cde6afa912b40211cbba`, árbol `66771b558e7163ef1bd05b2a8de23ca160e4135e`, despliegue `appgdep_6b243e5a19d88191a933625187db5fa2` **succeeded** el 17-12-2026 a las 19:56:16 UTC; acceso `custom` rev1, cero visitantes externos. D1 aislada con 46 tablas, organización/ciclo y encuadre sintéticos en borrador. |
| Comercial | `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, v38, acceso `custom` rev8, cinco visitantes externos. Fuente comercial `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Sin despliegue Sprint 10. |

## Criterios comprobados

- **Recorrido nominal de planificación:** en QA decisiones participaron dirección, dos líderes y consultor desde sesiones diferenciadas. Dirección aprobó una línea base sintética v1 (`25478462-ba9d-4be6-8b41-fb1919ac68b1`); D1 y auditoría fijan snapshot, huella y manifiesto. [Acta de línea base y exportación](ACTA_SEGUIMIENTO_Q4_HISTORICO_Y_CANDIDATO_PDF_2026-12-17.md).
- **Cierre, bloqueo y reapertura:** en QA histórico, dirección cerró 2025-Q4 v1, una sesión de líder comprobó el bloqueo de correcciones, dirección reabrió v2 y cerró v3. El último cierre fija Plan 1 v3 y Plan 2 v6; su SHA-256 es `c9dbaa3627777f00a808b9d18e028800a882e97c144dec54beff3773ccbb8c25`. El cierre v1 conserva su huella anterior. La v6 fue registrada por el propietario como operador QA, sin atribuirla al líder. [Acta de cierres y PDF](ACTA_QA_PDF_ETIQUETADO_V25_2026-12-17.md).
- **Legibilidad puntual en QA v26:** los resúmenes alojados de MDEP y presupuestos inspeccionados tienen 14 px; lint, TypeScript y build pasaron. [Acta de cierre y accesibilidad v26](ACTA_QA_CIERRE_CONFIRMADO_Y_ACCESIBILIDAD_V26_2026-12-17.md).
- **Informe de planificación en QA:** cuatro renders de la misma línea base permanecen archivados. El v5 se descargó: 751 908 bytes, SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`, coincidentes con D1. Tiene 86 páginas, `Tagged: yes`, el mismo texto extraído que v4 tras normalizar pies, y la última página visualmente inspeccionada contiene nueve entradas del manifiesto. Esto acredita etiquetado básico y fidelidad textual entre renders; no acredita PDF/UA ni accesibilidad con lector de pantalla.
- **Instalación nueva:** desde la fuente candidata `3eff506...` se instaló y desplegó un Site privado nuevo sin copiar D1/R2. Pasaron TypeScript y build; D1 mostró 46 tablas y cero filas iniciales. Posteriormente se guardaron por la UI una organización, ciclo y encuadre ficticios; la recarga y los despliegues privados v2 y v3 conservaron los registros y sus dos eventos de auditoría. La v3 incorpora la legibilidad y tiene paridad de código con la fuente principal. [Acta de instalación limpia](ACTA_QA_INSTALACION_LIMPIA_V1_2026-12-17.md) y [acta de v3](ACTA_QA_CIERRE_CONFIRMADO_Y_ACCESIBILIDAD_V26_2026-12-17.md).
- **Regresión de código:** en la fuente candidata actual, 86/86 pruebas Node y 19/19 casos SQLite Python pasaron; el script SQL adicional aplicó `0000`–`0022` y verificó restricciones de archivo, aprobación y corte. TypeScript, lint y build pasaron. La [puerta negativa alojada de Exportaciones](ACTA_QA_REGRESION_Y_ELEGIBILIDAD_V2_2026-12-17.md) mostró 34 condiciones de planificación y una del trimestre pendientes, sin emisión PDF. Estas verificaciones no sustituyen el flujo alojado multirol ni la accesibilidad integral.

## Criterios pendientes y consecuencia

1. **[FALTA] Corte trimestral elegible y PDF histórico alojado.** El QA histórico tiene cierre, pero su línea base es fixture técnica sin evento nominal y muestra 24 condiciones de planificación pendientes. El QA de decisiones tiene línea base nominal, pero sus planes empiezan en 2027 y no dispone de trimestre terminado con seguimiento. No se debe emitir un informe aprobado desde ninguno de esos estados.
2. **[FALTA] Corte anual alojado.** El código ensambla localmente cuatro cierres y solo incluye revisión de dirección aprobada y vinculada; QA decisiones v26 aloja la UI y tabla anual. No hay cuatro cierres elegibles en un mismo ciclo ni PDF anual emitido, descargado y cotejado en Sites.
3. **[FALTA] Accesibilidad integral.** Las rutas y controles tuvieron muestras estructurales, reflujo y contraste parcial; faltan teclado y foco de todas las vistas/roles, zoom 200 %, lector de pantalla, errores de formularios y validación de PDF accesible. `Tagged: yes` no es conformidad PDF/UA.
4. **[FALTA] Entrega reproducible completa.** La nueva instalación prueba compilación, despliegue, esquema, guardado y persistencia tras dos actualizaciones. Falta comprobar R2 y completar un recorrido multirol desde la fuente final exacta. QA decisiones v26 y QA instalación v3 contienen el código de la fuente principal; el ensayo multirol de la nueva instalación sigue pendiente.
5. **[FALTA] Evidencia de costo de IA desde el panel del propietario.** Francisco informó 1234 tokens y USD 0 para un ensayo; no se leyó de forma independiente el panel de uso/costo ni se registraron allí modelo y período. El secreto IA de QA decisiones está configurado con valor oculto; no se copia al Site nuevo.

## Ruta de avance

Usar el [plan de corte elegible en la instalación nueva](PLAN_QA_CORTE_ELEGIBLE_INSTALACION_NUEVA.md): la organización ficticia 2025–2027 y su persistencia ya están comprobadas. Solicitar autorización específica antes de invitar cuentas a ese Site. Preparar allí datos sintéticos, pero registrar votos, revisión y decisiones de dirección desde las sesiones nominales; emitir solo cuando la política de elegibilidad pase. Después verificar PDFs trimestral y anual, seguridad, historial y accesibilidad. Pedir autorización comercial separada únicamente con candidata verificada.

**Dictamen:** hay progreso técnico y de gobierno comprobado, pero Sprint 10 no está cerrado ni listo para entrega a clientes.
