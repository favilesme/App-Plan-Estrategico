# Sprint 10 · Contrato propuesto de exportación y cierre

**Estado:** diseño para revisión, 26 de noviembre de 2026. No habilita generación ni descarga. **Ámbito:** una instancia privada por organización, metodología AP-PE-2026.09-MDEP-1.1. Las maquetas de `EJEMPLOS_EXPORTACION_2026-11-26` están marcadas `[SIMULADO PARA PRUEBA]` y no proceden de Sites/D1.

## Decisiones previas a implementar

1. **Línea base:** proponer un evento expreso `planning_baseline.approved` firmado por la dirección activa después de validar las puertas vigentes de filosofía, diagnóstico, FODA, acciones, MDEP, objetivos, iniciativas y conjunto Sprint 7. La puerta `sprint7.demo.final` acredita solo la demostración y no se debe reutilizar automáticamente como aprobación de una línea base de cliente. Francisco debe aprobar el criterio exacto y quién lo ejecuta. Los campos de identidad y encuadre sin aprobación propia se conservan como *registrados*.
2. **Cierre periódico:** proponer un evento `followup_period.closed` por ciclo y trimestre, creado por dirección activa tras revisar la última revisión de **cada** plan aprobado del período. El líder prepara; dirección confirma o devuelve. Antes de cerrar se comprueban cobertura, regla KPI congelada, medición/denominador cuando corresponde, hitos exigibles, evidencia, procedencia y vacíos. Una ausencia justificada se muestra `[FALTA]` y bloquea un corte declarado íntegro hasta definir expresamente una excepción. Francisco debe decidir responsable, excepciones y momento del cierre.
3. **Revisión anual:** incluir la decisión de dirección solo cuando la revisión anual citada tenga `status=approved`. Si la revisión vigente es `draft`, mostrarla como borrador fuera del corte aprobado; no atribuirle una decisión final. Una reapertura conserva la versión aprobada previa.
4. **Descarga:** activar únicamente tras prueba real en un Site QA nuevo de generación, autorización, archivo inmutable, fidelidad D1/PDF y descarga histórica. La impresión local del informe Sprint 9 no superó esa prueba.

## Elegibilidad y eventos

| Documento | Condición de emisión | Cambio posterior |
| --- | --- | --- |
| Datos de Planificación `LB-n` | Organización/ciclo autenticados; línea base aprobada de forma explícita; versiones exactas de todas las fuentes exigibles; integridad y manifiesto sin `[FALTA]` indispensable. | Una aprobación que cambie contenido planificado exige `LB-n+1`. `LB-n` se conserva. Una edición registrada sin aprobación no altera una línea base aprobada. |
| Corte de Seguimiento `CS-período-r` | `LB-n` existente; evento de cierre del período; últimas revisiones de todos los planes/KPI del período fijadas por ID; integridad y permiso verificados en servidor. | Corrección posterior requiere reapertura motivada y cierre nuevo; emite `r+1` enlazado a `r`. El PDF anterior no se reemplaza. |
| Corte anual | Cierres trimestrales pertinentes fijados; período de 12 meses válido; revisión anual aprobada si se incluye una decisión de dirección. | Una revisión anual reabierta queda como borrador vigente y no cambia el corte anterior. |

La captura del informe web Sprint 9 es un histórico de consulta, no equivale a ninguno de estos eventos y no aprueba sus fuentes.

## Permisos, aislamiento y conservación

