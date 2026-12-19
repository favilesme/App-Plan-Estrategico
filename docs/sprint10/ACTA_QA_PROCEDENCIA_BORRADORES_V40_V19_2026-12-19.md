# Sprint 10 · procedencia de misión y visión · 19-12-2026 UTC

**Alcance:** dos Sites QA, sin despliegue comercial, sin datos reales y sin aprobación humana nueva. La cuenta propietaria guardó propuestas `[SIMULADO PARA PRUEBA]` para ensayo; este registro no atribuye su redacción ni su adopción a dirección o líderes.

## Hallazgo y cambio

El guardado anterior escribía `origin: "client_draft"` en la auditoría sin preguntar si el texto había sido preparado con IA. En el QA de instalación, misión y visión v1 fueron preparadas con apoyo externo de IA y guardadas por el propietario. Su evento v1 permanece intacto como antecedente de entrada por UI, pero esa etiqueta no acredita autoría humana exclusiva. La migración `0023_statement_draft_origin.sql` añade `draft_origin` con valor histórico `unspecified`; no cambia texto, número de versión, sujeto de aprobación ni eventos anteriores. El formulario ahora exige elegir `human_draft` o `ai_assisted_draft`; el servidor valida la elección y la fija en la misma escritura condicional que el texto y su auditoría. La vista muestra la procedencia, y el snapshot de planificación la recogerá como dato de fuente cuando exista una línea base posterior.

## Verificación de código y despliegue

| Comprobación | Resultado |
| --- | --- |
| Fuente principal / GitHub | Commit `5a569997502136889e36e5b1ccea856a07406306`, árbol `a5ee9fc9b5904cbad15e4b9149184c580ea5099a`, rama `codex/sprint10-qa-entrega` publicada. |
| QA decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v40, commit `ff57eba4a608c77c18ddea906863c5642ca7a480`, árbol `420884a970493f23aaa33677f353919c977d8637`, archivo `sha256:c8e4387e9157cb6296dcfd9ca0d6b98a69dfd5a0c040ea8fe4d600b4f47c0c76`, despliegue `appgdep_6b2690da5c088191bc9a3e743a54a13d` **succeeded**. Acceso `custom` rev1, tres visitantes externos. |
| QA instalación | `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v19, commit `f1b537053deaa0802a4bea938e410318a2816113`, árbol `4acaa942bebce6b2d55105bd309c8bff6b24ab9d`, archivo `sha256:ac4d80ae79dbcfcfd11f6c709e33e84347da3ef8d9928c7ed2dc57646ebb0be7`, despliegue `appgdep_6b2690cbae648191be03b8795ffc6207` **succeeded**. Acceso `custom` rev1, tres visitantes externos. |
| Comercial | `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` permaneció en v38 y acceso `custom` rev8 en la consulta de este ensayo. |

Pasaron **90/90** pruebas Node, TypeScript, lint dirigido y compilación de fuente principal y de ambos checkouts QA. La prueba Miniflare creó una fila anterior a la migración: tras `0023`, conservó texto y v1 con `draft_origin=unspecified`; la carrera concurrente mantuvo un solo guardado y evento por versión. Sites aplicó la migración alojada durante los despliegues: ambas D1 muestran la columna nueva. El conector no expone la tabla interna de migraciones; el resultado se comprueba por esquema y operación alojada.

## Resultado alojado y autoría

Antes del nuevo guardado, la D1 de instalación mostraba misión `7d371730-755e-4367-8662-aef0f8fe6f81` v1 y visión `d6a9395f-8920-4b6a-94f3-8564c9d6fa35` v1 con `draft_origin=unspecified` por migración. Desde la sesión propietaria en la UI se guardó cada texto **sin modificar su contenido**, eligiendo «Preparado con apoyo de IA; decisión humana pendiente». La UI devolvió ambos en **v2**, en estado **Borrador**, con procedencia visible. D1 confirmó `draft_origin=ai_assisted_draft` en ambas filas y dos eventos `philosophy.statement_saved` nuevos con `draftOrigin=ai_assisted_draft`, las versiones exactas de las diez respuestas de apoyo y el estado previo. Los eventos v1 siguen presentes. `approvals` en esta D1 sigue con **0 filas**.

En QA decisiones, la migración dejó misión v3 y visión v4 con `draft_origin=unspecified`, sin editar sus textos ni versiones; las aprobaciones anteriores se conservan. La procedencia anterior se presenta como no registrada, no se infiere retrospectivamente.

**Pendiente:** el acuerdo de dirección y los dos líderes sobre los dos enunciados v2, la revisión nominal del consultor, la prueba de carreras entre sesiones nominales y el resto del recorrido hasta línea base y cortes elegibles. Sprint 10 sigue abierto.
