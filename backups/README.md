---
titulo: Copias de seguridad de herramientas agénticas
fecha-verificacion: 2026-12-20
fuente: repositorio local agents-backup
version: n/a
---

[AI Lab](../README.md) › Copias de seguridad

# Copias de seguridad de herramientas agénticas

Utilidad importada de `agents-backup` para respaldar y restaurar configuraciones de Antigravity, Claude Code, Codex, Copilot y OpenCode. Usa Python 3.10 o posterior y su biblioteca estándar. Los comandos de esta guía se ejecutan desde `backups/`.

## Estructura

```
backups/
├── backup.py                      # Script genérico de backup (Python, sin deps)
├── restore.py                     # Script genérico de restore (Python, sin deps)
├── agy/
│   ├── sources.conf               # Qué paths respaldar de Antigravity (agy)
│   ├── backups/                   # (gitignored)
│   └── examples/                  # (versionado)
│       ├── configs/               #   configs de ejemplo (.example)
│       └── instructions/          #   snippets / instrucciones parciales (.md)
├── opencode/
│   ├── sources.conf               # Qué paths respaldar de OpenCode
│   ├── backups/                   # (gitignored)
│   └── examples/                  # (versionado)
│       ├── configs/               #   configs de ejemplo (.example)
│       └── instructions/          #   snippets / instrucciones parciales (.md)
├── claude-code/
│   ├── sources.conf
│   ├── backups/                   # (gitignored)
│   └── examples/
│       ├── configs/
│       └── instructions/
├── codex/
│   ├── sources.conf
│   └── backups/                   # (gitignored)
├── copilot/
│   ├── sources.conf
│   ├── backups/                   # (gitignored)
│   └── examples/
├── README.md
├── AGENTS.md
└── .gitignore
```

## Cómo funciona

Un único script genérico (`backup.py`) agnóstico a la herramienta:

1. Recibe el nombre de carpeta de la herramienta (o `--all`)
2. Lee `<herramienta>/sources.conf` (INI estándar con secciones `[source.<id>]`)
3. Copia cada `path` a `<herramienta>/backups/latest/` y a `<herramienta>/backups/<timestamp>/`

Al ejecutar:

```
opencode/backups/
├── latest/                       # ← se sobrescribe en cada run
│   ├── config/                   # espejo de ~/.config/opencode (sin node_modules)
│   │   ├── agents/               # subagentes de opencode
│   │   ├── audits/
│   │   ├── commands/
│   │   ├── .gitignore, AGENTS.md, opencode.jsonc
│   └── agents/                   # espejo de ~/.agents (.skill-lock.json + skills/)
│       └── skills/context7-mcp, find-skills, owasp-checklist, spec-template, testing-*
└── 2026-08-08-18-30/             # ← copia versionada
    └── ...
```

## Uso

### Tool individual

```bash
# Linux
python3 backup.py opencode

# Windows (terminal)
python backup.py opencode
```

### Todas las herramientas

```bash
# Linux
python3 backup.py --all

# Windows (terminal)
python backup.py --all
```

### Ayuda

```bash
python backup.py --help
```

## Restaurar

Restaura la configuración de una herramienta desde una copia previa. Para cada entrada de `sources.conf` presente en la copia, reemplaza el destino completo. Los archivos que solo existan dentro del directorio actual, incluidos los excluidos al respaldar, se eliminan. Si falta la entrada en la copia, se omite su destino.

El reemplazo se prepara antes de retirar el original y se aplica por destino. Si una entrada falla, el script informa del error y continúa con las demás. Si se interrumpe justo después de instalar el reemplazo, la copia queda activa y el script indica dónde conserva el original.

```bash
# Restaurar desde latest (pide confirmación)
python3 restore.py opencode latest

# Restaurar desde un timestamp concreto
python3 restore.py opencode 2026-08-08-20-24

# Listar backups disponibles
python3 restore.py opencode --list

# Sin prompt de confirmación (útil para scripts)
python3 restore.py opencode latest --yes
```

En Windows se usa `python restore.py ...` en lugar de `python3`.

## Ejemplos

Cada herramienta puede tener una carpeta `examples/` versionada (commiteable, a diferencia de `backups/`) con material de referencia:

- **`configs/`** — configuraciones concretas de ejemplo, listas para copiar y editar. Naming con sufijo `.example` (ej: `opencode.jsonc.example`).
- **`instructions/`** — instrucciones parciales o snippets reutilizables en Markdown (ej: cómo estructurar un `AGENTS.md`, recetas de logging).

Los ejemplos **no forman parte del backup/restore**: son material de referencia que vive en el repo, no config viva del usuario. Para usarlos se copian manualmente a su destino real:

```bash
cp opencode/examples/configs/opencode.jsonc.example ~/.config/opencode/opencode.jsonc
```

## Añadir una nueva herramienta

1. Crear carpeta: `nueva-tool/`
2. Crear `sources.conf` con las rutas de origen (no hace falta script propio)
3. (Opcional) Crear `examples/` con `configs/` e `instructions/` para guardar material de referencia

### Formato `sources.conf`

```ini
# Comentario

[source.<id>]
# ~ se expande al directorio personal.
path = ~/.ruta/origen
# Relativo a backups/{latest|timestamp}/ de la herramienta.
dest = subcarpeta/destino
# Patrones de nombre opcionales.
exclude = patron1 patron2
```

