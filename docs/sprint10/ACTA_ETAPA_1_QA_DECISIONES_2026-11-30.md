# Sprint 10 · Acta de la etapa 1 QA de decisiones

**Corte:** 30 de noviembre de 2026, America/Guayaquil. **Estado:** instancia interna QA creada y recorrida hasta organización, ciclo y encuadre. Aprobación de línea base, cierre y reapertura siguen `[FALTA]`. La instancia no es la prueba aplazada con propietario independiente.

## Revalidación y elección del escenario

Antes de editar, la fuente principal `09` estaba limpia en `codex/sprint10-qa-entrega`, SHA remoto/local `21d3b5072f94d9b90116d57ed1ff76f7a3598e76`, árbol `810b6646aabe25e272aa7932395624da4bd44808`; GitHub privado `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`. La referencia comercial `10` estaba limpia en `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial v38, acceso `custom` revisión 8 y D1 con 42 tablas; QA informe v20, acceso `custom` revisión 1 y D1 con 44 tablas; QA permisos v3, acceso `custom` revisión 2 y D1 con 42 tablas. No se usó código de `11`–`14` como fuente.

El QA informe no permite probar legítimamente el cierre ahora: su ciclo visible empieza el 1 oct 2026 y `2026-Q4` no ha terminado. La planificación tiene nueve condiciones `[FALTA]`; el segundo ciclo no es seleccionable por la interfaz y carece de fuentes básicas. Para el quórum de Sprint 7, los líderes restantes sin acceso tienen correos `example.invalid`. Se eligió una D1 aislada y un trimestre histórico en un Site interno nuevo, sin alterar los datos ni aprobaciones anteriores.

## Instancia creada

| Elemento | Evidencia |
| --- | --- |
| Site QA interno | Proyecto `appgprj_6b0de6e68e708191a2781e4bb16177b6`, URL `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site`, creado el 30 nov 2026 a las 21:13:10 UTC. |
| Acceso | `custom` revisión 1; **solo el propietario** en `allowed_users`, ningún grupo y ningún visitante adicional. `SITE_OWNER_EMAIL` se configuró como secreto de runtime, revisión de entorno 1; no se guardó correo ni secreto en Git. `OPENAI_API_KEY` no se configuró y el coste de IA no se probó. |
| Fuente | Copia exacta del commit principal `abee01421acca5cc313eb01e712295b5244022db` salvo `.openai/hosting.json`, que recibió el ID nuevo. Repositorio de fuente del Site SHA `66e7860746efad7a93b3f2f7190c61a8ee6127dc`, árbol `10ecbe391d88b0280c6a39609ce1efde1485a88b`, limpio tras el envío. |
| Build y versión | TypeScript dirigido aprobó; Vinext completó 5/5 fases con un Node temporal firmado localmente por la restricción macOS del Node de ChatGPT. v1 `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_2b8707a90ba48191b7d6f0ade1e708c9`; archivo SHA-256 `43680759f216898c38da4233cbb694ef9cb1547573afeac16c3c050377a3c7db`. |
| Despliegue | Primer despliegue `appgdep_6b0de745af3c8191b1ac0d8149e9ab16` `succeeded`; se volvió a desplegar la misma v1 para aplicar entorno revisión 1, ID `appgdep_6b0de76cff248191ad62348cbe416ea2`, `succeeded` a las 21:15:30 UTC. |
| D1/R2 | `DB` nueva con 44 tablas, incluidas `planning_baselines` y `followup_period_events`. Antes de crear la organización, `organizations`, `strategy_cycles`, `members`, `planning_baselines` y `followup_period_events` tenían cero filas. `BUCKET` está declarada; lectura/escritura de R2 sigue `[FALTA]`. El conector no mostró el diario de migraciones, por lo que el conteo exacto de archivos aplicados en esta D1 sigue `[FALTA]`. |

## Recorrido alojado ejecutado

El propietario autenticado creó desde la UI la organización **`[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`** (ID `68d9f734-406a-452a-a37d-5dab40c2a445`), el ciclo **`[SIMULADO PARA PRUEBA] Plan 2026-2027`** (ID `5dbb2426-8011-4a17-810a-4d9b36e68197`, 2026-01-01 a 2027-12-31, método `AP-PE-2026.09-MDEP-1.1`) y se registró como dirección activa (miembro `75dec395-acf1-4c5a-9c4d-8093735e9882`). Guardó el encuadre sintético de alcance, calendario y fuentes (perfil `9bae0d16-5e23-46e5-a645-1fdd58f78903`). La UI confirmó `created=1` y `saved=1`; lectura posterior de D1 mostró exactamente una organización, un ciclo, un miembro activo y un perfil. `planning_baselines`, `followup_period_events` y `quarterly_followups` seguían vacías. El trimestre objetivo `2026-Q3` terminó antes de este ensayo; no se modificó el reloj del servidor.

La ruta de filosofía abrió con **0/10 respuestas** y los borradores de misión y visión deshabilitados hasta completarlas. Las preguntas piden una respuesta acordada por el equipo; no se cargó una respuesta unilateral del propietario como si existiera tal acuerdo. Queda pendiente el equipo nominal de ensayo.

## Próximo tramo y límite

Faltan dos **personas/cuentas nominales de líderes** además del propietario/director para el quórum de Sprint 7 y, para el ensayo de permisos de lectura, una cuenta de consultor y una de observador. Francisco debe identificar las cuentas y autorizar expresamente el acceso **solo a este Site QA** antes de invitarlas; el correo `faviles@animapraxis.org` estaba designado para la revisión de la futura instancia de propietario independiente y no se reutiliza por inferencia. El resto del caso sintético puede prepararse sin esas invitaciones, pero no se puede declarar aprobación multiusuario ni cierre ensayado. No hubo modificación de aprobaciones previas, datos reales, ampliación de acceso comercial ni publicación Sprint 10 en comercial.
