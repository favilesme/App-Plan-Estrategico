# Sprint 10 · Etiquetas del formulario de revisión de acciones

**Comprobación:** 17-12-2026, 20:36 UTC. **Ámbito:** fuente principal, QA decisiones y QA instalación. Datos alojados `[SIMULADO PARA PRUEBA]`. No se publicó en el Site comercial ni se cambiaron permisos.

## Defecto y corrección

En `components/strategic-actions-page.tsx`, la decisión y el fundamento de la revisión metodológica del consultor eran un `<select>` y un `<textarea>` sin etiqueta asociada. Se colocó cada control dentro de un `<label>` visible que nombra su función. No se modificaron el `name`, las opciones, las reglas de validación, la acción de envío ni la autorización.

La fuente principal quedó en el commit `7cebec4e5313446fc2997c32128651f99b5082ec`, árbol `e51a55d32402495922a5f198dceb6f009b1b6d4d`. `git diff --check`, TypeScript, lint dirigido y build Vinext pasaron. Este cambio de marcado no necesita una prueba que replique la implementación; la validación con lector de pantalla sigue pendiente.

| Site QA | Versión y despliegue |
| --- | --- |
| Instalación nueva, solo propietario | v9, commit Site `f3b66ebf2ca48a04be6b38bfa2ee296aceb9fa8a`, árbol `53917c6906733fe9336eb5f8d5751ae8944c64b1`, archivo local SHA-256 `4e2008134ea05a70746e5a769687dc7e1898e660da35b5478272a746153af740`; despliegue `appgdep_6b2447701a4c81918920d53e5b4866ab` **succeeded** a las 20:35:02 UTC. |
| Decisiones, audiencia QA anterior | v30, commit Site `18ad56b34786fd0b163352506f96a001fa59c619`, árbol `4d2b6e5c3dc891e0c476441c97b14fb306b582fd`, archivo local SHA-256 `4b690e64e4859f18d1efd1cc6d6a3359c3f16789928073c5e88db324f1c6057c`; despliegue `appgdep_6b2447a54a848191bc4b99b8bb0b9413` **succeeded** a las 20:35:57 UTC. |

Tras ambos despliegues, los 211 archivos de `app`, `components`, `lib`, `drizzle`, `public` y `scripts` coincidieron por SHA-256 con la fuente principal. El Site comercial permaneció en v38, `custom` rev8 y cinco visitantes. QA decisiones permaneció `custom` rev1 y tres visitantes; QA instalación permaneció `custom` rev1 y cero visitantes. Ambas D1 conservaron 46 tablas: QA decisiones conservó una organización y cuatro documentos archivados; QA instalación conservó una organización y cero documentos archivados. Los logs Worker de los últimos 15 minutos no mostraron errores en ninguno de los dos QA.

**Límite:** el formulario de revisión del consultor ya no está abierto en el ciclo aprobado de QA decisiones y aún no se llegó a esa etapa en la instalación nueva. Se comprobó el marcado, su compilación y su despliegue, no la interacción alojada del control con lector de pantalla. La accesibilidad integral continúa **[FALTA]**.
