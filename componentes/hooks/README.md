---
titulo: Hooks
fecha-verificacion: 2026-12-20
fuente: Harness/Hook.md (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › Hooks

# Hooks

Automatismos que el harness ejecuta en puntos concretos del ciclo de trabajo.

## Qué es

Un hook ejecuta lógica al producirse un evento del ciclo de trabajo del agente. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Úsalo si una comprobación debe dispararse de forma repetible en un punto concreto, como antes de una acción o al terminar una edición.

## Anatomía

Define el evento, la condición y el efecto. Comprueba en la herramienta si el hook puede bloquear la operación y cómo comunica fallos.

## Relacionado

- [Permisos](../permisos/README.md) describe las reglas que controlan el acceso a las herramientas.
