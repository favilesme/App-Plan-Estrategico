# Sprint 10 · Acta de avance 27 de noviembre de 2026

**Ámbito:** rama `codex/sprint10-qa-entrega` de la fuente principal `09`; datos exclusivamente `[SIMULADO PARA PRUEBA]`. Este corte no es cierre de Sprint 10 ni autorización comercial.

## Revalidación previa a la edición

| Superficie | Estado observado el 27 nov 2026 (America/Guayaquil) |
| --- | --- |
| Fuente principal `09` | Rama `codex/sprint10-qa-entrega`, HEAD `427976761c4247bca06b242f6d5760dd5f1702a8`, árbol `bb77d493994a74ac2fca73504a9e238911b451c5`; cuatro documentos Sprint 10 locales sin commit al comenzar este avance. |
| GitHub privado | `favilesme/App-Plan-Estrategico`, visibilidad `PRIVATE` confirmada por `gh`. `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`, rama Sprint 10 remota `427976761c4247bca06b242f6d5760dd5f1702a8`. El conector devolvió 404 para el repositorio privado; la CLI sí pudo leerlo. |
| Referencia comercial `10` | `main` limpio, HEAD `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. No se modificó. |
| Site comercial | Proyecto `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, activo, acceso `custom` revisión 8, v38 `appgprj_6abc6d91fa28819199f0ffb91eaa5a00~appgver_67c343be01408191b4078dcab69d698d`, fuente `28f81a91a36c90667b6b597e041037b54f46fb26`, despliegue `appgdep_6b075b9504d48191bcae821711ba3de0` exitoso. Sin publicación Sprint 10. |
| QA informe | Proyecto `appgprj_6af863fffdd08191830114dde0e411ff`, activo, acceso `custom` revisión 1, v17, fuente `df877c4110ded2ef11735cd2487c9959f79aab68`, despliegue `appgdep_6afccda421d48191ae4b196d3397098a` exitoso. |
| QA permisos | Proyecto `appgprj_6afcf5f087788191b464d735a708f145`, activo, acceso `custom` revisión 2, v3, fuente `77f919dad22f11fb601fe3a7f1d0ad986ce63ec4`, despliegue `appgdep_6afe15e49fa88191a60f3e437aae07ed` exitoso. |
| D1 | `DB` comercial y ambas QA mantienen las 42 tablas previas. En comercial: una organización, un ciclo, once módulos aprobados, seis seguimientos `simulated` y una revisión anual `draft` de procedencia `simulated`. Solo lectura; sin migración ni copia de datos. |

No se usaron `11`, `12`, `13` ni `14` como fuente de producción. No se alteraron aprobaciones históricas.

## Etapa implementada en la rama

- Se registraron las decisiones de dirección sobre línea base y cierre, y el correo nominal `faviles@animapraxis.org` en contrato, prompt y manual. Los eventos de aprobación/cierre **todavía no existen**.
- `lib/sprint10-policy.mts` evalúa cobertura preliminar de planificación y de un trimestre. Señala `[FALTA]`, diferencia aprobaciones de demostración frente a línea base y excluye mediciones del manifiesto de planificación. No toma decisiones humanas.
- `lib/sprint10-sources.ts` consulta 36 familias de fuentes por ciclo con SQL fijo, más organización, ciclo y miembros; evita usar IDs de organización de la URL. `app/modulos/exportaciones/page.tsx` muestra al rol autorizado las condiciones y conteos, sin ofrecer descarga ni aprobar datos. El informe Sprint 9 enlaza esa vista.
- El manifiesto es **preliminar**: IDs, versiones, estados y fechas de filas. Aún requiere huellas de contenido, verificación de bytes R2, línea base inmutable y vínculo histórico antes de emitir informes.

## Validación ejecutada

| Prueba | Resultado | Límite |
| --- | --- | --- |
| Regresión Node | **61/61** con Node 24.22.3, incluidos seis casos Sprint 10 de cobertura, separación histórica y mensajes sin UUID. | Política pura y local, sin cuentas reales. |
| SQLite | **6/6**: cuatro concurrencias de Sprint 8 y dos casos Sprint 10; las 36 consultas de fuente ejecutaron sobre migraciones 0000–0012 y la evidencia quedó aislada por organización/ciclo. | SQLite local, no D1 alojada nueva. |
| TypeScript dirigido | `tsc --noEmit -p tsconfig.sprint10-check.json` pasó. | No equivale a todos los flujos UI. |
| Build | Vinext/Vite completó cinco fases y reconoció `/modulos/exportaciones`. | La ruta aparece con clasificación estática `?`; falta abrirla en Site QA autenticado. |

### Ensayo alojado posterior en QA existente

