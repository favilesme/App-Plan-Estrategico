# Sprint 10 · Filosofía aprobada, valores en borrador y procedencia IA

**Corte:** 19-12-2026, 15:25 UTC. **Datos:** `[SIMULADO PARA PRUEBA]`. **Fuente principal:** `483c91dc35932ba247e6fdeb0e4c2347161cfbf6`, árbol `4493333add172d024ef4d67f3f4495eaf6cfc3ec`. Rama GitHub `codex/sprint10-qa-entrega`, con `origin` confirmado por `git ls-remote`. El calendario y sus asignaciones ya fueron acordados, guardados y auditados en el [acta anterior](ACTA_QA_CALENDARIO_ACORDADO_INSTALACION_2026-12-19.md); el nuevo mensaje de Francisco ratifica ese acuerdo, sin una escritura adicional.

## Datos y decisiones en D1 de la instalación nueva

| Registro | Lectura observada | Alcance |
| --- | --- | --- |
| Misión | `7d371730-755e-4367-8662-aef0f8fe6f81:v3`, aprobación `306c8f31-cffe-4443-95b7-89954ea9605b` a las 15:14:53 UTC | Revisión favorable del consultor nominal; evento `philosophy.statement_reviewed` `371e6373-78e0-474e-b2c6-6a12c6b396fa`. |
| Visión | `d6a9395f-8920-4b6a-94f3-8564c9d6fa35:v3`, aprobación `ce5cf5ea-e210-42b6-99cc-f9a8c596b32f` a las 15:15:04 UTC | Revisión favorable del mismo consultor nominal; evento `60a588de-eae3-4f27-9e72-46345d6ba4b8`. |
| Valores | Trazabilidad `0f9c8873-8bb0-4d83-86b6-1e9990b513e1`, Coordinación `3b7bb07a-9917-4f54-8814-210369a3d0ed`, Cuidado de datos `d82a04de-6fea-495b-8ea5-ea20f4ef8ab5`; los tres v1 | Guardados por la sesión propietaria con cuatro campos sintéticos cada uno; pendientes de revisión. Auditorías `35bdab95-9c05-49fa-b1c2-304bb16fb109`, `8e2fc5ec-5145-47b0-b4d1-a9a8bcb0eb22`, `59922f8e-0677-4546-89f7-6be5eab8e743`. |

Las dos aprobaciones están ligadas a las versiones exactas v3; `reviewer_user_id` coincide con el miembro activo de rol consultor y con el actor de las auditorías. La UI alojada mostró ambos estados **Aprobada** y sus fundamentos sintéticos. La aprobación de filosofía no aprueba la línea base de planificación. D1 conservó **cero** filas de `planning_baselines`, `export_documents` y `followup_period_events` y **cero** validaciones FODA.

## Error de FODA y corrección de UI

En FODA de la instalación, un envío vacío fue detenido por el campo obligatorio. El envío con fundamento de un carácter volvió a la página con `error=invalid` y mostró «Registra una decisión y un fundamento de al menos 10 caracteres». D1 mantuvo `foda_validations=0`, la lista en `draft` revisión 6 y sin evento de validación. Es un ensayo negativo de una sesión, no cobertura de todos los formularios.

Se corrigió una inconsistencia P2: la UI indicaba «Aprobada» y simultáneamente «decisión humana pendiente» en la procedencia IA. `app/organizacion/filosofia/page.tsx` ahora muestra «Preparado con apoyo de IA» y «Procedencia registrada: apoyo de IA»; el estado de aprobación y su fundamento permanecen aparte. TypeScript, ESLint y build Vinext pasaron en la fuente y en ambos checkouts QA. La comprobación alojada de instalación v24 confirmó **Aprobada** para misión y visión, procedencia IA sin la frase contradictoria, y los tres valores v1 pendientes. No se modificaron decisiones en D1.

| Site QA | Fuente/árbol | Versión y despliegue |
| --- | --- | --- |
| Decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | `b591896af508f49a3882228e010835b258f49e96` / `29ba25835cab2343dbfa7a5cb628914130abb0ac` | v45, `appgdep_6b26a175eb0081918db831e43afce204`, `succeeded` 15:23:38 UTC. |
| Instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | `5987b1f00ba4690aff0795ef791bca6f531d0232` / `65853b228c5be77e265924ce1d08de7d04520864` | v24, `appgdep_6b26a1700b7c8191b955fb9d4b2e815f`, `succeeded` 15:23:32 UTC. |

Ambos Sites permanecen `custom` rev1 con tres visitantes externos. El Site comercial permaneció **v38**, acceso `custom` rev8, cinco visitantes; no recibió código Sprint 10.

## Regresión ejecutada en la fuente

- Node: **95/95** aprobadas, 0 fallidas, 0 omitidas (`node --experimental-strip-types --test tests/*.test.mjs`).
- SQLite/Python: **19/19** aprobadas (`python3 -m unittest discover -s tests -p '*.py'`).
- Ensayo SQL `tests/sprint10-export-sql.py`: salida satisfactoria de migraciones, puertas y archivo inmutable. Se corrigió el texto fijo obsoleto de salida y se repitió la prueba: ahora informa `0000-0023`, derivado de los archivos realmente aplicados.
- ESLint de toda la fuente, TypeScript y compilación Vinext de ambos QA: salida 0. El cambio es de presentación; estas pruebas no certifican WCAG ni seguridad integral.

**Puertas siguientes:** revisión nominal de los tres valores y de los tres supuestos diagnósticos por el consultor; validaciones FODA de dirección y líderes; recorrido posterior en una misma instancia con línea base y cortes elegibles. Sprint 10 continúa abierto.
