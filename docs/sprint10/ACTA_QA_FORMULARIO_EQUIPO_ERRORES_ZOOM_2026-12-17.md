# Sprint 10 · Errores y zoom del formulario Equipo

**Fecha:** 17-12-2026, 23:27 UTC. **Entorno:** Site QA instalación v10, `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, sesión propietaria. La organización es `[SIMULADO PARA PRUEBA]`; las cuentas invitadas son nominales y reales, exclusivamente para QA.

## Ensayo alojado

1. En `/equipo`, «Agregar integrante» con Nombre y Correo vacíos activó la validación nativa del navegador y enfocó **Nombre**. El árbol de accesibilidad mostró el aviso de campo obligatorio.
2. Se escribió temporalmente `[SIMULADO PARA PRUEBA]` en Nombre y `correo-invalido` en Correo; el envío activó la validación nativa de formato y enfocó **Correo de acceso**. El árbol mostró que faltaba `@`. Se vaciaron ambos campos después.
3. Chrome se amplió al **200 %**. La lectura de DOM dio `devicePixelRatio=4`, `innerWidth=671` px y `document.documentElement.scrollWidth=664` px. Los campos Nombre y Correo, los selectores, las dos casillas y el botón se inspeccionaron visualmente. No se observó solapamiento ni recorte en esas partes. El botón quedó encima de la barra flotante del Site, sin superposición. Se restauró Chrome al **100 %**.
4. D1 conservó **cuatro integrantes**: propietario, dos líderes y consultor. El Site conservó acceso `custom` con tres visitantes y versión v10. No se guardó ninguna entrada de prueba.

**Límite:** la validación observada es la del navegador y su mensaje apareció en inglés en el perfil Chrome utilizado, aunque el documento declara `lang="es"`. No se ensayaron todos los errores del servidor, teclado completo, lectores de pantalla ni todos los formularios. La accesibilidad integral y el recorrido nominal siguen `[FALTA]`.
