# Sprint 10 · falta salida negativa en decisión final de dirección

**Fecha:** 14 de diciembre de 2026, America/Guayaquil. **Ámbito:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, versión alojada v11. Caso `[SIMULADO PARA PRUEBA]`. Este documento describe una observación de QA y una corrección local; no certifica un nuevo despliegue.

## Observación

Francisco mostró una captura de la vista de dirección después de la revisión favorable de objetivos por el consultor. El formulario solo ofrece **«Aprobar objetivos y cerrar esta etapa»**. La lectura del componente `ReviewPanel` y de `approveStage` confirma que la versión alojada no registra una decisión final negativa. Si dirección discrepa, puede abstenerse de aprobar, pero no dejar un rechazo o solicitud de cambios trazable en esta etapa. Tampoco puede editar entonces los borradores, porque la revisión favorable del consultor bloquea la edición.

La revisión del consultor es metodológica. Una decisión negativa de dirección debe referirse a **los objetivos revisados**, sin borrar ni cambiar retrospectivamente el dictamen del consultor. El texto que se vea escrito en el campo de dirección, sin enviar, no es una decisión guardada.

## Corrección preparada localmente

- El formulario de decisión final ofrece **«Aprobar»** y **«No aprobar y solicitar cambios»**, ambos con fundamento obligatorio. La opción negativa se aplica también a iniciativas, que utilizan la misma puerta.
- La solicitud queda en `approvals` bajo el gate final, enlazada a la revisión del consultor y a los tokens exactos de versión, con evento en `audit_events`. Conserva los borradores sin aprobar y muestra el fundamento de dirección.
- Tras la solicitud se habilita la edición. Al guardar una versión nueva, la participación del equipo y la revisión del consultor anteriores dejan de ser vigentes para ese nuevo conjunto. La decisión negativa no puede enviarse dos veces sobre el mismo conjunto, ni sustituirse por una aprobación concurrente.
- No se modifica el esquema D1, las decisiones anteriores ni los accesos. La corrección no se ha desplegado en el Site comercial.

**Validación local:** 14 pruebas de reglas Sprint 6/Sprint 10 aprobadas, incluida una sobre vigencia de la decisión negativa por versión; cuatro archivos TypeScript/TSX modificados pasaron comprobación de sintaxis; `git diff --check` sin errores. La compilación completa y la verificación alojada de la nueva opción siguen **[FALTA]**. El build local no pudo cargar el módulo nativo `rolldown` por incompatibilidad de firma entre el proceso Node y el archivo nativo disponible; el helper de Sites tampoco pudo iniciar su gestor de paquetes. No se desactivaron controles del sistema ni se publicó un archivo sin compilar.

**Estado:** código candidato en `09_SPRINT_6_APP_PLAN_ESTRATEGICO` y espejo QA `16_SPRINT_10_QA_DECISIONES`, ambos locales. El Site QA continúa v11 con el defecto observado. Dirección no debe pulsar «Aprobar» si discrepa; podrá registrar «No aprobar y solicitar cambios» después de que una versión QA compilada y ensayada esté publicada. Rechazo definitivo del conjunto sin propuesta de corrección es una decisión de producto distinta y permanece **[FALTA]** si se necesita.
