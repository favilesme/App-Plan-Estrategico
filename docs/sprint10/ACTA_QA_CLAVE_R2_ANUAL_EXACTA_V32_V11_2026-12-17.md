# Sprint 10 · Clave R2 exacta para descarga anual

**Fecha:** 17-12-2026, 23:41 UTC. **Fuente:** `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, commit `856e53dd2edc3c83d2ae8b32c67171d0db312f73`, árbol `114ebe2bd30d0b45425105fdfc8837216d710924`, rama pública `codex/sprint10-qa-entrega`. Solo se modificó QA; el Site comercial permaneció v38.

## Hallazgo y corrección

La descarga de planificación y trimestre exigía que `r2_key` coincidiera con la ruta completa del documento. La descarga anual verificaba únicamente el prefijo `reports/<organización>/<ciclo>/annual/`. Se añadió `annualObjectKeyMatches` y la ruta `GET /api/sprint10/annual/[id]` ahora exige exactamente `reports/<organización>/<ciclo>/annual/<inicio>/<id>.pdf` antes de leer R2. Se conservan las verificaciones de organización, ciclo, snapshot, auditoría, tamaño y SHA-256 de bytes. Esta corrección endurece la vinculación del archivo a su registro; no se afirma que la comprobación anterior permitiera una descarga entre organizaciones.

La prueba dirigida acepta la clave correcta y rechaza otro ID, otro inicio y un sufijo añadido. **7/7** pruebas anuales, TypeScript, ESLint dirigido y build de cinco fases pasaron. Ambos checkouts QA se compilaron y empaquetaron. Los **211 archivos** de código bajo `app`, `components`, `lib`, `drizzle`, `public` y `scripts` coinciden por SHA-256 entre fuente principal y ambos QA.

| Entorno | Versión, fuente y árbol | Despliegue |
| --- | --- | --- |
| QA decisiones | v32; `55e941572d711232d726f8301a8b9a12374ad5b7`; árbol `b25412b64395f2ec4a67589b71da25e33dc0412f` | `appgdep_6b24731477b48191a782186e9954cc8d`, succeeded a las 23:41:13 UTC; acceso `custom` rev1, tres visitantes externos. |
| QA instalación | v11; `4e9e6a1353f19d4e208945a588d78720feb01ea3`; árbol `309f614a3ed9c7d596c544447bc42e7aaf0ff7ce` | `appgdep_6b24731afce481918b466757d5bebe54`, succeeded a las 23:41:20 UTC; acceso `custom` rev1, tres visitantes externos. |
| Comercial | v38, fuente anterior a Sprint 10 | Sin cambio ni ampliación de acceso. |

Los Worker logs recientes de ambos QA no mostraron errores. D1 de QA decisiones conserva cuatro PDF de planificación y ningún anual; D1 de QA instalación no contiene PDF emitidos. Por ello **la descarga anual alojada con un corte elegible sigue `[FALTA]`**. No se usaron datos reales ni se copiaron registros entre Sites.
