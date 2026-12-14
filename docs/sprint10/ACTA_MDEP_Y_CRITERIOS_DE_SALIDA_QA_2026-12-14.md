# Acta QA MDEP y criterios de salida · Sprint 10

**Fecha de lectura:** 14 de diciembre de 2026, America/Guayaquil. **Ámbito:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`; datos `[SIMULADO PARA PRUEBA]`. Esta acta distingue operaciones realizadas de aprobaciones humanas pendientes. No certifica cierre de Sprint 10 ni entrega a clientes.

## Revalidación previa

| Componente | Estado observado |
| --- | --- |
| Fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO` | Rama `codex/sprint10-qa-entrega`, HEAD previo a este acta `30e50b49f82faefb8741cd9d327c3ce63ed029c3`, árbol `f0332b4cfde159722a078ffd64900750fcd90d24`; fuente modificada localmente para corregir etiquetas MDEP. |
| Referencia comercial `10_SPRINT_6_SITE_SOURCE` | `main` limpio, HEAD `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. No se modificó. |
| GitHub `favilesme/App-Plan-Estrategico` | Conector GitHub: repositorio **público**, acceso de escritura del propietario, rama principal `main`. La CLI `gh` no conectó con `api.github.com`; el SHA remoto se comprobará al publicar esta acta. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, v38 `appgprj_6abc6d91fa28819199f0ffb91eaa5a00~appgver_67c343be01408191b4078dcab69d698d`, fuente `28f81a91a36c90667b6b597e041037b54f46fb26`, despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` **succeeded**. Acceso `custom`, revisión 8; sin cambios de Sprint 10. D1 comercial `DB` no tiene tablas de línea base ni eventos de cierre. |
| Site QA | Proyecto `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v10 `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_3375892570cc8191a19ae09d9d7048d3`, fuente `bbfa9cc551b3d6a6f550000ea661a5496bda7d90`, despliegue `appgdep_6b1fee96f1808191aa17d5b46ee3c8bc` **succeeded**, configuración de entorno revisión 3. Acceso `custom`: propietario `favilesme@gmail.com` y visitantes nominales `faviles@animapraxis.org`, `mainesmo1946@gmail.com`, `helenitaarevalo235@gmail.com`; revisión de acceso 1. D1 QA `DB` conserva las tablas de línea base y evento de cierre. |

## Ensayo MDEP alojado

Tras la aprobación de las acciones estratégicas revisión 6, se inició en el Site QA la evaluación `mdep_assessments.id=90f6ceb7-7848-4f5e-aba0-9e842b2151be`, vinculada a `action_set_id=7c8b9901-64d2-4098-96bc-8f7e1234f73d`. **Es un borrador de preparación de QA**, no una decisión competitiva ni una aprobación de dirección. El contexto y las fuentes ficticias S1–S4 están en [FICHA_MDEP_QA_2026-12-14.md](FICHA_MDEP_QA_2026-12-14.md). El contexto registrado marca `[FALTA]` la evidencia competitiva real.

La lectura D1 muestra revisión **31**, `status=draft`, **12 afinidades**, **12 criterios generales**, **3 condiciones**, **3 fichas cualitativas** y **0 votos MDEP**. `choice_direction`, `approved_by_user_id` y `approved_at` son nulos. La interfaz mostró afinidades **18,2 / 81,8 / 48,5**, viabilidad **12,5 / 62,5 / 50,0** y cálculo MDEP **15,9 / 74,1 / 49,1** para costes, diferenciación y enfoque, respectivamente; coinciden con las fórmulas y entradas de la ficha. Esto prueba **cálculo**, no validación de mercado.

La condición de costes está **incumplida**, la de enfoque **pendiente** y la de diferenciación **cumplida solo dentro del escenario ficticio S2–S4**. La interfaz descartó costes, bloqueó enfoque aunque tiene puntuación y presentó diferenciación como única opción elegible para deliberar. Esa sugerencia calculada no equivale a elección humana. Faltan los tres votos nominales, revisión metodológica del consultor y decisión/aprobación de dirección; cualquier corrección de la revisión 31 debe preceder a los votos porque los invalidaría.

## Exportación e historial

La ruta QA `/modulos/exportaciones` mostró **15 condiciones pendientes** para el informe de planificación y el aviso explícito **«No genera PDF»**. Se comprobó la cobertura de `2026-Q3`: la primera condición visible fue `[FALTA] Planes aprobados para el trimestre`; la pantalla puede detenerse en esa primera puerta y no demuestra que las demás estén satisfechas. D1 QA: `planning_baselines=0`, `quarterly_followups=0`, `followup_period_events=0`. No se emitió ni descargó un PDF. Persisten pendientes la fidelidad de ambos formatos frente a las fuentes/versiones, autorización de descarga, inmutabilidad y cortes históricos.

## Accesibilidad y pruebas técnicas

En la versión QA v10, el árbol de accesibilidad presentó controles de afinidad sin nombre; la inspección de `components/mdep-page.tsx` halló campos de contexto, afinidad, criterios, condiciones y revisión del consultor sin etiqueta asociada. Se añadieron etiquetas visibles y nombres específicos en la fuente principal y se sincronizó el mismo cambio con la fuente QA. Las cinco pruebas de cálculo `tests/mdep.test.mjs` pasaron. El build local de la fuente QA pasó con Node 24.24.0; el Node incluido en ChatGPT produjo un conflicto de firma con una dependencia nativa, por lo que se usó el runtime alternativo instalado. La comprobación completa de tipos no terminó en este entorno y no se contará como aprobada.

**Despliegue QA v11:** fuente remota `a05c0a5f7e69eaa87ac04c81fc3e31b114fd0556`, versión `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_6ce386c284ac8191b394de37711732c8`, archivo `sha256:94e48a2622cbe7356318adf58fdd1a3d813923129075066b4ea6a0b1c0912863`, despliegue `appgdep_6b2017e48be48191946a237a31a8ff3f` **succeeded** el 14 de diciembre de 2026 a las 16:23 UTC, configuración de entorno revisión 3. En el navegador alojado se reabrieron los formularios de afinidad, criterio y condición: sus `select`, `textarea` e `input` muestran nombres accesibles que incluyen dirección/acción o criterio. **Resultado:** defecto puntual corregido y verificado en QA. Sigue pendiente la auditoría integral de teclado, contraste y lector de pantalla en todo el recorrido y con otros roles.

## Puertas pendientes para el cierre

1. Revisar la ficha MDEP sintética desde las tres sesiones nominales; registrar tres deliberaciones, la revisión del consultor y la elección final de dirección, sin tratar la sugerencia numérica como decisión.
2. Recorrer objetivos, iniciativas, planes, KPI, presupuesto previsto, CMI y puertas de aprobación con datos sintéticos coherentes; fijar línea base por dirección y ensayar seguimiento, cierre y reapertura del trimestre con autoría nominal.
3. Verificar permisos e aislamiento entre ciclos y organizaciones, concurrencia, persistencia, reversión, errores/datos incompletos y regresión 7–9 con evidencia específica.
4. Resolver accesibilidad del recorrido completo. Validar ambas exportaciones **solo si** Sites permite PDF fiel, autorizado, inmutable y enlazado a versiones/cortes exactos. Las maquetas locales no lo prueban.
5. Ejecutar la instalación en una **instancia nueva creada por propietario independiente**, con invitación nominal a Francisco, revisión funcional y comprobación del acceso y coste de IA por ese propietario. Esta prueba fue aplazada por Francisco; continúa siendo requisito de salida.

**Dictamen parcial:** Sprint 10 **abierto**. El Site comercial no recibió cambios, no se ampliaron accesos y no se usaron datos reales. Se solicitará autorización expresa para publicar cualquier cambio Sprint 10 en el Site comercial cuando exista candidato verificado; la autorización previa de Sprint 9 no cubre esa publicación.
