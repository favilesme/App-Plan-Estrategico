# Sprint 10 · Revisión diagnóstica nominal y puerta FODA

**Estado posterior:** el 21-12-2026 se verificaron las aprobaciones de valores y el quórum FODA; ver [acta actual](ACTA_QA_VALORES_Y_QUORUM_FODA_2026-12-21.md). Las cifras pendientes de abajo describen el corte del 20-12-2026.

**Corte:** 20-12-2026, 02:39 UTC. **Entorno:** [QA instalación nueva](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site), Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v32, acceso `custom` rev1. Datos `[SIMULADO PARA PRUEBA]`.

## Evidencia D1

La aprobación `b1608048-f832-4af4-99d3-95019e9f0791`, puerta `diagnostic.review`, estado `approved`, se creó el 20-12-2026 a las 02:37:41 UTC. Su `reviewer_user_id` coincide con el miembro activo de rol `consultant` de esta instancia; el evento `diagnostic.reviewed` `7443de7d-fe57-4146-a6f7-5632a16eea9c` conserva el mismo autor, sujeto y fecha. El sujeto fija exactamente los tres antecedentes `4823652f…:v1`, `8dbba458…:v1` y `c4525b29…:v1`, todos clasificados `supuesto`. El fundamento marca el ensayo como sintético y aclara que la aprobación de la recopilación no convierte hipótesis en datos verificados. `module_progress.diagnostico` pasó a `approved`.

La afirmación comunicada de que los tres valores también fueron aprobados **no aparece aún en D1**: hay tres `value_behaviors` v1, pero ninguna fila `philosophy.value` en `approvals` ni evento `philosophy.value_reviewed` en las 38 filas de auditoría leídas. `module_progress.organizacion` sigue `in_progress`. Se solicitó al consultor revisar cada set desde su cuenta y registrar las tres decisiones individualmente; no se atribuye una aprobación que no consta.

## Siguiente puerta verificada

La pantalla alojada de [FODA base](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda) muestra lista v1, revisión 6, en borrador, con F1, F2, D1, D2, O1 y A1, cada uno con evidencia. Indica «Lista completa para la validación humana» y **0/3 participaciones válidas**, dirección pendiente. D1 tiene `foda_validations=0` y `foda_sets.status=draft`. Líder A, Líder B y dirección pueden registrar sus participaciones nominales conforme a la [guía FODA](GUIA_VALIDACION_FODA_INSTALACION_NUEVA_2026-12-19.md). No se congela la lista hasta completar el quórum y resolver la duda metodológica prevista.

QA decisiones sigue v53 y el Site comercial v38; no se modificaron sus datos, permisos ni aprobaciones en esta comprobación. **Sprint 10 sigue NO-GO.**