## Qué se respalda

### OpenCode
- `~/.config/opencode/` — AGENTS.md, opencode.jsonc, .gitignore, agents/, commands/, audits/
- `~/.agents/` — skills compartidos (.skill-lock.json + skills/)

### Claude Code
Copia selectiva por allowlist declarada en `claude-code/sources.conf`: solo entra lo declarado explícitamente, no se copia `~/.claude` completo.

- `~/.claude/settings.json` → `config/settings.json`
- `~/.claude/settings.local.json` → `config/settings.local.json` (solo si existe)
- `~/.claude/CLAUDE.md` → `config/CLAUDE.md` (instrucciones globales)
- `~/.claude/agents/`, `skills/`, `commands/`, `hooks/` → `config/...` (solo si existen)
- `~/.claude.json` → `root-config`

**Criterio de `~/.claude.json`:** se mantiene porque la arquitectura actual lo requiere (`restore.py` restaura `root-config` sobre `~/.claude.json` y los backups existentes ya lo incluyen). Riesgo: contiene datos personales (userID, plan, feature flags); los backups están gitignored y conviene revisar su contenido antes de compartir un backup.

**Excluido por no declarado:** cache, projects, sessions, telemetry, downloads, file-history, backups internos, plugins, ide, `.last-cleanup` y cualquier otro elemento de `~/.claude` no listado arriba.

### Codex
Copia selectiva por allowlist declarada en `codex/sources.conf`: solo entra configuración declarativa, instrucciones, agentes personales, hooks/rules y skills de usuario. No se copia `~/.codex` completo.

- `~/.codex/config.toml` → `config/config.toml`
- `~/.codex/AGENTS.md` → `config/AGENTS.md`
- `~/.codex/AGENTS.override.md` → `config/AGENTS.override.md` (solo si existe)
- `~/.codex/agents/` → `config/agents` (solo si existe)
- `~/.codex/hooks.json` y `~/.codex/hooks/` → `config/hooks...` (solo si existen)
- `~/.codex/rules/` → `config/rules` (solo si existe)
- `~/.agents/` → `agents` (skills de usuario y `.skill-lock.json`)

**Excluido por no declarado:** `auth.json`, sessions, logs, cache, SQLite de estado, memorias, historiales, plugins/cache, sandbox, tmp, modelos cacheados y cualquier otro elemento de `~/.codex` no listado arriba.

### Antigravity (agy)
Copia selectiva por allowlist declarada en `agy/sources.conf`: solo entra configuración de CLI (`settings.json`, `keybindings.json`), instrucciones globales (`AGENTS.md`, `GEMINI.md`), reglas (`rules/`), agentes (`agents/`), estado de plugins (`config.json`), servidores MCP (`mcp_config.json`), hooks (`hooks.json`, `hooks/`), y skills/plugins de usuario (`skills/`, `plugins/`, `skills.json`, `plugins.json`, `~/.agents`). No se copia `~/.gemini` ni `~/.gemini/antigravity-cli` completo.

- `~/.gemini/antigravity-cli/settings.json` → `cli/settings.json`
- `~/.gemini/antigravity-cli/settings.local.json` → `cli/settings.local.json` (solo si existe)
- `~/.gemini/antigravity-cli/keybindings.json` → `cli/keybindings.json` (solo si existe)
- `~/.gemini/config/AGENTS.md` → `global/AGENTS.md`
- `~/.gemini/config/GEMINI.md` → `global/GEMINI.md`
- `~/.gemini/config/rules/` → `global/rules` (solo si existe)
- `~/.gemini/config/agents/` → `global/agents` (solo si existe)
- `~/.gemini/config/config.json` → `global/config.json` (activación de plugins)
- `~/.gemini/config/mcp_config.json` → `global/mcp_config.json`
- `~/.gemini/config/hooks.json` y `~/.gemini/config/hooks/` → `global/hooks...` (solo si existen)
- `~/.gemini/config/skills.json` y `~/.gemini/config/plugins.json` → `global/...` (solo si existen)
- `~/.gemini/config/skills/` y `~/.gemini/config/plugins/` → `global/...` (solo si existen)
- `~/.agents/` → `agents` (skills de usuario compartidos y `.skill-lock.json`)

**Excluido por no declarado:** `brain/` (sesiones, transcripts, logs, artefactos internos), `builtin/` (skills predeterminados incluidos en el binario), caches, telemetría, `auth.json` / credenciales / tokens y estado operativo.

### Copilot

`copilot/sources.conf` selecciona instrucciones, configuraciones, agentes, skills, hooks, reglas, comandos, plugins y plantillas. Incluye `~/.agents` y la configuración raíz opcional `~/.copilot.json`.

## Seguridad

- Los backups (`backups/`) están gitignored — **nunca se commitean**
- Revisar `sources.conf` antes de añadir nuevos orígenes para no incluir tokens o datos sensibles
- `restore.py` reemplaza la configuración viva y elimina archivos adicionales dentro de los directorios restaurados. Pide confirmación salvo que se use `--yes`.

## Pruebas

`python -B -m unittest discover -s tests` ejecuta las pruebas importadas con archivos temporales.

## Relacionado

- [Experimentos](../experimentos/README.md) describe dónde probar configuraciones agénticas.
