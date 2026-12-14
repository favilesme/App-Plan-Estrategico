# Sprint 10 · Etapa 5: revisión nominal de misión y visión

**Corte:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** Site QA privado y ciclo `[SIMULADO PARA PRUEBA] Plan 2026-2027`. **Dictamen:** dos aprobaciones nominales registradas sobre las versiones exactas elegidas por dirección y líderes; la filosofía completa sigue pendiente de valores y conductas.

## Revalidación previa al acta

- Fuente principal `09`: rama `codex/sprint10-qa-entrega` limpia, SHA local/remoto `3d0b9ffd93e739711dec265ad3ba880ba7cfc471`, árbol `8cc29fac870090b4e4b5cbf029ddd16e1d0bfff0`; `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`.
- Referencia comercial `10`: SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial activo en v38, acceso `custom` revisión 8, D1 `DB` con 42 tablas y audiencia sin cambio.
- Fuente QA `16`: SHA `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`. Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6` activo en v2 con esa fuente, despliegue `appgdep_6b109156b6608191be5d009c76d5c1c7` `succeeded`, acceso `custom` revisión 1 y D1 `DB` con 44 tablas.

## Resultado de la prueba

Francisco informó que el consultor aprobó misión y visión. La D1 QA confirmó exactamente dos filas en `approvals`, ambas con `reviewer_user_id` vinculado al miembro activo `faviles@animapraxis.org`, `status=approved` y metodología `AP-PE-2026.09-MDEP-1.1`:

| Puerta | Aprobación | Sujeto exacto | Fuentes vigentes | Hora local | Evento de auditoría |
| --- | --- | --- | ---: | --- | --- |
| `philosophy.mission` | `e7a49098-ab31-4a90-a2e8-3d6cfc8cf0a1` | `364167a4-caa1-4beb-b6d0-0965009fd7c1:v3` | 4/4 respuestas de Misión | 14:17:29 | `6644d546-2158-4a05-8d33-778b64dee2e0` |
| `philosophy.vision` | `96e9273d-a40d-4012-9605-fdf163553d64` | `df8258a0-251a-4e78-bfbe-72fbe1050762:v4` | 6/6 respuestas de Visión | 14:17:55 | `d8a9fb85-9074-4547-8d23-92c01fb5bc9f` |

Se comparó cada `subject_id` con el ID y versión **vigentes** de `philosophy_statements` y cada `source_ids_json` con los IDs y versiones **vigentes** de las respuestas del bloque correspondiente: **2/2 sujetos exactos y 10/10 referencias de fuente exactas**. Los dos eventos `philosophy.statement_reviewed` tienen actor `faviles@animapraxis.org`, decisión `approved` y el mismo sujeto de su aprobación. Las declaraciones permanecen en misión v3 y visión v4; no hubo un nuevo guardado de texto para esta revisión.

Los fundamentos registrados son, respectivamente, «`[SIMULADO PARA PRUEBA] Cumple con responder adecuadamente a las preguntas de Mision`» y «`[SIMULADO PARA PRUEBA] Cumple con responder adecuadamente a las preguntas de Vision`». Cumplen el requisito técnico de longitud y expresan decisión humana, pero son **genéricos**: la D1 no permite concluir que se documentó una evaluación separada de claridad, coherencia, viabilidad, diferenciación y horizonte. Se conserva esta limitación de calidad de la revisión como hallazgo de QA; no se altera ni invalida retrospectivamente la decisión nominal.

`module_progress` de `organizacion` pasó a `in_progress`, **93 %**, con resumen «10/10 respuestas · 2/2 enunciados aprobados · valores pendientes» y sin aprobador de módulo. La aprobación de estas dos declaraciones **no** aprueba valores, conducta, diagnóstico, línea base ni Sprint 10. No se modificó el Site comercial.

## Siguiente tramo

El equipo debe acordar y registrar valores con conductas observables y vínculo explícito a misión o visión; el consultor debe revisar cada set desde su sesión. Luego comprobar autoría, versiones, vínculos, decisiones y estado del módulo. Para fortalecer la revisión metodológica antes de una entrega a clientes, evaluar si el formulario debe pedir fundamentos por criterio o una pauta de calidad más concreta; tal cambio sigue siendo propuesta, no implementación ni requisito retroactivo para estas aprobaciones sintéticas.
