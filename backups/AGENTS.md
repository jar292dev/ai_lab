# AGENTS.md — agents-backup

Proyecto de infraestructura: scripts de backup de configuraciones de herramientas de IA.

## Stack

- **Python 3** (stdlib únicamente, sin dependencias externas)
- **`backup.py`** para respaldar y **`restore.py`** para reemplazar cada destino presente en la copia.

## Decisiones técnicas

- **Python** sobre Shell+WSL: portabilidad nativa real en Linux y Windows sin duplicar lógica ni requerir WSL, y con cero dependencias externas (`pathlib`, `shutil`, `configparser`).
- **`sources.conf` en INI estándar** como formato declarativo: secciones `[source.<id>]` con `path`/`dest`/`exclude`, parseable con `configparser`.
- **`shutil.copytree` con `ignore_patterns`** para la copia: maneja exclusiones y es portable puro (sin depender de `tar`/`rsync`).

## Cómo extender

Para añadir una nueva herramienta:

1. Crear carpeta `nueva-tool/`
2. Crear `sources.conf` con secciones `[source.<id>]` definiendo `path`/`dest`/`exclude`
   - `dest` es relativo a `<tool>/backups/{latest|<timestamp>}/` y **no debe repetir el nombre de la herramienta** (ya lo da la carpeta padre)
3. (Opcional) Crear `examples/` con `configs/` (`.example`) e `instructions/` (`.md`) para material de referencia versionado

No modificar `backup.py` ni `restore.py` a menos que se necesite una capacidad nueva (ej: compresión, cifrado, etc.).

## Límites del proyecto

- Solo **configuración, agentes e instrucciones personales**
- No respalda datos de proyectos, sesiones, memorias ni cachés
- No hace commit automático
- No maneja secrets encriptados — revisar `sources.conf` para no incluir tokens
- Los backups (`<tool>/backups/`) están gitignored; los ejemplos (`<tool>/examples/`) **sí se commitean**
