# Sprint 10 · Recorrido posterior y accesibilidad visible en QA v10

**Fecha de comprobación:** 13 de diciembre de 2026, America/Guayaquil (despliegue: 14 de diciembre de 2026 UTC). **Alcance:** Site QA de decisiones y su D1, datos `[SIMULADO PARA PRUEBA]`. No se usaron datos reales ni se cambió el Site comercial.

## Identidad del corte

| Elemento | Identificador y estado comprobados |
| --- | --- |
| Fuente principal | `09_SPRINT_6_APP_PLAN_ESTRATEGICO`, rama `codex/sprint10-qa-entrega`; antes de estos ajustes: commit `bf968c1e9278dcfd9baf418180d2244de501ac11`, árbol `3ae61efb5cf7414bb2e85f1b4d08bcdaa722dda4`. |
| Fuente QA | `16_SPRINT_10_QA_DECISIONES`, commit `bbfa9cc551b3d6a6f550000ea661a5496bda7d90`, árbol `a4f6aa96b183fba21a242d19fb5028a1fa4303a1`, limpio tras sincronización. |
| Site QA | Proyecto `appgprj_6b0de6e68e708191a2781e4bb16177b6`, versión **v10** `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_3375892570cc8191a19ae09d9d7048d3`; despliegue `appgdep_6b1f5ca96c548191b6c65776531a2db1`, estado `succeeded` a las `2026-12-14T03:04:13.872433+00:00`. Archivo fuente: SHA-256 `ef61dc0e55f396413936cae8688901b268ca730f175247cb71b85324e5644e3a`, 210 archivos, 7 516 160 bytes. URL: https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site. |
| Acceso QA | `custom`, revisión 1, propietario `favilesme@gmail.com`; visitantes nominales `faviles@animapraxis.org`, `[CORREO RESERVADO · LÍDER B]`, `[CORREO RESERVADO · LÍDER A]`. Sin ampliación en este ensayo. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, versión **v38**, acceso `custom`, revisión 8. Sin publicación Sprint 10. |

## Recorrido alojado posterior a FODA

Se abrieron en el Site QA, en modo lectura, las rutas de formulación, Porter/MDEP, objetivos, iniciativas, ejecución, KPI, seguimiento, revisión, informe y exportaciones. El bloqueo observado es coherente con el orden metodológico: formulación exige matriz FODA cuantitativa aprobada; MDEP exige acciones aprobadas; objetivos e iniciativas exigen dirección competitiva aprobada; ejecución y KPI exigen objetivos e iniciativas aprobados; seguimiento y revisión exigen planes y KPI aprobados. El informe muestra el contexto sintético existente y señala los faltantes posteriores. Exportaciones todavía indica que **no genera PDF** y presenta **22 condiciones pendientes** de elegibilidad.

La matriz actual está en borrador; `SPRINT_4.md` exige propuesta IA antes de la puntuación humana final de cada cruce FO/DA. En este Site QA `OPENAI_API_KEY` no está configurada y «Preparar propuesta con IA» aparece deshabilitado. El [antecedente comercial](REGISTRO_ANTECEDENTE_IA_COMERCIAL_Y_LIMITE_QA_2026-12-13.md) demuestra que la capacidad se ejerció antes en otro entorno, pero no constituye el recorrido de esta matriz QA. No se relajó esa puerta ni se inventaron aprobaciones para alcanzar pantallas posteriores.

**Límite del resultado:** se comprobó la navegación y el bloqueo de los estados actuales, no el recorrido transaccional completo de los formularios que todavía no son elegibles. La aprobación de línea base, los cierres y reaperturas trimestrales y los dos PDF históricos continúan pendientes de prueba alojada.

## Accesibilidad: pruebas ejecutadas y cambios

Referencia técnica: [WCAG 2.2, W3C](https://www.w3.org/TR/WCAG22/), especialmente reflujo, contraste, nombre de controles, estructura, teclado y mensajes de estado. Son pruebas puntuales sobre los estados visibles; no equivalen a conformidad WCAG.

1. Se recorrieron **19 rutas visibles** del Site QA a 1343 px. Cada una mostró un `h1`; no se encontraron IDs duplicados ni controles visibles sin nombre estimado a partir de etiqueta o atributo accesible. Dos casillas fuera de pantalla en `/equipo` estaban marcadas `aria-hidden=true` y se excluyeron de la cuenta de controles visibles.
2. En la matriz se siguieron **34 pasos de Tab** con foco visible, sin trampa observada en esa secuencia. El envío vacío de la interpretación FA fue detenido por la validación nativa y enfocó el campo «Interpretación estratégica FA»; el navegador mostró «Please fill out this field.». No produjo escritura en D1. Esta comprobación cubre un formulario y una secuencia de teclado.
3. A **320 px de ancho CSS**, las **19 rutas actuales** de QA v10 tuvieron `innerWidth=320`, `scrollWidth=320`, exactamente un elemento `main` y un `h1`. El ensayo detectó antes desbordamiento en matriz, filosofía, diagnóstico, análisis interno, FODA base e informe; se corrigieron los contenedores, las columnas estrechas, el ajuste de texto y el botón de reapertura. Los 11 `main` internos se sustituyeron por contenedores sin región principal adicional. Se conservó el `main` de la estructura general.
4. Se analizaron **996 nodos de texto directos** de los estados visibles a 320 px, con umbral calculado de 4.5:1 para texto normal y 3:1 para texto grande; el algoritmo simplificado no señaló contrastes bajo esos umbrales. Utilizó color calculado y el fondo opaco más cercano. No evalúa por completo imágenes, transparencias, gradientes, bordes, indicadores de foco ni todos los estados interactivos.
5. La compilación Vinext, la comprobación TypeScript dirigida a Sprint 10 y `git diff --check` pasaron tras sincronizar la fuente QA. Los cambios fueron de semántica y diseño adaptable; no cambiaron datos, permisos, lógica de IA, puntuación ni reglas de aprobación.

No se pudo acreditar zoom al 200 %: los intentos de cambiarlo en la sesión automatizada no alteraron las dimensiones reportadas por el navegador. Tampoco se ejecutó VoiceOver u otro lector de pantalla, ni se comprobó el recorrido completo por teclado de cada rol y formulario desbloqueado. Faltan errores en los formularios posteriores y contraste de elementos no textuales y estados de foco. Por ello, **la accesibilidad completa sigue pendiente**.

## Integridad de datos y siguiente puerta

La lectura D1 posterior al despliegue encontró una matriz `f6f3ca1b-7e02-44a4-8a4a-de10e3525f66`, `set_version=2`, `matrix_version=1`, `status=draft`, `revision=0`, `source_snapshot_id=cbed1904-3f40-4069-9cd7-c7ef59dd872f`; `foda_cross_scores=0`, `foda_qualitative_notes=0`, `planning_baselines=0` y `followup_period_events=0`. Las pruebas de interfaz no modificaron el proceso empresarial.

Para probar el recorrido posterior con fidelidad, el propietario de QA debe configurar **su propio secreto** `OPENAI_API_KEY` exclusivamente en ese Site, sin compartir su valor en el chat ni en Git. Después se podrán generar propuestas para los cruces sintéticos, registrar la elección humana nominal, someter la matriz a consultoría y aprobación de dirección, y ensayar la cadena restante. La instancia de propietario independiente sigue aplazada por decisión del usuario. **Sprint 10 permanece abierto.**
