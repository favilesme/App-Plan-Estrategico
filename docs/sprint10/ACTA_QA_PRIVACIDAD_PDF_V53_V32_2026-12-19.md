# Sprint 10 · Minimización de identificadores en PDF QA

**Corte:** 19-12-2026, 17:15 UTC. **Resultado:** corrección verificada para el PDF de planificación en QA; Sprint 10 permanece **NO-GO**. Datos `[SIMULADO PARA PRUEBA]`.

## Hallazgo y cambio

La extracción del PDF de planificación v7 alojado mostraba **29** ocurrencias de `created_by_user_id`, **168** de `updated_by_user_id`, **25** de `reviewer_user_id` y **14** de `approved_by_user_id`. También exponía identificadores internos en la línea de auditoría. Esos identificadores de cuenta no son contexto de planificación ni necesarios para leer la decisión; el ID del evento permite cotejar la autoría nominal dentro de D1.

El renderizador `sprint10-pdf-v8` omite campos cuyo nombre termina en `_user_id`, incluidos los anidados en JSON, y los campos operativos `created_by_member_id` y `updated_by_member_id`. En el cuerpo conserva los IDs de fuentes, versiones, decisiones y eventos de auditoría, que enlazan el informe con D1. La migración `0027_pdf_render_v8.sql` admite v8 y mantiene las versiones de render anteriores. Los PDF v1–v7 archivados no se reescribieron. Esta minimización por nombre de campo no corrige datos personales que un usuario pueda escribir dentro de texto libre: ese control permanece en el proceso y la política de datos.

## Pruebas

| Evidencia | Resultado |
| --- | --- |
| Fuente principal | 99/99 pruebas Node, 22/22 Python, TypeScript, ESLint focal, build y migraciones SQLite `0000`–`0027` aprobados. Pruebas específicas comprueban la ausencia de IDs de cuenta en planificación, trimestre y anual, incluidos JSON anidados. |
| Clon limpio del commit publicado | `f1405c87c245f0c9761ddcf6696a3cf580f68d18` coincide con `origin/codex/sprint10-qa-entrega`. Clon nuevo en `/tmp/sprint10-v8-clean`: `npm run install:ci` instaló 708 paquetes; `npm run build`, `npm run lint`, `tsc --noEmit`, 99/99 Node, 22/22 Python y migraciones SQLite `0000`–`0027` pasaron. Se usó Node 24.19.0 del entorno local para instalar y compilar. Los avisos de Vite sobre mapas de fuente y clasificación estática de rutas no causaron fallo. |
| Dependencias del clon | `npm audit --omit=dev --audit-level=moderate`: 0 vulnerabilidades. `npm audit --audit-level=moderate`: 8 moderadas en dependencias de desarrollo/compilación (`esbuild` indirecto de `drizzle-kit` y `fflate` indirecto de `vinext`); la salida propone cambios incompatibles con `--force`. No se aplicó una sustitución mayor sin regresión. El resultado total del audit es código de salida 1, aunque la compilación y las pruebas anteriores pasaron. |
| QA decisiones | Site `appgprj_6b0de6e68e708191a2781e4bb16177b6`, acceso `custom` rev1, fuente `3abfabbae5cce3b1a1b7f33de59f6cf72390d12d`, v53, despliegue `appgdep_6b26bb340d4c8191b195d770038b3e2b` `succeeded` a las 17:13:29 UTC. |
| QA instalación | Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, acceso `custom` rev1, fuente `9ad990096d5ed9c9192dc31818548f7b3d146423`, v32, despliegue `appgdep_6b26bb3ae7c08191bd0fdff94d076b7c` `succeeded` a las 17:13:35 UTC. |
| PDF v8 alojado | LB-1 `25478462-ba9d-4be6-8b41-fb1919ac68b1`, documento `db765da0-e27e-498b-9141-9090b23bbc83`, 667 610 bytes, SHA-256 `2a8859e8994f74bea070776fb654a2c4b478a291db129a77507419074a650921`, iguales en D1 y descarga. Auditoría `sprint10.export.issued` `7756262b-4922-460f-88db-23d79de81679` y `sprint10.export.downloaded` `e046ccbb-b489-4bba-ab2e-1082e9908ff2`. |
| Archivo v7 después del despliegue v8 | A las 17:20 UTC se descargó otra vez desde la lista histórica alojada el documento `990488d4-a731-4aa0-87ea-12c67077dbcd`: **752 709 bytes**, SHA-256 `a1f8e616c7b200d2809cc1b12a5d2c04b6eb19b9bf0c09203bf7d3b22e412952`, 86 páginas. Tamaño y huella coinciden con la fila v7 de D1 y la lista de la interfaz. El render v8 no reemplazó sus bytes históricos. Esta prueba corresponde al archivo de planificación; los cortes históricos siguen pendientes. |
| Extracción y aspecto | 204 encabezados de registros en v7 y v8; v8 tiene 76 páginas, ninguna vacía y todas marcadas `[SIMULADO PARA PRUEBA]`. La extracción v8 tiene **0** etiquetas `_user_id` conocidas y **0** identificadores con patrón de cuenta presentes en v7 (201 ocurrencias allí). Se inspeccionaron visualmente las páginas 1 y 76; título, decisión, vínculo de auditoría, manifiesto y pie son legibles. |
| Accesibilidad automática | veraPDF 1.30.4, PDF/UA-1: 106 reglas y 449 544 comprobaciones aprobadas, **0 fallidas**. La lectura humana con lector de pantalla y los PDF de corte alojados siguen pendientes. |

El informe actual sigue restringido al ensayo del propietario en QA. El Site comercial permanece v38. No se amplió acceso, usaron datos reales ni modificaron aprobaciones anteriores. Los criterios de salida de seguridad multirol, instalación nueva, cortes históricos y accesibilidad integral no quedan acreditados por este PDF.
