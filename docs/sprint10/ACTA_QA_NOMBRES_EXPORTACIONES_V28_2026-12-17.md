# Sprint 10 · Nombres accesibles de acciones de exportación

**Fecha de comprobación:** 17-12-2026, 20:16 UTC. **Ámbito:** fuente candidata y dos Sites QA. Datos `[SIMULADO PARA PRUEBA]`. No se amplió ningún acceso ni se modificó el Site comercial.

## Hallazgo y corrección

En Exportaciones, cuatro enlaces de archivos históricos tenían el mismo nombre accesible «Descargar y comprobar bytes». Los enlaces de cortes anuales y los botones de varios cierres compartían igualmente un nombre genérico. Una persona que recorre la lista de enlaces o botones con un lector de pantalla no podía distinguir el destino sin volver al contexto de cada fila.

En `app/modulos/exportaciones/page.tsx` se añadieron nombres accesibles con tipo de informe, versión de fuente o cierre, período y el ID de documento cuando corresponde. El texto visible y los destinos permanecen iguales. Fuente principal y GitHub rama `codex/sprint10-qa-entrega`: commit `07e401c5ef0e5e657f05112291d780554e6ec1a6`, árbol `668bb74c4672fbcfd76c4f976d1a039387b7e516`.

## Validación

| Control | Resultado |
| --- | --- |
| Fuente | TypeScript, ESLint de la página y build Vinext de cinco fases pasaron. No se alteraron rutas de descarga, permisos, D1 ni R2. |
| Paridad | `app`, `components`, `lib`, `drizzle`, `public` y `scripts` se compararon por SHA-256 de cada archivo con ambas fuentes QA: cero faltantes, extras o diferencias. |
| QA decisiones | Site `appgprj_6b0de6e68e708191a2781e4bb16177b6`, fuente `5f999ab554cd4701fdbd5fea184196ec62ee3423`, árbol `e9fb5fe7548e9209de42ac435732be829d9b7ddb`, archivo `sha256:075b9f8ba1b9b2390f3d57e321f9e5e7a5d0f37ad2ae7e6567ca2d4a1ee4ff51`; v28, despliegue `appgdep_6b2442bbf2dc8191801628b3bf5f9d4b` **succeeded** el 17-12-2026 a las 20:14:57 UTC, env rev4. Acceso `custom` rev1, tres visitantes externos. |
| QA instalación | Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, fuente `255cb489b001986374b5d12ea8f2f39ced074f31`, árbol `dda5ab73d9f8fcb51794aba23cfce082ad815086`, archivo `sha256:b06d849208b68d1cc9f131ca335a3554ae1b25ee9d773f910f4724966edaa2e4`; v5, despliegue `appgdep_6b2442c2e2c48191980824280290e79a` **succeeded** a las 20:15:08 UTC, env rev1. Acceso `custom` rev1, cero visitantes externos. |
| Persistencia | En QA decisiones permanecieron los cuatro documentos de planificación con los mismos ID y SHA-256; en QA instalación permanecieron la organización ficticia y los dos eventos de auditoría. Logs Worker consultados: cero errores recientes en ambos Sites. |

Después de recargar Exportaciones en QA decisiones v28, el árbol de accesibilidad del navegador mostró cuatro enlaces con nombres distintos: «Descargar informe de planificación, fuente v1, documento [ID]»; cada ID corresponde al archivo histórico visible. Esto comprueba la corrección en la interfaz alojada. No equivale a una prueba completa con lector de pantalla, teclado y zoom, que sigue pendiente.

**Estado:** ajuste de accesibilidad verificado en QA; Sprint 10 sigue abierto.
