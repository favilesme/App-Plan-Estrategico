# Sprint 10 · Prueba nominal inicial en el Site QA

**Preparación y ejecución:** 30 de noviembre de 2026, America/Guayaquil. **Estado:** pasos 1–5 informados por Francisco y contrastados con D1/UI según la tabla de resultados; permiso negativo del paso 6 `[FALTA]`. Esta prueba utiliza exclusivamente el Site QA privado `appgprj_6b0de6e68e708191a2781e4bb16177b6` y la organización/ciclo `[SIMULADO PARA PRUEBA]`. No modifica el Site comercial ni sustituye la instancia futura de propietario independiente.

## Evidencia ya obtenida

- El Site QA v1 está desplegado en `https://anima-praxis-qa-decisiones-20261130.favilesme.chatgpt.site` con acceso `custom`: propietario y las cuentas `[CORREO RESERVADO · LÍDER A]` y `[CORREO RESERVADO · LÍDER B]`, sin grupos. La configuración de Site les da rol de visitante `viewer`; la membresía de **la app** les da rol `leader`. Son permisos de capas distintas.
- En `DB.members` existen tres miembros activos con `auth_user_id` no nulos y distintos: dirección `75dec395-acf1-4c5a-9c4d-8093735e9882`, líder `b7a78313-f20f-4c86-bc72-444c1f0dabdd` y líder `6865fcf0-a148-44e2-abb0-756c0b7f37c0`. El acceso nominal inicial está acreditado; no hay todavía acción de negocio atribuible a los líderes.
- `philosophy_answers`, `philosophy_statements`, `diagnostic_inputs`, `approvals`, `planning_baselines` y `followup_period_events` tenían cero filas al preparar este procedimiento. Las respuestas y decisiones siguen `[FALTA]`.

## Secuencia con las dos cuentas

1. **Acuerdo de prueba fuera de la app.** Los dos líderes y la dirección acuerdan un texto ficticio para la pregunta «¿Quiénes somos?» y dejan explícito que solo representa el ensayo. El texto debe comenzar con `[SIMULADO PARA PRUEBA]`. Si no hay ese acuerdo, no usar el campo «Respuesta acordada por el equipo» como si lo hubiera.
2. **Sesiones independientes.** Las dos cuentas abren, cada una en su propia sesión autenticada, `/organizacion/filosofia?q=mission_who` del Site QA. Antes de guardar, registran fecha/hora, cuenta y la versión visible (esperada: ninguna, `0/10`). No intercambiar credenciales ni capturas de sesión.
3. **Primer guardado.** `[CORREO RESERVADO · LÍDER A]` guarda el texto acordado. La interfaz debe mostrar «Información guardada» y avanzar a la pregunta siguiente. Consultar D1: una fila `mission_who` con versión 1, autor correspondiente a ese miembro y una entrada `philosophy.answer_saved` en auditoría.
4. **Formulario obsoleto.** Sin recargar su pestaña abierta del paso 2, `[CORREO RESERVADO · LÍDER B]` escribe el texto sintético acordado en su formulario aún vacío e intenta guardarlo. Debe aparecer el aviso «Este contenido fue modificado por otra persona…»; la versión 1 y su autor no deben cambiar. Luego recarga y comprueba el texto y la autoría visible.
5. **Revisión acordada.** Si las tres personas acuerdan una corrección sintética, el segundo líder la guarda desde la versión actual. D1 debe mostrar versión 2, segundo autor y rastro de la versión anterior en `audit_events`. Si no acuerdan corregir, se omite este paso; no se fabrica una edición para cumplir una prueba.
6. **Permiso negativo.** Una cuenta sin membresía de líder/dirección, si se autoriza más adelante, debe ver el campo deshabilitado y recibir rechazo del servidor si intenta guardar. No crear ni invitar otra cuenta solo para este paso. Comprobar después que no apareció fila ni evento de escritura indebida.

## Resultado del ensayo

| Comprobación | Evidencia y alcance |
| --- | --- |
| Primer guardado | `[CORREO RESERVADO · LÍDER A]` registró `mission_who` con el texto `[SIMULADO PARA PRUEBA]` de la versión 1. `audit_events` ID `2d926559-e099-478e-98e2-55af222e5610`, evento `philosophy.answer_saved`, `previous: null`, **30 nov 22:46:11 America/Guayaquil** (`2026-12-01 03:46:11` UTC). La identidad de auditoría coincide con su miembro activo. |
| Formulario obsoleto | Francisco informó que a `[CORREO RESERVADO · LÍDER B]` le apareció el aviso «Este contenido fue modificado por otra persona» en el paso 4. **Evidencia reportada por el usuario**, no una captura observada por Codex; hora exacta `[FALTA]`. D1 muestra solamente los dos eventos de guardado esperados para `mission_who`, sin un evento adicional atribuible a este intento. |
| Segundo guardado y conservación | `[CORREO RESERVADO · LÍDER B]` guardó el texto acordado para la versión 2. La fila `philosophy_answers` ID `8cebc370-4d18-4092-9486-4781a7928745` quedó en **versión 2** y su identidad como última editora. `audit_events` ID `893c5799-4d39-4783-a3b8-1568ca79a24c` conserva `previous.version: 1` y el texto anterior; fecha **30 nov 22:49:28 America/Guayaquil** (`2026-12-01 03:49:28` UTC). |
| Lectura alojada | La cuenta propietaria abrió la pregunta en el Site QA v1: la UI mostró **1/10 respondidas**, el texto de la versión 2 y «Última edición: Líder B · versión 2». D1 y UI coinciden en la versión actual. |
| Límites | `approvals`, `planning_baselines` y `followup_period_events` permanecían en **0 filas** después del ensayo. No se probó un usuario sin permiso, dos envíos realmente simultáneos, aprobación de línea base ni cierre trimestral. |

La lectura posterior del Site comercial confirmó **v38**, acceso `custom` revisión 8 y D1 de 42 tablas, sin cambio de política. El Site QA permaneció en **v1**, con propietario y los dos visitantes autorizados. La fuente principal local quedó en el commit `f2752a63585b947710c10a07c224b96fa2ad13a0` antes de registrar este resultado; ese commit todavía no estaba enviado al remoto.

## Evidencia que se debe guardar

Registrar en el acta hora local, cuenta, URL sin tokens, resultado visible, ID/versión de `philosophy_answers`, ID de `audit_events`, y conteos antes/después. Ocultar identificadores de sesión. Una captura de pantalla acredita la UI observada; la lectura D1 acredita persistencia y autoría. La prueba del paso 4 es **secuencial con formulario obsoleto**: no demuestra seguridad frente a dos escrituras realmente simultáneas. La concurrencia real, accesibilidad completa y demás módulos conservan estado `[FALTA]` hasta ensayos propios.

## Límite de esta etapa

Esta actividad confirmó identidad, escritura nominal, rechazo **secuencial** de versión obsoleta según el aviso informado por Francisco y trazabilidad de una respuesta en D1. No prueba aprobación de línea base, cierre/reapertura trimestral, PDF, coste de IA ni criterios de salida del Sprint 10. No atribuir un acuerdo empresarial, voto o aprobación a una persona por el mero hecho de que haya iniciado sesión o guardado un texto sintético.
