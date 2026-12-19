# Sprint 10 · Separación observada entre instancias

**Consulta:** 19-12-2026 UTC. **Método:** lectura de Sites y de las tablas alojadas `organizations`, `strategy_cycles`, `planning_baselines` y `export_documents` cuando existen. Sin escrituras ni cambios de acceso. Los datos QA son `[SIMULADO PARA PRUEBA]`.

| Instancia | Versión · tablas D1 | Organización y ciclo observados | Línea base y PDF de planificación |
| --- | --- | --- | --- |
| QA instalación `appgprj_6b2431ebbcc4819181b971cd19d4e5e9` | v16 · 46 | `50691ee8-3643-405f-9084-09e4adc379e4` · `b41775fa-e0cd-4201-9703-258138ea829f` | 0 · 0 |
| QA decisiones `appgprj_6b0de6e68e708191a2781e4bb16177b6` | v37 · 46 | `68d9f734-406a-452a-a37d-5dab40c2a445` · `5dbb2426-8011-4a17-810a-4d9b36e68197` | 1 · 4 |
| QA histórico `appgprj_6b2405d84940819183cd61c5d0936b57` | v8 · 44 | `b7bb8e71-18e2-4388-9192-f73219eac35e` · `7207ba1b-2248-4f0b-a217-15eb680cc9c6` | Tabla de captura técnica; no tiene `export_documents` |
| Comercial `appgprj_6abc6d91fa28819199f0ffb91eaa5a00` | v38 · 42 | `8c1986ce-8a53-4305-98f4-463e6dd09140` · `027a1cdf-0e19-4ef0-b828-07d6b8177b46` | Esquema anterior, sin estas tablas Sprint 10 |

Las cuatro consultas devolvieron **una organización y un ciclo por Site**, con IDs distintos y pertenencia del ciclo a su organización respectiva. En QA instalación no aparecen la línea base ni los cuatro archivos de planificación que sí están en QA decisiones. El comercial conserva su esquema v38 sin tablas Sprint 10; no se copiaron filas QA ni se desplegó la rama Sprint 10 allí. Los tres QA siguieron privados con acceso `custom` rev1 y tres visitantes externos cada uno; el comercial siguió `custom` rev8 con cinco visitantes preexistentes.

**Alcance:** estas lecturas verifican separación observable de estado y esquema entre Sites. El conector no entrega el ID físico de cada D1 y no sustituye una prueba HTTP de acceso cruzado. La aplicación admite una organización y, por la UI actual, un ciclo inicial por instancia; no se ha ensayado aislamiento de dos ciclos dentro de la misma D1. Permisos de descarga entre roles y ciclos, y acceso a archivos R2 de otra instancia, siguen `[FALTA]` donde correspondan. La captura técnica del QA histórico no equivale a una línea base aprobada nominalmente.
