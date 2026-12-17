# Sprint 10 · Acta de instalación limpia en QA · 17-12-2026

**Ámbito:** Site privado de prueba, sin datos de cliente. Este ensayo verifica despliegue, esquema y arranque desde la fuente candidata; no equivale a un recorrido completo ni a entrega a clientes.

| Control | Evidencia |
| --- | --- |
| Fuente principal | `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`, commit `3eff506b679aa337bf810fb52644f123173bad18`, árbol `825bc08cc9897417c3e012a351732a386e29231c`. Migraciones hasta `0022`. |
| Site nuevo | `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, creado el 17-12-2026 a las 19:03:07 UTC. [Abrir QA instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/). |
| Acceso | Modo `custom`, revisión 1, únicamente la cuenta propietaria; cero visitantes externos. No se invitaron otras cuentas a este Site. |
| Fuente del Site | Checkout `17_SPRINT_10_QA_INSTALACION`, copia de la fuente candidata sin `.git`, datos, dependencias ni compilados. Se sustituyó el manifiesto de hosting por el ID del Site nuevo. Commit propio `3e1c2dc2b449a98898a5059e8961226a27cdb6bb`. |
| Instalación y build | 697 paquetes instalados desde `package-lock.json`; TypeScript y build Vinext de cinco fases pasaron. |
| Despliegue | Versión 1, primer despliegue `appgdep_6b24326f93408191bbc7f7fb2a455f3a` **succeeded** a las 19:05:32 UTC. Redespliegue de la misma versión con `SITE_OWNER_EMAIL` configurado como secreto: `appgdep_6b24329e9ba08191b2f2e509ba487acb` **succeeded** a las 19:06:12 UTC. Archivo fuente SHA-256 `7f2212428a81f5a6c6e5babb18db2bcc688f0a81bb2485ef5f7ed326dc85ab8a`. |
| D1 | Binding `DB`, 46 tablas alojadas. Entre ellas: `planning_baselines`, `followup_period_events`, `export_documents` y `annual_cut_documents`. Las consultas a siete tablas de negocio y auditoría mostraron cero filas después del despliegue; una nueva lectura de `organizations` y `audit_events` volvió a mostrar cero. |
| Interfaz | La portada alojada mostró «Registrar organización», «Organización pendiente» y avance 0 %. La ruta `/organizacion` cargó el formulario con nombre, sector, ciclo y fechas. El control del navegador no logró completar su guardado; no se atribuye el fallo al Site sin un error de aplicación reproducible. |
| Errores del Worker | La lectura de errores recientes devolvió cero eventos. No prueba ausencia de defectos en rutas no ejercitadas. |

## Alcance y pendientes

La instalación confirma que el commit candidato puede compilarse, desplegarse y crear el esquema D1 en una instancia privada nueva, sin copiar registros de otros Sites. La plataforma no expuso en esta consulta el resultado individual de cada migración alojada; la prueba local sí aplicó la secuencia `0000`–`0022`.

**[FALTA]** Guardar una organización y un ciclo ficticios desde la UI y comprobar persistencia tras recarga; verificar R2 con una operación real; ejecutar el recorrido multirol en esta instancia si se elige como ensayo de entrega; comprobar IA y costo en la cuenta propietaria. El QA de decisiones ya contiene el recorrido nominal de planificación y el QA histórico contiene el cierre/reapertura, pero sus datos y aprobaciones no se trasladan a este Site.

No se modificó el Site comercial ni se amplió el acceso de los Sites existentes. Sprint 10 sigue abierto.

## Actualización posterior · 17-12-2026, 19:33–19:35 UTC

La lectura anterior de D1 vacía documenta el estado **inicial** de v1. Después, desde la interfaz alojada y la sesión propietaria se guardó la organización `[SIMULADO PARA PRUEBA] Talleres Horizonte QA` (`50691ee8-3643-405f-9084-09e4adc379e4`) y el ciclo ficticio 2025–2027 (`b41775fa-e0cd-4201-9703-258138ea829f`, estado `draft`). D1 registró `organization.created` (`16246805-1498-4ce9-ba73-d2e45ac8ac3b`, 19:26:51 UTC). Se guardó el encuadre sintético (`681e3f4c-c00d-4781-87cf-c55147f845b4`) y `profile.saved` (`a53b0f35-1c99-4b28-9e12-37cc53917e6b`, 19:30:28 UTC). El calendario conserva `[FALTA]` para responsables y acuerdos humanos; estos registros no son aprobaciones.

Se incorporó a la fuente de este Site la corrección de lint del commit principal `4bc3b6d42258d37f7f472b61addb4519dc695e24`: solo cambia el nombre local `module` por `moduleMatch` en `lib/sprint9-presentation.mts`, sin alterar la salida. `git diff --check`, lint y build Vinext pasaron. El checkout QA quedó en commit `232c0393898e95281ec6f691589aed8c55e24c28`; la versión **2** se desplegó en privado con resultado `succeeded` (`appgdep_6b2439144ac8819186622aa6e3de0078`, 19:33:46 UTC). La política de acceso permanece `custom` revisión 1, solo propietario, cero visitantes externos.

Tras el despliegue, la interfaz se recargó y mostró la misma organización, ciclo y los cuatro campos del encuadre. D1 devolvió **una** organización, **un** ciclo, **un** encuadre y los mismos **dos** eventos de auditoría; no se observaron duplicados. La lectura de errores recientes del Worker devolvió cero eventos. Queda comprobada la persistencia básica y la conservación de registros durante esta actualización privada. **[FALTA]** una operación R2 en esta instancia, el recorrido multirol propio y el uso/coste IA en la cuenta propietaria.
