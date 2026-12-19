# Sprint 10 · Clon limpio y compilación reproducible

**Corte:** 19-12-2026, 16:49 UTC. **Resultado:** aprobado para instalación local, regresión de código y migraciones SQLite. No acredita recorrido alojado de cliente ni cierre del Sprint.

Se clonó desde GitHub público `favilesme/App-Plan-Estrategico`, rama `codex/sprint10-qa-entrega`, en un directorio temporal nuevo sin `node_modules` ni datos. El clon fijó `99de7de84a1b73f7e76fba69615e2e23db217f38`, árbol `29676d3527e99d9738de0db43ba1f7cd6aa88311`. El código de privacidad FODA ya estaba en `63e2bc3`. El clon terminó limpio en Git tras instalación, build y pruebas.

| Comprobación en el clon | Resultado observado |
| --- | --- |
| Entorno | macOS arm64, Node `v24.24.0`, npm `11.21.3`; el proyecto exige Node `>=22.13.0`. |
| `npm run install:ci` | Éxito; `npm ci` añadió **708 paquetes** desde el bloqueo. npm informó siete scripts de instalación no aprobados por su política, pero `vinext` quedó disponible y el build posterior pasó. |
| `npm run build` | Éxito; Vinext completó las rutas, incluida Exportaciones y API PDF. Informó avisos de compatibilidad futura de Vite y mapas de fuente, sin error de compilación. |
| `./node_modules/.bin/tsc --noEmit` | Éxito, salida vacía. |
| `npm run lint` | Éxito, salida vacía. |
| `node --experimental-strip-types --test tests/*.test.mjs` | **98 aprobadas, 0 fallidas**. |
| `python3 -m unittest discover -s tests -p '*.py'` | **22 aprobadas, 0 fallidas**. |
| `python3 tests/sprint10-export-sql.py` | Éxito; aplicó migraciones `0000`–`0025` en SQLite temporal y rechazó cruces de organización, archivos mutables y fuentes sin aprobación nominal. |

Este ensayo demuestra que el repositorio publicado puede instalarse, compilarse y ejecutar su regresión local desde una copia limpia. No prueba migración sobre D1 de un cliente, respaldo/restauración alojados, consumo IA en el Site nuevo, autorización entre cuentas autenticadas ni los informes de corte elegibles. Las versiones QA v50/v29 y comercial v38 se verifican por separado en el [acta FODA IA](ACTA_QA_PRIVACIDAD_IA_FODA_V50_V29_2026-12-19.md). **NO-GO** hasta completar los criterios de salida del [control de cierre](SPRINT_10_QA_CLOSURE.md).
