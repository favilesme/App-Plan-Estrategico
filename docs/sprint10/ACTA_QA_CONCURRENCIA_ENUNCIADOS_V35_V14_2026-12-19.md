# Sprint 10 · Concurrencia de enunciados · QA v35/v14

**Fecha:** 19-12-2026 UTC. **Ámbito:** fuente principal y dos Sites QA autorizados. Los datos del ensayo son `[SIMULADO PARA PRUEBA]`.

## Hallazgo y corrección

`savePhilosophyStatement` guardaba misión o visión mediante un `UPSERT` sin comprobar la versión vista por quien editaba. Dos pestañas podían sobrescribir un borrador y atribuir la versión final a la última escritura. Ahora el formulario envía `expected_version`; la escritura D1 compara esa versión y las versiones de todas las respuestas que sustentan el enunciado dentro de una instrucción condicional. La auditoría se agrega solo cuando la escritura cambia una fila. Un formulario obsoleto muestra el aviso de conflicto y exige revisar la versión actual. No se modificaron las aprobaciones existentes.

Fuente principal publicada en GitHub: commit `08414b886275ad1c233fdad79456ec6aab9fd44c`, árbol `457b313fe737398310f9ad5142d41ce0a8b03913`, rama `codex/sprint10-qa-entrega`. Los **212 archivos de código** bajo `app`, `components`, `lib`, `drizzle`, `public` y `scripts` de cada fuente QA coincidieron por SHA-256 con la fuente principal, sin diferencias ni extras.

| Site QA | Versión y commit fuente | Árbol | Archivo de despliegue | Despliegue |
| --- | --- | --- | --- | --- |
| Instalación nueva | v14, `a13eec6a767cdd9478ce96e8da274b4b5ba7a9b1` | `68bdb028a9795be36cae6f78c4104ce2cfe0bb9a` | `sha256:7047132035697d9c762c95efa08507b4dc9d5da7968a6eb80e1bfd8a9b4dbb79` | `appgdep_6b2686cb0fd08191a164278efe8f3511`, `succeeded` 19-12-2026 13:29:51 UTC |
| Decisiones | v35, `0ab4a4737cf6405aa5b142336088e156cb299cde` | `5137523e6c9348c5e1d3f6aedbd8a320540553a0` | `sha256:efa809ddea3e245335994cb333a34d96c9114c13a76e0e959099bb57e6accca5` | `appgdep_6b2686d10b0881919ce7889087c817c3`, `succeeded` 19-12-2026 13:29:57 UTC |

## Pruebas y estado alojado

- La prueba Miniflare `tests/sprint10_statement_concurrency.test.mjs` cubrió falta de una respuesta, dos altas simultáneas, dos ediciones simultáneas y respuesta de apoyo modificada. En cada conflicto quedó una sola versión autora y un solo evento de auditoría. La prueba dirigida y las dos pruebas existentes de D1 batch pasaron **3/3** en la fuente principal. TypeScript, ESLint dirigido y build Vinext habían pasado en las tres fuentes antes del despliegue. `git diff --check` pasó.
- La vista alojada del QA nuevo cargó 10/10 respuestas, misión y visión todavía como borradores vacíos y los dos formularios con `expected_version`. El navegador ocultó el valor de esos campos en su inspección, por lo que el valor `0` se comprobó en código y por la ausencia de filas D1, no mediante lectura del DOM alojado.
- D1 del QA nuevo conservó diez respuestas, tres antecedentes diagnósticos y seis factores FODA; `philosophy_statements`, `approvals`, `planning_baselines` y `export_documents` tenían cero filas. El conjunto FODA seguía `draft`, revisión 6, sin votos. Ambos QA mantenían acceso `custom` rev1 y tres visitantes externos. El Site comercial seguía en v38, acceso `custom` rev8, cinco visitantes y sin despliegue Sprint 10.

**Límite:** la carrera de dos sesiones nominales contra el Site alojado sigue `[FALTA]`. El ensayo local verifica la condición atómica D1 y su auditoría; la lectura del formulario alojado verifica que se publicó el control. No se guardó ningún enunciado ni se simuló una decisión de líder, consultor o dirección para probarlo.