La fuente de `09` se copió desde el commit `814296c` a un checkout separado `15_SPRINT_10_QA_SITE_SOURCE/.sites-checkout`; solo `.openai/hosting.json` cambió al ID del proyecto QA. No se tomó código de `11`–`14` como fuente. El repositorio propio del QA guardó SHA `d2226eb4ca19f2ffb374702b941239a952d9867c`. Se guardó **v18** `appgprj_6af863fffdd08191830114dde0e411ff~appgver_f10c46bfd3a88191bafc5b2ba8d68519` y se desplegó con resultado `succeeded`, ID `appgdep_6b09989129b08191a044cf3379a088b3`, en el mismo Site QA. Se conservó el acceso `custom`; no se añadieron visitantes.

En una sesión autenticada se abrió `/modulos/exportaciones`: aparecieron la organización y el ciclo `[SIMULADO PARA PRUEBA]`, **ocho** condiciones faltantes de planificación y un manifiesto preliminar de 140 filas/38 familias sin ofrecer descarga. El formulario `2026-Q4` devolvió falta de planes activos; `2027-Q1` detectó cinco planes sin seguimiento. La captura visual mostró jerarquía y legibilidad en el viewport de escritorio observado. Se encontró un defecto UX: alertas con nombres de tablas y UUID; la rama fuente se corrigió para mostrar nombres de negocio e iniciativa, con una prueba que impide revelar el UUID en el mensaje.

La corrección quedó en la fuente principal SHA `092a72554f77bc034e6a4a9b755d475e89f7ed67`, árbol `7ec80c65d5b60755d2bfbeba134e2be9ed050716`. En el mismo QA se guardó **v19** `appgprj_6af863fffdd08191830114dde0e411ff~appgver_fd7a05e1336481918a54f52f782117d5` desde el SHA de fuente QA `d175b2431e20cbf9cba53ed84dc83fa698dbf85e`; despliegue `appgdep_6b09d915cc608191942f63dfa801065a` `succeeded`. Tras recargar la sesión autenticada, las ocho alertas se mostraron en lenguaje de negocio y las cinco faltas trimestrales citaron la iniciativa, sin UUID visible. No apareció botón de descarga ni acto de aprobación.

En esa vista QA v19 se verificaron controles visibles con nombre, IDs HTML sin duplicados y ausencia de desbordamiento horizontal: 885/885 px en escritorio y 375/375 px al probar viewport móvil de 390 px. La captura móvil mostró texto legible y la etiqueta del trimestre vinculada al campo. El viewport se restauró. Esto es una muestra estructural y visual, no una auditoría de contraste, lector de pantalla, teclado completo ni otros roles. Playwright CLI no pudo usarse porque `npx` no está instalado en este entorno; se usó el navegador integrado para la prueba alojada.

## Dictamen y pendientes

**Listo para revisión de código y ensayo QA parcial:** diagnóstico de fuentes/eligibilidad, corrección UX comprobada en QA v19 y documentación de las decisiones. **No listo para uso de cliente:** aprobación de línea base, cierre/reapertura trimestral, inmutabilidad, PDF de los dos informes, permisos y descargas históricas, aislamiento entre instancias/ciclos y prueba completa accesible. Falta la instancia nueva de propietario independiente y su comprobación de API/coste. No se creó, no se amplió acceso, no se usaron datos reales y no se publicó Sprint 10 en el Site comercial.

La propuesta de retener abierto un trimestre con un dato indispensable `[FALTA]` y de conservar el corte previo tras reapertura necesita prueba de concurrencia y decisión sobre excepciones. La lectura/descarga por dirección y consultor permanece pendiente de ratificación. El siguiente ensayo alojado debe usar un Site QA privado, fuente exacta de esta rama, D1 propia y datos ficticios; no sustituye la prueba independiente aplazada.

## Etapa local posterior: línea base candidata, aún sin despliegue

En la rama principal de trabajo `09` se añadió la migración candidata `drizzle/0013_living_starjammers.sql` y el evento nominal `sprint10.planning_baseline.approved`. Guarda snapshot JSON de las fuentes planificadas, huella SHA-256, manifiesto, versión, predecesora, fundamento, dirección y auditoría. La D1 impide actualización y borrado, comprueba dirección activa de la organización y exige versión consecutiva. Volver al contenido de una línea base anterior requiere una **nueva aprobación**; la misma huella de la última versión se trata como repetición idempotente. El padrón de miembros y las mediciones quedan fuera de la huella de planificación. La vista muestra historial y formulario solo a dirección cuando no hay faltantes.

