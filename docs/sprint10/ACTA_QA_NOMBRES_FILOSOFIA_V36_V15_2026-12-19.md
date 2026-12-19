# Sprint 10 · Nombres accesibles de Filosofía · QA v36/v15

**Fecha:** 19-12-2026 UTC. **Ámbito:** Filosofía en la fuente principal y ambos Sites QA privados.

## Hallazgo y corrección

El árbol de accesibilidad alojado mostraba un indicador de progreso sin nombre, dos campos llamados «Texto propuesto» y dos botones llamados «Guardar borrador». El formulario del consultor también usaba nombres repetidos para misión y visión. Se añadió el nombre «Respuestas de filosofía completadas» al indicador y se distinguieron por misión o visión las etiquetas, los botones de guardado y los controles de revisión consultiva. No cambió ninguna regla de autorización, dato o aprobación.

Fuente principal publicada en GitHub: commit de código `6890cd64ddb0b1b2e4cc6fe8edee765e21bf1130`, árbol `52e627992c50a9b09c60e990316f4e7be6033a70`. Los **212 archivos de código** de cada fuente QA coincidieron por SHA-256 con la fuente principal.

| Site QA | Versión, fuente y árbol | Archivo de despliegue | Despliegue |
| --- | --- | --- | --- |
| Instalación nueva | v15, `3a901f5ece15d531d25532d66fba02d850509b6e`, árbol `a898e9260876940f0b8e5b664442511e04e67d2e` | `sha256:0a1a2c9dbd254a5cc4e03fa4164690ad509f8f48fa7af2717663728aa3ed4069` | `appgdep_6b268845a3048191ae1b5b8a6e13d65f`, `succeeded` 19-12-2026 13:36:10 UTC |
| Decisiones | v36, `2f4d136febc4ff58fe52362ae8c9b760cc7014dd`, árbol `42657b03c12d11f3b08b666b537199ac3433e3f1` | `sha256:ff6090a9aec311ba5d9fc46a2f457fb3ff46f73d6a2222749b3569b22b1bb66c` | `appgdep_6b26884b68e88191a8e5d1e57401d9bd`, `succeeded` 19-12-2026 13:36:16 UTC |

## Evidencia y límite

- TypeScript, ESLint dirigido, build Vinext y `git diff --check` pasaron en la fuente principal y los dos checkouts QA. La edición fue de nombres visibles/accesibles, sin nueva lógica de negocio.
- En la vista alojada del QA nuevo, el árbol de accesibilidad mostró `progress indicator Description: Respuestas de filosofía completadas, Value: 100`, «Texto propuesto de misión», «Guardar borrador de misión», «Texto propuesto de visión» y «Guardar borrador de visión». Las etiquetas del consultor quedaron comprobadas por código y compilación, pues aún no hay enunciados que habiliten ese formulario en el QA nuevo.
- Tras desplegar, D1 del QA nuevo mantuvo diez respuestas y seis factores FODA; cero enunciados y aprobaciones. Ambos QA siguieron `active`, acceso `custom` rev1, tres visitantes externos. El Site comercial permaneció `active`, v38, acceso `custom` rev8, cinco visitantes.

**[FALTA]** prueba con lector de pantalla, navegación completa por teclado y revisión de todas las vistas y roles. Esta acta acredita solo los controles citados.
