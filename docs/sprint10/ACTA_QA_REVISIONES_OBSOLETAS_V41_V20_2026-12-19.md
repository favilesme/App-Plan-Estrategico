# Sprint 10 · revisión obsoleta de filosofía y diagnóstico · 19-12-2026 UTC

**Ámbito:** fuente principal y Sites QA; datos únicamente `[SIMULADO PARA PRUEBA]`. No se registró ninguna aprobación o decisión nominal para esta prueba. La autorización comercial de Sprint 9 no se utilizó.

## Hallazgo

Las tres acciones de revisión del consultor en `app/sprint2-actions.ts` leían una versión y después insertaban aprobación y auditoría sin comprobar esa versión en el `INSERT`. Si una pestaña conservaba el formulario anterior, la acción podía asociar el fundamento escrito para ese contenido a un sujeto nuevo; una edición concurrente posterior a la lectura podía dejar un evento obsoleto. Esto afectaba las revisiones de misión/visión, cada set de valores y la recopilación diagnóstica.

## Corrección

- Los formularios envían `expected_subject`, derivado de las versiones que la pantalla mostró. La acción lo coteja con el sujeto actual y devuelve el aviso de contenido modificado si difiere.
- El `INSERT INTO approvals ... SELECT` comprueba en D1, en la misma operación, las versiones vigentes. Para valores comprueba además misión y visión y que su última revisión para esos sujetos siga aprobada. Para diagnóstico compara el conjunto completo de `id:versión` mediante JSON, con una cantidad fija de parámetros aunque aumenten los aportes.
- La auditoría se inserta solo si la aprobación se guardó. Las revisiones anteriores no se editaron ni borraron. Un formulario viejo abierto antes de este despliegue carece del sujeto esperado y será rechazado hasta recargar.

## Pruebas y publicación QA

Tres pruebas nuevas con Miniflare/D1 rechazaron (1) misión v1 cuando ya existe v2, (2) un valor cuando cambia un enunciado o su revisión pasa a «solicitar cambios» y (3) diagnóstico cuando se edita o añade un aporte. En cada caso rechazado, la base no creó aprobación ni auditoría; la versión vigente sí pudo guardarse. Pasaron **93/93** pruebas Node de la fuente antes del ajuste de parámetros del diagnóstico, las tres pruebas dirigidas después de ese ajuste, TypeScript, ESLint dirigido y compilación final de la fuente y de ambos QA.

Una comparación byte a byte posterior de los **245 archivos** seguidos por Git bajo `app`, `components`, `lib`, `drizzle`, `public`, `scripts` y `tests` dio **0 diferencias** entre la fuente principal y cada uno de los dos checkouts QA. Los commits y árboles completos difieren porque cada Site conserva su propia identidad y documentación.

| Entorno | Evidencia |
| --- | --- |
| Fuente principal / GitHub | commit de código `7fb047b79f304a35996da0e8e715eb0b184486fc`, árbol `86581680b8869a64631d29412d97688070c69a41`, rama `codex/sprint10-qa-entrega`. |
| QA decisiones | `appgprj_6b0de6e68e708191a2781e4bb16177b6` v41; commit `304e14ce0ad5c326d28dbc24d58a3c488853a155`, árbol `14765023bc426558797c942885a112d66ea8ca26`; archivo `sha256:909d99817696cd52beb3dc9c707bb7ea83a4603bf66f3125f0f6621277f84520`; despliegue `appgdep_6b26936adee88191ac43d29255d5b7dc` **succeeded**. Acceso `custom` rev1, tres visitantes externos, comprobados también después del despliegue. |
| QA instalación | `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` v20; commit `b6d5652f8042b8a7c317ca1de0459ef89de5e6f2`, árbol `bd078f01ecd5408da53fa00c21199c0892b8b2da`; archivo `sha256:eb40885420383ab46f34d2339ccfce33d303f46a24ff0a29440a21487672d7c3`; despliegue `appgdep_6b26937200ec81918362300438f95bb7` **succeeded**. Acceso `custom` rev1, tres visitantes externos, comprobados también después del despliegue. |
| Comercial | `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` v38, acceso `custom` rev8; sin publicación Sprint 10. |

Tras los despliegues, D1 de instalación mantuvo misión `7d371730-755e-4367-8662-aef0f8fe6f81` v2 y visión `d6a9395f-8920-4b6a-94f3-8564c9d6fa35` v2, ambas `ai_assisted_draft`, y **cero aprobaciones**. QA decisiones mantuvo misión v3 y visión v4. La prueba alojada de dos sesiones nominales intentando aprobar/editar simultáneamente sigue `[FALTA]`; las pruebas locales no la sustituyen.

Francisco comunicó el 19-12-2026 que dirección y los dos líderes acuerdan los textos exactos v2 del QA nuevo. Esta confirmación es antecedente conversacional, no un voto ni una aprobación en D1. La revisión nominal del consultor permanece pendiente hasta que actúe desde su cuenta. [Guía con fundamentos propuestos](GUIA_REVISION_FILOSOFIA_INSTALACION_NUEVA_2026-12-19.md).
