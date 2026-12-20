---
titulo: Agentes
fecha-verificacion: 2026-12-20
fuente: Agentes/Agente.md, Agentic loop.md, Grafos de agentes.md y Desarrollo agéntico.md (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › Agentes

# Agentes

Sistemas que usan un modelo en bucle con herramientas para alcanzar un objetivo.

## Qué es

Un agente usa un modelo para observar el estado, decidir una acción, invocar una herramienta y revisar el resultado hasta cumplir el objetivo o llegar a un límite. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Úsalo cuando el siguiente paso dependa de lo que descubra durante la ejecución. Para una secuencia conocida, un flujo explícito facilita verificar cada paso.

## Anatomía

Define una condición de éxito, presupuestos de pasos, tiempo o tokens y una salida de bloqueo. Devuelve los errores de herramientas al agente para que pueda corregirse. Si varias fases tienen transiciones conocidas, expresa esas transiciones como un grafo.

## Relacionado
- [Diagrama: bucle del agente](../../diagramas/bucle-del-agente.md) — el ciclo que repite un agente hasta terminar la tarea.

- [Bucles y grafos](../../evolucion/uso-de-ia-para-desarrolladores.md#dos-conceptos-que-atraviesan-las-etapas) desarrolla ambos patrones.
