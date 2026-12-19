# Sprint 10 · Procedencia de propuestas en Filosofía · QA v34/v13

**Fecha de comprobación:** 19-12-2026 UTC. **Ámbito:** fuente principal y los dos Sites QA autorizados. La audiencia, las D1 aisladas y el Site comercial se conservaron.

## Hallazgo y corrección

La cabecera de Filosofía decía que no había contenido generado por IA en esta fase del piloto. En el ensayo existen borradores sintéticos preparados con apoyo de IA para posterior acuerdo humano. Se sustituyó esa frase por una explicación precisa: el equipo registra respuestas acordadas, cada enunciado queda como borrador hasta la revisión del consultor, los textos preparados con apoyo de IA requieren revisión y decisión humana, y la pantalla no genera contenido automáticamente. Se modificó solo el texto de la cabecera en `app/organizacion/filosofia/page.tsx`; no cambió el guardado, los roles ni la política de aprobación.

Fuente principal: commit `589c89f59145da332f4292df27c77357ad284055`, árbol `68b300893900a09d9dbbcb326016d7d30acc4a6a`, rama `codex/sprint10-qa-entrega` publicada en GitHub. Los **211 archivos de código** en `app`, `components`, `lib`, `drizzle`, `public` y `scripts` de ambos QA se cotejaron por SHA-256 con la fuente principal, sin diferencias ni extras.

| Site QA | Versión y fuente | Árbol | Despliegue |
| --- | --- | --- | --- |
| Instalación nueva | v13, `c3b7d0eade42e14724602e1a418ca90245ad9f85` | `5e6208eafead3d2bdbc5ffaa00894ac92fec72d0` | `appgdep_6b26853ecdc08191ac3aa0978f649440`, `succeeded` |
| Decisiones | v34, `9079ed6115615156f3ea06bc08bf2b86667e8d92` | `0a248888184ba0bfa3ff9b8413ef557edcd6f329` | `appgdep_6b26854534f48191a81d403e1ca06ef7`, `succeeded` |

Los archivos de despliegue fueron archivados desde esos commits. Hashes de archivo informados por Sites: instalación `sha256:0725c7322e50dea37fca8c3a8ff0ac4c7fdb69eb46d4b4cee6233074d960ecc1`; decisiones `sha256:ad695d04eb0748d1f23e3253f64bf048146a303e1b13061452cdfb4a7c15e1e8`.

## Verificaciones

- TypeScript, ESLint dirigido y build Vinext pasaron en la fuente principal y ambos QA con Node v24.24.0 aislado. `git diff --check` pasó. No se añadieron pruebas que repitan una edición de texto.
- La vista alojada de Filosofía del QA de instalación mostró la frase corregida y conservó las diez respuestas. D1 confirmó las diez respuestas, seis factores FODA v1 y cero filas en `philosophy_statements` y `approvals` tras el despliegue. Los borradores de misión y visión aún requieren acuerdo y guardado nominal.
- Ambos QA siguieron activos con acceso `custom` rev1 y tres visitantes externos; el Site comercial permaneció activo en v38, acceso `custom` rev8 y cinco visitantes. No se desplegó Sprint 10 allí.

**Límite:** el texto aclara el proceso en pantalla; no crea un campo de procedencia IA para cada enunciado. La adopción o rechazo de los borradores y las revisiones deben quedar en el flujo nominal y su auditoría. El cumplimiento integral de accesibilidad permanece pendiente.
