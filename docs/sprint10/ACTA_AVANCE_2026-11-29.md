# Sprint 10 · Acta de avance del 29 de noviembre de 2026

**Ámbito:** candidato en `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`. Este registro no constituye cierre de Sprint 10, entrega a clientes ni autorización de publicación comercial. Datos de ensayo: `[SIMULADO PARA PRUEBA]`.

## Revalidación antes de la corrección

| Superficie | Evidencia observada el 29 nov 2026 (America/Guayaquil) |
| --- | --- |
| Fuente principal `09` | HEAD `cfd6b6f467a4f62af5a27eb01f370bbb15c03665`, árbol `542ce0937668d65203af6d18ab2608829c72478b`. Un archivo versionado `app/sprint10-actions.ts` estaba ausente del checkout local; se restauró desde ese HEAD sin tocar las otras modificaciones. |
| GitHub privado | `favilesme/App-Plan-Estrategico`: `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`; rama Sprint 10 remota `cfd6b6f467a4f62af5a27eb01f370bbb15c03665`, leídas con `git ls-remote`. El conector GitHub devolvió 404 para el repositorio privado; no se infirió de ello que el repositorio no exista. |
| Fuente comercial `10` | `main` limpio, HEAD `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. |
| Fuente QA `15` | Checkout limpio, HEAD `d175b2431e20cbf9cba53ed84dc83fa698dbf85e`, árbol `fe3865b09905a72395c58b407c821c41ba15c015`. No se usaron `11`–`14` como fuente de producción. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, acceso `custom` revisión 8; v38 `appgprj_6abc6d91fa28819199f0ffb91eaa5a00~appgver_67c343be01408191b4078dcab69d698d`, fuente `28f81a91a36c90667b6b597e041037b54f46fb26`, despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` exitoso. |
| Site QA informe | Proyecto `appgprj_6af863fffdd08191830114dde0e411ff`, acceso `custom` revisión 1; v19 `appgprj_6af863fffdd08191830114dde0e411ff~appgver_fd7a05e1336481918a54f52f782117d5`, fuente `d175b2431e20cbf9cba53ed84dc83fa698dbf85e`, despliegue `appgdep_6b09d915cc608191942f63dfa801065a` exitoso. |
| Site QA permisos | Proyecto `appgprj_6afcf5f087788191b464d735a708f145`, acceso `custom` revisión 2, v3 desplegada. |
| D1 | Las tres instancias conservan `DB` con 42 tablas anteriores. QA informe contiene una organización ficticia, dos ciclos, seis seguimientos sintéticos y siete miembros. La fila de dirección propietaria está activa, pero su `auth_user_id` está vacío. No hay migraciones 0013–0014 alojadas ni eventos de Sprint 10. La lectura no modificó D1. |

## Defecto y corrección candidata

`getActor()` reconocía el correo del propietario, pero dejaba su miembro nominal sin vincular a `userId`. La migración 0013 exige esa vinculación para una aprobación de dirección y la 0014 la exige para cerrar o reabrir períodos. Se corrigió el flujo de propietario para vincular una vez la identidad autenticada mediante actualización condicional; se comprueban estado activo, identidad previa y resultado de una posible carrera. Si otra identidad ganó la vinculación, se deniega el rol. No se cambió ninguna aprobación histórica ni se escribió en D1 alojada. La prueba SQLite nueva confirma rechazo de aprobación sin vínculo, vinculación única y rechazo de otro `userId`.

## Validación

| Prueba | Resultado |
| --- | --- |
| Regresión Node | **64/64** aprobadas. |
| SQLite Sprint 10 | **11/11** aprobadas, incluidas identidad de propietario, cadena de línea base, cierre y reapertura, aislamiento de fuentes y concurrencia. |
| TypeScript dirigido y Drizzle | `tsc --noEmit -p tsconfig.sprint10-check.json` y `drizzle-kit check` aprobaron. |
| Build local | El primer intento quedó bloqueado por entorno: `npm` no está en `PATH` y el Node firmado de ChatGPT no podía cargar el módulo Rolldown del `node_modules` compartido (`different Team IDs`). Una copia temporal de Node firmada localmente en `/private/tmp`, sin alterar dependencias ni código, completó **5/5 fases** Vinext en `09` y en el checkout QA. La ruta `/modulos/exportaciones` aparece con clasificación `?` de Vinext; se comprobó después en el Site alojado. |

