# Sprint 10 · Zoom real al 200 % en instalación QA

**Comprobación:** 17-12-2026, 23:18 UTC. **Site:** instalación QA v9 `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, sesión propietaria, datos `[SIMULADO PARA PRUEBA]`. No se escribieron datos ni se alteraron permisos.

Desde la aplicación nativa Google Chrome se aumentó el zoom del dominio hasta que su control mostró **`Zoom: 200%`**. La lectura de la página mostró `devicePixelRatio=4`, `innerWidth=671` y `document.documentElement.scrollWidth=664`; antes del cambio eran 2, 1343 y 1328 respectivamente. No apareció desbordamiento horizontal de documento en las rutas `/equipo` y `/modulos/exportaciones?quarter=2025-Q4` a ese ancho efectivo. Las capturas visuales de la parte superior mostraron títulos y párrafos refluídos. Después se restauró Chrome a **`Zoom: 100%`** y la lectura volvió a `devicePixelRatio=2`, `innerWidth=1343`, `scrollWidth=1328`.

**Alcance:** prueba alojada real del zoom y del ancho de documento en dos vistas de propietario. No recorre todos los formularios ni garantiza ausencia de solapamientos locales más abajo, ni comprueba otras sesiones, lector de pantalla o accesibilidad PDF. La accesibilidad integral permanece **[FALTA]**.
