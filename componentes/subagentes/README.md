---
titulo: Subagentes
fecha-verificacion: 2026-12-20
fuente: Agentes/Subagente.md (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › Subagentes

# Subagentes

Agentes delegados por un agente principal, con contexto y herramientas propios.

## Qué es

Un subagente es un agente delegado con una tarea delimitada y contexto propio. Devuelve un resultado al agente principal. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Es útil para una revisión independiente o una investigación que puede resumirse. Si la tarea exige intercambiar continuamente el mismo contexto, delegar añade coste y coordinación.

## Anatomía

La delegación necesita un objetivo, entradas, límites de acceso y un formato de salida. Un revisor puede limitarse a leer y devolver hallazgos con evidencia.

## Ejemplos

[Ejemplo de subagente de OpenCode](../harness/ejemplos/opencode-subagente/README.md).

## Relacionado

- [Contexto y ventana de contexto](../../fundamentos/contexto.md) — aislar el contexto de una tarea en una ventana propia.
- [Diagrama: delegación a un subagente](../../diagramas/delegacion-a-subagente.md) — cómo se delega una tarea y qué vuelve al agente principal.
- [Qué es el Agent SDK](../../herramientas/anthropic/agent-sdk/que-es-el-agent-sdk.md) — cómo se definen y se delegan subagentes por código o desde `.claude/agents/`.
- [Flujo de tareas automatizado con el Agent SDK](../../herramientas/anthropic/agent-sdk/flujo-de-tareas-automatizado.md) — cada etapa del flujo usa un agente con herramientas y contexto propios.
- [Ejemplo de OpenCode con subagente](../harness/ejemplos/opencode-subagente/README.md) conserva una configuración histórica de revisión.
