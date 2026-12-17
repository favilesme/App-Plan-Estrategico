# Sprint 10 · Acceso y roles de la instalación QA nueva

**Comprobación:** 17-12-2026, 23:16 UTC. **Ámbito:** únicamente el Site QA de instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v9, bajo la cuenta propietaria del piloto. Los datos del ciclo siguen `[SIMULADO PARA PRUEBA]`. Los correos completos se conservan en Sites y D1; esta acta pública usa identificadores de rol.

## Autorización y estado previo

Francisco autorizó expresamente las tres cuentas nominales de **Líder A, Líder B y Consultor** para este Site QA nuevo. La autorización anterior para el Site QA histórico no se trasladó por inferencia. Antes del cambio, `get_site` mostró acceso `custom` rev1, solo propietario, cero visitantes externos e invitaciones externas habilitadas. La fuente principal era la rama `codex/sprint10-qa-entrega` en `cdc035906042e1c37d7d0a5e230172f96d7fd426`; GitHub `main` seguía en `696e071fe293d652198682c0fa4fc10ef90cf1cf`. La referencia comercial `10_SPRINT_6_SITE_SOURCE` seguía en SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial v38, QA decisiones v30, QA histórico v8 y QA instalación v9 estaban activos. La D1 de instalación tenía 46 tablas.

## Cambio autorizado

La herramienta de Sites añadió las tres direcciones como **visitantes externos viewer** mediante `viewer_changes.add_external_visitor_emails`, sin cambiar la audiencia `custom`. Una lectura posterior de `get_site` mostró exactamente cuatro usuarios permitidos: propietario y las tres direcciones autorizadas; `external_visitor_count=3`, acceso `custom` rev1. El Site comercial permaneció en v38 con sus cinco visitantes anteriores; QA decisiones y QA histórico conservaron sus tres visitantes cada uno.

Desde la sesión propietaria se registraron los roles internos por la interfaz `/equipo`:

| Cuenta del ensayo | Rol interno | Equipo de Alto Nivel | Dirección | ID de miembro |
| --- | --- | --- | --- | --- |
| Propietario / Dirección | Propietario | Sí | Sí | `3f7ae2e4-4953-4164-b3e3-1ce64c9c5894` |
| Líder A | Líder de opinión | Sí | No | `a7a75dc5-462d-4534-bc49-0068972183f7` |
| Líder B | Líder de opinión | Sí | No | `29116f23-195c-4a20-a5d8-43c1081af67f` |
| Consultor | Consultor | No | No | `ca100904-b5fb-4b9f-9726-1d50708050a5` |

D1 confirmó `status=active` para los cuatro. Los tres nuevos miembros tienen `auth_user_id` vacío: **todavía no hay prueba de inicio de sesión propio ni de acción atribuible a ellos en esta instancia**. `audit_events` conserva `organization.created`, `profile.saved` y tres eventos `member.added` del propietario, con IDs de los nuevos eventos `e3455be8-2175-45b9-8044-d6aded0b3a00`, `35cfc123-af7d-4970-a88b-bb2ae33bfc2e` y `c7c1eddf-bfda-41fb-9b22-c62db15f59ea`. Los logs Worker consultados no mostraron errores recientes.

## Criterio siguiente

Cada persona debe abrir [el equipo del Site QA nuevo](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/equipo) desde su propia cuenta y confirmar que ve el rol esperado. Después se comprobará la vinculación nominal en D1. La presencia en la lista de acceso y en `members` **no** equivale a ingreso, voto, revisión, aprobación ni cierre. Las decisiones existentes de otros Sites no se copiaron.
