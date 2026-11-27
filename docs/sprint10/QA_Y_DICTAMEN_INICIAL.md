# Sprint 10 · Corte inicial de QA y dictamen provisional

**Fecha:** 26 de noviembre de 2026, America/Guayaquil. **Alcance:** piloto sintético privado. Este corte abre Sprint 10; no lo cierra. Documento principal: `../../../TRASPASO_SPRINT_10_2026-11-26.md` en el proyecto matriz. Prevalece el dictamen comercial v38 sobre las referencias históricas v34/v36.

## Revalidación antes de editar

| Componente | Observación de este corte |
| --- | --- |
| Fuente `09` | `main` inicialmente limpio, SHA `696e071fe293d652198682c0fa4fc10ef90cf1cf`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Trabajo Sprint 10 en rama `codex/sprint10-qa-entrega`. |
| Referencia comercial `10` | `main` limpio, SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, mismo árbol. No se editó ni publicó. |
| GitHub | `favilesme/App-Plan-Estrategico` confirmado `PRIVATE` con CLI autenticada; `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`. El conector devolvió 404 para este repositorio privado; la CLI sí verificó el estado. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, activo, acceso `custom` revisión 8, v38 `appgprj_6abc6d91fa28819199f0ffb91eaa5a00~appgver_67c343be01408191b4078dcab69d698d`, fuente `28f81a91a36c90667b6b597e041037b54f46fb26`; despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` `succeeded`. URL comercial sin cambio. v37 existe como referencia de reversión. |
| D1 comercial | Binding `DB` con 42 tablas; una organización y un ciclo. Once filas de `module_progress` aprobadas, seis `quarterly_followups` con procedencia `simulated` y una `annual_reviews` v1 `draft`. Lectura de tablas limitada a estas filas; no se hizo escritura ni migración comercial. |
| QA informe | `appgprj_6af863fffdd08191830114dde0e411ff`, activo, v17, despliegue `appgdep_6afccda421d48191ae4b196d3397098a` `succeeded`, acceso `custom`, D1 `DB` con tablas de Sprints 8–9. |
| QA permisos | `appgprj_6afcf5f087788191b464d735a708f145`, activo, v3, despliegue `appgdep_6afe15e49fa88191a60f3e437aae07ed` `succeeded`, acceso `custom`, D1 `DB` con tablas de Sprints 8–9. |

**Respaldo de la rama:** el primer commit Sprint 10 `69a4f120e09891d6c88d96ecb98d9109da0570c6` (árbol `8cf79476a52dabff3c620f3cad7900ae6b0fc176`) se envió a `codex/sprint10-qa-entrega` del GitHub privado. `git ls-remote` confirmó ese SHA y confirmó que `main` remoto seguía en `696e071fe293d652198682c0fa4fc10ef90cf1cf`. La referencia comercial `10` siguió limpia en su SHA/árbol previos. Este acta adicional se incorporará a un commit posterior de la misma rama; verificar su SHA final antes de usarla para cualquier paquete.

No se copiaron datos QA al Site comercial ni se alteraron aprobaciones anteriores. Las fuentes `11`, `12`, `13` y `14` son aisladas y no participan en la fuente de producción.

## Pruebas ejecutadas en este corte

| Prueba | Resultado y alcance |
| --- | --- |
| Regresión de reglas | Node 24.22.3: `node --experimental-strip-types --test tests/*.test.mjs`, **55/55**. Incluye FODA/MDEP, puertas, versiones, KPI, concurrencia de reglas y presentación de informe. Son pruebas locales; no acreditan roles externos en Sites. |
| Concurrencia SQLite | `python3 -m unittest tests/sprint8_concurrency.py -v`, **4/4**: escritores obsoletos, observación anual, revisión trimestral concurrente y reapertura. No sustituye concurrencia de cuentas distintas en una D1 alojada. |
| Instalación del esquema | Se aplicaron secuencialmente `drizzle/0000` a `0012` sobre SQLite vacía temporal con claves foráneas activas; **13/13**, 42 tablas, `PRAGMA foreign_key_check` sin filas. Se repitió con Wrangler `d1 execute --local` y persistencia temporal aislada: **13/13**. Falta una D1 nueva alojada en Sites. |
| Tipos y build | `tsc --noEmit -p tsconfig.sprint9-check.json` pasó. El Node firmado de ChatGPT no pudo cargar Rolldown, pero `/Users/franciscoaviles/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/run-framework.mjs build` completó las cinco fases de Vinext. `npm` no estaba en este shell; el build se ejecutó con las dependencias ya instaladas. |
| Maquetas de exportación | Se inspeccionaron visualmente las cuatro páginas de Planificación y las tres de Corte. Ambas tienen marca `[SIMULADO PARA PRUEBA]`; el corte declara cierre hipotético y la planificación excluye mediciones. Ninguna procede de D1 ni demuestra descarga. |
| UI autenticada QA | La cuenta propietaria abrió el Site QA del informe, leyó la vista vigente y abrió un corte histórico por ID. Se observaron `[FALTA]`, procedencia sintética y revisión anual borrador separada de aprobación previa. Esta instancia QA es anterior a v38 y no es una instancia nueva de cliente. |
| Accesibilidad básica QA | En la portada, organización, seguimiento e informe de QA v17 se inspeccionaron controles visibles: 34, 26, 101 y 31 respectivamente. En esa muestra no hubo controles sin nombre calculado por etiqueta/texto/atributo, IDs duplicados ni desbordamiento horizontal a 1280 px. El informe a 390 px tampoco desbordó; su menú tenía nombre accesible y una secuencia de tabulación mostró `:focus-visible`. La inspección visual móvil mostró la portada del informe legible. No se probó lector de pantalla, contraste ni todas las rutas y roles. |

## Matriz de salida abierta

| Criterio | Estado | Evidencia aún necesaria |
| --- | --- | --- |
| Flujo íntegro con organización ficticia y cuentas nominales por rol | **Pendiente** | Cliente de prueba crea Site propio y completa captura, votos, revisiones y decisiones con cuentas distintas. |
| Accesibilidad y UX | **Parcial** | Completar teclado, foco, etiquetas, contraste, lector de pantalla, móvil, mensajes y recuperación de error en instancia nueva. La muestra estructural de QA v17 no constituye auditoría de accesibilidad. |
| Permisos y privacidad | **Parcial** | Repetir denegaciones y escrituras con cuentas nominales; probar historial y cualquier descarga. La prueba QA Sprint 9 es antecedente, no nueva prueba Sprint 10. |
| Aislamiento de ciclos y organizaciones | **Pendiente** | Ciclos distintos y dos instancias con D1 separadas. Dos organizaciones en una D1 no están soportadas por `getActor()`/`createOrganization()`. La UI tampoco ofrece crear o seleccionar un segundo ciclo; se requiere un flujo específico antes de probarlo normalmente. |
| Persistencia, concurrencia y reversión alojadas | **Parcial** | D1 nueva, dos sesiones reales, relectura tras despliegue, retorno a versión guardada y verificación de esquema/datos. |
| Exportación de los dos informes | **Pendiente** | Contrato aprobado, cierre formal, snapshots, generación/descarga en Sites y comparación byte/fuente/historial. |
| Entrega reproducible | **Pendiente** | Instancia creada por cliente de prueba, Francisco invitado nominalmente y revisión ejercida; propietario comprueba acceso y coste de IA. |

## Defectos y límites detectados

1. **D1 de una sola organización por Site:** `getActor()` toma la primera organización; `createOrganization()` impide registrar otra. La separación entre clientes depende de instancias y bases independientes. Prioridad alta para documentar y probar al crear una instancia nueva; si se necesita multiempresa en un Site, requiere diseño distinto.
2. **Un solo ciclo operable por interfaz:** `createOrganization()` inserta el ciclo inicial y no hay otra acción que inserte en `strategy_cycles`; `getCurrentCycle()` siempre lee el más reciente. Un ciclo antiguo puede persistir en D1, pero la UI no permite seleccionarlo para consulta o prueba de aislamiento. El historial exportable de ciclos anteriores requiere resolver ciclo explícito y verificar que pertenece a la organización autorizada.
3. **Sin cierre trimestral formal ni línea base versionada:** las filas trimestrales son append-only, pero no hay evento de período cerrado. La aprobación `sprint7.demo.final` es de demostración. Bloquea exportación aprobada.
4. **Sin exportación real:** las maquetas locales no tienen ruta de generación/descarga en el Site. La prueba de impresión de Sprint 9 no produjo archivo verificable.
5. **README histórico desactualizado:** la guía previa terminaba en migración 0009 y describía GitHub como público. Se corrige en esta rama; el ensayo alojado queda pendiente. La etiqueta lateral «Sprint 6» también se corrige a «entorno de prueba».
6. **Coste de IA sin comprobación por propietario:** hay llamadas a `gpt-4.1-mini` con clave `OPENAI_API_KEY` en dos flujos de sugerencia; este corte no tuvo acceso al panel de uso/facturación del propietario. No se afirma importe ni disponibilidad de clave en una instancia nueva.

## Dictamen

**Listo en este corte:** fuente y despliegue comercial revalidados, esquema local reproducible por SQLite y Wrangler, regresión local, TypeScript y build de esta rama. **No listo:** publicación comercial Sprint 10, descarga, reproducción por un cliente, aislamiento entre instancias, auditoría accesible y verificación de coste IA. **[FALTA]** decidir excepciones justificadas de cierre, ratificar permisos de lectura/descarga y activar descarga solo tras ensayo fiel en Sites. Sprint 10 sigue abierto.

**Actualización de decisiones, 27 de noviembre de 2026:** Francisco asignó a dirección del cliente la aprobación de la línea base; el líder prepara cada trimestre y dirección confirma el cierre o puede reabrir un período si falta un dato indispensable. La regla previa al cierre y la conservación de revisiones son propuestas de diseño para validar. Confirmó `faviles@animapraxis.org` para la invitación nominal a la instancia de prueba. La prueba de salida con propietario independiente permanece como criterio pendiente para una etapa posterior; una auditoría de GitHub/prompt no la sustituye. No se ha creado esa instancia ni ampliado accesos; las decisiones de gobierno no equivalen a eventos ya implementados.
