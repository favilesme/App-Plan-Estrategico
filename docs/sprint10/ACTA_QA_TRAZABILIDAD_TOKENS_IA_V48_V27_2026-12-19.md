# Sprint 10 · Trazabilidad de tokens de IA en QA

**Corte:** 19-12-2026, 16:14 UTC. **Estado:** corrección desplegada en QA; solicitud real en la instalación nueva pendiente.

## Cambio y alcance

Las propuestas FO/DA y MDEP guardaban modelo y autor en `audit_events`, pero omitían el uso de tokens devuelto por la API. La fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega` de `favilesme/App-Plan-Estrategico`, incorporó `lib/ai-usage.mts` en el commit `0cbebf4` para validar y registrar `inputTokens`, `outputTokens` y `totalTokens` en los eventos de **propuestas válidas**. El valor queda `null` si la API no entrega un conteo completo y coherente. No se calcula un coste ni se guardan secretos. Las propuestas continúan siendo borradores sujetos a decisión humana. La API documenta estos campos en [Responses](https://developers.openai.com/api/reference/cli/resources/responses/methods/create); el cargo final debe cotejarse en el panel del propietario.

## Evidencia

| Comprobación | Resultado |
| --- | --- |
| Prueba de conteos completos, ausentes, contradictorios y tipos inválidos | `tests/ai-usage.test.mjs`: 1/1 |
| Regresión Node de la fuente principal | 97/97, 0 fallidas |
| Tipos, ESLint y build de la fuente principal | Pasaron |
| Tipos, prueba puntual y build de QA decisiones e instalación | Pasaron en ambos checkouts |
| QA decisiones | v48, SHA `f2ade67d13512753dc9a518d29021a01ca5e6828`, despliegue `appgdep_6b26ad20e438819199bf8fd13dd23e6d` `succeeded` a las 16:13:25 UTC; acceso `custom` rev1, cuatro PDF archivados permanecen en D1, secreto IA presente y valor oculto |
| QA instalación nueva | v27, SHA `38ccf1c0709e6600c90ca4a6035ebd47d31472cf`, despliegue `appgdep_6b26ad1a6cd48191a72db0904b04ad48` `succeeded` a las 16:13:19 UTC; acceso `custom` rev1, dos aprobaciones de misión/visión y cero PDF permanecen en D1; secreto IA ausente |
| Logs posteriores al despliegue | Cero eventos de error en la ventana consultada de cinco minutos de ambos Workers; no equivale a una prueba funcional de IA |
| Lectura de árbol accesible alojado, QA decisiones v48 | En `/modulos/exportaciones`, la sesión propietaria mostró enlace «Saltar al contenido principal», encabezado principal «Elegibilidad y fuentes del ciclo», tres secciones con encabezados, campos «Fundamento de la dirección», «Trimestre» y «Año calendario» con nombres accesibles, botones de revisión/emisión y cuatro enlaces de descarga que identifican fuente y documento. Es inspección estática de un estado; no prueba lector de pantalla, teclado completo ni otros roles. |

## Límites de la prueba

No se ejecutó una llamada real en la nueva instalación porque `OPENAI_API_KEY` no está configurada allí. El nuevo campo solo permite atribuir tokens a propuestas **válidas guardadas** en la D1 de esa instancia. Las respuestas inválidas o solicitudes fallidas no generan este evento; por eso no constituye contabilidad exhaustiva. Siguen pendientes el límite de consumo, la verificación del cargo por el propietario y el ensayo de instrucciones maliciosas sobre datos sintéticos. El Site comercial y sus accesos no se modificaron. **Sprint 10: NO-GO.**
