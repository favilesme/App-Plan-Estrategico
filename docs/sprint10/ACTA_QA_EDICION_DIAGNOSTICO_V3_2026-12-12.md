# Sprint 10 · Corrección y verificación de edición del diagnóstico en QA v3

**Fecha de comprobación:** 12 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`. Organización y ciclo `[SIMULADO PARA PRUEBA]` descritos en el [acta de etapa 6](ACTA_ETAPA_6_VALORES_DIAGNOSTICO_QA_2026-12-12.md). No se usaron datos reales.

## Defecto observado y corrección

Al abrir **Editar** en la fila financiera v2, el encabezado y el texto mostraban la fila financiera, pero los selectores nativos conservaban opciones predeterminadas de una navegación previa: `Operativa` y otras clasificaciones. Guardar sin advertirlo podía cambiar la clasificación del registro. Se reprodujo en el Site QA v2 y se corrigió en la fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO/app/diagnostico/page.tsx` y en la fuente derivada QA `16_SPRINT_10_QA_DECISIONES/app/diagnostico/page.tsx`. El formulario se remonta al cambiar el ID/versión de la fila o el ámbito de un aporte nuevo; así cada selector toma el valor vigente de esa pantalla.

La corrección se limitó a la clave del formulario. No cambió esquema D1, reglas de permisos ni lógica de aprobación. La fuente principal anterior era el commit `d2525e408f9d854bbc2ed9194bb41b2ca2941e6d`, árbol `4724ef3e46dc726b24b92ad0b0e08e0fc2f92208`. La fuente QA previa era el commit `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`.

## Validación de fuente y despliegue

`git diff --check` y TypeScript dirigido (`tsc --noEmit -p tsconfig.sprint10-check.json`) pasaron en `09` y `16`. El build de la fuente QA pasó sus cinco fases con el Node instalado en el entorno de trabajo. El script auxiliar de empaquetado no encontró `npm` en su subproceso; se ejecutó el build directamente y se empaquetó la misma fuente. Esa incidencia de entorno no fue un fallo del código ni de publicación.

La fuente QA corregida quedó en commit `3bde01e84df7ee9026e4eb3e05e92bf7bacc8a6d`, árbol `3799a88a0d74fa8e56f9400387b539f721e725e7`. Sites guardó la versión **v3** `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_d89a18739a988191b3afd5355c428725`, con archivo SHA-256 `9331904085cb4552569d94a36908bf14995bfcfc39458ca494f5c52f0e8f35bd` (7 505 920 bytes, 210 archivos). El despliegue QA `appgdep_6b1e0c6ee8a081918e761c456fba088d` figura **succeeded** desde `2026-12-13T03:09:39Z` (12 de diciembre, 22:09 en Guayaquil), en `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site`.

Se reconsultaron Sites tras el despliegue: QA v3, acceso `custom` revisión 1, con `favilesme@gmail.com` propietario y tres visitantes existentes (`faviles@animapraxis.org`, `[CORREO RESERVADO · LÍDER A]`, `[CORREO RESERVADO · LÍDER B]`). El Site comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` permanece en **v38**, acceso `custom` revisión 8. No se amplió acceso ni se publicó Sprint 10 en comercial.

## Prueba alojada en la UI QA v3

1. Tras recargar la edición financiera `ef66cce2-d911-4004-addf-f52ec60b796c`, la UI mostró `Financiera`, `Dato aportado por el cliente` y `Documento` seleccionados, junto al texto y fuente guardados, versión 2.
2. Al abrir la edición comercial `153e7f46-6195-4bb2-b935-c1bcf9bd341b`, la UI cambió a `Comercial`, `Supuesto por validar` y `Fuente pendiente`, con su texto `[SIMULADO PARA PRUEBA]` y los `[FALTA]` conservados, versión 1.
3. Al abrir **Comercial 1 aporte** para un registro nuevo, la ruta ya no incluyó `edit`; el formulario apareció vacío, con `Comercial`, clasificación inicial `Dato aportado por el cliente` y botón **Registrar aporte**. No se envió el formulario.
4. La lista alojada siguió mostrando tres registros y cobertura de 3/3 ámbitos. Esta prueba de navegación no modificó D1.

**Resultado:** resuelto en QA el defecto de selectores persistentes para los recorridos probados. **Límite:** no prueba todos los navegadores, tamaños de pantalla ni la revisión del diagnóstico por el consultor. El consultor debe valorar el contenido desde su cuenta; la aprobación de la recopilación no convertiría el supuesto comercial en dato verificado. Sprint 10 sigue abierto.
