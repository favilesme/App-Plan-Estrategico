# Sprint 10 · autorización PDF QA igual en pantalla y servidor

**Fecha:** 19-12-2026, 15:12 UTC. **Ámbito:** únicamente Sites QA de decisiones e instalación. No se usaron datos reales, se cambiaron accesos ni se publicó en el Site comercial.

## Defecto y corrección

La pantalla de Exportaciones mostraba los PDF solo al propietario que también es dirección activa. Las cuatro rutas API de emisión/descarga de planificación, corte trimestral y corte anual usaban `reportDirector()`, que aceptaba además a un administrador o líder marcado como dirección activa. Esa diferencia permitía solicitar la ruta directamente aunque la pantalla ocultase el control.

`canUseQaPdf()` concentra la regla del **ensayo QA actual**: rol autenticado `owner`, miembro nominal vinculado, activo, líder y director. La pantalla y `reportDirector()` usan esta misma regla. Las cuatro rutas conservan la variable `SPRINT10_PDF_QA_ENABLED=1`; el cambio no modifica la potestad de dirección para aprobar la línea base o cerrar períodos. Los permisos de un producto para clientes siguen sujetos a decisión y prueba separadas.

## Validación

- Prueba dirigida: propietario/dirección permitido; administrador/dirección, líder, consultor, propietario inactivo y propietario sin marca de líder o dirección denegados. **1/1**.
- Suite Node completa en la fuente principal: **95/95**. TypeScript, ESLint dirigido y build Vinext pasaron. Los dos checkouts QA pasaron TypeScript, prueba dirigida y build. La primera ejecución de la suite PDF no pudo cargar una biblioteca nativa por una restricción de firma del binario Node del entorno macOS; se repitió la suite con una copia temporal de Node firmada ad hoc en `/tmp`, sin cambiar el código ni el `node_modules` del proyecto.
- QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`: v44, fuente `dc73a7dfe413a70718ba290207cda7b33813494c`, árbol `16aa7c730155185e2081459170f5a05099344361`, archivo `sha256:4a3d9ddacf0e6eb23cf91f47dff8d4209407a9cae087ef93a97aa76f05d778c2`, despliegue `appgdep_6b269ea3dabc8191904675225a18ee26` **succeeded** a las 15:11:36 UTC. Acceso `custom` rev1, tres visitantes externos.
- QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`: v23, fuente `9f603cbcf2a2043836e2c7e972d7e9dd648bb401`, árbol `0b768bbfe815a96f3fa9a5805735e2b0372bf957`, archivo `sha256:bec3c8a6d8660870d59ede7e055ddafe728389c30c311d9af2fc23303526c34f`, despliegue `appgdep_6b269eaa0e0c8191832ffefff8d3e91e` **succeeded** a las 15:11:42 UTC. Acceso `custom` rev1, tres visitantes externos.
- Después del despliegue, la sesión propietaria vio en QA decisiones el control «Emitir PDF de planificación en QA» y descargó de nuevo el archivo histórico `3c04c606-3af9-4647-a636-b57ea796ad2e`: **751 908 bytes**, SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`, coincidente con el archivo ya registrado. D1 añadió `sprint10.export.downloaded`, ID `fa668908-b700-4105-b841-2b824f7e9615`, actor propietario nominal, 15:11:58 UTC.
- Un GET sin sesión al **mismo ID real** en QA decisiones v44 devolvió HTTP **401**, `text/html; charset=utf-8`, 7 608 bytes; no entregó PDF. Esta denegación corresponde a la puerta Sites y no demuestra por sí sola permisos entre roles autenticados.
- La instalación v23 conservó misión y visión v3, cero aprobaciones, cero líneas base y cero PDF. El Site comercial sigue en v38.

**Límite:** no hubo sesión nominal de administrador/dirección adicional en estos QA; su denegación se comprobó en la función común, no mediante una petición alojada de ese rol. Tampoco hay aún un PDF trimestral o anual elegible para ensayar sus rutas con otros roles.
