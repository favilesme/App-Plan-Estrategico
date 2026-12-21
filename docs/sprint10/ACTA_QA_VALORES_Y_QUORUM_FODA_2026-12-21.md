# Sprint 10 · Valores aprobados y quórum FODA listo para dirección

**Corte:** 21-12-2026, 14:13 UTC. **Instancia:** [QA instalación nueva](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site), Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`. Datos `[SIMULADO PARA PRUEBA]`.

## Filosofía y diagnóstico

D1 contiene aprobaciones nominales del consultor para los tres valores v1, cada una vinculada a misión v3 y visión v3. El `reviewer_user_id` coincide con el miembro activo de rol consultor, y los eventos `philosophy.value_reviewed` conservan el mismo sujeto y autor. `module_progress.organizacion` figura `approved` desde el 21-12-2026 a las 14:05:45 UTC. El diagnóstico conserva su aprobación nominal de tres supuestos v1 y `module_progress.diagnostico=approved`.

Hay dos aprobaciones positivas por cada set de valores, con la **misma versión y el mismo consultor**: primeras el 20-12-2026 a las 02:40–02:41 UTC y repetidas el 21-12-2026 a las 14:05 UTC. La última es la revisión vigente. Las anteriores siguen en D1 y no se borran ni se interpretan como seis valores distintos. Este ensayo muestra que el formulario admite repetir una decisión idéntica; no afecta el estado aprobado, pero conviene evitar reenvíos sin un cambio de versión.

## FODA base

La lista `a6d1f0d2…` permanece `draft`, **v1/revisión 6**, con F1, F2, D1, D2, O1 y A1 y una evidencia por factor. D1 y la pantalla alojada muestran **3/3 participaciones vigentes**, incluida dirección:

- Líder A: validación `86943736-ae04-4376-a8d8-7141ce74ab9c`.
- Líder B: duda `fed5ffc8-bf9d-467a-996a-a376ff5f3545`; una validación previa quedó desplazada por esta participación posterior del mismo miembro.
- Dirección: validación `ebbbd695-8cff-43df-8877-55c8c2ca32bc`.

El consultor aprobó la resolución de la duda de O1/A1 en `foda.doubt`, aprobación `8c81eb5d-1f37-4d3a-ae27-dea0641b7efe`, evento `foda.doubt_reviewed` `39c4f1ed-1501-4402-95dd-7df223e0f735`. `source_ids_json` contiene **exactamente las tres participaciones vigentes**. El fundamento mantiene O1/A1 como hipótesis ficticias; no acredita demanda ni amenaza real. Los textos de dos participaciones y de la resolución guardaron un prefijo literal `>` del copiado Markdown; no cambia el sentido ni la marca sintética, y no se alteran las decisiones anteriores.

La [pantalla FODA alojada](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda) indica «La dirección ya puede aprobar y congelar la lista» y ofrece el botón **«Aprobar y congelar FODA base»**. Solo dirección debe ejecutar esa decisión desde su sesión. En este corte `foda_set_snapshots=0`; no se declara la lista cerrada ni la matriz habilitada.

QA decisiones y el Site comercial permanecen separados. **Sprint 10 sigue NO-GO** hasta completar el recorrido y las demás puertas de salida.
