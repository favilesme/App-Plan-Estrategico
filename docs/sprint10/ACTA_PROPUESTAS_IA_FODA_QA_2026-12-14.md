# Sprint 10 · Propuestas IA FODA en Site QA

**Fecha:** 14 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`. Todo el escenario es `[SIMULADO PARA PRUEBA]`. Esta acta registra la secuencia desde las propuestas IA provisionales hasta el cierre humano de la matriz. Cada apartado conserva el estado de su momento; la última sección contiene el estado vigente. El consumo monetario informado por el propietario no se ha comprobado independientemente en su cuenta.

## Configuración y despliegue

- El propietario informó que configuró `OPENAI_API_KEY` solo en QA. El conector Sites confirmó el nombre de la variable como **secreto**, con valor oculto, en la revisión de configuración **3**, actualizada `2026-12-14T13:23:44.208824+00:00`. El Site mantuvo acceso `custom`, revisión 1, y versión de fuente **v10**.
- El despliegue anterior `appgdep_6b1f5ca96c548191b6c65776531a2db1` aún usaba la revisión de configuración **1**. Por ello, la matriz alojada seguía mostrando «Preparar propuesta con IA» deshabilitado. Se volvió a desplegar **la misma versión v10**, sin cambios de código ni de audiencia, solo en QA.
- Nuevo despliegue QA `appgdep_6b1fee96f1808191aa17d5b46ee3c8bc`, estado `succeeded`, configuración **revisión 3**, a las `2026-12-14T13:26:51.657668+00:00`. Versión `appgprj_6b0de6e68e708191a2781e4bb16177b6~appgver_3375892570cc8191a19ae09d9d7048d3`. Tras recargar, el botón quedó habilitado.

## Ensayo alojado y lectura D1

Matriz `f6f3ca1b-7e02-44a4-8a4a-de10e3525f66`, FODA base v2, matriz v1, ligada a snapshot `cbed1904-3f40-4069-9cd7-c7ef59dd872f`. Se solicitó **una propuesta por cruce** desde la sesión propietaria `favilesme@gmail.com` y se comprobó el resultado en la pantalla y en D1.

| Cruce | Propuesta IA | Registro D1 y auditoría |
| --- | --- | --- |
| FO, F1 × O1 | **3**, provisional. La explicación relaciona preparación y cierre documentados de los talleres con la convocatoria ficticia, y advierte que esta no garantiza demanda real. | `foda_cross_scores.id=f42f2104-f87e-4769-b395-0bff7d02b2d8`; evento `foda.ai_suggestion_created` `a3574caf-f1c5-4b3e-8f96-d2bfa09bbb2b` a las `2026-12-14 13:27:06` UTC, actor `favilesme@gmail.com`, modelo registrado `gpt-4.1-mini`, `provisional=true`, dos IDs de evidencia. |
| DA, D1 × A1 | **9**, provisional. La explicación relaciona la falta ficticia de una tabla consolidada con el acortamiento ficticio del plazo y plantea un posible impacto elevado. | `foda_cross_scores.id=021e520a-10fc-40b7-af74-df5f00288769`; evento `foda.ai_suggestion_created` `81f6987c-75c2-441b-854a-56241073dacd` a las `2026-12-14 13:27:22` UTC, mismo actor y modelo, `provisional=true`, dos IDs de evidencia. |

En ambos registros, `final_score` y `final_rationale` permanecen **nulos**, `final_evidence_ids_json=[]` y `updated_by_user_id` es nulo. La matriz pasó de revisión 0 a **2** y permanece `status=draft`, sin `approved_by_user_id` ni `approved_at`. `planning_baselines` y `followup_period_events` siguen con **cero filas**. Por tanto, las llamadas IA no se confundieron con una calificación ni aprobación humana.

## Dictamen y siguiente puerta

**Criterio parcial superado:** la clave configurada como secreto en QA fue aplicada al despliegue; las dos propuestas sintéticas se generaron, mostraron, persistieron y auditaron como provisionales. Esto acredita ejecución de llamadas IA desde este Site, pero **no acredita el coste facturado, saldo, límites ni titularidad de la cuenta API**; ese control corresponde al propietario desde su cuenta, sin compartir claves.

La dirección y los líderes deben **elegir las dos calificaciones finales** con fundamento y evidencia desde sus sesiones nominales; luego se completan FA/DO, votaciones, revisión del consultor y aprobación de dirección. El asistente no tomará esas decisiones humanas por ellos. Los módulos posteriores, los PDF y la accesibilidad completa aún requieren ensayo. El Site comercial no se modificó y Sprint 10 sigue abierto.

## Actualización posterior: calificaciones finales y consumo reportado

**Consulta D1:** 14 de diciembre de 2026, después de la notificación del usuario. Esta actualización conserva el estado anterior como corte histórico; las afirmaciones de los apartados previos describen el momento de generación de las propuestas.

| Cruce | Decisión guardada en QA | Evidencia de autoría y versión |
| --- | --- | --- |
| FO, F1 × O1 | Nota final **3**; fundamento: «[SIMULADO PARA PRUEBA] Los criterios y la recomendación de IA son acertados.»; dos evidencias del par vinculadas. | `foda_cross_scores` `f42f2104-f87e-4769-b395-0bff7d02b2d8`, versión 2, actualizado `2026-12-14 13:35:55` UTC. Evento `foda.cross_scored` `0c2fac63-d15c-468e-a2a0-fc6eb856da1b`, actor `favilesme@gmail.com`. |
| DA, D1 × A1 | Nota final **9**; mismo fundamento sintético y dos evidencias del par vinculadas. | `foda_cross_scores` `021e520a-10fc-40b7-af74-df5f00288769`, versión 2, actualizado `2026-12-14 13:37:11` UTC. Evento `foda.cross_scored` `7e6d9765-21c3-40f1-b285-8ba646b4a993`, actor `favilesme@gmail.com`. |

**Distinción de autoría:** el usuario informó que dirección y líderes acordaron las notas y actuaron desde sesiones nominales. La D1 acredita **dos guardados realizados por la cuenta de dirección/propietario** `favilesme@gmail.com`; no registra una acción de guardado de `[CORREO RESERVADO · LÍDER A]` ni de `[CORREO RESERVADO · LÍDER B]` para estos dos puntajes. Un acuerdo previo entre personas no se puede inferir de esos dos eventos. La matriz está en revisión **4**, `status=draft`; `foda_matrix_votes` y `foda_qualitative_notes` tienen **cero filas**, y no existe aprobación de la matriz. La elección guardada no equivale a voto o aprobación de los líderes.

**Hallazgo de calidad:** los dos fundamentos finales son idénticos y se limitan a aceptar la recomendación IA; no explican la intensidad particular de FO=3 ni de DA=9. La presencia de dos evidencias por cruce satisface la vinculación técnica, pero este texto no demuestra una valoración humana específica del caso. Corregir el fundamento en cada cruce antes de la validación del equipo; cualquier nueva edición debe conservar su versión y auditoría. No se sustituyen estas decisiones sin acción humana nominal.

**Uso de IA:** el propietario informó **1234 tokens** y **USD 0** por el ensayo. Es un dato aportado por el usuario, no una lectura independiente de la cuenta API, de sus cargos o de su saldo; `[FALTA]` un comprobante de uso/coste del período si se requiere cerrar ese criterio con evidencia de cuenta. D1 acredita las dos propuestas y el modelo registrado, pero no almacena aquí el coste facturado.

**Siguiente puerta:** completar las interpretaciones humanas FA y DO, después los votos nominales de los tres líderes, la revisión del consultor y la decisión de dirección. Mantener separadas propuesta IA, nota final, voto, revisión y aprobación. Sprint 10 sigue abierto. El usuario autorizó expresamente publicar **esta acta** en GitHub; esa autorización no incluye el Site comercial.

## Aclaración del flujo de participación de líderes

La captura del 14 de diciembre muestra a un líder el **mismo registro compartido** de calificación final que guardó dirección; no es un formulario privado por participante. El código permite que cualquier líder activo edite ese registro mientras la matriz esté en borrador. **No se exige que cada líder vuelva a guardarlo**: enviar el formulario sin cambiar nota, fundamento ni evidencias no crea nueva versión ni un evento de participación. Varias ediciones sucesivas antes del voto solo cambian la revisión de la matriz y la autoría del último guardado.

Si el equipo mantiene FO=3 y DA=9, basta con que **un líder o dirección** precise una vez el fundamento propio de cada cruce. Las interpretaciones FA y DO son otros dos registros compartidos; puede prepararlas un líder designado. DA=9 deja la debilidad D1 como P1 según la regla de prioridad de esta matriz, por lo que también se requiere su análisis de vulnerabilidad. En la lectura D1 de esta aclaración, `foda_qualitative_notes`, `foda_vulnerabilities` y `foda_matrix_votes` tienen **cero filas**.

Solo después de completar esos registros aparece «Registrar mi revisión». Entonces **cada uno de los tres líderes activos, incluido dirección, entra con su propia cuenta** y elige validar, plantear duda o solicitar cambios, con fundamento nominal. Esos votos se ligan a la revisión exacta de la matriz; una edición posterior deja de contarlos para la revisión vigente. Con quórum, el consultor revisa y dirección decide el cierre. Así se acredita la participación individual sin sobrescribir tres veces la calificación compartida.

## Nueva revisión: fundamentos guardados por Mainesmo

**Lectura D1:** 14 de diciembre de 2026, después del aviso del usuario. Los eventos `foda.cross_scored` `9c0881b8-7faf-421a-a200-1d230a5bfe75` (DA, `2026-12-14 13:55:50` UTC) y `8bfdb1f8-a9f4-44b5-897c-c2a2039620db` (FO, `2026-12-14 13:57:33` UTC) atribuyen ambos cambios a `[CORREO RESERVADO · LÍDER A]`. Los dos registros de cruce llegaron a versión **3**; la matriz a revisión **6**, todavía `draft`. Permanecen FO=3 y DA=9, cada uno con sus dos evidencias vinculadas. Este es el primer guardado de esos cruces acreditado en la sesión nominal de ese líder; **no es aún su voto de revisión**.

**Evaluación de contenido:** ambos fundamentos relacionan ahora factores del par, lo que mejora la frase genérica anterior. Sin embargo, FO habla de empresas que «requieren nuestros servicios», mientras O1 y su evidencia solo describen una **convocatoria ficticia**, sin demostrar demanda real. DA menciona «cambios en el mercado», aunque A1 y su evidencia describen únicamente un **acortamiento ficticio del calendario**. Los textos tampoco explican expresamente por qué la relación FO es media (3) y la DA alta (9). Se recomienda una precisión de cada fundamento antes del voto, sin cambiar las notas por inferencia del asistente.

`foda_qualitative_notes`, `foda_vulnerabilities` y `foda_matrix_votes` siguen con **cero filas** en esta lectura. Dirección, Helenita y Mainesmo aún no tienen votos de validación de la revisión 6. El criterio de matriz aprobada permanece pendiente; ninguna aprobación previa se modificó.

## Nueva revisión: FA, DO y vulnerabilidad registrados por dirección

**Lectura D1:** 14 de diciembre de 2026, posterior al aviso del usuario. La dirección `favilesme@gmail.com` guardó la vulnerabilidad D1 (`foda.vulnerability_saved`, evento `a47c73fa-ec69-4977-9192-03c051e4defc`, `2026-12-14 14:06:02` UTC), FA (`foda.qualitative_note_saved`, `6cad5749-7568-47b1-a11d-051a08ea83df`, `14:07:12` UTC) y DO (`foda.qualitative_note_saved`, `bd5de58e-afab-41b0-ac47-e4c90d4d7e7e`, `14:09:09` UTC). La matriz está en revisión **9**, `draft`, sin votos ni aprobación. Los registros enlazan D1 a su evidencia, FA a F1 y A1, y DO a D1 y O1.

**Cálculo de vulnerabilidad:** impacto `Alta` = 100, probabilidad `Media` = 75 y capacidad de acción `Alta` = 75 según la regla de la app; grado **75** (`100 × 75 ÷ 100`) y zona **Crítico** (grado >65 y capacidad >35). Es un cálculo metodológico a partir de tres elecciones humanas, no una medición real.

**Hallazgos de contenido antes del voto:**

1. FA dice «Una falta de preparación y documentación...», pero F1 es precisamente la **preparación y el cierre documentados** que podrían mitigar el plazo menor de A1. El texto invierte el sentido de la fortaleza vinculada.
2. DO concluye que la convocatoria «no sería aprovechada». La D1 documenta una limitación del seguimiento, no que sea imposible participar; la convocatoria O1 es ficticia y no acredita demanda. Conviene formular un riesgo o condición de mejora, no un resultado cierto.
3. En vulnerabilidad se afirma «falta de registro» y «mal hábito desarrollado». D1 sí tiene **actas separadas**; falta consolidación, y el supuesto hábito no está documentado en la evidencia vinculada. El fundamento de probabilidad media requiere una justificación que distinga hipótesis de dato.
4. Los tres nuevos textos carecen de la marca literal `[SIMULADO PARA PRUEBA]` dentro del campo, aunque el proyecto y los factores están marcados. Para conservar la procedencia en futuras exportaciones, añadirla al corregir los textos.

La presencia de FA, DO y vulnerabilidad satisface la **completitud estructural** que la app exige para mostrar «Registrar mi revisión», pero no resuelve estos hallazgos de fidelidad. Dirección debería corregirlos antes de los votos, porque cada edición incrementa la revisión de la matriz y deja obsoletos los votos anteriores. Sprint 10 sigue abierto.

## Verificación posterior de las tres correcciones

**Lectura D1:** 14 de diciembre de 2026, después del aviso «Listo revisa». La cuenta de dirección `favilesme@gmail.com` guardó FA v2 (evento `554c2dce-eb50-4d8e-9104-189c4ba94b6`, `2026-12-14 14:14:18` UTC), DO v2 (`7f56a37f-fba1-45e8-b4ac-08150dec4539`, `14:14:39` UTC) y vulnerabilidad D1 v2 (`b229e0e5-fcc2-45f5-afa1-6860f0538000`, `14:15:06` UTC). Los eventos incluyen el contenido previo y la revisión nueva. La matriz pasó a revisión **12**, sigue `draft`, sin votos ni aprobación.

Los tres campos ya incluyen `[SIMULADO PARA PRUEBA]`. FA describe correctamente a F1 como preparación y cierre documentados que **podrían** mitigar el plazo ficticio A1; DO presenta O1 como posibilidad condicionada por la falta de consolidación de D1, sin afirmar demanda ni adjudicación. La vulnerabilidad distingue actas dispersas de ausencia de registros; impacto alto, probabilidad media y capacidad alta permanecen como estimaciones humanas, con una evidencia de D1 vinculada. La app calcula grado **75** y zona **Crítico**. **Las tres correcciones superan esta revisión de contenido y trazabilidad.**

Las observaciones anteriores sobre los fundamentos de **FO y DA** siguen vigentes: esos dos textos aún mencionan demanda de servicios o cambios de mercado que las fichas sintéticas no acreditan. Corregirlos antes de los votos evitaría invalidarlos luego. La completitud técnica de la matriz permite abrir la revisión nominal, pero esta acta no equipara esa puerta con aprobación metodológica. Sprint 10 continúa abierto.

## Verificación posterior de fundamentos FO y DA

**Lectura D1 y Site QA alojado:** 14 de diciembre de 2026, después del aviso «Listo revisa». Dirección `favilesme@gmail.com` guardó FO v4 (evento `foda.cross_scored` `a707b60e-2ecd-4861-91f3-cf65bc220c38`, `2026-12-14 14:18:32` UTC) y DA v4 (`1283d917-f2bd-4fff-a28b-659eb931d894`, `14:19:12` UTC). Los eventos conservan fundamento anterior y nuevo. Las notas permanecen **FO=3** y **DA=9**, con las mismas dos evidencias válidas en cada cruce; la matriz pasó a revisión **14**, `status=draft`.

Los nuevos fundamentos están marcados `[SIMULADO PARA PRUEBA]`, explican por qué se eligió intensidad media para FO y alta para DA, y evitan convertir la convocatoria ficticia en demanda probada o el plazo ficticio en un hecho de mercado. La lectura visible del Site QA mostró **2/2 cruces completos**, prioridades FO=P2 y DA=P1, vulnerabilidad D1 «Crítico · V 75 · C 75», interpretaciones FA/DO presentes, y **«Registrar mi revisión» habilitado** con **0/3 líderes**. D1 confirmó `foda_matrix_votes` sin filas. La matriz queda **lista para el ensayo de votos nominales de esta revisión 14**, no aprobada ni cerrada.

## Verificación de tres votos nominales

**Lectura D1:** 14 de diciembre de 2026, tras el aviso «Listo». `foda_matrix_votes` contiene exactamente tres votos `validated` para `matrix_revision=14`, cada uno con fundamento `[SIMULADO PARA PRUEBA]`: dirección `favilesme@gmail.com` (voto `80f5820c-23d5-4f19-ad73-6032a994f16b`, auditoría `b215a3ed-3aa1-4935-a68a-2241cdaf9f21`, `2026-12-14 14:29:07` UTC), Mainesmo `[CORREO RESERVADO · LÍDER A]` (voto `554ab6d8-9650-4bc6-9b1d-598242d93d28`, auditoría `b018c725-13b3-4f39-acc1-fb2d00a0760d`, `14:30:18` UTC) y Helenita `[CORREO RESERVADO · LÍDER B]` (voto `12f83dc6-fd33-4bcc-be2a-b672634a0fc5`, auditoría `e8dbea40-8338-4197-bbb6-0d0f407c04cf`, `14:31:00` UTC). Los IDs de miembro y correos de auditoría coinciden con las tres cuentas activas; no se observó duplicación de participante.

La matriz continúa en revisión **14**, `status=draft`, sin `approved_by_user_id` ni `approved_at`; no hay aprobación `gate_key=foda.matrix`. El quórum metodológico de tres líderes, incluida dirección y sin solicitudes de cambio, está satisfecho para esta revisión. **Siguiente puerta:** el consultor nominal `faviles@animapraxis.org` revisa puntajes, prioridades, FA/DO y vulnerabilidad y registra su decisión y fundamento. Solo si esa revisión es favorable, dirección podrá aprobar y cerrar la matriz. Ningún voto constituye la aprobación final ni cierra Sprint 10.

## Verificación de la revisión favorable del consultor

**Lectura D1:** 14 de diciembre de 2026, tras el aviso «Listo». `approvals` registra `gate_key=foda.matrix`, `status=approved`, `subject_id=f6f3ca1b-7e02-44a4-8a4a-de10e3525f66:r14`, revisión `03c5dbc8-366f-4440-b247-ab2d1655e564`, `created_at=2026-12-14 15:04:57` UTC. `reviewer_user_id` corresponde a `faviles@animapraxis.org`; el fundamento está marcado `[SIMULADO PARA PRUEBA]` y `source_ids_json` contiene exactamente los tres votos nominales de la revisión 14. El evento `foda.matrix_reviewed` `8a350b83-a714-41ac-b6d0-37a77c175e61` confirma actor, decisión `approved`, versión, revisión e IDs de votos.

**Resultado:** la puerta de revisión del consultor está superada para la revisión 14. La fila `foda_matrix_versions` permanece `status=draft`, sin aprobador ni fecha de cierre. Corresponde ahora a dirección `favilesme@gmail.com` revisar esta versión y usar la acción específica «Aprobar y cerrar matriz» si confirma su decisión. La aprobación del consultor no ejecuta esa acción ni autoriza cambios en el Site comercial. Sprint 10 sigue abierto.

## Cierre humano de la matriz y apertura de formulación

**Lectura D1 y Site QA alojado:** 14 de diciembre de 2026, tras el aviso «hecho». La fila `foda_matrix_versions` de ID `f6f3ca1b-7e02-44a4-8a4a-de10e3525f66` registra lista FODA **v2**, matriz **v1**, revisión **14**, snapshot fuente `cbed1904-3f40-4069-9cd7-c7ef59dd872f` y `status=approved`. `approved_by_user_id` corresponde a dirección `favilesme@gmail.com`; `approved_at=2026-12-14 15:18:48` UTC (**10:18:48**, America/Guayaquil). La pantalla muestra «Aprobada» y «Versión aprobada e inmutable» y ofrece crear otra versión de trabajo con motivo documentado, sin alterar la aprobada.

El evento de auditoría `foda.matrix_approved` `eb92f285-8287-4b0d-ab3d-d1ea1026d45f` tiene el mismo actor y fecha. Su carga vincula la revisión favorable del consultor `03c5dbc8-366f-4440-b247-ab2d1655e564` y los tres votos nominales de la revisión 14. Registra FO F1/O1 con total y promedio **3**, prioridad calculada **P2**, y DA D1/A1 con total y promedio **9**, prioridad calculada **P1**. Las notas son decisiones humanas del ensayo; promedios y prioridades son cálculos de la app sobre esas notas. La revisión del consultor y los votos son puertas distintas del cierre final de dirección.

Se abrió `/modulos/formulacion` en el Site QA: el módulo mostró **«Iniciar formulación»** y declaró que usaría la matriz aprobada v1 y la lista congelada de factores. Se ejecutó esa acción de inicio desde la sesión propietaria de QA. La pantalla pasó a **«Borrador · matriz v1»** y mostró los campos de alcance y acciones. D1 contiene un único `strategic_action_sets` `7c8b9901-64d2-4098-96bc-8f7e1234f73d`, ligado a la matriz aprobada anterior y al ciclo `5dbb2426-8011-4a17-810a-4d9b36e68197`, `revision=0`, `status=draft`, creado `2026-12-14 15:21:42` UTC. `module_progress` registra formulación `in_progress` 5 %. `strategic_actions` sigue con **cero filas**: no hay acciones, prioridades ni votos registrados. La autoría del inicio aparece bajo la cuenta propietaria usada para la comprobación; no debe interpretarse como una decisión estratégica de dirección.

**Resultado:** el cierre aprobó una versión histórica de FODA y habilitó realmente el módulo siguiente en QA. El Site comercial no se modificó; este cierre sintético no cierra Sprint 10 ni acredita exportaciones, accesibilidad completa o una instancia de propietario independiente.

## Ensayo inicial de borradores de formulación

**Lectura D1 y Site QA:** 14 de diciembre de 2026. Desde la sesión propietaria de QA se guardó un alcance de prueba con cuatro campos marcados `[SIMULADO PARA PRUEBA]`: talleres del caso ficticio como unidad, talleres con preparación/cierre/seguimiento como oferta, pequeñas empresas de la red ficticia como clientes considerados y la convocatoria ficticia como mercado de referencia, **sin demanda real comprobada**. El evento `strategy.scope_saved` `f9b96656-b6ed-4f07-99df-3c12df13340b` lo registra a las `15:23:35` UTC, revisión 1 del conjunto.

Se guardaron cuatro **borradores propuestos para QA**, uno por cuadrante, todos en versión 1 y con dos factores y dos evidencias enlazados:

| Acción | Propuesta sintética | D1 y auditoría |
| --- | --- | --- |
| FO, F1 × O1 | Preparar una propuesta documentada para la convocatoria ficticia; Pᵢ propuesta **2**, distinta de la nota FO=3. No presupone selección ni demanda. | `strategic_actions.id=e867152b-51cf-47dc-84c2-74fa66d5a6ae`; evento `strategy.action_created` `b9065d1b-e50c-4529-bb79-800002dc958e`, `15:25:35` UTC. |
| DA, D1 × A1 | Consolidar compromisos ya existentes en actas para preparar la respuesta al plazo ficticio; Pᵢ propuesta **4**, por dos factores P1 y vulnerabilidad crítica. No acredita cumplimiento del plazo. | `strategic_actions.id=215847c8-ce56-4700-9907-3f67aa574934`; evento `strategy.action_created` `cc44e6f2-f26d-465b-a906-62490bfc6866`, `15:26:50` UTC. |
| FA, F1 × A1 | Reutilizar fichas y actas existentes para responder al plazo ficticio acortado; Pᵢ propuesta **2**. No acredita que el plazo pueda cumplirse. | `strategic_actions.id=21efdba2-1f83-47cb-b42e-2b47380a759b`; evento `strategy.action_created` `d930c63c-68b5-4ce7-ab5a-51e34b5cad2a`, `15:30:48` UTC. |
| DO, D1 × O1 | Consolidar compromisos en una tabla para diseñar el seguimiento de los talleres de la convocatoria ficticia; Pᵢ propuesta **3**. No acredita participación ni adjudicación. | `strategic_actions.id=79ee24ad-06db-4aa0-81ed-b35ff12a16b0`; evento `strategy.action_created` `585d5bfb-b6ea-4aa2-a4a9-b340bc501fcc`, `15:31:24` UTC. |

Los cinco eventos anteriores registran `actor_email=favilesme@gmail.com` porque la comprobación se ejecutó en la sesión propietaria. La propuesta de textos y prioridades fue preparada durante este ensayo asistido: **no representa una decisión humana nominal de dirección**, aunque D1 identifique esa cuenta como sesión de guardado. El conjunto `7c8b9901-64d2-4098-96bc-8f7e1234f73d` quedó en revisión **5**, `status=draft`, sin aprobador ni fecha; `strategic_action_votes` tiene **cero filas**. Las cuatro acciones aparecieron en la pantalla alojada y persistieron en D1. **Observación de contenido:** DA y DO proponen consolidar las mismas actas con fines distintos; el equipo debe evaluar si son acciones separadas o una duplicación antes de validar la lista. Los líderes deben revisar y, si corresponde, corregir alcance, acciones y Pᵢ en sus propias sesiones; después se aplican los votos, revisión del consultor y cierre de dirección. El ensayo aún no acredita MDEP ni etapas posteriores.

## Ajuste DO y tres revisiones nominales de formulación

**Lectura D1:** 14 de diciembre de 2026, después del aviso del usuario. Dirección `favilesme@gmail.com` guardó una nueva versión de la acción DO (`id=79ee24ad-06db-4aa0-81ed-b35ff12a16b0`, versión **2**) a las `15:44:03` UTC. El evento `strategy.action_updated` `cd2bb3b7-5e62-47d3-b5a4-8a62263ff6a6` conserva el texto anterior. La acción ahora propone **diseñar un procedimiento de seguimiento** que usaría la tabla consolidada *si se implementa* y si se participa en la convocatoria ficticia. DA sigue proponiendo **consolidar las actas para preparar la respuesta al plazo reducido**. Se conservan los factores D1/O1, sus dos evidencias y Pᵢ=3 para DO. El conjunto llegó a revisión **6** y permanece `draft`.

`strategic_action_votes` registra exactamente tres votos `validated`, todos `set_revision=6`, sin duplicación de miembro:

| Participante nominal | Voto | Auditoría UTC |
| --- | --- | --- |
| Dirección `favilesme@gmail.com` | `9ccb6396-3caa-4bf2-9bac-f44cf4edcb26` | `strategy.actions_voted` `f7804ab5-1b8f-4d53-b277-910844d8d3f3`, `15:45:15` |
| Líder `[CORREO RESERVADO · LÍDER A]` | `a06148df-a6fa-441b-930c-25d6dc9e38fe` | `strategy.actions_voted` `a4a3e549-4fd8-4944-ab6b-d226b5f4ab6f`, `15:45:56` |
| Líder `[CORREO RESERVADO · LÍDER B]` | `af90b1fa-748e-4ce1-9571-93411260c076` | `strategy.actions_voted` `53b6011b-9759-4be9-9ec0-14cc32587222`, `15:46:28` |

Los tres fundamentos están marcados `[SIMULADO PARA PRUEBA]` y contienen el mismo texto sugerido. D1 y auditoría acreditan **tres acciones nominales distintas** sobre la revisión vigente; el texto idéntico por sí solo no demuestra la profundidad de la revisión independiente. El quórum de participación está completo. La tabla `approvals` aún no tiene `gate_key=strategy.actions` y el conjunto carece de `approved_by_user_id` y `approved_at`. **Siguiente puerta:** el consultor `faviles@animapraxis.org` revisa el alcance, las cuatro acciones, evidencias y Pᵢ de la revisión 6 y registra su decisión metodológica; después dirección decide la aprobación y cierre. Ninguno de los votos ejecuta estas dos puertas.

## Revisión del consultor y cierre de dirección de acciones

**Lectura D1:** 14 de diciembre de 2026, tras el aviso «listo, avanza con el cierre del sprint 10». `approvals` contiene `gate_key=strategy.actions`, `subject_id=7c8b9901-64d2-4098-96bc-8f7e1234f73d:r6`, `status=approved`, ID `27be9086-2ccd-482b-bff9-a7e8d38d671a`, creado `2026-12-14 15:52:20` UTC. La cuenta revisora es `faviles@animapraxis.org`; el manifiesto de esa revisión cita las cuatro acciones en sus versiones exactas (FO v1, DA v1, FA v1, DO v2) y los tres votos nominales de revisión 6. Auditoría `strategy.actions_reviewed` `f4600d54-808d-41c6-bdc5-51fea00b8aba` confirma actor y decisión.

El conjunto `strategic_action_sets` registra `status=approved`, revisión **6**, `approved_by_user_id` de dirección `favilesme@gmail.com`, `approved_at=2026-12-14 15:53:21` UTC. Auditoría `strategy.actions_approved` `dc85abff-e81b-4b8e-b269-89da2c738094` cita la matriz FODA aprobada, las cuatro acciones y la revisión favorable del consultor. **Esta puerta de formulación quedó cerrada en QA**. `mdep_assessments`, `planning_baselines`, `quarterly_followups` y `followup_period_events` siguen con cero filas en esta lectura: el cierre de acciones no constituye evaluación MDEP, línea base, cierre trimestral ni cierre de Sprint 10.
