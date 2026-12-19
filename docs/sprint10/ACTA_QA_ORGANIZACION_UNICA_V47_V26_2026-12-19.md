# Sprint 10 · Carrera de creación de organización y migración 0024

**Corte:** 19-12-2026, 16:06 UTC. **Ámbito:** fuente principal y dos Sites QA privados. El Site comercial no se modificó.

## Hallazgo y solución

`createOrganization` comprobaba si ya existía una organización antes de iniciar su lote D1. Dos solicitudes simultáneas podían leer D1 vacía y continuar. Esa lectura no era una garantía de exclusión; el defecto podía crear dos organizaciones en una instancia cuyo recorrido de UI solo admite una.

Se añadió `site_organization_slot` en la migración `0024`. La creación de organización y la reserva de su único slot ocurren en el mismo `db.batch`; la segunda solicitud pierde la carrera y su lote revierte sin dejar organización, ciclo ni auditoría huérfanos. La UI conserva el mensaje existente «Ya existe una organización en esta instancia privada». La migración asigna el slot a la organización existente sin cambiar su ID. La tabla `organizations` no recibió una restricción global: las pruebas de aislamiento entre organizaciones en una D1 siguen siendo válidas. Una primera propuesta de índice global se descartó al fallar esas pruebas; no se desplegó.

Fuente principal `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`, commit de código `f1c05674a7eeefb6f890378799a144a872d8081d`, árbol `5ab4e61b80d802d88d5a139d7f4a89bb119b3516`.

## Pruebas

| Prueba | Resultado |
| --- | --- |
| Dos escritores SQLite tras leer D1 vacía | Una creación y un rechazo; organización, slot, ciclo y auditoría: 1 fila cada una; claves foráneas correctas. |
| Lote Miniflare D1 con dos solicitudes | Una confirmada y una rechazada; lote perdedor revertido, sin filas huérfanas. |
| Migración sobre dos organizaciones heredadas en un ensayo local | Conservó ambas filas y eligió un slot primario, sin borrar datos. |
| Suite fuente | **96/96 Node** y **22/22 Python**, cero fallos; script SQL `0000`–`0024`, ESLint, TypeScript y build Vinext satisfactorios. El build se ejecutó con Node 24 aislado por una restricción de firma de módulos nativos del Node integrado en ChatGPT para macOS. |
| Dos checkouts QA | TypeScript, tres pruebas D1, 22 Python y build satisfactorios en cada uno. |

## Despliegue y datos alojados

| Instancia | Versión, fuente y despliegue | Verificación posterior |
| --- | --- | --- |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | **v47**, SHA `fd6038761a66a982b3ca965ea102168e188abc03`, despliegue `appgdep_6b26ab53574c819197c62a34008a542d`, `succeeded` 19-12-2026 16:05:45 UTC | Acceso `custom` rev1, 3 visitantes. D1: 1 organización, 1 slot con su mismo ID, 1 línea base y 4 PDF. |
| QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | **v26**, SHA `c4a2d26309596ce5ed25a576e087ec96436f8de8`, despliegue `appgdep_6b26ab4b9cf081919eb34701c96b4b0e`, `succeeded` 19-12-2026 16:05:38 UTC | Acceso `custom` rev1, 3 visitantes. D1: 1 organización, 1 slot con su mismo ID, 2 aprobaciones, 3 valores y 3 diagnósticos; 0 líneas base y 0 PDF. Pantallas alojadas de Organización y Exportaciones cargaron; Exportaciones mantuvo 28 condiciones pendientes. |
| Comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | **v38** | Acceso `custom` rev8, 5 visitantes; no recibió `0024` ni el cambio de código. |

Ambos QA devolvieron cero eventos de error en la consulta de Worker de los cinco minutos posteriores al despliegue. Esto no reemplaza una prueba de carrera en una nueva instancia vacía alojada ni el recorrido completo. **Sprint 10 sigue NO CERRADO / NO-GO.**
