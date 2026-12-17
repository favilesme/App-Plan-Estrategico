# Sprint 10 · Dictamen de QA al 17 de diciembre de 2026

**Estado: abierto.** Este dictamen cubre exclusivamente datos `[SIMULADO PARA PRUEBA]`. **Decisión posterior de Francisco:** una instancia de propietario independiente ya no es requisito de calidad del Sprint 10, porque la cuenta `favilesme@gmail.com` instaló la aplicación en Sites QA. Esta decisión sustituye el criterio anterior, que primero se había aplazado. Siguen pendientes las comprobaciones de los dos informes, accesibilidad, permisos, costo de IA y entrega reproducible. No hay autorización para publicar Sprint 10 en el Site comercial ni usar datos reales.

## Entornos y fuente

| Entorno | Estado comprobado |
| --- | --- |
| Fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO` | Rama `codex/sprint10-qa-entrega`, SHA `fb8ce1d2e15ec6062b544d514eff7cf7ee610149` antes de este dictamen; no se usaron `11`–`14` como fuente de producción. Código, actas y guías se publicaron en esa rama pública después de comprobar que no contenían secretos ni correos QA de líderes. |
| Site comercial | `appgprj_6abc6d91fa28819199f0ffb91eaa5a00`, v38, acceso custom revisión 8, cinco visitantes. Fuente comercial `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. D1 comercial conserva 42 tablas; no tiene tablas Sprint 10. Sin cambios Sprint 10. |
| QA decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v21, despliegue `appgdep_6b24266f5e588191afa81da9f753907f`, acceso custom revisión 1, tres visitantes. D1/R2 propios y clave IA configurada como secreto solo para QA. |
| QA histórico | `appgprj_6b2405d84940819183cd61c5d0936b57`, v8, despliegue `appgdep_6b241d76544081919d475217d919effb`, acceso custom revisión 1, tres visitantes. D1 propia, ciclo sintético 2025 y captura técnica de planificación sin aprobación nominal. |

## Evidencia favorable

- El recorrido nominal sintético del QA de decisiones llegó a la línea base de planificación v1 aprobada por dirección, con auditoría y huella. Los dos líderes y el consultor participaron desde cuentas diferenciadas; el expediente de cada etapa está en `docs/sprint10/`.
- En QA histórico, dos líderes registraron seguimientos Q4. Dirección cerró v1, una sesión de líder comprobó el bloqueo de nuevas correcciones, dirección reabrió v2 y confirmó cierre v3. La v3 fija Plan 1 v3 y Plan 2 v6. D1 y auditoría coinciden en actor, ID, versiones y huella; el cierre v1 mantiene su huella anterior. La v6 fue registrada por el propietario como **operador QA**, no en nombre del líder. Las v4/v5 contradictorias siguen visibles y no se sobrescribieron.
- Se corrigió la UX de seguimiento: el formulario advierte que todos los campos anteriores se precargan y exige confirmación explícita de coherencia. La dirección debe revisar y confirmar esa coherencia antes de cerrar. Ambos controles se probaron con build; la v6 y el cierre v3 se registraron en QA v8.
- QA decisiones emitió un **PDF de planificación** desde línea base nominal: 60 páginas, 312 951 bytes, SHA-256 `8cd5880d0eba6b80d94344478c77a65091da387af42462157a137f5c533c1e5c`. D1, R2 y dos descargas del navegador coincidieron en bytes y huella. La descarga anónima devolvió 401. La UI v20 conserva el enlace al abrir Exportaciones sin parámetro temporal.
- La fuente pasó TypeScript, build Vinext de cinco fases en ambos QA, 19 pruebas dirigidas de política/concurrencia/PDF y la prueba SQLite de migraciones hasta `0016`, incluida la corrección del prefijo R2. La secuencia de instalación, manual por rol y guía Skool fueron actualizados; no se publicaron en Skool.

## Defectos y límites abiertos

