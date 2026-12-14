# Sprint 10 · Antecedente verificable de propuesta IA en Site comercial

**Consulta:** 13 de diciembre de 2026, America/Guayaquil. **Propósito:** delimitar la aclaración de Francisco sobre una prueba de propuesta IA realizada previamente en el Site comercial. La consulta de esa evidencia fue **solo de lectura**: no llamó a OpenAI, no consumió IA ni escribió en D1. La posterior corrección de accesibilidad y su despliegue **solo en QA** se registran por separado en el acta v6 enlazada abajo.

## Evidencia observada

| Fuente | Resultado |
| --- | --- |
| Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | Activo, acceso `custom`, versión vigente **v38**. La versión v38 apunta al commit `28f81a91a36c90667b6b597e041037b54f46fb26` y su despliegue está `succeeded`. **Esta es la versión vigente al consultar, no una atribución de los eventos antiguos a v38.** |
| D1 comercial, `foda_cross_scores` | Diez cruces de una matriz del piloto tienen `suggested_score` y `suggested_rationale` registrados; los diez también tienen `final_score`. La diferencia entre varias propuestas y notas finales confirma que se almacenaron como campos distintos. No se transcriben contenidos del piloto a este registro. |
| D1 comercial, `audit_events` | Diez eventos `foda.ai_suggestion_created` del 14 de octubre de 2026 para esa matriz, atribuidos a `favilesme@gmail.com`. Cada payload identifica `model=gpt-4.1-mini`, `provisional=true`, cuadrante, puntuación propuesta, fundamento e IDs de evidencia. Los eventos respaldan que el flujo de sugerencia IA se ejerció en el Site comercial. |
| Configuración comercial | `OPENAI_API_KEY` figura como **secreto configurado**; el lector no mostró su valor. La revisión de configuración es 2, fechada el 14 de octubre de 2026. Esto acredita presencia de la variable, no consumo monetario ni saldo. |
| Fuente comercial y QA al momento de esta comparación | `app/foda-matrix-actions.ts` y `components/foda-matrix-page.tsx` tenían los mismos SHA-256 en la fuente comercial `10`, la fuente principal `09` y la fuente Site QA `16` **antes de la corrección de accesibilidad QA v6**. La acción llama a Responses API y conserva el resultado como propuesta provisional separada de la decisión del equipo. El Site QA de decisiones estaba en **v5**, despliegue `succeeded`, con matriz borrador vinculada a FODA base v2. La corrección QA v6 solo añadió nombres accesibles en `components/foda-matrix-page.tsx`; no alteró la acción IA. Ver [acta de accesibilidad de matriz v6](ACTA_QA_ACCESIBILIDAD_MATRIZ_V6_2026-12-13.md). |
| Configuración QA actual | La lista de variables del Site QA contiene `SITE_OWNER_EMAIL` y **no** `OPENAI_API_KEY`. La pantalla muestra `Preparar propuesta con IA` deshabilitado. Su D1 no contiene cruces puntuados ni propuestas IA para la matriz nueva. |

## Dictamen limitado

**Resultado: antecedente funcional verificado:** la generación y persistencia de propuestas IA para cruces FODA **se demostraron en el Site comercial del piloto**, con separación de propuesta y nota final. La coincidencia del código relevante permite reutilizar este antecedente al revisar la implementación de Sprint 10; no obliga a repetir una llamada comercial para probar que la capacidad existe. Este resultado no constituye aprobación de la matriz QA ni del Sprint 10.

**Pendiente en el Site QA actual:** ejecutar la propuesta en esta instancia y comprobar permisos, manejo de error, persistencia, sugerencia frente a nota final y auditoría con la matriz FODA v2. El antecedente comercial no supera la ausencia actual de clave en QA v6. **Pendiente para la salida Sprint 10:** que el propietario independiente cree su instancia, habilite su propio acceso a IA y compruebe uso y coste en su cuenta, tal como se aplazó. No se conoce ni se atribuye aquí un importe de la prueba comercial.

El informe de [cierre FODA v2 y matriz QA](ACTA_CIERRE_FODA_V2_Y_MATRIZ_QA_2026-12-13.md) mantiene su estado sin puntajes. No se publica Sprint 10 en el Site comercial ni se alteran aprobaciones anteriores. Sprint 10 sigue abierto.
