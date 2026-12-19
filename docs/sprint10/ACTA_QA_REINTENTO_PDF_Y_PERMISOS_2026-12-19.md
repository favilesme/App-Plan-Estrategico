# Sprint 10 · Reintento de emisión PDF y permisos · 19-12-2026

**Alcance:** fuente principal y dos Sites QA. No se modificaron aprobaciones, secretos ni accesos. El Site comercial permaneció en v38.

## Hallazgo

Las rutas de emisión trimestral y anual devolvían `pdf_issued` o `annual_issued` cuando encontraban un registro previo en D1, antes de comprobar el archivo en R2. Una pérdida o alteración del objeto podía producir una confirmación engañosa; la descarga posterior lo rechazaba. El [contrato](CONTRATO_EXPORTACION.md) exige no anunciar emisión hasta confirmar D1 y R2.

La ruta de autorización vigente usa `reportDirector()`: emisión y descarga solo para dirección activa, vinculada a la organización. El plan QA decía «permisos de dirección/consultor», pero el [contrato](CONTRATO_EXPORTACION.md) mantiene el acceso del consultor al PDF como propuesta pendiente. Se corrigió el plan de ensayo para probar la denegación del consultor y no ampliar permisos por inferencia.

## Cambio y prueba local

- El reintento de ambos formatos valida primero fuente y manifiesto; luego exige ruta R2 exacta, tamaño y SHA-256 de los bytes archivados. El anual exige además su evento de emisión nominal. Si falla, responde 503 sin anunciar emisión ni crear otro PDF para la misma fuente.
- En la carrera de inserción duplicada se aplica la misma verificación antes de comunicar el ID existente.
- La prueba dirigida `tests/sprint10-archive.test.mjs` pasó **1/1**: archivo íntegro, fuente distinta, ruta desviada, archivo ausente, bytes alterados y error de R2. La suite Node completa pasó **94/94** con Node v24.24.0 del checkout principal.
- TypeScript `tsc --noEmit`, ESLint dirigido a las dos rutas y el helper, y los builds Vinext de fuente principal y ambos checkouts QA pasaron. Un primer intento con otro `node` no cargó el módulo nativo de PDF; al usar el ejecutable aislado del proyecto, ambas suites PDF pasaron. No se modificaron dependencias.

## Despliegue y ensayo alojado

| Site | Fuente QA | Árbol QA | Versión y despliegue | Archivo de despliegue |
| --- | --- | --- | --- | --- |
| Decisiones | `da2cc3ac17d8b96216dce7c0e1530e5a23a2cf34` | `56813e4ca7b49cb0fe24f3ca3627fd49b8973b8e` | v43, `appgdep_6b269aedf5cc81918dad82968fd1fda9`, `succeeded` 19-12-2026 14:55:46 UTC | `sha256:4f8f1107fc431b4d89178557955cff83a24a8c0d5a4e292a38662279ee9b23d9` |
| Instalación | `bfc8fb5308356171c2b977d57344e266412348da` | `9865b707952a316d545ee4396d4f89bd5f6af273` | v22, `appgdep_6b269af3c5f48191a698889190586154`, `succeeded` 19-12-2026 14:55:52 UTC | `sha256:b74fe9f1d7553588e74e6066d42c61fb12d39f5d6d3fb16d3af3442d173664ac` |

Ambos conservaron acceso `custom` rev1 y tres visitantes externos. Los tres archivos de código del cambio se copiaron desde la fuente principal; no se copiaron D1/R2 ni aprobaciones.

En [Exportaciones del QA de decisiones](https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site/modulos/exportaciones), la sesión propietaria pulsó «Emitir PDF de planificación en QA» para LB-1. La UI alojada regresó `pdf_issued=3c04c606-3af9-4647-a636-b57ea796ad2e`, el **mismo ID** del PDF v5 anterior, y anunció la comprobación de D1/R2. La lectura posterior de D1 conservó **cuatro** filas de `export_documents`, incluida esa fila; no creó una quinta. La fuente tiene SHA-256 `ffbab6614141a87b94dacf80dc458e99689cc11b0e0a44b7cf3ebd270dbc07e5`; el PDF existente mantiene 751 908 bytes y SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`. La ruta de reintento verifica los bytes R2 antes de la redirección. Este ensayo comprueba el caso sano de idempotencia, no la ruta de fallo alojada.

Tras el despliegue, la instalación nueva conservó misión y visión v3, cero filas de `planning_baselines` y cero aprobaciones. `OPENAI_API_KEY` seguía ausente allí (revisión de variables 1). El Site comercial permaneció en v38 con acceso `custom` y cinco visitantes previos.

**[FALTA]** Ensayo controlado de recuperación ante pérdida real de R2, sin borrar ningún PDF histórico. También falta un PDF trimestral y anual elegible en la instalación nueva y la denegación alojada de las sesiones no directivas. El permiso de lectura/descarga del consultor debe resolverse como decisión de producto antes de prometerle ese acceso.
