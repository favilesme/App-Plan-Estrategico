# Sprint 10 · Alta nominal de consultor en Site QA

**Fecha:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** exclusivamente el Site QA privado `appgprj_6b0de6e68e708191a2781e4bb16177b6` y la organización `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. Francisco designó `faviles@animapraxis.org` como cuenta del consultor y autorizó expresamente invitarla al Site QA y registrarla allí con ese rol. Esta autorización no comprende nuevas cuentas, otros Sites, datos reales ni publicación comercial.

## Revalidación previa

- Fuente principal `09`: rama `codex/sprint10-qa-entrega` limpia, SHA local/remoto `cc8d9a15461f7ed028674830f7930a56c8479dcf`, árbol `76aeff16626c7abc0ab39ebdd787c6c84ef119ba`; GitHub privado `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`.
- Referencia comercial `10`: SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial activo en v38, acceso `custom` revisión 8, D1 `DB` con 42 tablas; la cuenta designada ya figuraba como visitante comercial previo y ese acceso se conservó conforme a la decisión anterior de Francisco.
- Fuente QA `16`: SHA `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`. Site QA activo en v2 con esa fuente y despliegue `appgdep_6b109156b6608191be5d009c76d5c1c7` `succeeded`, acceso `custom` revisión 1, D1 `DB` con 44 tablas. Antes del cambio, el Site QA admitía al propietario y a los dos líderes, y D1 tenía tres miembros activos; `faviles@animapraxis.org` no figuraba en ninguna de las dos superficies.

## Cambio autorizado y verificado

1. Se añadió **solo** `faviles@animapraxis.org` como visitante externo con permiso de **viewer** en el Site QA. `get_site` posterior mostró cuatro usuarios permitidos: propietario `favilesme@gmail.com`, los dos líderes ya autorizados y la nueva cuenta; el número de visitantes externos pasó a tres. La política sigue `custom`, revisión 1. La respuesta de Sites no acredita entrega de correo ni ingreso de la persona.
2. Desde la sesión propietaria se registró en la interfaz `/equipo` a **Francisco Avilés**, correo `faviles@animapraxis.org`, rol interno `consultant`, estado `active`, sin marcar Equipo de Alto Nivel ni dirección. La interfaz devolvió «Integrante guardado en esta instancia» y mostró la ficha del consultor.
3. D1 confirmó la fila `members` ID `b8bd3157-6c01-4cf3-82b8-1574a6b415c3`, vinculada a la organización QA `68d9f734-406a-452a-a37d-5dab40c2a445`, `role=consultant`, `status=active`, `is_leader=0`, `is_director=0`. El evento `member.added` ID `ccf6fa1e-a695-45cf-99c8-c5a04ef437f5` fue registrado por `favilesme@gmail.com` a las 18:56:18 UTC (13:56:18 local), con esos atributos.
4. La fila aún tiene `auth_user_id` vacío: **[FALTA]** que la cuenta invitada ingrese al Site QA para vincular su identidad. No se declara probado el ejercicio real del rol hasta observar ese vínculo y una acción de revisión desde su sesión.
5. El Site comercial se reconsultó tras el cambio: siguió en v38, acceso `custom` revisión 8 y la misma lista de usuarios. No se modificaron sus aprobaciones, D1, código ni despliegue.

## Límite y siguiente paso

El rol interno y la admisión al Site son controles distintos. El alta nominal no aprueba por sí sola la filosofía ni demuestra que el consultor haya entrado. Francisco debe iniciar sesión con `faviles@animapraxis.org` en el Site QA; entonces se comprobarán la vinculación, la vista de consultor y una revisión metodológica sobre borradores sintéticos. Esta cuenta pertenece a Francisco, igual que la cuenta propietaria: el ensayo separa **identidades de acceso y facultades**, pero no constituye independencia entre personas.

## Actualización posterior: ingreso confirmado

Francisco informó que el consultor ingresó. En la relectura de D1 del 12 de diciembre a las 18:58 UTC, el mismo miembro `b8bd3157-6c01-4cf3-82b8-1574a6b415c3` conservaba `role=consultant`, `status=active`, `is_leader=0` e `is_director=0`, y ahora tenía un `auth_user_id` no vacío. El Site QA seguía en v2 con los mismos cuatro usuarios permitidos; el Site comercial seguía en v38, acceso revisión 8, D1 con 42 tablas y la misma audiencia. La vinculación demuestra ingreso autenticado de esta cuenta al flujo de la app. `philosophy_statements` continuaba con cero filas y no había evento de auditoría cuyo actor fuera `faviles@animapraxis.org`: **[FALTA]** observar la vista de consultor y una revisión metodológica efectiva desde esa sesión. La necesidad de ingreso indicada en el párrafo anterior quedó satisfecha; las pruebas de facultades siguen pendientes.
