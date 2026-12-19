# Sprint 10 · Acta QA del foco de teclado · 19-12-2026

**Resultado:** se aumentó el contraste del indicador de foco de ocho controles compartidos en los dos Sites QA. La comprobación alojada cubre la pantalla «Información de la empresa» desde la sesión propietaria; no equivale a una auditoría integral de accesibilidad o PDF/UA.

## Hallazgo y corrección

En QA instalación v17, Tab recorrió el menú, el formulario y el botón «Guardar encuadre» en orden. Los campos y botones usaban borde `#D6A871` y halo del mismo color con 50 % de opacidad. El borde dorado frente a blanco tenía un contraste calculado de **2,17:1**; el halo semitransparente era aún más tenue. El enlace «Volver al plan» conservaba el contorno azul nativo; el menú lateral ya usaba un halo claro sobre fondo oscuro.

Se fijó `--ring` a `#192538` y se eliminó la opacidad del halo `focus-visible:ring-ring` en Button, Input, Textarea, NativeSelect, Checkbox, RadioGroup, Switch y Select. El color oscuro alcanza **15,41:1** frente a blanco y **14,52:1** frente al fondo `#FAF8F4` por cálculo sRGB. No se cambiaron valores, roles, decisiones ni aprobaciones.

## Validación

| Evidencia | Resultado |
| --- | --- |
| TypeScript, ESLint dirigido y build Vinext | Pasaron en la fuente principal. Los dos checkouts QA compilaron tras copiar los nueve archivos. |
| QA instalación v18 alojado, recorrido Tab | El foco visitó primero el salto al contenido, luego el menú lateral, el encabezado, el enlace «Volver al plan», «Gestionar equipo», los cuatro campos, «Guardar encuadre» y «Continuar filosofía». |
| Estilos calculados en QA v18 | El campo `scope` y «Guardar encuadre» mostraron borde `rgb(25, 37, 56)` y halo sólido de 3 px del mismo color. El menú lateral conservó su halo claro `rgb(230, 201, 159)` de 2 px sobre fondo oscuro; su contraste calculado frente a `#192538` es **9,7:1**. |
| Inspección visual | Se observó el formulario con foco de teclado. No se verificaron todos los estados, roles ni componentes emergentes. |
| Paridad de fuentes | Los 213 archivos de `app`, `components`, `lib`, `drizzle`, `public` y `scripts` de ambos checkouts QA coincidieron byte a byte con la fuente principal. |
| Acceso posterior | Ambos QA siguen `custom` rev1, tres visitantes externos. Comercial sigue v38, `custom` rev8 y cinco visitantes anteriores. |

## Versiones

| Entorno | Identificador |
| --- | --- |
| Fuente principal y GitHub, rama `codex/sprint10-qa-entrega` | Commit `6e5bea72c840efcaf6af0fab6fb60ab9171f6549`, árbol `e74bafa7f259e0960ae064b393d27f49fc1b3f11`. |
| QA decisiones | Site `appgprj_6b0de6e68e708191a2781e4bb16177b6`, v39, commit `3afde1c54a1f45ffccfb1428ddec5e638308ad57`, árbol `345ad753b287ae0afac54bbcba5efa989f143075`, archivo `sha256:03be3f2bccc66c318e673d444d6fbab785658b2d41a5d2da94eaa1a0806af0eb`, despliegue `appgdep_6b268e33270c819189e2e239d1878ab2` **succeeded** a las 14:01:28 UTC. |
| QA instalación | Site `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`, v18, commit `6d73acac135be447047d5db8c78a8fca5e15df38`, árbol `3b91d81995ff59d0b0f708fb0d7d957a88bf6f3d`, archivo `sha256:539b247f6ac745388764b66450300eb70309d935fb024bf3c4ad836852f5c5f6`, despliegue `appgdep_6b268e2cc9ac8191b7bd21e7165be517` **succeeded** a las 14:01:21 UTC. |

**Pendiente:** recorrer todos los controles y estados posteriores con cada rol, probar foco/teclado en diálogos y errores, lector de pantalla y accesibilidad real de los PDF.
