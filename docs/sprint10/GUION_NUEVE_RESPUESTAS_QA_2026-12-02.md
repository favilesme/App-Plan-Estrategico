# Sprint 10 · Guion propuesto para completar filosofía en QA

**Fecha:** 2 de diciembre de 2026, America/Guayaquil. **Estado:** borrador sintético para revisión humana; **no** registrado como acuerdo del equipo. Site QA `appgprj_6b0de6e68e708191a2781e4bb16177b6`, organización `[SIMULADO PARA PRUEBA] Brújula Talleres S.A.`, ciclo `[SIMULADO PARA PRUEBA] Plan 2026-2027`.

## Procedencia y límite

El perfil ya registrado en D1 describe una **línea de formación empresarial** en un **mercado ficticio de Quito**, con entrevistas/talleres y reportes simulados como fuentes. La primera respuesta `mission_who` existe en versión 2 y no se propone cambiarla aquí. Los nueve textos siguientes son **propuestas nuevas de QA**, no hechos de una empresa, decisiones estratégicas aprobadas ni respuestas acordadas. No se copian a comercial. Dirección y ambos líderes deben revisar el guion y acordar el texto exacto antes de introducirlo en el campo «Respuesta acordada por el equipo».

| Pregunta en la app | Texto propuesto para el ensayo |
| --- | --- |
| `mission_what` · ¿Qué hacemos? | `[SIMULADO PARA PRUEBA] Diseñamos y facilitamos talleres de formación empresarial y acompañamos a equipos ficticios al aplicar herramientas de planificación.` |
| `mission_how` · ¿Cómo lo hacemos? | `[SIMULADO PARA PRUEBA] Trabajamos con diagnóstico documentado, prácticas guiadas, acuerdos explícitos del equipo y revisión de resultados; cada propuesta conserva su fuente y responsable.` |
| `mission_for_whom` · ¿Para quién lo hacemos? | `[SIMULADO PARA PRUEBA] Servimos a pequeñas organizaciones ficticias del mercado de Quito que desean ordenar objetivos, ejecución y seguimiento.` |
| `vision_aspiration` · ¿Qué queremos o visionamos ser? | `[SIMULADO PARA PRUEBA] Aspiramos a ser una opción reconocible en el mercado ficticio de Quito por formación práctica y seguimiento verificable.` |
| `vision_future` · ¿Cómo quiere ser la empresa en el futuro? | `[SIMULADO PARA PRUEBA] Queremos operar con facilitadores preparados, procesos repetibles, materiales accesibles y un registro claro de evidencias y decisiones.` |
| `vision_destination` · ¿A dónde quiere llegar, en posicionamiento y resultados? | `[SIMULADO PARA PRUEBA] Buscamos consolidar una línea ficticia de talleres y tomar decisiones de mejora a partir de cortes trimestrales; las metas cuantitativas se definirán por separado en objetivos y KPI.` |
| `vision_internal` · ¿Cómo quiere verse ante empleados y accionistas? | `[SIMULADO PARA PRUEBA] Queremos ser un espacio de aprendizaje para colaboradores y propietarios ficticios, con responsabilidades claras y decisiones documentadas.` |
| `vision_external` · ¿Cómo quiere que la vean clientes, sociedad y competidores? | `[SIMULADO PARA PRUEBA] Queremos que los actores ficticios nos perciban como un proveedor claro, confiable y respetuoso de la privacidad y del tiempo de los participantes.` |
| `vision_when` · ¿Cuándo quiere llegar? | `[SIMULADO PARA PRUEBA] El horizonte de esta visión de ensayo es el cierre del ciclo de prueba, el 31 de diciembre de 2027, sujeto a revisión anual.` |

## Ejecución nominal propuesta

1. Dirección y los dos líderes acuerdan los textos o sus correcciones **fuera de la app**. Si un texto no queda acordado, se mantiene `[FALTA]` y no se guarda como respuesta acordada.
2. `[CORREO RESERVADO · LÍDER A]` registra las tres preguntas restantes de **Misión**; `[CORREO RESERVADO · LÍDER B]` registra las seis de **Visión**, cada uno desde su sesión. Cada texto comienza por `[SIMULADO PARA PRUEBA]`.
3. Tras cada bloque, dirección revisa en la UI que el contador avance a **4/10** y luego **10/10**, que se muestre el autor correcto y que no se haya sobrescrito `mission_who` versión 2. D1 debe conservar nueve filas nuevas con sus autores y eventos `philosophy.answer_saved` correspondientes.
4. Los enunciados de misión y visión que se habiliten al completar las preguntas serán **borradores**. Su revisión exige una cuenta nominal con rol `consultant`; no se deben marcar aprobados por el solo hecho de que el contador llegue a 10/10.

**Ensayo de errores:** dejar un campo vacío y comprobar que el navegador impide guardar; intentar un formulario desactualizado solo con el procedimiento controlado de concurrencia. El riesgo de dos escrituras simultáneas se tratará por separado tras desplegar y verificar la corrección del código en QA.
