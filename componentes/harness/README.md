---
titulo: Harness
fecha-verificacion: 2026-12-20
fuente: Harness/ y Agentes/ de ai_vault (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › Harness

# Harness

La composición de todo lo anterior: instrucciones, agentes, skills, hooks y permisos que rodean al modelo.

## Qué es

El harness reúne instrucciones, herramientas y controles de ejecución alrededor de un modelo. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Añade controles conforme aparezcan necesidades observables: instrucciones para convenciones estables, permisos para límites de ejecución y orquestación cuando el flujo requiere fases y verificaciones.

## Anatomía

Las instrucciones y skills orientan al agente. Los permisos y hooks controlan acciones. El contexto y el estado de ejecución permiten seguir el trabajo entre pasos.

## Documentos

- [SDD y TDD con agentes](sdd-y-tdd.md).

## Ejemplos

[Ejemplos de harness](ejemplos/README.md).

## Relacionado

- [Qué es un modelo de IA](../../fundamentos/modelo-de-ia.md) — el modelo que el harness rodea para convertirlo en agente.
- [Contexto y ventana de contexto](../../fundamentos/contexto.md) — qué entra en el contexto del modelo y cómo se gestiona.
- [Diagrama: modelo, harness y agente](../../diagramas/modelo-harness-agente.md) — dónde encaja el harness entre el modelo y el entorno.
- [Flujo de tareas automatizado con el Agent SDK](../../herramientas/anthropic/agent-sdk/flujo-de-tareas-automatizado.md) — un harness que opera sin supervisión permanente: permisos, topes y puntos de aprobación.
- [Qué es el Agent SDK](../../herramientas/anthropic/agent-sdk/que-es-el-agent-sdk.md) — el harness de Claude Code como librería que se controla desde código.
- [Skills](../skills/README.md) recoge los procedimientos reutilizables del harness.