1. **PDF de corte histórico elegible [FALTA].** El QA histórico prueba cierre/reapertura, pero su captura de planificación no tiene aprobación nominal y no permite una descarga aprobada. El QA de decisiones tiene línea base nominal, pero sus planes empiezan en 2027 y no posee un trimestre concluido con seguimiento. La ruta candidata de PDF trimestral necesita una instancia/ciclo que reúna ambos requisitos y permita probar lectura, denegaciones y bytes históricos.
2. **Corte anual [FALTA].** El ensamblador actual contiene solo el trimestre. La UI y el PDF candidato lo rotulan así. Falta definir la composición de períodos, la relación de líneas base cuando cambia la planificación durante el año, la revisión anual aprobada y observaciones, la fuente versionada y su prueba alojada. No se ofrece descarga anual.
3. **Accesibilidad integral [FALTA].** Hubo comprobaciones parciales de nombres y reflujo en QA anterior. En Exportaciones v20, 24 controles visibles y ningún campo visible sin etiqueta; el intento de viewport 320 px no cambió el ancho efectivo del navegador. No se completaron teclado integral, foco, VoiceOver, zoom 200 %, contraste de todas las vistas y roles. El PDF descargado carece de estructura etiquetada para lector de pantalla.
4. **Fidelidad editorial del PDF [FALTA].** Se comprobó cobertura de familias y una muestra visual de páginas 1, 30 y 60. No se cotejó semánticamente cada una de las 204 filas de planificación contra el PDF ni el diseño contra todas las secciones de las maquetas conceptuales.
5. **IA y costo [FALTA de evidencia independiente].** El propietario informó 1234 tokens y USD 0 para una propuesta exitosa. No se leyó su panel de facturación. No se atribuye un cargo observado a partir de la cifra informada.
6. **Entrega reproducible y regresión final [FALTA].** El prompt se ejercitó parcialmente al crear Sites QA y aplicar migraciones; falta un ensayo completo desde el commit candidato, incluyendo restauración, errores, ciclos, denegaciones de PDF por rol y pruebas de regresión posteriores a la última versión QA. La cuenta propietaria `favilesme@gmail.com` puede acreditar la instalación; no se exige otra persona propietaria.

## Próximas decisiones y acciones

1. Diseñar el corte anual con período de doce meses y línea base por trimestre; confirmar la regla de composición antes de implementar un documento que pueda atribuir decisiones equivocadas.
2. Preparar un escenario QA **con línea base nominal y trimestre concluido**. Solo entonces emitir el PDF trimestral y verificar autoría, cortes históricos, seguridad, bytes y contenido en Sites.
3. Resolver la accesibilidad de los PDF, completar la revisión de teclado/lector de pantalla y contrastar todas las secciones de exportación.
4. Repetir el prompt de instalación con el commit final y documentar la invitación nominal de Francisco ya realizada. Registrar evidencia de acceso y costos de IA desde el panel de la cuenta propietaria `favilesme@gmail.com` sin copiar credenciales ni facturación privada al repositorio.
5. Solicitar **autorización comercial específica de Sprint 10** únicamente después de presentar una candidata verificada. No se considera cerrado ni entregable a clientes.

**Trazabilidad detallada:** [acta de seguimiento, PDF y cierres](ACTA_SEGUIMIENTO_Q4_HISTORICO_Y_CANDIDATO_PDF_2026-12-17.md), [contrato de exportación](CONTRATO_EXPORTACION.md), [prompt de instalación](PROMPT_INSTALACION_Y_ENSAYO.md), [manual por rol](MANUAL_BREVE_POR_ROL.md) y [formación Skool](GUIA_FORMACION_SKOOL.md).

**Avance posterior:** la [regla candidata anual](REGLA_CORTE_ANUAL_Y_PRUEBAS_2026-12-17.md) pasó pruebas de cuatro cierres, reapertura, línea base nominal y revisión anual aprobada vinculada. Las migraciones `0017` y `0018` pasaron en SQLite temporal; TypeScript, ocho pruebas dirigidas de política/PDF y build Vinext pasaron. QA decisiones v21 desplegó la fuente candidata y el archivo anterior se descargó sin cambiar bytes ni huella. El render v2 marca `[SIMULADO PARA PRUEBA]` en cada página sintética, comprobado localmente. **[FALTA]** comprobar directamente los disparadores nuevos alojados, emitir un PDF v2 y un corte elegible, y conectar la política anual a un PDF. Véase [acta v21](ACTA_SEGUIMIENTO_Q4_HISTORICO_Y_CANDIDATO_PDF_2026-12-17.md).

**Ensamblador anual local:** una prueba adicional produjo un PDF multipágina desde cuatro cierres sintéticos y confirmó la presencia de los cuatro trimestres y la marca de prueba en cada página. Este código se añadió después de QA v21; **[FALTA]** evento anual versionado, archivo y descarga D1/R2, permisos y ensayo alojado. La prueba local no sustituye un corte anual real en Sites.
