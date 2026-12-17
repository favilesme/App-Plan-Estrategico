# Sprint 10 · Ensayo alojado de cierre histórico aislado

**Estado:** plan de QA, sin instancia creada ni permisos ampliados. **Fecha:** 17 de diciembre de 2026. **Objetivo:** comprobar en Sites cierre, reapertura, corrección y segundo cierre de un trimestre ya transcurrido, conservando sus snapshots y auditoría. Los registros del escenario serán exclusivamente `[SIMULADO PARA PRUEBA]`.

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

**Criterio pendiente:** la elección y autorización de acceso del Site histórico. Este plan no acredita que el ensayo haya ocurrido ni cierra Sprint 10.
