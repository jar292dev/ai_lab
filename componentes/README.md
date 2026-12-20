---
titulo: Componentes
fecha-verificacion: 2026-11-30
fuente: n/a
version: n/a
---

[AI Lab](../README.md) › Componentes

# Componentes

Las piezas con las que se construye un sistema agéntico. Cada carpeta explica su componente y recoge los documentos y ejemplos disponibles.

| Componente | Para qué |
|---|---|
| [agentes/](agentes/) | Modelo en bucle con herramientas hacia un objetivo |
| [subagentes/](subagentes/) | Delegar una parte del trabajo con contexto propio |
| [skills/](skills/) | Conocimiento y procedimientos que se cargan bajo demanda |
| [hooks/](hooks/) | Automatismos en puntos concretos del ciclo |
| [comandos/](comandos/) | Atajos que lanza el usuario |
| [mcp/](mcp/) | Conexión a herramientas y datos externos |
| [memoria/](memoria/) | Instrucciones persistentes y contexto |
| [permisos/](permisos/) | Qué se permite, qué se pregunta, qué se prohíbe |
| [plantillas/](plantillas/) | Prompts, `CLAUDE.md` y agentes reutilizables |
| [harness/](harness/) | La composición de todo lo anterior |

## Guía de decisión

| Necesidad | Componente | Criterio |
|---|---|---|
| Reutilizar un procedimiento en tareas similares | [Skill](skills/README.md) | El agente debe reconocer cuándo necesita el procedimiento y cargarlo en ese momento. |
| Delegar una revisión u otra tarea acotada | [Subagente](subagentes/README.md) | La tarea se puede ejecutar con contexto propio y devolver un resultado delimitado. |
| Aplicar una comprobación al producirse un evento | [Hook](hooks/README.md) | La ejecución depende de un punto del ciclo, como antes de invocar una herramienta o después de editar. |
| Iniciar un flujo repetible de forma explícita | [Comando](comandos/README.md) | La persona decide cuándo ejecutar el flujo y con qué parámetros. |
| Acceder a datos o herramientas externos | [MCP](mcp/README.md) | La aplicación necesita consumir capacidades que expone un servidor compatible. |
| Limitar qué acciones puede ejecutar un agente | [Permisos](permisos/README.md) | El entorno debe aplicar el límite cada vez que se solicita la acción. |

## Reglas de esta carpeta

- El concepto y los ejemplos viven aquí; lo específico del producto, en [herramientas/](../herramientas/README.md) ([claude-code/](../herramientas/anthropic/claude-code/README.md), [claude-api/](../herramientas/anthropic/claude-api/README.md)...).
- Un ejemplo de una sola pieza va en `ejemplos/` de su componente. Los que combinan varias piezas, en [harness/ejemplos/](harness/ejemplos/).
- Los ejemplos no se activan dentro del lab: usan `dot-claude/` y `CLAUDE.ejemplo.md`. Ver [harness/ejemplos/README.md](harness/ejemplos/README.md).
