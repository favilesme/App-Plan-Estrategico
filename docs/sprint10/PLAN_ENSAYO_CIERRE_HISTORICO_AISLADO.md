# Sprint 10 · Ensayo alojado de cierre histórico aislado

**Estado:** instancia QA histórica creada y fixture técnica mínima preparada; seguimientos y decisiones de período pendientes. **Fecha:** 17 de diciembre de 2026. **Objetivo:** comprobar en Sites cierre, reapertura, corrección y segundo cierre de un trimestre ya transcurrido, conservando sus snapshots y auditoría. Los registros del escenario son exclusivamente `[SIMULADO PARA PRUEBA]`.

## Separación y preparación

1. Usar un Site QA **nuevo y privado** con D1/R2 propios bajo la cuenta propietaria actual. No copiar D1/R2 al Site comercial, no modificar el ciclo QA vigente ni reutilizar su `project_id`. Registrar ID, SHA, árbol, migraciones `0000`–`0014`, D1/R2, versión, despliegue, política de acceso y fecha.
2. La invitación anterior de los dos líderes y del consultor se limitó al Site QA actual. La ampliación a este Site requiere autorización expresa antes de invitar. Hasta entonces, el nuevo Site solo podría tener acceso propietario.
3. Preparar una organización y un ciclo ficticios que comprendan **2025-Q4**, con cuatro perspectivas BSC y planes fechados en ese período. Capturar por la app o por un mecanismo de fixture explícito y aislado; todo registro generado técnicamente se marcará como fixture y no como aprobación humana. No alterar fechas, versiones o decisiones aprobadas del QA actual para fabricar elegibilidad.
4. Reproducir en el nuevo Site las puertas de revisión y aprobación que la app exige. La dirección debe aprobar nominalmente la línea base exacta; el agente puede preparar los textos sintéticos, pero no registrar esa decisión humana.

## Secuencia de ensayo

1. Cada líder, desde su propia sesión, prepara las filas de seguimiento correspondientes a su plan: medición y denominador de QA, regla KPI congelada, avance, hitos exigibles, evidencia ficticia y procedencia. Dirección comprueba cobertura; un dato indispensable ausente debe mostrar `[FALTA]` y bloquear el cierre.
2. Dirección cierra `2025-Q4` con fundamento propio marcado `[SIMULADO PARA PRUEBA]`. Verificar en D1 el evento `closed` v1, actor nominal, baseline ID/huella, IDs exactos de seguimientos, snapshot/huella y auditoría. Intentar edición por líder: debe bloquearse mientras el período esté cerrado.
3. Dirección reabre con motivo que identifique el dato omitido o corregido. Verificar evento `reopened` v2 y que el evento v1 no cambió. El líder corrige la revisión de seguimiento desde su sesión; dirección confirma un segundo cierre v3. Verificar secuencia `closed → reopened → closed`, `prior_id`, huellas distintas cuando el contenido cambió y preservación de bytes/huella del primer corte cuando exista PDF.
4. Probar denegación para consultor y líder al intentar decidir cierre/reapertura, rechazo de envío obsoleto, persistencia tras recarga, historial y aislamiento de otro ciclo/instancia.

## Puerta de informes

El Informe de Datos de Planificación debe proceder de la línea base aprobada y excluir mediciones/avance. El Informe de Corte debe fijar la misma línea base y la revisión exacta del evento cerrado. Una descarga se habilitará solo después de comparar sección por sección con D1, verificar bytes y huellas históricas, denegar roles no autorizados y probar que un segundo cierre no sobrescribe el primero. No inferir gasto ejecutado de presupuesto previsto ni incluir revisión anual sin aprobación.

## Preparación observada el 17 de diciembre

