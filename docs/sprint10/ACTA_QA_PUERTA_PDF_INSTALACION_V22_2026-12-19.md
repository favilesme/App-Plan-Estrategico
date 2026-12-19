# Sprint 10 · Puerta PDF en instalación QA v22 · 19-12-2026

**Alcance:** Site QA de instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`. El cambio fue una configuración técnica de esta instancia, no una aprobación de fuentes ni una publicación comercial.

1. Antes del cambio, el conjunto de variables tenía revisión **1** y únicamente `SITE_OWNER_EMAIL` como secreto. `OPENAI_API_KEY` no estaba configurado.
2. Se añadió `SPRINT10_PDF_QA_ENABLED=1` como variable no secreta. Sites confirmó revisión **2**. No se añadió ninguna clave de IA ni se expuso el valor de `SITE_OWNER_EMAIL`.
3. Se volvió a desplegar la misma fuente y versión **v22**, commit QA `bfc8fb5308356171c2b977d57344e266412348da`. Despliegue `appgdep_6b269c2bff0c8191b43fdd524784ad83`, **succeeded** el 19-12-2026 a las 15:01:07 UTC, con revisión de variables **2**.
4. Sites conservó acceso `custom` rev1 y tres visitantes externos. D1 continuó con **cero** filas en `planning_baselines` y `export_documents`.
5. La [pantalla alojada de Exportaciones, 2025-Q4](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/modulos/exportaciones?quarter=2025-Q4) mostró «emisión PDF habilitada solo para el ensayo interno» y **29** condiciones de planificación pendientes. No ofreció aprobar línea base ni emitir PDF; el trimestre mostró una condición pendiente por ausencia de planes aprobados. El anual listó los cuatro cierres de 2025 como `[FALTA]`.

**Resultado:** la puerta técnica queda disponible para el futuro ensayo elegible, pero las condiciones de fuente y decisión humana siguen bloqueando la emisión. No se generó PDF. Falta el secreto IA aportado por el propietario y la comprobación de consumo/coste en esta instancia.