La lectura de fuentes usa `D1.batch()` para un snapshot transaccional de las consultas; [Cloudflare documenta](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch) ejecución secuencial y reversión del lote ante error. Se reforzó la elegibilidad local: la aprobación final de Sprint 7, revisión consultiva y votos deben corresponder al **mismo sujeto y tokens de las versiones vigentes**; se conservan las comprobaciones de integridad del conjunto sintético. Las puertas anteriores de filosofía, diagnóstico, FODA, acciones y MDEP aún requieren una auditoría de vigencia exhaustiva antes de considerar este evento listo para un cliente. La puerta `sprint7.demo.final` exige marcas de demostración; no es una puerta general para datos reales.

Se aplicaron `0000`–`0013` mediante Wrangler sobre una D1 **local y aislada**: 14/14 migraciones, 44 entradas de tipo tabla en `sqlite_master` (incluidas tablas internas de Wrangler/SQLite), `PRAGMA foreign_key_check` vacío. Tras ajustar la migración para exigir versión consecutiva y predecesora exacta, se repitió el ensayo Wrangler con el archivo final: **14/14**, integridad de claves sin errores. **63/63** pruebas Node y **10/10** SQLite pasaron; estas últimas cubren consulta aislada, carrera de versión, reaprobar una huella anterior, permisos de dirección, cadena de versiones y conservación inmutable. TypeScript dirigido, build Vinext de cinco fases y `drizzle-kit check` pasaron. Las pruebas alojadas de escritura, dos cuentas, recuperación, archivos R2 y descarga histórica siguen **[FALTA]**. El QA existente continúa en **v19**, sin migración 0013 ni formulario de aprobación; el Site comercial continúa en **v38**. El código candidato quedó en commit `42dab9ddf3a18d74ac2c76c9ea7965f1c170044f`, árbol `94c0243a967c557d4a80cce4fce9fa971b9375f6`, enviado a la rama privada. `main` remoto siguió en `696e071fe293d652198682c0fa4fc10ef90cf1cf`; el PR #1 continuó abierto como borrador.

### Preparación adicional del corte trimestral

La comprobación preliminar del trimestre ahora rechaza mediciones no numéricas, denominador cero o inválido cuando la regla lo exige, evidencia sin contenido, notas sintéticas sin `[SIMULADO PARA PRUEBA]` y procedencia distinta de `simulated` o `real`. Una prueba nueva cubre esos casos; la regresión Node quedó en **64/64**, y TypeScript dirigido pasó. Esto **no** crea el evento de cierre: todavía faltan una revisión de dirección que fije los IDs de las últimas revisiones por plan, el vínculo a una línea base aprobada, bloqueo de correcciones mientras el período esté cerrado, reapertura motivada y ensayo alojado de concurrencia e historial. No se debe presentar la vista preliminar como corte cerrado ni ofrecer descarga.

### Cierre y reapertura candidatos posteriores, aún sin despliegue

La rama añade `drizzle/0014_third_lord_hawal.sql` con `followup_period_events`: cadena inmutable por ciclo/trimestre, director activo de la misma organización, transición `closed → reopened → closed`, referencia a la línea base aprobada, IDs de los seguimientos seleccionados y snapshot con huella. La D1 impide `UPDATE`/`DELETE` de esos eventos y de las revisiones trimestrales; también bloquea nuevas revisiones mientras el último evento esté cerrado. El líder vuelve a poder preparar una corrección después de la reapertura. La acción de dirección exige que haya terminado el período, valida cobertura, compara la huella de planificación con la última línea base y comprueba versiones de plan/KPI/seguimiento al insertar. El texto de la interfaz separa cierre de descarga.

Prueba local: `0000`–`0014` en Wrangler D1 aislada **15/15** y `PRAGMA foreign_key_check` sin filas; se repitió tras agregar la validación de trimestre a la migración. **14/14** casos SQLite incluyeron cuatro de transición/bloqueo y el SQL real de inserción que rechaza una revisión obsoleta; **64/64** Node y TypeScript dirigido pasaron tras exigir archivo de evidencia para procedencia real. `drizzle-kit check` y build Vinext de cinco fases pasaron, incluido un build posterior al ajuste final de interfaz y motivo sintético. La UI y el servidor exigen `[SIMULADO PARA PRUEBA]` más una justificación concreta para decisiones sobre la organización ficticia. Las pruebas **[FALTA]** siguen siendo cierre/reapertura con dos cuentas nominales en Sites, persistencia alojada, fallo y reintento, lectura histórica, verificación R2, PDF fiel y autorización de descarga. La revisión anual aprobada tampoco está aún condicionada a cierres trimestrales para una eventual exportación anual. El QA alojado permanece v19 y el comercial v38; ninguno tiene estas migraciones ni eventos. El código candidato no constituye cierre de Sprint 10 ni entrega a clientes.
