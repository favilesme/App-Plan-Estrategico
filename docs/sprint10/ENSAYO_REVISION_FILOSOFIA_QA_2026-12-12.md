# Sprint 10 · Ensayo nominal de revisión de misión y visión

**Preparado:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** solo el Site QA privado `appgprj_6b0de6e68e708191a2781e4bb16177b6`, organización y ciclo `[SIMULADO PARA PRUEBA]`. **Estado:** decisión del consultor y verificación posterior `[FALTA]`.

## Selección humana y condición inicial

Francisco confirmó que dirección y líderes eligen para revisión **misión v3** (ID `364167a4-caa1-4beb-b6d0-0965009fd7c1`) y **visión v4** (ID `df8258a0-251a-4e78-bfbe-72fbe1050762`), ambas redactadas por `[CORREO RESERVADO · LÍDER B]`. D1 confirmó esas versiones y cero aprobaciones. El consultor nominal `faviles@animapraxis.org` está activo y su identidad de acceso quedó vinculada; aún no hay un evento suyo de revisión. No volver a guardar las declaraciones elegidas para esta prueba.

## Pasos para el consultor

1. Iniciar sesión con **`faviles@animapraxis.org`** y abrir `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site/organizacion/filosofia#enunciados`. Confirmar que la página corresponde a `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.` y no al Site comercial.
2. Leer el bloque «Enunciados del equipo», abrir las respuestas de origen de cada bloque y verificar que **Misión muestra versión 3** y **Visión versión 4**. Si alguna versión o texto cambió, detenerse y comunicarlo; la elección humana se refiere a las versiones exactas anteriores.
3. Evaluar por separado claridad, coherencia con las respuestas, viabilidad, diferenciación y horizonte. Escribir en «Fundamento de la revisión» una observación específica de **10 a 1500 caracteres**. Distinguir que son borradores sintéticos y evitar afirmar resultados empresariales reales.
4. Para cada declaración, elegir **Aprobar** o **Solicitar cambios** según su juicio metodológico. Esta es una decisión humana del consultor, no una instrucción de Codex para aprobar. Registrar una decisión por vez y comprobar el mensaje «Revisión registrada.»; no repetir el clic si aparece un error.
5. Si solicita cambios, comunicar qué debe corregir el equipo. Un líder o dirección prepara otra versión y el consultor la revisa de nuevo. No tratar la aprobación de una versión antigua como válida para una versión nueva.

## Verificación posterior por Codex

Al aviso de Francisco, releer `philosophy_statements`, `approvals`, `audit_events` y `module_progress` de la D1 QA. Comprobar para cada decisión: actor `faviles@animapraxis.org`, puerta `philosophy.mission` o `philosophy.vision`, estado elegido, fundamento, sujeto de la versión vigente, fuentes de las respuestas del bloque correspondiente y metodología; comprobar evento `philosophy.statement_reviewed` con el mismo actor. Si ambas declaraciones quedan aprobadas, esperar «2/2 enunciados aprobados» pero **valores pendientes**; no declarar filosofía ni Sprint 10 cerrados. Registrar IDs, horas, versiones, decisiones y límites sin copiar datos QA al comercial.

**Límite:** el consultor y el propietario de esta instancia son cuentas distintas de Francisco; la prueba demuestra separación técnica por cuenta/rol, no independencia entre personas. El ingreso y la visibilidad de controles no sustituyen una revisión efectivamente registrada.
