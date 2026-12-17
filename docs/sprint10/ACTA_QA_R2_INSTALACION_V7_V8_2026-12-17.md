# Sprint 10 · R2 de instalación nueva y retirada de diagnóstico

**Comprobación:** 17-12-2026, 20:31 UTC. **Ámbito:** Site QA de instalación nueva bajo `favilesme@gmail.com`, con datos `[SIMULADO PARA PRUEBA]`. El Site comercial y los otros QA no se modificaron; no se ampliaron accesos.

## Estado previo

Antes del ensayo se cotejaron GitHub `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`, rama Sprint 10 `7062f7db5acc97c8d306bb610bc5468a9e2f5ff5`, referencia comercial `10_SPRINT_6_SITE_SOURCE` SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`; Site comercial v38 `custom` rev8; QA decisiones v29 `custom` rev1 con tres visitantes; QA instalación v6 `custom` rev1 sin visitantes; QA histórico v8 `custom` rev1 con tres visitantes. D1 de la instalación tenía una organización sintética, dos eventos de auditoría y cero documentos de exportación. La ruta `storage-self-check` de la fuente principal devuelve 404 fuera del desarrollo local.

## Ensayo temporal alojado

Solo en el checkout `17_SPRINT_10_QA_INSTALACION` se habilitó temporalmente el diagnóstico para el propietario. La ruta usó una clave aleatoria bajo `sprint-1-check/`, escribió el texto fijo `anima-praxis-r2-local-check`, lo leyó, borró la clave y comprobó su ausencia. El control de rol rechazaba cuentas distintas del propietario antes de tocar R2. No se usaron datos de clientes ni archivos de otros Sites.

| Versión | Evidencia |
| --- | --- |
| QA instalación v7 temporal | Commit Site `b6f98e4f5379d1e08651a727cd01dce261f8b345`, árbol `8701c688a7368888d81863241c51d3b8e09dd2da`, archivo `sha256:772e313f6ba6535501bf9254c1cffc8ead662ad23309f57bbdfb60c5f216608f`; despliegue `appgdep_6b2445ddd7bc8191ba5e713d0ef115b5` **succeeded** a las 20:28:19 UTC. TypeScript, lint dirigido y build Vinext pasaron. |
| Navegador propietario | La navegación autenticada de Chrome a `/api/storage-self-check` devolvió `{"r2":"ok","cleanup":"ok"}`. La página del Site se restauró después de la lectura. Un intento previo en el navegador integrado produjo una página de error del cliente; se usó la sesión Chrome alojada para obtener el resultado verificable. |
| QA instalación v8 restaurada | Se restituyó desde `09_SPRINT_6_APP_PLAN_ESTRATEGICO` la ruta que devuelve 404 fuera de desarrollo. Commit Site `ba32354e0311825edec8cc3cbba17d2e927795bb`, árbol `955aaec3943e5abef6300caa848e9505fb99806b`, archivo `sha256:818c4033cc6a3830cd70b6b1e1ca31c44138b98dcbb5525032e743e621cbec3d`; despliegue `appgdep_6b244659294c8191a9a785bbc99f0af2` **succeeded** a las 20:30:24 UTC. |

Después de v8, el Site conservó acceso `custom` rev1 sin visitantes externos. Las carpetas de código `app`, `components`, `lib`, `drizzle`, `public` y `scripts` de la instalación se compararon por SHA-256 de cada archivo con la fuente principal: cero faltantes, extras o diferencias. D1 conservó la organización `50691ee8-3643-405f-9084-09e4adc379e4`, los eventos `16246805-1498-4ce9-ba73-d2e45ac8ac3b` y `a53b0f35-1c99-4b28-9e12-37cc53917e6b`, y cero `export_documents`. Logs Worker consultados: cero errores recientes. El Site comercial seguía en v38.

**Alcance del resultado:** la vinculación R2 de la instalación nueva funcionó para escribir, leer y limpiar un objeto sintético. Un PDF de corte elegible en esa instancia, su archivo histórico, permiso de descarga y consumo de IA siguen **[FALTA]**. La prueba técnica no sustituye decisiones nominales ni la verificación de los dos informes.
