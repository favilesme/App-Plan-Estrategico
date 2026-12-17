# Sprint 10 · Acta QA de diez respuestas de filosofía en la instalación nueva

**Fecha de comprobación:** 17-12-2026. **Ámbito:** Site QA de instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, versión publicada v11, fuente `4e9e6a1353f19d4e208945a588d78720feb01ea3`. Ciclo sintético `b41775fa-e0cd-4201-9703-258138ea829f`. El Site comercial no participó.

**Fuente del texto:** [guion acordado de filosofía](GUION_FILOSOFIA_INSTALACION_NUEVA_2026-12-17.md). Francisco comunicó que dirección y ambos líderes acordaron las diez respuestas. Se comparó cada respuesta actual de D1 con su línea del guion; las diez coinciden exactamente y comienzan con `[SIMULADO PARA PRUEBA]`.

## Resultado alojado

Se leyeron las tablas `philosophy_answers`, `audit_events`, `members` y `philosophy_statements` del binding `DB` mediante Sites. `philosophy_answers` contiene diez filas del ciclo; `philosophy_statements` contiene cero. Las cuatro preguntas `mission_*` fueron guardadas desde la identidad vinculada de Líder A y las seis `vision_*` desde la de Líder B. Las diez filas tienen evento `philosophy.answer_saved` cuyo sujeto, actor, fecha y texto de `payload_json.answer` coinciden con la última versión de la fila. Se observaron once eventos de guardado en total.

| Bloque | Claves | Versiones actuales | Autoría verificada |
| --- | --- | --- | --- |
| Misión | `mission_who`, `mission_what`, `mission_how`, `mission_for_whom` | `mission_what` v2; las otras v1 | Líder A; cuatro sujetos y cinco eventos de guardado |
| Visión | `vision_aspiration`, `vision_future`, `vision_destination`, `vision_internal`, `vision_external`, `vision_when` | Todas v1 | Líder B; seis sujetos y seis eventos de guardado |

La primera v1 de `mission_what` omitió el corchete inicial de la marca sintética. Líder A guardó una nueva versión v2 con el texto exacto acordado. El evento anterior `a50bc61a-f0ff-45af-bb35-816cd7cc2535` y el nuevo `5ddd7521-1b24-4fd7-88ae-95c0110fdc0f` permanecen en la auditoría; no se modificó el historial. Fechas registradas en D1 para los once eventos: entre `2026-12-17 23:44:33` y `2026-12-17 23:48:00`.

**Límite:** esto acredita guardado nominal, integridad textual y auditoría de las respuestas. No equivale a un enunciado de misión o visión acordado, revisión del consultor, aprobación, valores aprobados ni línea base. Los dos enunciados propuestos en el guion siguen siendo borradores de trabajo; la tabla `philosophy_statements` está vacía.

**Siguiente paso:** dirección y líderes deciden si adoptan o ajustan los dos enunciados propuestos. Solo después se guardan como borradores en la instancia nueva y el consultor revisa sus versiones concretas desde su sesión.