- Resolver identidad por Sign in with ChatGPT y membresía **activa**. El servidor deriva organización y ciclo del actor; no acepta un ID de organización del navegador como autoridad. Validar además que cada plan, KPI, evidencia, aprobación y corte pertenece al mismo ciclo y organización antes de ensamblar el documento.
- Propuesta: dirección activa autoriza línea base y cierre; dirección y consultor activo pueden leer/descargar los documentos de su organización, como el informe Sprint 9. El consultor revisa método y observa, sin sustituir la decisión directiva. El propietario técnico no obtiene por ello una aprobación metodológica o empresarial. Francisco debe ratificar esta matriz antes de implementar.
- Una tabla de manifiestos debe guardar ID de documento, tipo, ciclo/organización, período, revisión, estado, actor, fecha, versión metodológica, `LB-n`, IDs/versiones/revisiones/estados de fuente, huella SHA-256 del JSON canónico y huella del PDF. La escritura debe impedir sobrescritura; archivo R2 con clave basada en ID/huella y descarga autorizada por ruta de servidor. No exponer una URL R2 pública.
- Generación y archivo deben tener recuperación definida si D1 confirma y R2 falla, o viceversa. No anunciar emisión hasta confirmar ambas partes y poder leer los bytes y sus huellas. Una repetición con el mismo contenido debe ser idempotente.
- En el diseño actual `getActor()` selecciona la primera organización de la D1 y `createOrganization()` impide una segunda. El aislamiento **entre instancias** debe ensayarse con D1 separadas. El aislamiento de dos organizaciones dentro de una misma instancia no está soportado y no se declara probado.
- `getCurrentCycle()` siempre toma el ciclo más reciente y la interfaz solo crea el ciclo inicial. Para consultar/descargar documentos de un ciclo anterior, una ruta futura podrá recibir el **ID de ciclo** como selector, pero el servidor deberá demostrar su pertenencia a la organización del actor y aplicar la misma autorización antes de cualquier lectura. No permitir que ese selector cambie la organización.

## Contenido y procedencia

**Planificación:** `organizations` (nombre/sector); `strategy_cycles` (ciclo, fechas, método); `project_profiles` (alcance, calendario y fuentes declaradas); `members` (roles, sin convertir acceso en aprobación); `philosophy_answers`, `philosophy_statements`, `value_behaviors`; `diagnostic_inputs` y `evidence_files`; snapshots, matrices, cruces FO/DA, notas FA/DO y vulnerabilidades FODA; acciones y sus vínculos; evaluación MDEP, condiciones y elección humana; objetivos, iniciativas, planes/hitos/recursos/riesgos; definiciones `kpi_specs`, CMI y presupuesto **previsto**; `approvals` y manifiesto. El informe web Sprint 9 no carga todas esas tablas: no sirve como único insumo de exportación. No imprimir mediciones, avance, gasto ejecutado o resultados reales.

**Corte:** fila y revisión exacta de `quarterly_followups` por plan, `plan_snapshot_json`, `kpi_rule_json` y `kpi_version` congelados, medición y denominador observados, clasificación calculada con esa regla, hitos y estado de ejecución, desviaciones, bloqueos, cambios externos, evidencias, correcciones, propuestas y decisiones humanas efectivamente aprobadas. Vincular `LB-n` por ID y huella. El anual añade `annual_reviews` y observaciones con versión/estado, únicamente con decisión directiva aprobada. No hay campo de gasto ejecutado.

Cada línea sustantiva muestra `dato`, `cálculo`, `interpretación`, `borrador`, `aprobación`, `decisión humana` o `[FALTA]`, junto con regla, fuente, ID, versión/revisión, estado y fecha. La prioridad de acción MDEP no modifica FODA; FO/DA conserva 0/1/3/9 y umbral 4,5; FA/DO es cualitativo; MDEP conserva 60/40 y la elección humana.

## Prueba obligatoria antes de ofrecer la descarga

En Site QA con D1/R2 propios: generar ambos formatos de un ciclo ficticio completo; comparar cada sección y total con consultas D1/snapshots; probar texto largo, tildes, tablas y saltos; denegar usuario anónimo, observador, miembro inactivo, otra organización y otro ciclo; comprobar que un cambio posterior conserva los bytes y huella antiguos; corregir seguimiento y emitir nueva revisión; recuperar un fallo entre D1/R2; descargar el mismo archivo desde dos sesiones autorizadas. Registrar IDs, huellas y resultados sin publicar datos QA en comercial. **[FALTA]** esa prueba y los eventos de aprobación/cierre definidos; por tanto la descarga permanece deshabilitada.
