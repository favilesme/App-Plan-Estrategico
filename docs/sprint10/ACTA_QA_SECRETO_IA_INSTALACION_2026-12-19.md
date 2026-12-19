# Sprint 10 · Estado de configuración IA en los QA

**Fecha:** 19-12-2026, aproximadamente 14:45 UTC. Se leyó con Sites el nombre y tipo de las variables de producción; **no se leyó ni publicó ningún valor secreto**.

| Site | Revisión de entorno | Resultado |
| --- | ---: | --- |
| QA decisiones, `appgprj_6b0de6e68e708191a2781e4bb16177b6` | 4 | `OPENAI_API_KEY` figura como secreto. |
| QA instalación, `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | 1 | Solo figura `SITE_OWNER_EMAIL` como secreto; **no figura `OPENAI_API_KEY`**. |

La instancia nueva se instaló sin trasladar secretos, como exige el ensayo de instalación limpia. La ausencia de la clave impide demostrar allí una solicitud IA real y atribuir a esa instancia tokens y coste. Se pidió a Francisco, propietario de esa instancia, configurarla por el mecanismo de secretos de Sites sin compartirla en chat. Tras esa configuración habrá que verificar presencia redaccionada, probar una solicitud con fuentes `[SIMULADO PARA PRUEBA]` desde un rol autorizado y contrastar su consumo y coste en la cuenta propietaria. El panel agregado de diciembre leído anteriormente no basta para atribuir llamadas al QA nuevo.
