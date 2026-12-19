# Sprint 10 · Calendario acordado en la instalación QA

**Fecha:** 19-12-2026, 14:39 UTC. **Entorno:** [Site QA de instalación v21](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/organizacion), D1 aislada, acceso `custom` rev1 con los tres visitantes nominales ya autorizados. No se usó el Site comercial.

Francisco comunicó que dirección y ambos líderes acuerdan el texto y las asignaciones de la [propuesta de calendario](PROPUESTA_CALENDARIO_ENCUADRE_INSTALACION_2026-12-19.md). Es una confirmación humana recibida en la conversación; no equivale a una aprobación de línea base registrada en D1. Desde la sesión propietaria `favilesme@gmail.com` se reemplazó **solo** el campo «Calendario de trabajo» con el texto exacto acordado. La UI confirmó «Información guardada».

## Evidencia D1

- `project_profiles.id = 681e3f4c-c00d-4781-87cf-c55147f845b4`, actualizado el `2026-12-19 14:39:25` UTC por el usuario propietario. `calendar_notes` contiene íntegra la marca `[SIMULADO PARA PRUEBA]`, los cuatro trimestres retrospectivos de 2025, P1/P3 para Líder A, P2/P4 para Líder B, las funciones de dirección y consultor y la exclusión de clientes reales. Alcance y fuentes primaria/secundaria permanecieron iguales a la lectura anterior.
- Evento `audit_events.id = ad8749f1-4ce2-496c-8e12-9fedced8cd49`, tipo `profile.saved`, hora `2026-12-19 14:39:25`, `actor_email = favilesme@gmail.com`. La lectura del conector truncó el final del JSON de auditoría; el registro vigente del perfil y la parte visible del evento concuerdan. No se atribuye el guardado técnico a un líder.
- Misión `7d371730-755e-4367-8662-aef0f8fe6f81` y visión `d6a9395f-8920-4b6a-94f3-8564c9d6fa35` pasaron de v2 a **v3** por el cambio de contexto. Los textos exactos y `ai_assisted_draft` se conservaron. La UI alojada muestra v3 para ambas; `approvals` tiene **cero filas**.

## Ensayo de guardado repetido sin cambios

Aproximadamente a las 14:44 UTC se pulsó «Guardar encuadre» desde la sesión propietaria **sin editar ningún campo**. La UI respondió `?saved=1` y «Información guardada». D1 conservó la hora del perfil `2026-12-19 14:39:25`, misión y visión **v3** con esa misma hora y cero aprobaciones. El número de filas de `audit_events` siguió en **32** y no apareció otro `profile.saved`. Este caso comprueba la idempotencia alojada del formulario para contenido idéntico; no cubre una carrera simultánea entre roles.

## Siguiente puerta

El consultor `faviles@animapraxis.org` debe revisar desde su sesión las versiones **v3**, sus diez respuestas de apoyo y el calendario actualizado. Tiene las opciones reales de aprobar o solicitar cambios, con fundamento propio. Los [textos sugeridos para la revisión](GUIA_REVISION_FILOSOFIA_INSTALACION_NUEVA_2026-12-19.md) son borradores; no son decisiones del consultor. Si cualquier fuente vuelve a cambiar, se cotejará la versión vigente antes de usar una aprobación. La línea base, los cortes y los PDF permanecen pendientes de sus propias puertas.
