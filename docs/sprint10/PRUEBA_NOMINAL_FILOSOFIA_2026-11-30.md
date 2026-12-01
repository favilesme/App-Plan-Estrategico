# Sprint 10 · Prueba nominal inicial en el Site QA

**Preparación:** 30 de noviembre de 2026, America/Guayaquil. **Estado:** procedimiento preparado, ejecución `[FALTA]`. Esta prueba utiliza exclusivamente el Site QA privado `appgprj_6b0de6e68e708191a2781e4bb16177b6` y la organización/ciclo `[SIMULADO PARA PRUEBA]`. No modifica el Site comercial ni sustituye la instancia futura de propietario independiente.

## Evidencia ya obtenida

- El Site QA v1 está desplegado en `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site` con acceso `custom`: propietario y las cuentas `mainesmo1946@gmail.com` y `helenitaarevalo235@gmail.com`, sin grupos. La configuración de Site les da rol de visitante `viewer`; la membresía de **la app** les da rol `leader`. Son permisos de capas distintas.
- En `DB.members` existen tres miembros activos con `auth_user_id` no nulos y distintos: dirección `75dec395-acf1-4c5a-9c4d-8093735e9882`, líder `b7a78313-f20f-4c86-bc72-444c1f0dabdd` y líder `6865fcf0-a148-44e2-abb0-756c0b7f37c0`. El acceso nominal inicial está acreditado; no hay todavía acción de negocio atribuible a los líderes.
- `philosophy_answers`, `philosophy_statements`, `diagnostic_inputs`, `approvals`, `planning_baselines` y `followup_period_events` tenían cero filas al preparar este procedimiento. Las respuestas y decisiones siguen `[FALTA]`.

## Secuencia con las dos cuentas

1. **Acuerdo de prueba fuera de la app.** Los dos líderes y la dirección acuerdan un texto ficticio para la pregunta «¿Quiénes somos?» y dejan explícito que solo representa el ensayo. El texto debe comenzar con `[SIMULADO PARA PRUEBA]`. Si no hay ese acuerdo, no usar el campo «Respuesta acordada por el equipo» como si lo hubiera.
2. **Sesiones independientes.** Las dos cuentas abren, cada una en su propia sesión autenticada, `/organizacion/filosofia?q=mission_who` del Site QA. Antes de guardar, registran fecha/hora, cuenta y la versión visible (esperada: ninguna, `0/10`). No intercambiar credenciales ni capturas de sesión.
3. **Primer guardado.** `mainesmo1946@gmail.com` guarda el texto acordado. La interfaz debe mostrar «Información guardada» y avanzar a la pregunta siguiente. Consultar D1: una fila `mission_who` con versión 1, autor correspondiente a ese miembro y una entrada `philosophy.answer_saved` en auditoría.
4. **Formulario obsoleto.** Sin recargar su pestaña abierta del paso 2, `helenitaarevalo235@gmail.com` escribe el texto sintético acordado en su formulario aún vacío e intenta guardarlo. Debe aparecer el aviso «Este contenido fue modificado por otra persona…»; la versión 1 y su autor no deben cambiar. Luego recarga y comprueba el texto y la autoría visible.
5. **Revisión acordada.** Si las tres personas acuerdan una corrección sintética, el segundo líder la guarda desde la versión actual. D1 debe mostrar versión 2, segundo autor y rastro de la versión anterior en `audit_events`. Si no acuerdan corregir, se omite este paso; no se fabrica una edición para cumplir una prueba.
6. **Permiso negativo.** Una cuenta sin membresía de líder/dirección, si se autoriza más adelante, debe ver el campo deshabilitado y recibir rechazo del servidor si intenta guardar. No crear ni invitar otra cuenta solo para este paso. Comprobar después que no apareció fila ni evento de escritura indebida.

## Evidencia que se debe guardar

Registrar en el acta hora local, cuenta, URL sin tokens, resultado visible, ID/versión de `philosophy_answers`, ID de `audit_events`, y conteos antes/después. Ocultar identificadores de sesión. Una captura de pantalla acredita la UI observada; la lectura D1 acredita persistencia y autoría. La prueba del paso 4 es **secuencial con formulario obsoleto**: no demuestra seguridad frente a dos escrituras realmente simultáneas. La concurrencia real, accesibilidad completa y demás módulos conservan estado `[FALTA]` hasta ensayos propios.

## Límite de esta etapa

Esta actividad confirma identidad, escritura nominal, rechazo de versión obsoleta y trazabilidad de una respuesta si se ejecuta con éxito. No prueba aprobación de línea base, cierre/reapertura trimestral, PDF, coste de IA ni criterios de salida del Sprint 10. No atribuir un acuerdo, voto o aprobación a una persona por el mero hecho de que haya iniciado sesión.
