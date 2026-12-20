---
titulo: Experimentos
fecha-verificacion: 2026-11-30
fuente: n/a
version: n/a
---

[AI Lab](../README.md) › Experimentos

# Experimentos

Zona para probar herramientas agénticas y sus configuraciones, desde una exploración inicial hasta un experimento reproducible. Aquí se pueden comparar herramientas con la misma tarea o probar instrucciones, agentes, skills, hooks, permisos, MCP y memoria.

## Herramientas

| Carpeta | Herramienta |
|---|---|
| [antigravity/](antigravity/) | Google Antigravity |
| [claude/](claude/) | Claude Code |
| [codex/](codex/) | OpenAI Codex |
| [opencode/](opencode/README.md) | OpenCode |

Crea cada prueba en `<herramienta>/NNN-<slug>/`. Si aporta un resultado, código reutilizable o una lección, documenta la hipótesis, el método, el resultado y la conclusión con la [plantilla de experimento](../_meta/plantillas/experimento.md). Registra la fecha, la herramienta y el modelo usados. Mantén el código autocontenido e indica si la ejecución consume tokens.

Usa variables de entorno para las credenciales y conserva las configuraciones de ejemplo con nombres inactivos. Actívalas únicamente en un proyecto de prueba.

## Índice

| Herramienta | Experimento | Estado |
|---|---|---|
| OpenCode | [001 — Prototipo de harness con bucle agéntico](opencode/001-harness-bucle-agentico/README.md) | Pruebas locales superadas, integración pendiente |

## Relacionado

- [Harness](../componentes/harness/README.md) describe las piezas que se pueden probar aquí.
