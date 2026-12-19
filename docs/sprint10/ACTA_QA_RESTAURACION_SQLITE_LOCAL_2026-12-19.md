# Sprint 10 · Ensayo local de respaldo y restauración D1

**Fecha:** 19-12-2026, 15:54 UTC. **Entorno:** SQLite temporal con las migraciones reales `0000`–`0023`, sin datos alojados ni credenciales. Archivo de prueba: [`tests/sprint10_recovery.py`](../../tests/sprint10_recovery.py).

## Ejecución y resultado

1. Se aplicaron las 24 migraciones sobre una base vacía y se insertaron organización, ciclo, miembro de dirección, línea base y evento de aprobación con datos `[SIMULADO PARA PRUEBA]`.
2. Se tomó una copia transaccional mediante `sqlite3.Connection.backup()`. Después se cambió el nombre de la organización en la base origen para distinguir el punto de recuperación.
3. Se restauró la copia en otro archivo SQLite. `PRAGMA integrity_check` devolvió `ok`; `PRAGMA foreign_key_check` devolvió cero filas. Se recuperaron el nombre anterior, el hash de la línea base y el evento nominal sintético.
4. Una escritura sobre la línea base restaurada fue rechazada por el disparador de inmutabilidad.

Comando: `python3 -m unittest tests/sprint10_recovery.py` → **1/1**, sin fallos. Suite Python posterior: `python3 -m unittest discover -s tests -p 'sprint*.py'` → **20/20**, sin fallos.

## Límite

Este ensayo comprueba la recuperación **local del esquema y de datos sintéticos**. No verifica copia/restauración de la D1 gestionada por Sites, objetos R2, secretos, sesiones ni una recuperación operativa del Site. El conector Sites disponible permite leer D1, pero no ofrece una herramienta de respaldo o restauración. **La puerta de recuperación alojada permanece `[FALTA]` y el Sprint 10 permanece NO-GO.**
