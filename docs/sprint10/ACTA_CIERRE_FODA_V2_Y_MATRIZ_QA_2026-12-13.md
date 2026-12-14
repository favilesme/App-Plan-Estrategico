# Sprint 10 · Segundo cierre FODA y origen de matriz QA

**Verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v5, y D1 `DB`. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. Dirección ejecutó el segundo cierre desde su cuenta; Codex verificó el resultado e inició después la matriz vacía en QA para comprobar su vínculo de fuente. Codex no registró puntajes ni decisiones estratégicas.

## Cierre de la lista v2

`foda_sets.id=b451b5f1-cbe3-4a68-bf6e-1e348743b90d` quedó **v2, revisión 1, `frozen`**, por el ID de usuario de `favilesme@gmail.com`, a `2026-12-14 02:19:58 UTC` (`2026-12-13 21:19:58` local). Los cuatro factores están `approved`: `F1:v1`, `D1:v2`, `O1:v1`, `A1:v1`. El evento `audit_events.id=55c61da4-d318-464b-bd6e-79d67248040b`, `foda.list_frozen`, contiene esos códigos/versiones y el nuevo snapshot ID `cbed1904-3f40-4069-9cd7-c7ef59dd872f`.

El snapshot **v2** enlaza las validaciones vigentes de dirección `20158f73-3a0c-4b0a-8700-343512d0f65d`, Helenita `1022f3ac-18e2-4e5e-9f9b-ead98b9cf5ab` y Mainesmo `8a5640cd-f119-46fe-adb4-747043558b12`. Dirección añadió una validación más reciente antes del cierre, con fundamento `[SIMULADO PARA PRUEBA] Se cierra la nueva lista.`, auditada en `927ba2f6-2843-4946-be68-f0f8ce143df2`. Por ello su validación previa `4900bb07-9c01-4a01-b532-579820458952` no figura en el snapshot. El vínculo sigue representando **tres personas**, no cinco escrituras. `consultant_approval_id=null` porque no se registró duda excepcional. Los módulos de análisis interno y externo regresaron a `approved`, 100 %, con lista aprobada v2.

El snapshot **v1** `64576ddd-a7fb-477a-88c3-cd21ec2a99c0` continúa como segunda fila histórica, con su hora de congelación y tres validaciones originales. Tras recargar la pantalla FODA, la UI mostró “Versión 2 cerrada para matrices” y **dos entradas** en “Versiones cerradas”. Al desplegarlas, **D1 v1** conserva “Los compromisos entre talleres quedan dispersos en actas separadas”, mientras **D1 v2** muestra la corrección aceptada sobre la falta de tabla consolidada. F1, O1 y A1 coinciden en ambas. El lector D1 truncó `snapshot_json` de ambas filas; la prueba visual acredita los textos históricos que muestra la app, **no** una comparación íntegra de todas las evidencias y campos serializados.

## Matriz creada desde la versión exacta

Codex pulsó `Iniciar FODA cuantitativa` en el Site QA después del cierre. D1 creó `foda_matrix_versions.id=f6f3ca1b-7e02-44a4-8a4a-de10e3525f66`, **`set_version=2` y `source_snapshot_id=cbed1904-3f40-4069-9cd7-c7ef59dd872f`**, `matrix_version=1`, revisión 0, `draft`. El evento `foda.matrix_started` `8393780a-bb5d-4511-979c-e7670c67a337` identifica la misma fuente y la metodología `AP-PE-2026.09-MDEP-1.1`. La pantalla mostró “Lista FODA v2 · Matriz v1 · En elaboración · Revisión 0”, FO y DA pendientes, **0/2 cruces completos** y los cuatro factores correctos. Las tablas `foda_cross_scores`, `foda_matrix_votes` y `foda_qualitative_notes` siguen vacías. No hay nota final, prioridad ni aprobación de matriz.

## Límite de IA y siguiente trabajo

En el Site QA, `Preparar propuesta con IA` aparece deshabilitado y la interfaz explica que la clave debe ser configurada por el propietario. La lectura de configuración del Site devolvió solamente `SITE_OWNER_EMAIL` (secreto), sin una clave de OpenAI. La interfaz exige propuesta IA antes de habilitar la nota final de los cruces, por lo que **no se puede completar fielmente la matriz en este entorno hoy**. No se añadió una clave, no se consumió IA y no se afirmó ningún coste. El [registro del antecedente comercial](REGISTRO_ANTECEDENTE_IA_COMERCIAL_Y_LIMITE_QA_2026-12-13.md) acredita la capacidad funcional previa, pero no la ejecución en este Site QA. Quedan pendientes la configuración y comprobación por propietario, la puntuación humana, el quórum, la revisión del consultor y la aprobación de dirección. Esta limitación no impide continuar otros controles de QA que no dependen de IA.

No se modificaron el Site comercial, accesos, datos reales ni aprobaciones anteriores. Sprint 10 sigue abierto.
