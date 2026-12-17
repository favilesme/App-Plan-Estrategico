# Sprint 10 · Enlaces «Editar» de valores y diagnóstico

**Estado:** corrección en fuente candidata, pendiente de compilación y despliegue en QA. No cambia datos, accesos ni el Site comercial.

En la revisión estática del 17-12-2026 se detectaron enlaces repetidos con el mismo nombre accesible «Editar» en las tarjetas de valores y antecedentes. El commit `6bf7f59e778dca5827053374827cd2be14312464` añade `aria-label` con el nombre del valor o el comienzo del antecedente. El texto visual permanece «Editar».

**Comprobaciones ejecutadas:** `tsc --noEmit` y ESLint dirigido a las dos páginas terminaron con código 0; `git diff --check` pasó. La compilación local con el Node incluido en ChatGPT falló al cargar el binario nativo `@rolldown/binding-darwin-arm64` por incompatibilidad de firmas de equipo de macOS (`ERR_DLOPEN_FAILED`). Esto no demuestra un defecto del código, pero tampoco permite declarar build exitoso. No se desplegó esta corrección; QA decisiones sigue en v32 y QA instalación en v11 al momento de esta acta.

**Pendiente:** compilar con un entorno compatible, desplegar solo en los Sites QA autorizados y comprobar los nombres en el árbol de accesibilidad alojado con varias tarjetas reales. La accesibilidad integral sigue abierta.
