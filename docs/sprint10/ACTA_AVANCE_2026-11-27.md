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
| Regresión Node | **60/60** con Node 24.22.3, incluidos cinco casos Sprint 10 de cobertura y separación histórica. | Política pura y local, sin cuentas reales. |
| SQLite | **6/6**: cuatro concurrencias de Sprint 8 y dos casos Sprint 10; las 36 consultas de fuente ejecutaron sobre migraciones 0000–0012 y la evidencia quedó aislada por organización/ciclo. | SQLite local, no D1 alojada nueva. |
| TypeScript dirigido | `tsc --noEmit -p tsconfig.sprint10-check.json` pasó. | No equivale a todos los flujos UI. |
| Build | Vinext/Vite completó cinco fases y reconoció `/modulos/exportaciones`. | La ruta aparece con clasificación estática `?`; falta abrirla en Site QA autenticado. |

## Dictamen y pendientes

**Listo para revisión de código:** diagnóstico de fuentes/eligibilidad y documentación de las decisiones. **No listo para uso de cliente:** aprobación de línea base, cierre/reapertura trimestral, inmutabilidad, PDF de los dos informes, permisos y descargas históricas, aislamiento entre instancias/ciclos y prueba completa accesible. Falta la instancia nueva de propietario independiente y su comprobación de API/coste. No se creó, no se amplió acceso, no se usaron datos reales y no se publicó Sprint 10 en el Site comercial.

La propuesta de retener abierto un trimestre con un dato indispensable `[FALTA]` y de conservar el corte previo tras reapertura necesita prueba de concurrencia y decisión sobre excepciones. La lectura/descarga por dirección y consultor permanece pendiente de ratificación. El siguiente ensayo alojado debe usar un Site QA privado, fuente exacta de esta rama, D1 propia y datos ficticios; no sustituye la prueba independiente aplazada.
