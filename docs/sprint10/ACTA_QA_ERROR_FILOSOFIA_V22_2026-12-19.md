# Sprint 10 · Error de formulario de Filosofía · QA instalación v22

**Fecha:** 19-12-2026, alrededor de 14:59 UTC. **Site:** `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v22, sesión propietaria. Solo datos `[SIMULADO PARA PRUEBA]`. No se guardó un enunciado ni se emitió aprobación.

## Ensayo alojado

En [Filosofía](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/organizacion/filosofia), el borrador de misión v3 estaba presente. El campo «Texto propuesto de misión» tenía `required`, `minlength=20` y `maxlength=3000`; el selector de procedencia también era obligatorio. Se vació **solo el valor local del formulario** y se pulsó «Guardar borrador de misión». El navegador bloqueó el envío, enfocó `mission-statement`, marcó el campo como inválido y mostró «Please fill out this field.» en el perfil usado. La URL no cambió. Después se recargó la página: reapareció el texto sintético original y la versión siguió en **v3**. D1 de esta instalación continuaba con cero aprobaciones antes del ensayo.

**Resultado:** validación de vacío y retorno de foco comprobados en esta pantalla y sesión. El mensaje nativo apareció en inglés en una interfaz española: observación UX pendiente de corregir o aceptar con criterio explícito. Esta prueba no cubre `minlength`, errores del servidor, lector de pantalla, otras preguntas, roles ni formularios posteriores.
