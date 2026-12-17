# Sprint 10 · Segundo cierre histórico y accesibilidad puntual en QA v26

**Consulta:** 17-12-2026, 19:51 UTC. **Alcance:** solo Sites QA con datos `[SIMULADO PARA PRUEBA]`. No hubo publicación Sprint 10 en el Site comercial ni cambio de audiencia.

## Cierre 2025-Q4 confirmado

La dirección comunicó que confirmó el cierre. Una nueva lectura de D1 del Site QA histórico `appgprj_6b2405d84940819183cd61c5d0936b57`, v8, muestra el evento `closed` v3 `098dcce4-90a8-4820-8a75-b9d6139ef49a`, creado el 17-12-2026 a las 17:52:41 UTC. Su `prior_id` apunta a la reapertura v2 `f1d31bb0-8c8b-40de-8286-0172bc24655b`. Fija Plan 1 v3 `a13b0382-1cf2-4bbb-b20f-719a2e80132b` y Plan 2 v6 `a5872d4f-9d7d-4f95-9e08-59272868d60f`, ambos con KPI final ficticio 80 y denominador 5. La huella registrada es `c9dbaa3627777f00a808b9d18e028800a882e97c144dec54beff3773ccbb8c25`.

La auditoría `sprint10.followup_period.closed` `ed0e1408-b8cc-442f-8044-104ef8dff873` coincide en actor de dirección, versión, fuentes y huella. El cierre original v1 `f18f4293-f256-4c8f-bc27-ff9f40cd6203` conserva sus fuentes y SHA-256 `9391da16b449e0ecf0ccbffdb73f3178e55448e7b35895f6439206b298bdc6c5`; la reapertura v2 sigue enlazada a él. El conector D1 trunca `snapshot_json`, por lo que la recomputación externa de esas huellas permanece `[FALTA]`. La línea base de este Site es una fixture técnica, sin evento nominal de aprobación; el cierre prueba el flujo histórico, pero **no habilita un PDF aprobado**.

## QA v26 de legibilidad

La fuente principal `09_SPRINT_6_APP_PLAN_ESTRATEGICO` incorporó el commit de código `e4ef9ca5497f888cc90b6787f00d00b200ddcd95`, árbol `5f77c29b84e7577c4f7d630c0aef85dca34e5be3`: los rótulos y estados interactivos de MDEP, acciones estratégicas y controles de presupuesto afectados pasaron de `text-xs` a `text-sm`. Pasaron lint, TypeScript y build de cinco fases; el cambio no altera reglas ni registros.

Se sincronizó ese código al checkout QA decisiones `16_SPRINT_10_QA_DECISIONES`, SHA `7c5c608e2a6eb183caa7f76930cfe7b698ea7044`, árbol `00ba24a9aa1b0572d6cfe82724af3c4e99f2efd7`. La comparación de `app`, `components`, `lib`, `drizzle`, `public` y `scripts` con la fuente principal no mostró diferencias de código. Site `appgprj_6b0de6e68e708191a2781e4bb16177b6` v26, versión `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_a937ee1335948191aa2e156440926ea6`, despliegue `appgdep_6b243c7109d48191bc099703bc81fc27` **succeeded** a las 19:48:07 UTC; archivo `sha256:d4d330596ac15b265f8ed50c848b465f842631c96f0a038e5187ec9947db5c74`.

En la sesión propietaria alojada se abrieron `/modulos/porter` y `/modulos/ejecucion`. Los resúmenes visibles de la acción A01, «Valor distintivo» y cuatro presupuestos devolvieron `font-size: 14px` mediante estilo computado. Se abrió la ficha «Valor distintivo» y un presupuesto sin modificar datos. El Site conservó acceso `custom` rev1 con tres visitantes externos; la línea base nominal y los cuatro PDF archivados conservaron IDs, huellas y tamaños en la comprobación posterior al despliegue. No aparecieron errores en los logs del Worker consultados tras v26.

**Límite:** este control puntual acredita carga, texto visible y tamaño de esos resúmenes. No acredita todos los formularios, foco y teclado por rol, zoom 200 %, lector de pantalla, errores ni PDF/UA. Esas pruebas siguen `[FALTA]` para el cierre del Sprint 10.

## Instalación nueva actualizada a v3

Se revalidó el Site de instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`: antes del cambio, v2, acceso `custom` rev1 solo propietario, D1 con 46 tablas, una organización ficticia y dos eventos de auditoría. El checkout `17_SPRINT_10_QA_INSTALACION` difería de la fuente principal únicamente en los tres componentes de legibilidad citados. Tras copiarlos, `diff -qr` de `app`, `components`, `lib`, `drizzle`, `public` y `scripts` no mostró diferencias.

Lint y TypeScript pasaron. El primer intento de build con el Node integrado de ChatGPT no pudo cargar la firma del módulo nativo Rolldown; `npm` no estaba disponible en ese `PATH`. Sin cambiar código, permisos ni firmas, el Node v24.24.0 del runtime local ejecutó las cinco fases de Vinext con éxito. La fuente se empaquetó y publicó en el **Site QA privado** como v3, SHA `34a539ea2456d2754965cde6afa912b40211cbba`, árbol `66771b558e7163ef1bd05b2a8de23ca160e4135e`, versión `appgprj_6b2431ebbcc4819181b971cd19d4e5e9~appgver_a3187c1ec2b88191ab288f2fa9a48ede`, despliegue `appgdep_6b243e5a19d88191a933625187db5fa2` **succeeded** a las 19:56:16 UTC.

Después del despliegue, el Site seguía activo en v3, acceso `custom` rev1 y cero visitantes externos. D1 conservó la organización `50691ee8-3643-405f-9084-09e4adc379e4` y los eventos `organization.created` `16246805-1498-4ce9-ba73-d2e45ac8ac3b` y `profile.saved` `a53b0f35-1c99-4b28-9e12-37cc53917e6b`; los logs consultados no devolvieron errores. El endpoint de autocomprobación R2 está limitado a desarrollo y devuelve 404 en producción, de modo que **R2 alojado en esta instalación permanece `[FALTA]`** hasta una emisión elegible. No se invitó a participantes ni se copió el secreto IA.
