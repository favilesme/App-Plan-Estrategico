# Sprint 10 · Accesibilidad de la matriz FODA en QA v6

**Fecha:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, caso `[SIMULADO PARA PRUEBA]`. **Alcance:** nombres accesibles de los campos de la matriz; sin escritura de datos FODA, sin llamada a IA y sin cambio comercial.

## Hallazgo y corrección

En la versión QA v5, la vista alojada `/modulos/foda/matriz` mostró las dos áreas de texto de interpretación FA y DO como `text entry area (settable)` **sin nombre** en el árbol accesible. El DOM de ambas carecía de `label` asociado, `aria-label` y `aria-labelledby`; el mismo placeholder genérico aparecía en las dos. Esto impedía distinguirlas con fiabilidad por el nombre del control.

Se añadieron nombres accesibles específicos a las interpretaciones **FA** y **DO**. Se añadieron también nombres al fundamento de revisión del líder, al selector de decisión, a la revisión del consultor y al motivo de reapertura, controles de la misma pantalla que aparecen en etapas posteriores. El cambio afecta solo a `components/foda-matrix-page.tsx`; no modifica esquema, datos, roles, puntuaciones, validaciones, IA ni aprobaciones.

## Verificación y despliegue QA

| Control | Resultado |
| --- | --- |
| Fuente principal `09` y fuente QA `16` | Mismo SHA-256 de `components/foda-matrix-page.tsx`: `2cb536e0f4b6c5d19dc1f4995428b04e8424bc621a0f7f91cf717e4f21e4a27a`. `git diff --check` y TypeScript dirigido (`tsc --noEmit -p tsconfig.sprint10-check.json`) pasaron. |
| Build de la fuente QA | Pasó las cinco fases de Vinext con Node del entorno de Codex. Un intento previo con Node empaquetado en la app falló por la firma del binding nativo de Rolldown; no fue un error de TypeScript ni del cambio. |
| Identidad y versión QA | Fuente Site QA commit `d438a63402ec52d8a9cf4aa9a34ce43e260f6fe6`, árbol `5cc11252649ab768498cda390a31874be79cead4`. Versión guardada **v6** `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_4be2073453ec819186521383dab7943e`; archivo `sha256:fcd327b6d3de2ad5a718659e1583319c571a0efee6fb98bf53c9a482ec70bc60` (210 archivos, 7 516 160 bytes). |
| Publicación QA | Despliegue `appgdep_6b1f55787e748191b645f513a93ac91b` **succeeded** a `2026-12-14T02:33:33Z`, en `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site`. Acceso `custom` revisión 1, sin ampliación de visitantes. |
| Comprobación alojada | Tras recargar la página, el árbol accesible mostró `Interpretación estratégica FA` e `Interpretación estratégica DO` como nombres separados de los dos campos. La matriz permaneció `Lista FODA v2 · Matriz v1 · En elaboración · Revisión 0`, **0/2 cruces completos** y botón IA deshabilitado. Los otros campos etiquetados aún no están visibles por sus puertas de flujo y quedan pendientes de comprobación alojada al llegar a esas etapas. |

El Site comercial se reconsultó después: continúa en **v38**, acceso `custom`. La corrección v6 no se publicó allí. Este control puntual **no** completa la auditoría de accesibilidad: siguen pendientes teclado, foco, contraste, zoom, lector de pantalla, errores, otros tamaños y roles. Sprint 10 continúa abierto.
