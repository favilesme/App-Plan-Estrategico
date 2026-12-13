# Sprint 10 · Etapa 6: valores y diagnóstico sintéticos en Site QA

**Fecha:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito exclusivo:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v2, organización `68d9f734-406a-452a-a37d-5dab40c2a445` y ciclo `5dbb2426-8011-4a17-810a-4d9b36e68197`. Los textos son `[SIMULADO PARA PRUEBA]`, preparados para ejercitar el producto. **No son valores acordados por dirección ni diagnóstico empresarial real.**

## Acceso y fuente

Tras registrar Francisco una excepción de navegación para el origen QA en ChatGPT, el navegador permitió observar la página. La recarga confirmó misión v3 y visión v4 `Aprobada` y habilitó el formulario de valores. No se amplió la audiencia del Site. Antes de esta edición se habían revalidado la fuente principal `09` (`79703fc4906c4cefd1c090a4360888de79df4108`), la referencia comercial `10` (`28f81a91a36c90667b6b597e041037b54f46fb26`), la fuente QA `16` (`4d497618904c98bdc93ef8ae59375ca97b52c0c6`), el GitHub privado, el Site comercial v38 y ambos bindings D1. La corrección local posterior de hitos está en `09` commit `8a671175723c95616e2d8e916a3d7057a20e9aa1` y **no** se desplegó en QA ni comercial.

## Valores guardados y comprobados

Los tres sets se guardaron desde la sesión propietaria `favilesme@gmail.com` y se releyeron en la UI y en `value_behaviors` de D1. Cada uno está en **v1**, `Pendiente de revisión`, con vínculo explícito a misión, visión o ambas:

| Valor sintético | ID | Vínculo | Evento de auditoría |
| --- | --- | --- | --- |
| Claridad y trazabilidad | `7577fa86-8dea-4cf3-ad06-5d82363c13d2` | Misión | `eb4d3517-5c64-4a70-a677-21ccde35bc8b` |
| Aprendizaje práctico | `56fd7438-aa0c-43dd-8049-77c5fa669735` | Visión | `9ccc8278-fcbd-465d-9912-4b2ba339c808` |
| Respeto del tiempo y la privacidad | `4ab5d3a5-ef6a-4663-bdb3-484f6c98ef30` | Misión y visión | `839d70b4-037a-4087-be1e-e559224b7210` |

La D1 confirmó ciclo y autor nominal de las tres filas, y los tres eventos `philosophy.value_saved` citan esos mismos IDs. `module_progress.organizacion` permaneció `in_progress`, **93 %**, «10/10 respuestas · 2/2 enunciados aprobados · valores pendientes». No se registró una aprobación de valor. La revisión de contenido y la decisión siguen reservadas al consultor nominal.

## Diagnóstico guardado y controles ejercitados

Se creó la [ficha de escenario](FICHA_ESCENARIO_DIAGNOSTICO_QA_2026-12-12.md) como fuente local explícitamente ficticia. El formulario rechazó un registro clasificado como `dato` sin `source_detail`: mostró el aviso de contenido, clasificación y fuente, y D1 mantuvo solo la fila previa. Después se guardaron los tres ámbitos:

| Ámbito | ID | Clasificación vigente | Versión | Fuente/estado |
| --- | --- | --- | ---: | --- |
| Operativa | `88ff822c-7adc-4b25-aa9d-61ea74c9e753` | `dato` sintético | 1 | Ficha de escenario, punto 1. |
| Comercial | `153e7f46-6195-4bb2-b935-c1bcf9bd341b` | `supuesto` | 1 | `[FALTA]` medición de demanda, ventas y fuente externa. No se presenta como demanda comprobada. |
| Financiera | `ef66cce2-d911-4004-addf-f52ec60b796c` | `dato` sintético | 2 | Ficha de escenario, punto 3; define USD y solo presupuesto previsto, sin inventar gasto ejecutado. |

La fila financiera se creó primero como `[FALTA]` v1 y se corrigió mediante **Editar** en la misma fila. La D1 conservó el ID, incrementó la versión a 2 y el evento `diagnostic.input_saved` `7fc76384-1ccb-40de-a235-d0c42193dee6` conserva el registro anterior y el nuevo. Los eventos de creación fueron `98ed558a-c49d-4200-92b7-67e11c3d49bf` (financiera), `afe06a55-9410-414c-8881-a01015180528` (operativa) y `d16fc20d-2ebf-4c58-b83a-98f24951e773` (comercial). Los cuatro eventos atribuyen la escritura a `favilesme@gmail.com`.

La UI mostró **3/3 ámbitos** y **75 %**. D1 confirmó `module_progress.diagnostico` `in_progress`, «3/3 ámbitos registrados · revisión pendiente». `approvals` sigue con solo las dos aprobaciones previas de misión y visión; `planning_baselines` y `followup_period_events` siguen vacías. **Cobertura de captura no equivale a diagnóstico validado ni a línea base.**

## Pendientes y límites

1. Dirección y líderes no han acordado los tres valores como filosofía del caso; son borradores de QA. El consultor `faviles@animapraxis.org` debe revisar cada set desde su propia sesión. Puede solicitar cambios; no se presupone aprobación.
2. El consultor debe revisar la recopilación diagnóstica, manteniendo el supuesto comercial y sus `[FALTA]` como tales. La revisión de recopilación no prueba demanda ni convierte el supuesto en dato.
3. Falta ensayar el resto del flujo, línea base y cierres/reaperturas con cuentas nominales, exportación fiel e histórica, accesibilidad completa y la instancia de propietario independiente aplazada. No se modificó el Site comercial ni se usaron datos reales. Sprint 10 sigue abierto.
