# Sprint 10 · Salto por teclado y estructura del PDF

**Comprobación:** 17-12-2026, 20:23 UTC. **Ámbito:** fuente candidata, QA decisiones y QA instalación con datos `[SIMULADO PARA PRUEBA]`. No se amplió acceso ni se publicó en el Site comercial.

## Entornos antes del despliegue

Se revalidaron GitHub `main` `696e071fe293d652198682c0fa4fc10ef90cf1cf`, referencia comercial `10_SPRINT_6_SITE_SOURCE` `28f81a91a36c90667b6b597e041037b54f46fb26` (árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`), Site comercial v38 `custom` rev8, QA decisiones v28 `custom` rev1 con tres visitantes, QA instalación v5 `custom` rev1 sin visitantes y QA histórico v8 `custom` rev1. D1 comercial contenía 42 tablas, QA decisiones e instalación 46 cada una y QA histórico 44; las dos primeras D1 QA tenían las tablas de exportación. No se copiaron datos entre entornos.

## Corrección y pruebas

`AppShell` tenía un elemento `<main>` pero el primer foco llegaba a la barra lateral. Se añadió «Saltar al contenido principal» como primer enlace de teclado, visible al recibir foco, y un destino enfocable en el `<main>`. Fuente principal y GitHub rama `codex/sprint10-qa-entrega`: commit de código `0df81166ab87b47322c7ac3da4f4476daa537c0a`, árbol `e8b0f9d703d15201c7be080c4c487146d811479b`. TypeScript, ESLint del componente y build Vinext de cinco fases pasaron.

| Entorno | Resultado |
| --- | --- |
| QA decisiones | Fuente `05fc2096cdec75f1211b72304ac5073975511d7c`, árbol `94116a0626aa3fe3b958485c225cc52be1012c01`, archivo `sha256:8dc019f56abbaff3fcb3c0e12428d89030db9dab7a9158812a3bfc7660021383`; v29, despliegue `appgdep_6b24444f3b308191968c66f020ddcd89` **succeeded** el 17-12-2026 a las 20:21:41 UTC. Acceso `custom` rev1, tres visitantes externos. |
| QA instalación | Fuente `e4b0852b59b23b50687a2f2309c910d74e22b172`, árbol `955aaec3943e5abef6300caa848e9505fb99806b`, archivo `sha256:a1bee89f0220185547bc395f4dac32c7bdb4001c871bc185004d352b9c7e9972`; v6, despliegue `appgdep_6b24445716608191addc17cfa394ccb3` **succeeded** a las 20:21:48 UTC. Acceso `custom` rev1, cero visitantes externos. |
| Regresión de datos | Los cuatro ID y SHA-256 de PDF de planificación siguieron en D1 de QA decisiones; la organización ficticia y sus dos eventos de auditoría siguieron en QA instalación. Logs Worker consultados: cero errores recientes en ambos Sites. Comercial continuó en v38. |

En Exportaciones alojada de QA decisiones v29, el primer Tab enfocó el enlace de salto. Se observó visible en posición fija `(16, 16)` y tamaño `231 × 48` píxeles. Enter cambió el fragmento de URL a `#contenido-principal`, enfocó el elemento `MAIN` con ese ID y el Tab siguiente enfocó «Abrir menú», dentro del contenido principal. Con viewport de 640 × 720 y 320 × 700 no hubo desplazamiento horizontal del documento; el menú móvil se abrió mediante Enter. El viewport se restauró a 1280 píxeles. Esto comprueba una ruta y la sesión propietaria, no todas las vistas ni roles ni zoom real al 200 %.

## Límite del PDF archivado

Se inspeccionó el archivo de planificación v5 descargado del Site QA en el ensayo anterior: 751 908 bytes, 86 páginas, SHA-256 `8e2e70974513bfaf10878975ce6b906c50efe6551e02fed426adb935ada9300b`. `pdfinfo` devolvió `Tagged: yes` y `Metadata Stream: no`; la lectura del catálogo con `pdf-lib` devolvió idioma `es-EC`. Su árbol lógico expuesto por Poppler contiene `Document`, un `H1`, 39 `H2` y 1 939 `P`; los registros se presentan como párrafos de clave y valor. Esta inspección técnica no demuestra orden de lectura completo, manejo con lector de pantalla ni conformidad PDF/UA. La prueba de PDF accesible sigue **[FALTA]**.

**Dictamen:** el salto de navegación quedó probado en QA; la accesibilidad integral y la conformidad del PDF siguen pendientes. Sprint 10 permanece abierto.