Francisco autorizó un Site QA privado nuevo bajo la cuenta propietaria actual y las tres invitaciones nominales previstas. Se creó `appgprj_6b2405d84940819183cd61c5d0936b57`, con URL `https://anima-praxis-qa-historico-20261217.favilesme.chatgpt.site`, D1 nueva (`DB`, 44 tablas) y R2 declarado (`BUCKET`). La política `custom` revisión 1 incluye al propietario y los tres visitantes autorizados, sin grupos ni acceso público. El origen fue un remix del QA de decisiones v15; su D1 y secretos no se copiaron. La fuente del Site histórico está en `17_SPRINT_10_QA_HISTORICO/.sites-checkout` y no es fuente comercial.

Se desplegó v1 con las migraciones `0000`–`0014`, se configuró `SITE_OWNER_EMAIL` como secreto y la aplicación pasó de «Configuración del propietario pendiente» a permitir la creación del ciclo. La organización `b7bb8e71-18e2-4388-9192-f73219eac35e` y el ciclo `7207ba1b-2248-4f0b-a217-15eb680cc9c6` abarcan 2025-01-01 a 2025-12-31 y están marcados como simulados. Se guardó el encuadre `5f3ebe58-2b10-4dba-9ced-1f8058cf02c6`; la interfaz mostró tres líderes activos y un consultor registrado. **El registro de membresía no acredita todavía que los tres visitantes hayan iniciado sesión en este Site.**

Una ruta temporal, privada, limitada al propietario y habilitada por secreto, sembró solo una **fixture técnica de mecanismo**: dos planes y KPI ficticios para 2025-Q4 y una línea base calculada desde los datos presentes. La línea base `30dfd9ca-7dd4-4a84-8a7d-383396878802`, huella `b8cac649d15a198ce9bbfa874073dc0211efc9e8116dbfbb31365f8085d3f0f2`, dice expresamente en su fundamento que **no es aprobación humana**. No se creó evento `sprint10.planning_baseline.approved`. La UI verificó snapshot, huella y manifiesto, y mostró 21 filas en 38 familias. También mostró **24 condiciones de planificación aún pendientes**; por tanto esta línea base técnica no es elegible como Informe de Datos de Planificación aprobado. La fixture sirve únicamente para ejercer el cierre de período con una línea base íntegra y probar la conservación histórica.

Plan `fd310fe4-39bc-471c-a6d0-d3d50abcb83c` corresponde al **Líder B** y plan `ed722901-f6e0-46f8-a717-98c7e9183862` al **Líder A**. Ambos son `approved` v1 solo como fixture y tienen KPI `approved` v1 y un hito ficticio exigible. La vista de cobertura de `2025-Q4` señala exactamente **dos seguimientos [FALTA]**. D1 confirmó cero `quarterly_followups` y cero `followup_period_events`.

La ruta temporal de semilla y su secreto se retiraron. La versión vigente del Site histórico es **v3**, commit `a4014d3f6559eb724d9812378264facb32dcf70a`, árbol `9010bbe47d3af7933f2cc5a39183c5e3dbc1b1c5`, archivo SHA-256 `f3ca65a394bcd21e9641ccb9ee31e56f3ba0046010d8f64f612acd0252d0b6fb`, despliegue `appgdep_6b24084233d48191a3fee986bae8c3a4`, estado `succeeded` a las 16:05:29 UTC, revisión de entorno 3 con solo `SITE_OWNER_EMAIL`. La ruta de semilla devuelve **404** y un aviso visible en todas las pantallas identifica la fixture como técnica y sin aprobación humana. El Site QA de decisiones sigue v15 y el comercial v38; sus accesos no cambiaron.

**Siguiente evidencia necesaria:** los dos líderes inician sesión en este Site y registran cada seguimiento sintético desde su propia cuenta. Dirección comprueba cobertura, cierra, reabre por un motivo concreto y vuelve a cerrar después de la corrección. Solo esos actos alojados y su auditoría permitirán dictaminar el criterio de cierre histórico. Esta fixture no prueba todavía R2, los PDF ni una instalación de cliente.
