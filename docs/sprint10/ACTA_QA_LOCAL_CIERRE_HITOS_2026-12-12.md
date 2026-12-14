# Sprint 10 · QA local del cierre trimestral

**Fecha:** 12 de diciembre de 2026, America/Guayaquil. **Alcance:** fuente principal `09`, rama `codex/sprint10-qa-entrega`. Esta acta registra una corrección local. No acredita un cierre alojado, un PDF, una aprobación ni el fin del Sprint 10.

## Contexto comprobado antes de editar

- Fuente `09`: SHA `79703fc4906c4cefd1c090a4360888de79df4108`, árbol `9cd6b3f128a2a626531cbf3797be6e709644e89a`, limpio. Rama privada remota en el mismo SHA; `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`.
- Referencia comercial `10`: SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`, limpio.
- Site comercial: v38, despliegue exitoso, acceso `custom` revisión 8 y D1 `DB` con 42 tablas; sin cambios en este trabajo.
- Fuente QA `16`: SHA `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`. Site QA de decisiones: v2, despliegue exitoso, acceso `custom` revisión 1 y D1 `DB` con 44 tablas. El cambio de esta acta **no** está desplegado allí.

## Hallazgo y corrección

`quarterIssues` comprobaba que el número de estados de hitos coincidiera con el número de hitos exigibles, pero aceptaba dos estados para el mismo hito y ninguno para otro. También aceptaba un resultado diferente de `pending` o `completed`. Esos casos podían dejar pasar la elegibilidad local del cierre con un hito sin comprobación válida.

Ahora se compara la cantidad por cada par `fecha + nombre`, y se exige que cada resultado sea `pending` o `completed`; un hito `completed` sigue requiriendo evidencia. Se añadió una prueba con dos hitos sintéticos, duplicado, estado desconocido y evidencia faltante. La corrección no crea datos ni altera aprobaciones previas.

## Verificaciones ejecutadas

| Comprobación | Resultado |
| --- | --- |
| `node --experimental-strip-types --test tests/sprint10.test.mjs` | **10/10**; incluye el caso nuevo. |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.sprint10-check.json` | Conforme. |
| `git diff --check` | Conforme. |
| Suite local completa | **65/66** en el entorno restringido; la única interrupción fue `EPERM` al abrir `127.0.0.1` en `sprint10_d1_batch.test.mjs`. Esa prueba se repitió por separado con permiso para abrir el puerto local y pasó **1/1**. Resultado acumulado: **66/66** pruebas verificadas, en dos ejecuciones. |

## Límite de la prueba alojada

Al intentar observar el formulario del Site QA con la sesión del navegador, el control de origen rechazó el permiso. No se usó otro navegador, una vía indirecta ni una llamada a la aplicación para reproducir la misma acción. **No se añadieron valores ni otros datos en D1** por este intento. Quedan pendientes el ensayo alojado de la corrección, valores y conductas, diagnóstico, línea base, cierres/reaperturas, PDF históricos, accesibilidad completa y la instancia de propietario independiente aplazada por Francisco.

La fuente comercial, el Site comercial, sus accesos y D1 permanecen fuera de este cambio. El Sprint 10 sigue abierto.
