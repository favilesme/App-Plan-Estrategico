# Sprint 10 · Nombres de procedencia de misión y visión · QA v42/v21

**Fecha:** 19-12-2026, 14:36 UTC. **Alcance:** se distinguieron los nombres visibles y accesibles de los selectores de procedencia de los dos enunciados. No cambian sus opciones, versiones, contenido ni reglas de aprobación.

## Fuente y despliegues

- Fuente principal: commit de código `80ea8cd97b47720cf2609e4aaf29008424a05404`, árbol `7904c659ddac861eee55e0205f15bf644316bc41`; GitHub público `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`.
- QA decisiones: commit `cfec1be17c017812eb540da968a056563060e79f`, árbol `f8f3838770c431826179d325b0a0af9f16a4315b`, paquete `sha256:1534e3c4f0789233caf45d361aebfd761abb5865b2a175b7e4f4ddff465ced09`, v42, despliegue `appgdep_6b269666e38881918af42bfefcd06ff3` **succeeded**.
- QA instalación: commit `68b879bc11e2b74c17ef334959f446a428481018`, árbol `1b34123b8ae22847454737f2cd5fb9d48384cf49`, paquete `sha256:b14fbf8ff7783fd9512917041da607dccae83aa2e23635e50e0d2dffe2bec2ab`, v21, despliegue `appgdep_6b26966cf6d081918dcda5320d1ea3c1` **succeeded**.
- Los tres archivos `app/organizacion/filosofia/page.tsx` tienen SHA-256 `358349dadcfe2dc5829f60acaaaa9eafa13e7961a33d0ac3eaf24b9ea2a22362`.
- Un cotejo posterior de los **245 archivos** de `app`, `components`, `lib`, `drizzle`, `public`, `scripts` y `tests` encontró los mismos caminos y bytes en la fuente principal y en cada checkout QA: cero faltantes, extras o diferencias. Los manifiestos de Site permanecen propios de cada instancia.

## Comprobaciones

TypeScript y ESLint dirigido pasaron en la fuente principal; el build Vinext terminó en ambos checkouts QA. En la UI alojada de ambos Sites se leyeron los dos nombres `Procedencia del borrador de misión` y `Procedencia del borrador de visión`. En QA decisiones seguían visibles las aprobaciones previas de misión y visión. Tras los despliegues, Sites confirmó acceso `custom` rev1 y tres visitantes externos en cada QA. La D1 del QA nuevo conservó misión y visión v2 con `ai_assisted_draft`, cero aprobaciones y el calendario anterior con `[FALTA]`; no se escribió ningún registro.

## Límite

La lectura del árbol alojado confirma los nombres de estos dos controles. No sustituye una prueba completa con lector de pantalla, navegación por teclado de todas las vistas ni validación PDF/UA. El Site comercial continúa fuera de esta publicación.
