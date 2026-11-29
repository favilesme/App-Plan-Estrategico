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
| Build local | **Bloqueado por entorno.** `npm` no está en `PATH`; `node scripts/run-framework.mjs build` cargó el `node_modules` compartido de `11` y macOS rechazó la firma del módulo nativo Rolldown (`mapping process and mapped file have different Team IDs`). No es una prueba de fallo del código de Sprint 10 ni un build aprobado. |

**Decisión de control:** sin build completo actual y sin ensayo de escrituras alojadas, no se promovió esta corrección al Site QA. QA permanece en v19 y comercial en v38. No se amplió acceso, no se usaron datos reales y no se publicó Sprint 10 en comercial.

## Pendientes de salida

- `[FALTA]` resolver el build reproducible sin depender del `node_modules` compartido de `11`; después ensayar migraciones y eventos 0013–0014 en D1 QA propia, dos cuentas nominales, concurrencia, persistencia, historial y reversión.
- `[FALTA]` verificar generación y descarga de ambos informes en Site QA con fidelidad D1/R2/PDF, autorización por rol y cortes históricos. Los PDF locales siguen siendo maquetas.
- `[FALTA]` instancia nueva creada y recorrida por propietario independiente, invitación nominal a `faviles@animapraxis.org`, comprobación de acceso y coste de IA por ese propietario. Francisco aplazó esta prueba para una etapa posterior; permanece como criterio de salida.
- `[FALTA]` accesibilidad completa, regresión alojada Sprints 7–9, aislamiento entre organizaciones/ciclos y ratificación de lectura/descarga de informes.

No declarar Sprint 10 cerrado ni entregar a clientes hasta acreditar estos criterios. Una publicación en el Site comercial requiere autorización explícita de Francisco sobre una versión candidata verificada.
