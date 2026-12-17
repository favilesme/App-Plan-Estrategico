# Sprint 10 · Descarga anónima denegada por Sites

**Fecha:** 17-12-2026. **Destino:** QA decisiones v32, PDF de planificación archivado v5 `3c04c606-3af9-4647-a636-b57ea796ad2e`, datos `[SIMULADO PARA PRUEBA]`.

Una solicitud HTTP `GET` externa, sin cookies ni credenciales, a `/api/sprint10/reports/3c04c606-3af9-4647-a636-b57ea796ad2e` recibió **401**. La respuesta fue `text/html; charset=utf-8` con `Cache-Control: no-store`; no se entregó `application/pdf`. La denegación ocurrió en la puerta de acceso de Sites antes de poder evaluar desde esta solicitud los permisos internos de la aplicación.

**Alcance:** prueba alojada de denegación anónima para un documento existente. No demuestra la denegación a líder u observador autenticado, ni el acceso de dirección/consultor, ni la fidelidad de los cortes históricos. Esos casos permanecen `[FALTA]` donde corresponde.
