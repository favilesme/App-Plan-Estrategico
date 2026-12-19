# Sprint 10 · Corrección XMP y validación PDF/UA-1 en QA

**Corte:** 19-12-2026, 17:04 UTC. **Estado del Sprint:** NO-GO. Solo datos `[SIMULADO PARA PRUEBA]`.

## Defecto observado y corrección

Se descargó nuevamente el PDF de planificación archivado v6 `b08ccb6c-3559-46af-8ce5-c469e08a5e29` en QA decisiones. Los 752 037 bytes conservaron la huella D1 `0cb98ed9a8d19bd10a2b8fceb521b8cacef8796ba4f255372bf7e6ccedbdfdd6`. veraPDF 1.30.4, perfil PDF/UA-1, informó **1 regla y 1 comprobación fallidas**: el catálogo carecía del flujo `/Metadata` XMP exigido por ISO 14289-1:2014, 7.1 prueba 8. El archivo histórico permanece inmutable.

El renderizador v7 agrega un flujo de metadatos XMP al catálogo, con `dc:title` igual al título Info, idioma `es-EC` y `pdfuaid:part=1`. Escapa caracteres XML del título. La migración `0026_pdf_render_v7.sql` admite v7 y conserva la admisión de v1–v6, sin modificar filas archivadas. La etiqueta PDF/UA por sí sola no acredita accesibilidad: se verificaron además el perfil automático y la descarga real.

## Ensayos y evidencia

| Prueba | Resultado |
| --- | --- |
| PDF local sintético v7 | veraPDF 1.30.4 PDF/UA-1: 106 reglas aprobadas, 0 fallidas; 477 comprobaciones aprobadas. |
| Código fuente | 99/99 pruebas Node; 6/6 pruebas focales PDF; TypeScript y ESLint focal aprobados; build aprobado con Node v24.19.0. |
| SQL | Migraciones `0000`–`0026`, archivo histórico, permisos nominales y rechazo entre organizaciones aprobados. |
| QA decisiones | Site `appgprj_6b0de6e68e708191a2781e4bb16177b6`, acceso `custom` rev1; fuente `909fb8f6dac8ce7b672a3d1b16c63c358bca72a7`, v52 y despliegue `appgdep_6b26b8b2ea84819193cbaf4ec019a46b` `succeeded` a las 17:02:48 UTC. |
| QA instalación | Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, acceso `custom` rev1; fuente `fcc8166b63bb9f323f70728c1d5ff670f567dbe2`, v31 y despliegue `appgdep_6b26b8ba0d0c819180ee4ad1b0f51155` `succeeded` a las 17:02:56 UTC. |
| PDF alojado de planificación | LB-1 `25478462-ba9d-4be6-8b41-fb1919ac68b1`, documento `990488d4-a731-4aa0-87ea-12c67077dbcd`, render v7, 752 709 bytes, SHA-256 `a1f8e616c7b200d2809cc1b12a5d2c04b6eb19b9bf0c09203bf7d3b22e412952`. Descarga por la sesión del propietario; SHA y tamaño locales iguales a D1. Auditoría D1 `sprint10.export.issued` y `sprint10.export.downloaded` con el mismo ID. |
| PDF alojado v7 | 86 páginas A4, etiquetado; veraPDF PDF/UA-1: 106 reglas aprobadas, 0 fallidas; **521 110 comprobaciones aprobadas, 0 fallidas**. |

La prueba automática PDF/UA no reemplaza la lectura humana con lector de pantalla ni la revisión visual de orden, semántica y utilidad de 86 páginas. El PDF v7 procede del QA de decisiones; los PDF trimestral y anual elegibles de la misma instalación nueva siguen `[FALTA]`. No se tocó el Site comercial v38, sus datos ni aprobaciones anteriores. No se declara Sprint 10 cerrado ni entrega a clientes.

## Instalación limpia y ajuste de regresión · 17:07 UTC

Un clon nuevo de GitHub del commit `a92d97fa85fc0454c999d240b9d235fd10b82eed` instaló 708 paquetes con `npm run install:ci`, compiló, pasó TypeScript, ESLint, 99/99 Node y migraciones SQLite `0000`–`0026`. La primera ejecución de Python encontró **dos fallos de mantenimiento de pruebas**: `sprint10_organization_singleton.py` y `sprint10_recovery.py` exigían literalmente la lista `0000`–`0025`, por lo que rechazaban la migración nueva aunque esta sí se aplicaba. Se sustituyó ese límite fijo por una comprobación de numeración continua hasta la longitud real de las migraciones. El clon avanzó desde GitHub al commit `eb9101777995fd3ab529fa55fc9f45b3792ef475`, que incorpora esa corrección, y ejecutó **22/22 pruebas Python satisfactorias**. El árbol quedó limpio. Este segundo commit cambia pruebas y acta, no el código desplegado en QA v52/v31.
