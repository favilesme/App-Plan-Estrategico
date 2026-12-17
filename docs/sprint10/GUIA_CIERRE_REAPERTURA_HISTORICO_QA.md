# Sprint 10 · Guion de cierre y reapertura histórica en QA

**Estado al 17 de diciembre de 2026:** primer cierre, bloqueo desde sesión de líder, reapertura, corrección v6 del propietario como operador QA y segundo cierre de dirección comprobados. Plan 2 v4 y v5 conservan campos contradictorios como antecedente. **Ámbito:** solo el [Site QA histórico privado](https://anima-praxis-qa-historico-20261217.favilesme.chatgpt.site/modulos/exportaciones?quarter=2025-Q4), organización y ciclo `[SIMULADO PARA PRUEBA]` de 2025. La captura de planificación es una **fixture técnica sin aprobación humana**; los eventos de este guion prueban el mecanismo de período, no validan un Informe de Datos de Planificación ni resultados de cliente.

## Puerta previa a dirección

Codex debe comprobar en D1, UI y auditoría, antes del primer cierre:

- Plan 1 de Líder B, `2025-Q4`, revisión **v3**, medición final **80**, denominador **5**, hito cumplido con evidencia ficticia y motivo marcado que explica el numerador `4` registrado en v1.
- Plan 2 de Líder A, `2025-Q4`, revisión **v3**, medición final **60**, denominador **5**, hito pendiente, evidencia ficticia y motivo marcado que explica el numerador `3` registrado en v1. La fila accidental de `2025-Q1` no pertenece a este corte.
- Dos actores nominales distintos, uno por plan; evento `sprint8.followup.corrected` para ambas v3; cero condiciones `[FALTA]` de cobertura Q4; ningún evento previo de período.

Si una condición falla, dirección **no cierra**. El agente no registra el acto en nombre de dirección.

## 1. Primer cierre por dirección

Dirección inicia sesión en el Site histórico, abre **Exportaciones → 2025-Q4**, comprueba las dos revisiones, la captura técnica y la cobertura. Puede adaptar este fundamento antes de pulsar **Confirmar cierre del trimestre**:

> [SIMULADO PARA PRUEBA] Confirmo el cierre técnico de 2025-Q4 para probar el bloqueo y el historial. Fijo Plan 1 v3 con valor final KPI 80 e hito ficticio cumplido y Plan 2 v3 con valor final KPI 60 e hito ficticio pendiente. Reconozco que la captura de planificación es una fixture técnica sin aprobación humana y que este acto no acredita resultados reales ni habilita informes PDF aprobados.

Codex comprueba evento `closed` revisión 1, actor de dirección, ID/huella de la captura, IDs exactos de ambas revisiones, huella del snapshot y auditoría. Con el período cerrado, un líder intenta abrir su plan y verifica que no puede guardar una corrección; no se crea revisión nueva. La lectura de un cierre no da acceso a archivos R2 ni a descarga PDF.

**Resultado del primer cierre:** evento `f18f4293-f256-4c8f-bc27-ff9f40cd6203`, auditoría `dbf69a0a-a426-4e27-b027-3a43fb486162`, Plan 1 v3 `a13b0382-1cf2-4bbb-b20f-719a2e80132b`, Plan 2 v3 `d56ac132-34f2-43d4-8d40-20f6961f178a`, snapshot SHA-256 `9391da16b449e0ecf0ccbffdb73f3178e55448e7b35895f6439206b298bdc6c5`. Una sesión de líder comprobó que no pudo iniciar «Corregir con nueva revisión» mientras Q4 estaba cerrado; D1 mantuvo las seis revisiones Q4 y un solo evento de período. La confirmación de interfaz proviene del usuario; Codex verificó la ausencia de una nueva revisión en D1.

## 2. Reapertura motivada

Dirección decide si reabre para ejercitar la corrección de Plan 2. Texto de ensayo que puede adaptar:

> [SIMULADO PARA PRUEBA] Reabro 2025-Q4 para ensayar la corrección del hito QA-H2 del Plan 2 y su valor KPI final. Conservo el cierre v1 como histórico, solicito una nueva revisión nominal de Líder A con evidencia ficticia y volveré a comprobar la cobertura antes de cerrar. No se modifica información de cliente ni una aprobación de planificación.

Codex comprueba evento `reopened` revisión 2, `prior_id` del cierre v1, actor nominal, motivo y auditoría; el snapshot/huella del cierre v1 permanecen idénticos.

**Resultado:** reapertura v2 `f1d31bb0-8c8b-40de-8286-0172bc24655b`, 17:08:02 UTC; `prior_id` del cierre v1 `f18f4293-f256-4c8f-bc27-ff9f40cd6203`; auditoría `sprint10.followup_period.reopened` `05a1107a-f28b-46e7-984f-a2a1a58a08d0`, mismo actor de dirección y motivo marcado. D1 conserva el SHA-256 `9391da16b449e0ecf0ccbffdb73f3178e55448e7b35895f6439206b298bdc6c5` y las dos fuentes del cierre v1 sin cambio.

## 3. Conciliación pendiente de Plan 2

Líder A registró Plan 2 **v4** `9555f2eb-0a8f-4883-a2f5-61e4aa3db026` y **v5** `9d68b4af-f588-47e5-81ef-aac4de6dc910`. D1 conserva en ambas el avance «3 de 5», hito pendiente, bloqueo abierto y evidencia anterior, aunque el KPI indica `80` y los motivos declaran `4 de 5` y hito cumplido. La desviación v5 añade «veinte puntos bajo la meta del 80 %» al mismo cálculo `80 %`. **No cerrar con v4 ni v5.** Se necesita una nueva revisión **v6** desde una sesión autorizada. Si la registra dirección o el propietario como operador QA, la auditoría debe reflejar esa autoría y la prueba de corrección nominal del líder queda pendiente. La interfaz ahora advierte que todos los campos se precargan y exige confirmación explícita de la conciliación. El autor de v6 conserva procedencia `[SIMULADO PARA PRUEBA]`, denominador `5` y regla KPI congelada; actualiza cada campo de la tabla, no solo el motivo.

| Campo | Valor de ensayo listo para copiar |
| --- | --- |
| Avance observado | `[SIMULADO PARA PRUEBA] La ficha ficticia QA-H2 se completó después del primer cierre. El escenario pasa de 3 de 5 a 4 de 5 actividades; el hito del 20 de diciembre se marca cumplido solo para verificar la nueva revisión.` |
| Valor final medido del KPI | `80` |
| Resultado del hito | `Cumplido con evidencia` |
| Evidencia del hito | `[SIMULADO PARA PRUEBA] Acta ficticia QA-H2-v2 del 20-12-2025; no es un documento de cliente.` |
| Desviaciones | `[SIMULADO PARA PRUEBA] La revisión anterior registró 60 % como cálculo de 3 ÷ 5 × 100. Esta revisión calcula 4 ÷ 5 × 100 = 80 % y alcanza la meta ficticia.` |
| Bloqueos | `[SIMULADO PARA PRUEBA] El bloqueo ficticio del hito QA-H2 se declara resuelto en esta revisión.` |
| Cambios externos | `[SIMULADO PARA PRUEBA] No se declara un cambio externo real.` |
| Decisión propuesta | `[SIMULADO PARA PRUEBA] Proponer el cierre corregido del período; la propuesta no es aprobación de dirección.` |
| Medida correctiva propuesta | `[SIMULADO PARA PRUEBA] Incorporar el acta ficticia QA-H2-v2 y revisar el estado del hito.` |
| Objetivo de la corrección | `[SIMULADO PARA PRUEBA] Conservar la secuencia 60 % → 80 % y la evidencia de reapertura para auditoría.` |
| Fuente o descripción de evidencia | `[SIMULADO PARA PRUEBA] Ficha y acta QA-H2-v2 ficticias, sin archivo ni dato de cliente.` |
| Motivo y conciliación | `[SIMULADO PARA PRUEBA] En v4 y v5 quedó KPI 80 sin actualizar el avance 3/5, el hito pendiente, el bloqueo y la evidencia; v5 además mantuvo una desviación contradictoria. En v6 concilio avance ficticio 4/5, KPI final 80, hito QA-H2 cumplido con evidencia ficticia y bloqueo resuelto. Conservo v1–v5 en el historial.` |

Codex verifica actor real, `prior_id` de v5, v6, regla KPI congelada, avance 4/5, hito cumplido, evidencia, desviación 80 % sin brecha ficticia, bloqueo resuelto y auditoría antes de un segundo cierre. El cierre v1 y la reapertura v2 permanecen inmutables.

**Resultado v6:** el propietario la guardó como operador QA, no en nombre de Líder A. ID `a5872d4f-9d7d-4f95-9e08-59272868d60f`; auditoría `6fc68452-d3e8-4d93-9e93-0dfebcb59a92`. D1 y la UI confirman los campos de la tabla y la autoría. La prueba de una corrección adicional firmada por el líder queda pendiente si se exige ese actor para la última revisión del período.

## 4. Segundo cierre por dirección

Solo después de verificar v6, dirección vuelve a **Exportaciones → 2025-Q4**, revisa que no haya `[FALTA]`, compara la revisión v6 del Plan 2 con v3–v5 y puede adaptar este fundamento:

> [SIMULADO PARA PRUEBA] Confirmo el segundo cierre técnico de 2025-Q4 después de la reapertura. Fijo Plan 1 v3 y Plan 2 v6, con valor KPI ficticio 80 en ambos y evidencia del hito QA-H2 corregido. Comprobé que v4 y v5 de Plan 2 eran inconsistentes y quedaron conservadas solo como antecedentes; v6 concilia avance, medición, hito y fundamento. Conservo sin sobrescritura el cierre v1 y la reapertura v2. Esta decisión se limita al ensayo; la captura de planificación no es una aprobación empresarial y no se emite PDF.

Codex comprueba evento `closed` revisión 3, `prior_id` de reapertura v2, actor y auditoría, IDs de fuentes, huella nueva si cambió el contenido, e integridad del cierre v1. El PDF de planificación se ha emitido solo en otro Site QA con línea base nominal; este Site histórico no tiene esa elegibilidad y no puede emitir un PDF de corte aprobado. La revisión anual se considera **borrador** hasta una aprobación nominal propia; no se añade aquí una decisión anual.

**Resultado del segundo cierre:** evento v3 `098dcce4-90a8-4820-8a75-b9d6139ef49a`, 17:52:41 UTC, `prior_id` de reapertura v2, Plan 1 v3 y Plan 2 v6. Huella `c9dbaa3627777f00a808b9d18e028800a882e97c144dec54beff3773ccbb8c25`; auditoría nominal `ed0e1408-b8cc-442f-8044-104ef8dff873`. El cierre v1 conserva sus IDs y huella `9391da16b449e0ecf0ccbffdb73f3178e55448e7b35895f6439206b298bdc6c5`. El snapshot JSON se trunca al leerlo con el conector D1, así que su rehash externo sigue `[FALTA]`. Ningún PDF fue emitido en este Site histórico.
