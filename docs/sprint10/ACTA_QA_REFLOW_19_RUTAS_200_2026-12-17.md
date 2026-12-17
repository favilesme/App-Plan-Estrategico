# Sprint 10 · Reflujo de 19 rutas al 200 % en QA poblado

**Fecha:** 17-12-2026, antes de las 23:35 UTC. **Entorno:** QA decisiones v31, `appgprj_6b0de6e68e708191a2781e4bb16177b6`, sesión del propietario, datos `[SIMULADO PARA PRUEBA]`. No se guardaron datos ni se cambiaron permisos.

Chrome se amplió hasta que su control mostró **Zoom: 200 %**. En cada ruta se esperó la carga, se leyó el árbol de accesibilidad y se midieron `innerWidth` y `document.documentElement.scrollWidth` en el DOM. En las **19 rutas** el ancho disponible fue **671 px** y el ancho de documento **664 px**, sin desbordamiento horizontal global:

`/`, `/equipo`, `/organizacion`, `/organizacion/filosofia`, `/diagnostico`, `/modulos/analisis-interno`, `/modulos/analisis-externo`, `/modulos/foda`, `/modulos/foda/matriz`, `/modulos/formulacion`, `/modulos/porter`, `/modulos/objetivos`, `/modulos/iniciativas`, `/modulos/ejecucion`, `/modulos/kpis`, `/modulos/seguimiento`, `/modulos/revision`, `/modulos/informe` y `/modulos/exportaciones?quarter=2025-Q4`.

En Seguimiento se inspeccionaron visualmente la cabecera, una tarjeta de plan y la parte superior de un formulario desplegado. Su título refluye y los campos visibles no mostraron recorte en esa muestra. Los demás formularios extensos y el contenido al final de cada ruta no se inspeccionaron visualmente. La cuenta del propietario no sustituye la comprobación de otros roles ni de lector de pantalla. **Accesibilidad integral: `[FALTA]`.**

Durante la devolución de Chrome al 100 %, el usuario cambió de perfil/ventana y la automatización se interrumpió. Se cerró la pestaña temporal de QA; **no se verificó la restauración del zoom para el dominio QA decisiones**. Este ajuste de visualización queda pendiente de comprobación en el perfil original y no altera el Site ni D1.
