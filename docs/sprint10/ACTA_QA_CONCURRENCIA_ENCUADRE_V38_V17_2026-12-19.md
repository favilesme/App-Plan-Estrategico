# Sprint 10 · Acta QA de concurrencia del encuadre · 19-12-2026

**Resultado:** corrección desplegada en los dos Sites QA. No se cambió el Site comercial, el acceso ni datos reales. La carrera se reprodujo en Miniflare/D1 local; queda `[FALTA]` repetirla con dos sesiones nominales en el Site alojado.

## Motivo y regla

El formulario «Alcance, calendario y fuentes» permitía que una pestaña antigua sobrescribiera un guardado reciente. La acción `saveProjectProfile` usaba un UPSERT incondicional y registraba `profile.saved` aunque no pudiera distinguir una escritura perdedora. Desde esta versión, el formulario incluye una huella del perfil y de su última auditoría. Al guardar, D1 comprueba los cuatro campos previos **y** el ID de la última auditoría del perfil dentro del `UPDATE`; la inserción inicial usa `ON CONFLICT DO NOTHING`. Solo una escritura efectiva produce `profile.saved` e invalida la versión de los enunciados dependientes. Una pestaña obsoleta recibe «El encuadre fue modificado por otra persona…». Un guardado sin cambios no agrega auditoría. No se añadió migración.

## Evidencia

| Comprobación | Resultado |
| --- | --- |
| Prueba `tests/sprint10_profile_concurrency.test.mjs` con Miniflare/D1 | Pasó 1/1. Dos inserciones iniciales y dos ediciones simultáneas dejaron un solo ganador y una auditoría por escritura; los dos enunciados dependientes subieron una sola versión. La petición perdedora no alteró filas ni auditoría. El caso A→B→A rechazó una pestaña con la huella inicial. |
| Regresión de enunciados | Pasó 1/1 en `tests/sprint10_statement_concurrency.test.mjs`. |
| Regresión Node completa | Pasaron 90/90 casos de `tests/*.test.mjs` en la fuente principal. |
| TypeScript, ESLint dirigido, compilación Vinext | Pasaron en la fuente principal. Los dos checkouts QA compilaron con Node v24.24.0. |
| Paridad de código | Los 213 archivos de `app`, `components`, `lib`, `drizzle`, `public` y `scripts` de ambos checkouts QA coincidieron byte a byte con la fuente principal. |
| Interfaz alojada de instalación v17 | Se observó el formulario «Guardar encuadre» y su campo oculto `expected_profile`. El navegador enmascara su valor, por lo que esta inspección no prueba el hash transmitido ni el rechazo alojado. |
| D1 alojada de instalación | `project_profiles` conserva una fila con el calendario sintético y `[FALTA] responsables y acuerdos humanos por etapa`; no se guardó la propuesta de calendario. |
| Accesos y comercial tras despliegue | Ambos QA: `custom` rev1 y tres visitantes externos. Comercial: v38, `custom` rev8 y cinco visitantes anteriores. |

## Identidad de versiones

| Fuente | Commit, árbol y publicación |
| --- | --- |
| Principal/GitHub, rama `codex/sprint10-qa-entrega` | `08cd90fb00fe819d4a72d550d1777ba969c2e50c`, árbol `f0afeb5458957af0575027b6716482f987df5158`. |
| QA decisiones, Site `appgprj_6b0de6e68e708191a2781e4bb16177b6` | v38, commit `babb36acf26df38f091fc21db8e113ba34f51e86`, árbol `5914ade24b4d367090ffe6e38c15d5645f2ae89e`, archivo `sha256:17bddb2b6413ee4843e41874ff0987d8b4ecac940dd13d340882a4c31882b6e1`, despliegue `appgdep_6b268c6bcc708191b592891a563aefe2` **succeeded**. |
| QA instalación, Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | v17, commit `ccdf0f3e857f569ea7aab039c782368cc21c1f80`, árbol `a5787f410545ed366359538a2e7878ecad914d86`, archivo `sha256:96b1a7c2744cb0b6597bcdceba03c4d469db095cd44401eb128fe7d488db00b2`, despliegue `appgdep_6b268c721734819190703f140579047b` **succeeded**. |

El despliegue y la lectura D1 se verificaron el 19-12-2026, antes de las 13:54 UTC. No hay prueba alojada todavía de dos pestañas ni de un lector de pantalla para el mensaje de error.