## Ensayo alojado en el Site QA existente

La fuente QA se sincronizó desde el commit `af935144f873faad3c8b9bbc5a66dd392b474f62` de `09`. Se preservó exclusivamente su `.openai/hosting.json` con el proyecto QA. El árbol de archivos se comparó con la fuente exacta, excepto esa identidad; TypeScript dirigido y build del checkout QA aprobaron. El repositorio de fuente QA recibió SHA `c332dec3af5138a64dec9d5eb4004d5c213706f7`. Se guardó la **v20** `appgprj_6af863fffdd08191830114dde0e411ff~appgver_19b948aa43e081919b4b640f9c49b65d`, archivo de despliegue SHA-256 `7a0d6f5d4ab311f938e6ea7276fd563c21ca5739974450a950dede69fdd20aca`. Despliegue `appgdep_6b0c18ac741c81919218906af2aeba16` `succeeded` el 29 nov 2026 a las 12:21:06 UTC, en `https://anima-praxis-qa-sprint9-20261117.favilesme.chatgpt.site`.

Tras desplegar, la D1 QA pasó de **42 a 44 tablas**: `planning_baselines` y `followup_period_events` existen y ambas tienen **0 filas**. La cuenta autenticada del propietario abrió la vista; `getActor()` vinculó su miembro nominal a `auth_user_id` en esta D1 QA. No se creó ninguna aprobación o cierre. En la vista v20 aparecieron **9** condiciones `[FALTA]` de planificación, manifiesto preliminar de **133** filas en **38** familias, cinco seguimientos pendientes para `2027-Q1` y ausencia de planes aprobados para `2026-Q4`. No apareció enlace de descarga ni formulario habilitado de decisión con estos datos incompletos. Comprobación estructural DOM: cero IDs duplicados, cero botones sin nombre, cero enlaces de descarga y sin desbordamiento horizontal en el viewport observado. Esta muestra no equivale a una auditoría de accesibilidad completa.

La política de acceso del Site QA continuó en `custom` revisión 1, con dos visitantes externos; no se añadieron visitantes. El comercial continuó en v38, acceso `custom` revisión 8. No se usaron datos reales ni se publicó Sprint 10 en comercial.

**Regresión alojada de lectura:** el informe ejecutivo Sprint 9 cargó su vista vigente y la captura histórica del 18 nov 2026, 3:51 p. m. (Guayaquil), identificada por `ed2e9c29-ac36-4ed5-8a34-731863bdbcb0`; la captura se presentó como histórica y mantuvo `[FALTA]` y la marca sintética. El seguimiento Sprint 8 cargó `2026-Q4` con seis tarjetas de planes y un historial de dos revisiones en una de ellas. Estas aperturas prueban lectura puntual, no todas las operaciones de Sprints 7–9 ni sus permisos con otros roles.

## Pendientes de salida

- `[FALTA]` ensayo alojado de aprobación/cierre/reapertura con datos ficticios completos, dos cuentas nominales, concurrencia, persistencia, historial y reversión. Las tablas y disparadores están alojados, pero no contienen eventos porque el piloto actual tiene faltantes indispensables. Formalizar también un entorno de instalación con dependencias propias, sin el enlace local de `node_modules` usado para este build.
- `[FALTA]` verificar generación y descarga de ambos informes en Site QA con fidelidad D1/R2/PDF, autorización por rol y cortes históricos. Los PDF locales siguen siendo maquetas.
- `[FALTA]` instancia nueva creada y recorrida por propietario independiente, invitación nominal a `faviles@animapraxis.org`, comprobación de acceso y coste de IA por ese propietario. Francisco aplazó esta prueba para una etapa posterior; permanece como criterio de salida.
- `[FALTA]` accesibilidad completa, regresión alojada Sprints 7–9, aislamiento entre organizaciones/ciclos y ratificación de lectura/descarga de informes.

No declarar Sprint 10 cerrado ni entregar a clientes hasta acreditar estos criterios. Una publicación en el Site comercial requiere autorización explícita de Francisco sobre una versión candidata verificada.
