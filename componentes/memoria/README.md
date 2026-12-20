---
titulo: Memoria y contexto
fecha-verificacion: 2026-12-20
fuente: Agentes/Memoria de agente.md y Harness/Compactación.md (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › Memoria y contexto

# Memoria y contexto

Información que un agente mantiene disponible durante una tarea o recupera en sesiones posteriores.

## Qué es

La memoria de trabajo vive en el contexto de la llamada. La de sesión conserva un resumen o estado para retomar el hilo. La de largo plazo guarda decisiones o preferencias fuera de la sesión. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Persiste las convenciones del proyecto, decisiones que afecten a trabajo futuro y preferencias estables. Para retomar una tarea, guarda el objetivo, el estado, los pendientes y las referencias a la evidencia.

## Anatomía

Recupera la memoria de sesión al reanudar el trabajo y las entradas de largo plazo cuando sean pertinentes al objetivo actual. Revisa las entradas obsoletas o contradictorias antes de volver a usarlas.

## Relacionado

- [Contexto y ventana de contexto](../../fundamentos/contexto.md#gestionar-el-contexto) explica la compactación y otras técnicas para gestionar la memoria de trabajo.
