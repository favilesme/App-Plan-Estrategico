# Sprint 10 · Vinculación nominal en instalación QA

**Fecha de lectura:** 17-12-2026, 23:35 UTC. **Site:** instalación QA v10 `appgprj_6b2431ebbcc4819181b971cd19d4e5e9`. Organización y ciclo de trabajo `[SIMULADO PARA PRUEBA]`; las cuentas de acceso son nominales. No se trasladaron filas ni aprobaciones de otros Sites.

Francisco comunicó que los tres invitados ingresaron. La lectura posterior de `members` en la D1 de este Site mostró los cuatro integrantes activos: propietario/dirección, Líder A, Líder B y consultor. **Los cuatro tienen `auth_user_id` no nulo y los cuatro valores son distintos.** Cada invitado conserva el rol previsto. Antes del aviso, los tres invitados tenían `auth_user_id` nulo. La lectura de Sites conservó `access_mode=custom`, tres visitantes externos y versión v10; los Worker logs no mostraron errores en los últimos 30 minutos.

Esta comprobación acredita la asociación de identidad y rol para el próximo recorrido. No acredita todavía aportes, votos, revisión del consultor ni aprobaciones en esta instancia. No se encontraron eventos de inicio de sesión en las cinco filas actuales de `audit_events`; la vinculación se verificó directamente en `members`, sin atribuir un evento que la tabla no contiene.
