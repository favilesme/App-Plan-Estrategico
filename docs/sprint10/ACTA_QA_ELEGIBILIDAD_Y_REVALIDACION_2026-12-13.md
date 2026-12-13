# Sprint 10 · Revalidación y elegibilidad alojada

**Fecha:** 13 de diciembre de 2026, America/Guayaquil. **Ámbito:** lectura del Site QA de decisiones y de sus fuentes; ningún cambio en Sites, D1 o accesos. Los datos del caso siguen marcados `[SIMULADO PARA PRUEBA]`.

## Entornos comprobados

| Componente | Estado observado |
| --- | --- |
| Fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO` | Rama `codex/sprint10-qa-entrega`, SHA `fdf07a2681c9d0f409a2bfea2ee1f588649c7f16`, árbol `50c9d75349003a668d9aae204280faf68609289e`, limpia antes de esta acta. `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`. |
| Referencia comercial `10_SPRINT_6_SITE_SOURCE` | SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`, limpia. |
| Fuente QA `16_SPRINT_10_QA_DECISIONES` | SHA `17699828b437ec0b11efdd654c610f7d24665500`, árbol `312dbd0c0f242b29dea8cc6bec17bcedeb0c6779`, limpia. |
| Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6` | v4, fuente `17699828…`, despliegue `appgdep_6b1e0e097f6881919f2f75b2c12da3ca` `succeeded`; acceso `custom` revisión 1, propietario, consultor y dos líderes nominales. |
| Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | v38, fuente `28f81a91…`, despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` `succeeded`; acceso `custom` revisión 8. Sin despliegue Sprint 10. |

**Discrepancia de privacidad:** tanto `gh repo view`/GitHub REST como el conector GitHub reportaron `favilesme/App-Plan-Estrategico` como **PUBLIC**, pese a que el traspaso y las actas anteriores lo describen como privado. No se infiere cuándo ni por qué cambió. Se detuvieron nuevos envíos al repositorio hasta resolver la visibilidad. Un rastreo limitado de archivos de la rama actual encontró solo `.env.example` entre los nombres sensibles habituales y no detectó patrones comunes de claves; esto **no** audita todo el historial ni descarta exposición. `[FALTA]` decisión del propietario para restablecer la privacidad o revisar expresamente un cambio de política.

## Estado D1 y recorrido alojado

En D1 QA, `diagnostic_inputs` conserva tres ámbitos: operativa v1 como dato del fixture, financiera v3 como dato de alcance y comercial v1 como supuesto con `[FALTA]` medición de demanda y ventas. No hay `approvals` de `diagnostic.review`; `module_progress.diagnostico` sigue `in_progress`, 75 %. FODA base conserva F1/D1/O1/A1 `proposed`, set v1 revisión 4 `draft`, cero validaciones. `planning_baselines` y `followup_period_events` están vacías.

En `/diagnostico`, la UI mostró **3/3 ámbitos**, la clasificación y fuente de cada registro y «revisión pendiente». En `/modulos/exportaciones`, la UI informó **27 condiciones por resolver** para la aprobación de la planificación, presentó un manifiesto preliminar de **40 filas en 38 familias** y explicó que **no genera PDF**. Al consultar `2026-Q3`, señaló `[FALTA] Planes aprobados para el trimestre`; la propia vista explica además que el cierre exige línea base aprobada y decisión de dirección. No se intentó aprobar línea base ni cerrar período: esas son decisiones humanas y el caso no es elegible.

**Muestra adicional de accesibilidad:** en `/diagnostico` se observaron un `h1`, 15 controles visibles dentro de `main`, ningún control sin nombre estimado ni ID duplicado, y `scrollWidth=1328` con viewport de 1343 px. Una secuencia de 14 tabulaciones alcanzó enlaces del menú; el elemento enfocado tenía `:focus-visible` y anillo de 2 px mediante `box-shadow`. En `/modulos/exportaciones` se observaron un `h1`, tres controles visibles, ningún control sin nombre estimado ni ID duplicado y el mismo ancho sin desbordamiento. No se probó lector de pantalla, contraste exhaustivo ni todos los tamaños/roles; la accesibilidad completa continúa pendiente.

## Siguiente dependencia humana

En este corte, el consultor nominal `faviles@animapraxis.org` debía revisar **la recopilación diagnóstica actual** desde su sesión y fundamentar su decisión; aprobar la recopilación no convierte el supuesto comercial en dato comprobado. Después se pueden ensayar las participaciones y validaciones FODA con las cuentas nominales. La línea base y los cortes siguen bloqueados por contenido y decisiones posteriores. La prueba de instalación en una instancia de propietario independiente permanece aplazada; Sprint 10 sigue abierto.

**Decisión posterior del usuario, 13 de diciembre:** «Continua con el repositorio con publico por ahora». Se mantiene la visibilidad pública de `favilesme/App-Plan-Estrategico` por decisión expresa de Francisco y se reanuda la sincronización de la rama Sprint 10 con contenido sintético y documentación revisada. Esta decisión no autoriza publicar Sprint 10 en el Site comercial, ampliar accesos ni usar datos reales; la condición de privacidad del repositorio deberá revisarse antes de una entrega a clientes.
