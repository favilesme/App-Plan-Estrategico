# Sprint 10 · Cuatro cruces nominales de matriz en QA instalación

**Consulta D1:** 22-12-2026, 01:17 UTC. **Entorno:** [Site QA instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/foda/matriz?matrix=dacc9ae1-811a-42da-b078-9b4260ef7b23), datos `[SIMULADO PARA PRUEBA]`. Fuente congelada: FODA base v1, snapshot `bda98c01-5588-4af2-bf51-c1e9ad9292d5`. Matriz `dacc9ae1-811a-42da-b078-9b4260ef7b23`, v1/revisión **4**, `draft`.

| Cruce | Nota final guardada | Autor nominal | Registro y auditoría |
| --- | ---: | --- | --- |
| FO · F1×O1 | 9 | Líder A | `77829bbf-80b3-42c3-83ba-920b44574542`, `foda.cross_scored` `70388b88-3b79-4b97-ba0e-437e83379659`, revisión 1 |
| FO · F2×O1 | 3 | Líder A | `cd2a59c2-0d78-4c4d-9e14-86ca82d1063c`, `foda.cross_scored` `860ac63c-d9da-479d-9863-28ced54818e4`, revisión 2 |
| DA · D1×A1 | 9 | Líder B | `22d1e114-0a2c-4f35-90b1-9cf112abc4f4`, `foda.cross_scored` `e9f5b02d-30c4-4de7-9296-bc9f1a4a668e`, revisión 3 |
| DA · D2×A1 | 3 | Líder B | `1c72fdc7-3c88-4937-b0eb-c78e8a82213b`, `foda.cross_scored` `832a8963-6525-4be7-a204-91ed632a8385`, revisión 4 |

Los `updated_by_user_id` de los dos cruces FO coinciden con el miembro activo de Líder A; los dos DA, con el miembro activo de Líder B. Cada registro tiene **dos evidencias válidas del par**. Las cuatro filas tienen `suggested_score=null`, coherente con calificación humana sin propuesta IA. `module_progress.foda` muestra FO 2/2, DA 2/2, 80 %, `in_progress`. Los totales que calcula la regla metodológica con estas notas son FO=12 y DA=12; promedios F1=9, F2=3, O1=6, D1=9, D2=3, A1=6. Esto sugiere P1 para F1, O1, D1 y A1, y P2 para F2 y D2; **son cálculos**, no nuevas aprobaciones.

**Corrección de procedencia:** el fundamento guardado de FO · F2×O1 empieza `SIMULADO PARA PRUEBA]` y carece del `[` inicial. La nota 3, la evidencia y el resto del texto coinciden con la propuesta. Líder A debe guardar una nueva versión del mismo cruce con el texto completo de la [guía](GUIA_MATRIZ_FODA_INSTALACION_NUEVA_2026-12-21.md); la v1 y su auditoría deben permanecer. No modificar directamente la base ni atribuir la corrección a otra persona.

**Pendiente inmediato:** D1 devolvió `foda_qualitative_notes=0`, `foda_vulnerabilities=0`, `foda_matrix_votes=0` y ninguna aprobación `foda.matrix`. Líder A registra FA seleccionando F2/A1; Líder B registra DO seleccionando D1/O1 y, una vez DA completo, vulnerabilidad D1 con sus niveles/fundamento/evidencia. Los textos están en la guía. Después se necesitan las tres validaciones nominales de la revisión vigente, revisión del consultor y cierre de dirección. Ni la matriz ni Sprint 10 están aprobados. No se modificó el Site comercial.
