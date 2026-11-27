# App-Plan-Estrategico

Archivos fuente de la Aplicacion de Plan Estrategico creada en Sites.

Aplicación privada de planificación estratégica de Anima Praxis. Este repositorio conserva el código fuente; cada instalación del Site debe mantener sus propios usuarios, datos y configuración. El piloto comercial sintético estaba en v38 al iniciar Sprint 10 el 26 de noviembre de 2026; los Sprints 7–9 están cerrados solo para ese piloto. Hay seguimiento e informe web con cortes históricos, pero no hay exportación PDF/Word ni entrega de cliente verificada. Consulte `docs/sprint10/QA_Y_DICTAMEN_INICIAL.md` para el estado vigente de este trabajo.

## Estructura

| Ruta | Contenido |
|---|---|
| `app/` | Páginas, acciones de servidor, autenticación y rutas API |
| `components/`, `hooks/`, `public/` | Interfaz y recursos propios |
| `lib/` | Roles, consultas, preguntas y configuración metodológica |
| `db/`, `drizzle/` | Esquema y migraciones D1, versionadas en orden |
| `scripts/`, `build/`, `vendor/` | Scripts de instalación y build, Worker y recursos requeridos |
| `.openai/hosting.json` | Identificador del Site y nombres lógicos de D1/R2, sin secretos |
| `package.json`, `package-lock.json` | Dependencias reproducibles con npm |
| `SPRINT_*.md` | Alcance, decisiones y pruebas de cada sprint |

## Identidad visual

Los dos logotipos aprobados están en `public/brand/`: la versión rectangular se usa en la navegación y la cuadrada en el inicio y como icono del Site. La interfaz utiliza los valores de la paleta facilitada: Azul Profundo `#192538`, Gris Pizarra `#5A626F`, Dorado Suave `#D6A871` y Dorado Claro `#E6C99F`; el blanco y los tonos crema sirven de fondo. Los colores rojo y verde quedan reservados para estados funcionales.

Los titulares solicitan **Garamond** y el texto **Avenir** mediante CSS. Los archivos de fuente no se adjuntaron y no se incluyen fuentes comerciales en este repositorio. En equipos sin esas familias se muestran alternativas serif y sans-serif; para una apariencia idéntica en todos los dispositivos se necesitan archivos webfont con licencia de distribución.

## Ejecutar desde una clonación limpia

Requiere **Node.js 22.13 o superior** y npm.

```sh
git clone https://github.com/favilesme/App-Plan-Estrategico.git
cd App-Plan-Estrategico
npm ci
export SITE_OWNER_EMAIL=seedy@sites.test
npm run build
```

Para una base D1 local **nueva**, aplicar todas las migraciones una sola vez y en orden. La rama Sprint 10 incorpora las migraciones candidatas `0013` de líneas base y `0014` de decisiones trimestrales; no repetir este bucle sobre una D1 que ya tenga tablas:

```sh
for migration in drizzle/[0-9][0-9][0-9][0-9]_*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration" || exit 1
done
npm run dev
```

Abrir la dirección local que muestra Vite y entrar por `/signin-with-chatgpt?return_to=/`. El modo portable simula la identidad `seedy@sites.test` **solo en desarrollo local**. Si se usa otro correo de prueba, ponerlo también en `SITE_OWNER_EMAIL`. No usar información empresarial real en la base de prueba.

`npm run build` verifica que el Worker pueda generarse; `node --experimental-strip-types --test tests/*.test.mjs` y `python3 -m unittest tests/sprint8_concurrency.py tests/sprint10_sources.py tests/sprint10_baseline_concurrency.py tests/sprint10_period_concurrency.py` ejecutan la regresión actual. `npm run lint` ejecuta el análisis estático. El archivo `.env.example` enumera nombres de variables; no carga valores automáticamente. Para desarrollo local, exportar `OPENAI_API_KEY` en el shell si se quiere probar la propuesta IA. Para un Site, configurar `SITE_OWNER_EMAIL` y el secreto `OPENAI_API_KEY` en las variables de esa instancia, sin guardar valores en Git.

La generación IA se solicita cruce por cruce y consume el proyecto OpenAI del propietario. Su nota se guarda separada de la decisión final del equipo. Cada cruce requiere una sugerencia IA registrada antes de la calificación final. Si falta la clave o falla el servicio, el cruce queda pendiente hasta restablecerlo.

## Persistencia y acceso

La aplicación usa los enlaces `DB` (Cloudflare D1) y `BUCKET` (Cloudflare R2) declarados en `.openai/hosting.json`. Los datos de clientes, aprobaciones, archivos y auditoría pertenecen a la instancia privada del cliente y **no** se copian a GitHub. La identidad del visitante la aporta Sites mediante Sign in with ChatGPT. Compartir el Site y asignar un rol interno son operaciones distintas.

## Sincronización y publicación

La rama `main` de este repositorio es la referencia del código. Para cada cambio relevante:

1. Partir de `main` actualizado, revisar cambios remotos y desarrollar en una rama o copia de trabajo.
2. Verificar compilación y migraciones; revisar que no se incluyan secretos ni datos de clientes.
3. Crear un commit descriptivo y actualizar `main` en GitHub mediante avance normal, sin `push --force`.
4. Llevar **ese mismo commit** al repositorio fuente del Site y publicar una versión mediante el flujo de Sites. Confirmar el estado del despliegue y las migraciones de producción.

Sites mantiene además su propio repositorio de origen para generar las versiones publicadas. **GitHub y Sites no se sincronizan solos**: un cambio en un destino debe enviarse explícitamente al otro. La publicación del Site usa la instancia ya registrada en `.openai/hosting.json`; no se debe crear un Site nuevo para este proyecto.

## Seguridad del repositorio

`.gitignore` excluye dependencias, builds, bases locales, cachés, logs y archivos de entorno. No añadir tokens, claves, credenciales, respaldos con datos empresariales ni exportaciones D1/R2. El repositorio de GitHub indicado se comprobó **privado** el 26 de noviembre de 2026. Verificar su visibilidad antes de cada respaldo; conservar allí solo código y documentación sin secretos ni datos de cliente.
