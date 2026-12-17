# Sprint 10 · Etapa 4: borradores nominales de misión y visión

**Corte:** 12 de diciembre de 2026, America/Guayaquil. **Ámbito:** Site QA privado y ciclo `[SIMULADO PARA PRUEBA] Plan 2026-2027`. **Dictamen:** las propuestas de las tres personas del Equipo de Alto Nivel se guardaron como revisiones sucesivas de dos enunciados. Dirección y líderes eligieron después las versiones vigentes de Helenita para revisión; aún falta la decisión nominal del consultor.

## Superficies verificadas antes de registrar el resultado

- Fuente principal `09`: rama privada `codex/sprint10-qa-entrega` limpia, SHA local/remoto `b4b600f7509b52c658e288987878cb28fb37b8e9`, árbol `fb9a3a1e584185156e76d97b53af186920ee119b`; `main` remoto `696e071fe293d652198682c0fa4fc10ef90cf1cf`.
- Referencia comercial `10`: SHA `28f81a91a36c90667b6b597e041037b54f46fb26`, árbol `20529f9133bb1eaa4f4216fb0503c956c0441b3c`. Site comercial activo en v38, acceso `custom` revisión 8, D1 `DB` con 42 tablas y audiencia sin cambio.
- Fuente QA `16`: SHA `4d497618904c98bdc93ef8ae59375ca97b52c0c6`, árbol `20740485c78d2794ed7a7f38bb297b8afe4578b9`. Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6` activo en v2, fuente exacta `16`, despliegue `appgdep_6b109156b6608191be5d009c76d5c1c7` `succeeded`, acceso `custom` revisión 1 y D1 `DB` con 44 tablas.

## Resultado observado en D1

Francisco informó que las propuestas de misión y visión ya fueron ingresadas. `philosophy_statements` contiene **dos filas**, no seis filas individuales: una por `kind=mission` y otra por `kind=vision`, ambas del ciclo QA. La auditoría `philosophy.statement_saved` conserva esta secuencia:

| Enunciado | Versión | Cuenta que guardó | Hora local | Contenido |
| --- | ---: | --- | --- | --- |
| Misión | 1 | `favilesme@gmail.com` | 14:03:38 | Propuesta de dirección |
| Misión | 2 | `[CORREO RESERVADO · LÍDER A]` | 14:04:44 | Propuesta de Mainesmo |
| Misión | 3 | `[CORREO RESERVADO · LÍDER B]` | 14:05:53 | Propuesta de Helenita; **vigente** |
| Visión | 1 | `favilesme@gmail.com` | 14:03:51 | Propuesta de dirección |
| Visión | 2 | `favilesme@gmail.com` | 14:04:06 | Mismo texto de dirección guardado de nuevo |
| Visión | 3 | `[CORREO RESERVADO · LÍDER A]` | 14:05:30 | Propuesta de Mainesmo |
| Visión | 4 | `[CORREO RESERVADO · LÍDER B]` | 14:06:12 | Propuesta de Helenita; **vigente** |

La misión vigente tiene ID `364167a4-caa1-4beb-b6d0-0965009fd7c1`, versión **3**; la visión vigente tiene ID `df8258a0-251a-4e78-bfbe-72fbe1050762`, versión **4**. Ambas están marcadas `[SIMULADO PARA PRUEBA]` y su texto coincide con las propuestas de Helenita entregadas en el chat. Los textos anteriores se preservan en los eventos de auditoría, pero la interfaz trabaja con **una versión actual por enunciado**. `approvals` sigue con **cero filas** y `module_progress` de `organizacion` sigue `in_progress`, 79 %, «10/10 respuestas · 0/2 enunciados aprobados · valores pendientes». La cuenta consultora está activa y vinculada, pero no ha registrado aún una revisión.

## Interpretación y siguiente puerta

- Las tres propuestas fueron ejercitadas como **versiones sucesivas**; el último guardado por sí solo no era una votación ni una decisión de dirección. **Actualización de decisión humana:** Francisco confirmó en el chat: «Dirección y líderes eligen la misión v3 y la visión v4 de Helenita para revisión del consultor». D1 reconsultada después de esa confirmación muestra exactamente misión ID `364167a4-caa1-4beb-b6d0-0965009fd7c1` v3 y visión ID `df8258a0-251a-4e78-bfbe-72fbe1050762` v4, sin ninguna fila en `approvals`. La selección procede de la declaración humana; las versiones y el estado proceden de D1.
- No es necesario volver a guardar los dos textos elegidos. El consultor debe leer esas versiones exactas y registrar su propia revisión fundada desde `faviles@animapraxis.org`. Si alguna versión cambia antes de revisar, se detiene el ensayo y se vuelve a confirmar la elección sobre el texto nuevo.
- La forma actual no almacena una propuesta paralela por persona. Para futuras comparaciones, el equipo debe deliberar fuera de ese formulario y guardar solo el texto acordado; la auditoría mantiene el historial de cambios, pero no sustituye una decisión humana explícita.
- Aún no se aprobaron misión, visión ni valores. No se modificó el Site comercial ni se ofreció exportación.
