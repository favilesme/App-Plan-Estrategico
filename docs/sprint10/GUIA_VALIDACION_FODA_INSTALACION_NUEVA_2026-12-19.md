# Sprint 10 · Guía nominal de validación FODA en el QA nuevo

**Actualización 21-12-2026, 14:13 UTC:** los pasos 2–5 quedaron registrados desde las cuentas nominales y [verificados en D1](ACTA_QA_VALORES_Y_QUORUM_FODA_2026-12-21.md). La pantalla muestra 3/3, duda resuelta y botón de cierre habilitado para dirección. **Solo falta el paso 6:** desde su sesión, dirección revisa la lista v1/revisión 6 y pulsa «Aprobar y congelar FODA base» si coincide. No repetir las participaciones ni la revisión consultiva.

**Actualización 20-12-2026, 02:39 UTC:** [revisión diagnóstica aprobada](ACTA_QA_REVISION_DIAGNOSTICA_Y_FODA_PENDIENTE_2026-12-20.md); la pantalla alojada conserva lista v1, revisión 6, seis factores con evidencia y 0/3 participaciones. El paso 1 inferior ya se realizó y no debe repetirse. Corresponden ahora las participaciones individuales de Líder A, Líder B y dirección (pasos 2–4); todavía no congelar la lista.

**Estado:** guion de ensayo `[SIMULADO PARA PRUEBA]`, no votos ni decisiones ya realizadas. [Site QA, FODA base](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda). No usar el Site comercial. Fuente de contenido: [ficha sintética](FICHA_SINTETICA_QA_INSTANCIA_2025_2027.md) y [acta de captura](ACTA_QA_FODA_SEIS_FACTORES_INSTALACION_2026-12-19.md).

Antes de participar, cada persona debe ver **lista v1, revisión 6** y los seis factores F1, F2, D1, D2, O1 y A1, todos con una evidencia. La interfaz alojada mostró «Lista completa para la validación humana», **0/3** participaciones y diagnóstico aún pendiente de revisión del consultor. Si cambian los factores o la revisión, hay que volver a leerlos y adaptar estos fundamentos; no copiar una aprobación para una versión distinta.

Las evidencias de este ensayo describen **un documento de escenario inventado**, no hechos de una empresa, demanda de mercado ni gasto ejecutado. El propósito de votar es probar autoría, quórum y trazabilidad, sujeto al juicio de cada participante. Si alguien detecta un error, debe seleccionar «Solicitar cambios al equipo» y explicar el error en vez de usar un texto favorable.

## Orden y textos sugeridos

1. **Consultor `faviles@animapraxis.org`:** revisar y, si coincide, aprobar la **recopilación diagnóstica** en [Diagnóstico](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/diagnostico). Su aprobación valida cobertura y procedencia de los tres `supuesto`; no los convierte en `dato`. Fundamento sugerido:

   > [SIMULADO PARA PRUEBA] La recopilación cubre los ámbitos operativo, comercial y financiero del escenario QA. Los tres antecedentes están clasificados como supuestos, con fuente sintética y período identificados. Apruebo la integridad de la recopilación para continuar el ensayo; esta revisión no convierte hipótesis en datos verificados, no acredita demanda ni gasto ejecutado y no aprueba la estrategia.

   Este paso es obligatorio antes de congelar FODA, aunque los líderes pueden preparar su participación antes. Si discrepa, el consultor debe elegir «Solicitar cambios» y dejar el motivo.
2. **Líder A, desde su cuenta nominal ya vinculada:** en FODA base elegir **«Validar lista»** y, si su lectura coincide, pegar:

   > [SIMULADO PARA PRUEBA] Revisé la lista v1, revisión 6: F1 y F2 son capacidades internas del escenario; D1 y D2 son limitaciones internas; O1 y A1 son condiciones externas hipotéticas. Los seis factores tienen una referencia sintética y no muestran duplicados de descripción. Valido esta clasificación únicamente para el ensayo QA. La validación no acredita prácticas, demanda, plazos ni gastos reales.

3. **Líder B, desde su cuenta nominal ya vinculada:** para ensayar la excepción metodológica, elegir **«Registrar duda para el consultor»** y, si desea plantear este caso de prueba, pegar:

   > [SIMULADO PARA PRUEBA] Planteo una duda metodológica sobre O1 y A1 de la lista v1, revisión 6: sus fuentes son un pliego y un cambio de calendario inventados para QA. ¿Es correcto congelarlos como factores del escenario sin presentarlos como demanda ni amenaza real? Pido que el consultor deje explícito el límite de uso antes del cierre. Esta duda es parte del ensayo, no una afirmación sobre el mercado.

4. **Dirección `favilesme@gmail.com`:** desde su propia sesión, revisar la misma lista y elegir **«Validar lista»** solo si coincide. Fundamento sugerido:

   > [SIMULADO PARA PRUEBA] Revisé F1, F2, D1, D2, O1 y A1 de la lista v1, revisión 6, junto con sus referencias sintéticas. Valido la lista como hipótesis para probar las etapas siguientes de la aplicación, sin atribuir hechos, demanda, ejecución o resultados a un cliente. La duda sobre O1 y A1 requiere resolución metodológica del consultor antes de congelar esta versión.

5. **Consultor:** tras las tres participaciones y su revisión diagnóstica, en la sección «Revisión excepcional del consultor» leer la duda vigente. Si considera suficiente la separación de procedencia, elegir **«Aprobar resolución»** con este fundamento sugerido:

   > [SIMULADO PARA PRUEBA] Resuelvo la duda de la revisión 6 solo para el ensayo QA. O1 y A1 se admiten como hipótesis externas ficticias para probar la trazabilidad de FODA; sus fuentes inventadas no son verificación independiente, demanda observada ni condición real de mercado. La lista y cualquier informe deben conservar esa procedencia. Esta resolución no aprueba una estrategia empresarial ni sustituye evidencia de cliente.

   Si no está de acuerdo, debe usar **«Solicitar cambios»** y explicar qué se debe corregir.
6. **Dirección:** comprobar que la pantalla muestre diagnóstico revisado, 3/3 participaciones vigentes y resolución consultiva favorable de la duda; solo entonces pulsar **«Aprobar y congelar FODA base»**. Este botón no pide un fundamento adicional. Después se cotejarán D1, evento `foda.list_frozen`, snapshot, IDs de validación y versión exacta antes de abrir la matriz cuantitativa.

Ningún paso de esta guía debe ser ejecutado por el operador QA en nombre de otra persona. No trasladar votos o aprobaciones de otros Sites.
