# Sprint 10 · Etapa 1: ensayo alojado de decisiones

**Fecha de comprobación:** 30 de noviembre de 2026, America/Guayaquil. **Estado:** diseño del ensayo y diagnóstico de impedimentos; no se ha ejecutado una aprobación, cierre o reapertura en D1 alojada. Todo dato futuro del caso se marcará `[SIMULADO PARA PRUEBA]`.

## Objetivo y criterio de aceptación

Comprobar en un Site QA aislado el recorrido real: dos o más personas nominales preparan y revisan las fuentes; la dirección aprueba `LB-1`; un líder registra el seguimiento de un trimestre **ya terminado**; la dirección cierra el período, lo reabre por un dato indispensable omitido, el líder corrige con una nueva revisión y la dirección cierra otra vez. Las dos decisiones y las fuentes originales deben persistir, seguir legibles y conservar IDs, revisiones, huellas y actores distintos. Un usuario sin el rol debido debe recibir denegación. No se emitirá todavía ningún PDF.

## Evidencia de partida

| Superficie | Comprobación del 30 nov 2026 |
| --- | --- |
| Fuente `09` y GitHub privado | Rama `codex/sprint10-qa-entrega` limpia, HEAD local/remoto `21d3b5072f94d9b90116d57ed1ff76f7a3598e76`, árbol `810b6646aabe25e272aa7932395624da4bd44808`; `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`. |
| Referencia comercial `10` | `main` limpio `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, v38, acceso `custom` revisión 8, D1 `DB` con 42 tablas. No publicar cambios de Sprint 10 aquí sin autorización explícita. |
| QA de informes | Proyecto `appgprj_6af863fffdd08191830114dde0e411ff`, v20, acceso `custom` revisión 1, fuente `c332dec3af5138a64dec9d5eb4004d5c213706f7`, D1 `DB` con 44 tablas. `planning_baselines` y `followup_period_events` tenían cero filas al 29 nov. |
| QA de permisos | Proyecto `appgprj_6afcf5f087788191b464d735a708f145`, v3, acceso `custom` revisión 2, D1 `DB` con 42 tablas. No usar su código como fuente de producción. |

## Por qué el QA actual no permite completar esta prueba

1. El ciclo que la app selecciona como vigente comienza el **1 oct 2026**. Su primer trimestre es `2026-Q4`, que termina el **31 dic 2026**. La acción de cierre espera además a que transcurra íntegramente ese día en todas las zonas horarias; el 30 nov no puede cerrarse legítimamente. El segundo ciclo de esa D1 empieza el 1 ene 2026, pero `getCurrentCycle()` no lo selecciona y tampoco contiene las fuentes básicas necesarias.
2. La vista v20 del ciclo vigente presenta **9 condiciones** `[FALTA]` para solicitar la línea base. En D1 faltan, entre otras, `project_profiles`, `philosophy_answers`, `philosophy_statements`, `diagnostic_inputs` y la puerta final válida de Sprint 7. Llenar ese piloto alteraría su contexto histórico y no resolvería el reloj del trimestre.
3. El quórum de demostración Sprint 7 exige **tres líderes activos distintos, incluida dirección**, antes de la línea base. En el Site QA actual solo están accesibles y vinculados el propietario/director y un líder. Otras dos filas de líderes activos tienen correos `example.invalid`; no pueden servir como cuentas nominales. El consultor accesible no sustituye un voto de líder.

## Escenario de ensayo propuesto

Crear **otro Site QA interno, privado y propiedad de Francisco**, con D1/R2 nuevos y fuente exacta de `09` más su propio `.openai/hosting.json`. No es la instancia de propietario independiente aplazada ni la sustituye. Registrar por la app una organización y un ciclo ficticios con fechas que incluyan `2026-Q3`, ya concluido al 30 nov 2026; todos los textos y evidencias llevarán `[SIMULADO PARA PRUEBA]`. El trimestre elegido y los planes deben respetar las fechas reales guardadas en la app; no alterar el reloj del servidor. No copiar registros del QA actual ni de comercial.

**Participantes necesarios:** una dirección nominal que apruebe y cierre; dos líderes nominales adicionales para el quórum de Sprint 7, de los cuales uno preparará y corregirá el seguimiento; un consultor nominal para revisar sin decidir; y un observador para el rechazo de acceso, si se quiere verificar ese rol con cuenta real. Las direcciones de las cuentas adicionales están `[FALTA]`; invitar cualquiera de ellas amplía acceso y requiere autorización expresa de Francisco. Se puede preparar el Site privado y la estructura del caso antes de esa invitación, pero no afirmar la prueba multirrol.

## Secuencia y pruebas observables

| Paso | Evidencia exigida |
| --- | --- |
| A. Instalación aislada | ID del Site, versión, SHA/árbol, D1/R2 propios, acceso privado, 15 migraciones aplicadas, cero datos de otro Site. |
| B. Planificación sintética | Cobertura de 19 familias de fuentes exigidas, 11 módulos, integridad Sprint 7, votos y aprobación final con tokens vigentes; `[FALTA]` permanece visible hasta resolver cada requisito. No inventar campos no capturados. |
| C. Línea base | Dirección activa confirma `LB-1`; D1 guarda snapshot/huella/manifiesto/actor; un reintento idéntico no duplica; otra cuenta sin dirección no puede aprobar; modificar una fuente exige `LB-2` y no cambia `LB-1`. |
| D. Trimestre | Líder crea seguimiento con medición, regla KPI congelada, hitos y evidencia sintética; dirección cierra `2026-Q3` solo cuando la cobertura es completa. Registrar evento, fuente exacta, huella y hora. |
| E. Reapertura | Dirección registra motivo por dato indispensable omitido; el evento cerrado permanece inmutable; líder añade nueva revisión; dirección cierra de nuevo. Verificar cadena `closed → reopened → closed`, denegación mientras cerrado y lectura de ambas versiones. |
| F. Roles y regresión | Probar dirección, líder, consultor y observador/anónimo, error de datos incompletos, dos sesiones, concurrencia, persistencia y ausencia de alteraciones en Sprints 7–9. |

**Límite:** este ensayo valida los eventos y prepara la exportación; no demuestra aún PDF, R2, accesibilidad completa ni instancia de propietario independiente. Esos criterios siguen abiertos. No publicar comercialmente ni ampliar accesos sin la autorización específica ya establecida.

**Actualización del 30 nov, tras el ingreso nominal:** el Site QA interno y la D1 nueva ya existen; las dos cuentas autorizadas quedaron vinculadas como líderes activos, con tres identidades distintas incluido el director. El tramo A acredita Site privado, versión y esquema de 44 tablas, pero el diario exacto de migraciones y la lectura/escritura R2 siguen `[FALTA]`. En esta lectura **anterior al primer guardado**, las tablas de respuestas, aprobaciones, líneas base y eventos trimestrales estaban vacías. El primer procedimiento nominal está documentado en `PRUEBA_NOMINAL_FILOSOFIA_2026-11-30.md`. La mención anterior a direcciones `[FALTA]` describe el diagnóstico y la propuesta antes de que Francisco autorizara las dos cuentas; no es el estado actual.

**Actualización posterior del mismo día:** el primer procedimiento nominal se ejecutó: dos líderes guardaron versiones 1 y 2 de `mission_who`; Francisco confirmó el aviso de formulario obsoleto y la UI/D1 muestran la versión 2 con auditoría de la versión anterior. Esto inicia el tramo B, pero faltan 9 respuestas de filosofía, las otras fuentes de planificación, votos y aprobaciones. Los tramos C–F siguen `[FALTA]`; consultar los IDs y horas en `PRUEBA_NOMINAL_FILOSOFIA_2026-11-30.md`.
