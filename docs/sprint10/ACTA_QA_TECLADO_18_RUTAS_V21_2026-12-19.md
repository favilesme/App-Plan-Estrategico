# Sprint 10 · Recorrido de foco por 18 rutas · QA instalación v21

**Fecha:** 19-12-2026, aproximadamente 14:46–14:48 UTC. **Entorno:** [Site QA de instalación](https://anima-praxis-qa-instalacion-20261217.favilesme.chatgpt.site/), v21, sesión propietaria. No se enviaron formularios ni se modificaron datos o accesos. La ruta 19, Filosofía, se documenta en su [acta específica](ACTA_QA_TECLADO_FILOSOFIA_V21_2026-12-19.md).

En cada ruta se esperó el encabezado principal visible, se activó con Enter el enlace «Saltar al contenido principal» y se pulsó Tab repetidamente hasta que el foco salió al cuerpo del documento. Se midieron rectángulo visible, posición horizontal y ancho de contorno CSS del elemento enfocado.

| Ruta | Controles alcanzados con Tab | Fuera de ventana | Sin rectángulo visible | Contorno CSS de 0 px | Salida de la secuencia |
| --- | ---: | ---: | ---: | ---: | --- |
| Equipo | 12 | 0 | 0 | 0 | Cuerpo |
| Información de la empresa | 9 | 0 | 0 | 0 | Cuerpo |
| Diagnóstico | 15 | 0 | 0 | 0 | Cuerpo |
| FODA base | 7 | 0 | 0 | 0 | Cuerpo |
| Exportaciones `2025-Q4` | 5 | 0 | 0 | 0 | Cuerpo |
| Inicio | 16 | 0 | 0 | 0 | Cuerpo |
| Análisis interno | 34 | 0 | 0 | 0 | Cuerpo |
| Análisis externo | 26 | 0 | 0 | 0 | Cuerpo |
| Matriz FODA | 3 | 0 | 0 | 0 | Cuerpo |
| Formulación | 2 | 0 | 0 | 0 | Cuerpo |
| Porter | 3 | 0 | 0 | 0 | Cuerpo |
| Objetivos | 2 | 0 | 0 | 0 | Cuerpo |
| Iniciativas | 2 | 0 | 0 | 0 | Cuerpo |
| Ejecución | 3 | 0 | 0 | 0 | Cuerpo |
| KPI | 2 | 0 | 0 | 0 | Cuerpo |
| Seguimiento | 5 | 0 | 0 | 0 | Cuerpo |
| Revisión | 4 | 0 | 0 | 0 | Cuerpo |
| Informe | 40 | 0 | 0 | 0 | Cuerpo |

En estas 18 rutas se recorrieron **190 elementos interactivos**; con los 25 de Filosofía, la cobertura del estado propietario actual llega a **215 elementos en 19 rutas**. Cada secuencia salió del contenido principal al cuerpo, sin foco detectado fuera de ventana ni con rectángulo invisible. El valor CSS del contorno por sí solo no acredita contraste suficiente ni visibilidad perceptual. Varias rutas posteriores aún muestran puertas preliminares con pocos controles; esta prueba no cubre sus formularios después de las aprobaciones, menús abiertos, modales, errores, otros roles, lector de pantalla ni PDF. La accesibilidad integral permanece **[FALTA]**.
