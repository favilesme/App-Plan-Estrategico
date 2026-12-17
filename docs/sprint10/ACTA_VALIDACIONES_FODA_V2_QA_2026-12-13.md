# Sprint 10 · Validaciones nominales de FODA v2 en QA

**Verificación:** 13 de diciembre de 2026, America/Guayaquil. **Entorno:** Site QA de decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v5, y D1 `DB`. **Caso:** `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`. La lista evaluada es el set `b451b5f1-cbe3-4a68-bf6e-1e348743b90d`, **v2, revisión 1, borrador**, con D1 corregido como factor v2. Esta acta comprueba el quórum; **dirección aún no ha congelado v2**.

## Participaciones y auditoría

`foda_validations` contiene cuatro filas nuevas para v2/revisión 1, todas `validated` con el mismo fundamento `[SIMULADO PARA PRUEBA] Lista definitiva Validada.`. Pertenecen a **tres cuentas nominales distintas**. Mainesmo guardó dos veces; solo la última de esas dos decisiones cuenta como su participación vigente. Las cuatro filas anteriores de v1/revisión 4 permanecen históricas y no cuentan en v2.

| Cuenta / rol | Validación vigente | Evento `foda.list_validated` |
| --- | --- | --- |
| `favilesme@gmail.com` / propietario, líder y dirección | `4900bb07-9c01-4a01-b532-579820458952` | `b0befd6c-e74d-43cb-a1aa-42234d25cae9` |
| `[CORREO RESERVADO · LÍDER B]` / líder | `1022f3ac-18e2-4e5e-9f9b-ead98b9cf5ab` | `38645d98-44c4-4c9b-be9c-8cdd454e6403` |
| `[CORREO RESERVADO · LÍDER A]` / líder | `8a5640cd-f119-46fe-adb4-747043558b12` | `85907df2-b5c6-438c-ac2d-5e73c479d55a` |

La primera escritura histórica de Mainesmo en esta revisión es `570e0444-df59-4110-9158-b713c1d25eba`, evento `26856f16-309f-4538-a80a-4525e982d235`. No constituye una cuarta persona. Cada evento consultado contiene el correo, la decisión, el fundamento, `version=2`, `revision=1` y el ID de la fila de validación correspondiente. No apareció una decisión `doubt` ni `changes_requested`, por lo que la revisión excepcional del consultor no se activó.

Tras recargar `/modulos/foda`, el Site QA mostró **“3/3 participaciones válidas · director incluido”**, los tres nombres y fundamentos, y **“La dirección ya puede aprobar y congelar la lista”**. El botón `Aprobar y congelar FODA base` estaba disponible. No se pulsó durante la verificación. `foda_sets` sigue `draft`, v2/revisión 1; `foda_set_snapshots` contiene todavía solo la v1, ID `64576ddd-a7fb-477a-88c3-cd21ec2a99c0`. No hay aprobación FODA separada en `approvals`.

## Próxima decisión

La dirección debe revisar la redacción corregida y los cuatro factores en la pantalla QA y decidir si congela v2. El quórum confirma participación, **no sustituye la decisión humana de cierre**. Tras ella se comprobarán el segundo snapshot, la preservación del primero, el contenido versionado, el evento de auditoría y los estados de módulos. Sprint 10 sigue abierto; no se modificaron Site comercial, accesos ni datos reales.
