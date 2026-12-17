# Sprint 10 · Enlaces «Editar» de valores y diagnóstico

**Estado:** corrección compilada, desplegada y comprobada en los dos Sites QA autorizados. No cambia datos, accesos ni el Site comercial.

En la revisión estática del 17-12-2026 se detectaron enlaces repetidos con el mismo nombre accesible «Editar» en las tarjetas de valores y antecedentes. El commit `6bf7f59e778dca5827053374827cd2be14312464` añade `aria-label` con el nombre del valor o el comienzo del antecedente. El texto visual permanece «Editar».

**Comprobaciones ejecutadas:** `tsc --noEmit` y ESLint dirigido a las dos páginas terminaron con código 0; `git diff --check` pasó. La primera compilación local con el Node incluido en ChatGPT falló al cargar el binario nativo `@rolldown/binding-darwin-arm64` por incompatibilidad de firmas de equipo de macOS (`ERR_DLOPEN_FAILED`). Se descargó Node v24.24.0 de `nodejs.org` en `.sites-runtime/toolchain` —directorio local ignorado por Git— y con ese ejecutable aislado el build Vinext terminó con código 0, 610/290/674/2120/292 módulos en sus cinco fases. TypeScript, ESLint y build pasaron también en ambas fuentes QA. Los 211 archivos de código de cada fuente QA coinciden por SHA-256 con la fuente principal.

| Site QA | Versión, fuente y árbol | Despliegue |
| --- | --- | --- |
| Decisiones | v33, `cd1f22e082a96535a151a1e15016aa0c2713ea6e`, `98f062e06583b1dffa928bce65922f6f9ba0f9b9` | `appgdep_6b2476a366ac8191866d203502d63d6e`, `succeeded` el 17-12-2026 a las 23:56:24 UTC |
| Instalación nueva | v12, `be5812d1f81ec32fcf783f9e55f106340b5363fd`, `fe0d9729f3c3ba22f24f0cd3bfa7d17de85b72a1` | `appgdep_6b24769d597c8191a3bcbc16e0586b91`, `succeeded` el 17-12-2026 a las 23:56:18 UTC |

Tras el despliegue, D1 de la instalación conservó las diez `philosophy_answers`, `mission_what` v2 y cero enunciados guardados; el acceso siguió `custom` rev1 con tres visitantes. El Site comercial seguía en v38.

**Prueba alojada de nombres:** en Chrome, la vista Filosofía del QA decisiones mostró tres enlaces distinguibles: «Editar valor [SIMULADO PARA PRUEBA] Aprendizaje práctico», «Editar valor [SIMULADO PARA PRUEBA] Respeto del tiempo y la privacidad» y «Editar valor [SIMULADO PARA PRUEBA] Claridad y trazabilidad». Diagnóstico mostró tres enlaces «Editar antecedente: …» con inicios de texto distintos. La prueba leyó el árbol de accesibilidad, sin cambiar datos. No se probó aún un lector de pantalla real.

**Pendiente:** la accesibilidad integral, incluido lector de pantalla y PDF accesible, sigue abierta.
