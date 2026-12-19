# Sprint 10 · Ensayo alojado del PDF de planificación v6

**Corte:** 2026-12-19, 16:29 UTC. **Resultado:** aprobado para la emisión y descarga de planificación histórica LB-1 en el Site QA de decisiones; no constituye aceptación de los dos informes ni cierre del Sprint.

## Fuente, despliegue y acceso

- Fuente principal: `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, GitHub **público** `favilesme/App-Plan-Estrategico` (visibilidad consultada con `gh repo view` el 19-12-2026), rama `codex/sprint10-qa-entrega`, commit de código `15bdafc10cb71eb0f13feab7b99dbb1cd90e9c8c`, árbol `3e78692645809bfb0ff96b666f8665495e3c3dbe`.
- QA decisiones: `appgprj_6b0de6e68e708191a2781e4bb16177b6`, fuente `c8f1955d2877910ffe386f717236e61d373b341c`, v49, despliegue `appgdep_6b26b00b617881919cd02a76db9db073` `succeeded` a las 16:25:53 UTC. Acceso `custom`, revisión 1; propietario y los tres visitantes nominales previos conservados.
- QA instalación nueva: `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, fuente `f8ee96265c73cdf88cc68274698748ce83405e7b`, v28, despliegue `appgdep_6b26b01263a88191a7dde2f408992d3b` `succeeded` a las 16:26:00 UTC. Acceso `custom`, revisión 1; visitantes previos conservados. No se emitió PDF allí.
- El Site comercial conserva v38; no se publicó Sprint 10 ni se ampliaron accesos.

## Cambio y verificación técnica

El renderizador clasifica `quarterly_followups.measurement` como **medición final registrada por el líder** y reserva «cálculo» para la clasificación del KPI que sí deriva el sistema. Los importes de `budget_entries` siguen siendo presupuesto **previsto**. Se incrementó el renderizador a `sprint10-pdf-v6` y se añadió `drizzle/0025_pdf_render_v6.sql`; las versiones anteriores se conservan. Pasaron 97/97 pruebas Node, 22/22 Python, SQL `0000`–`0025`, TypeScript, ESLint y los tres builds.

En la sesión propietaria del QA de decisiones se accionó «Emitir PDF de planificación en QA» para la línea base nominal histórica `25478462-ba9d-4be6-8b41-fb1919ac68b1` v1, con SHA de snapshot `ffbab6614141a87b94dacf80dc458e99689cc11b0e0a44b7cf3ebd270dbc07e5`. La UI informó registro D1/R2 y ofreció descarga. D1 registró el documento `b08ccb6c-3559-46af-8ce5-c469e08a5e29`, renderizador v6, 752037 bytes y SHA-256 `0cb98ed9a8d19bd10a2b8fceb521b8cacef8796ba4f255372bf7e6ccedbdfdd6` a las 16:27:24 UTC. La descarga autenticada produjo 752037 bytes con la **misma** huella a las 16:27:31 UTC. La auditoría D1 contiene `sprint10.export.issued` y `sprint10.export.downloaded`, ambos atribuidos a `favilesme@gmail.com` y al mismo documento.

El listado D1 todavía contiene las cuatro emisiones anteriores de LB-1, con renderizadores v1/v3/v4/v5. La v5 conserva su SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b` y 751908 bytes. No se modificó ninguna aprobación ni línea base. El Site indica que la planificación vigente cambió desde LB-1 y necesita una **nueva** revisión humana antes de una línea base actual; este ensayo solo reemitió el archivo de la LB-1 histórica.

El PDF descargado tiene 86 páginas A4 y metadato `Tagged: yes`. Se extrajo texto de las 86 páginas: aparecen la marca `[SIMULADO PARA PRUEBA]` y el presupuesto previsto; no aparecen las familias `quarterly_followups` ni `annual_reviews`, ni el rótulo «Medición KPI». Se inspeccionaron visualmente las páginas 1, 43 y 86: encabezado, contexto sintético, decisión y huella de línea base, presupuesto previsto, manifiesto y paginación son legibles en esas muestras. El PDF aclara que no contiene mediciones, avance ni gasto ejecutado. La inspección de tres páginas y el metadato de etiquetado no certifican PDF/UA ni accesibilidad integral.

**Revisión adicional de las 86 páginas, 19-12-2026:** se renderizaron todas en miniaturas y se inspeccionaron cuatro hojas de contacto para detectar páginas vacías o recortes visibles; no se observó ninguno en ese barrido. La extracción de texto confirmó los pies de página consecutivos `1/86` a `86/86`, un mínimo de 928 caracteres por página y 255959 caracteres extraídos en total. El catálogo PDF declara idioma `es-EC`, árbol de estructura y contenido marcado. Estos controles apoyan paginación y etiquetado básico; las secciones con JSON extenso se ven densas y siguen requiriendo validación de lectura con lector de pantalla y de facilidad de uso por un destinatario.

La extracción contiene 17 marcas `[FALTA]`. Se cotejaron sus líneas: identifican evidencia externa o resultados reales no acreditados en el escenario ficticio (demanda, precios, costes, desempeño, entre otros), no una medición de seguimiento presentada como plan ni un campo ocultado por el PDF. No se encontraron caracteres de sustitución `�` ni el marcador de truncamiento del conector. Estas comprobaciones no transforman los supuestos en hechos ni sustituyen la revisión de una planificación de cliente.

## Límite del criterio

**Parcial.** Falta emitir y comparar un informe de corte trimestral y uno anual elegibles en la misma instalación nueva que tenga línea base nominal, cuatro cierres cuando corresponda, permisos diferenciados y archivo histórico. También falta la denegación alojada de descarga desde otros roles y la revisión integral de accesibilidad del PDF. El QA de instalación nueva no dispone aún de línea base ni cierres; `OPENAI_API_KEY` sigue ausente allí. No se habilita la descarga comercial ni se declara Sprint 10 cerrado.
