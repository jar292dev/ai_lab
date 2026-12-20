---
titulo: Flujo agéntico de tareas
fecha-verificacion: 2026-12-02
fuente: diagrama propio, basado en el contenido de las notas que lo usan (cada una cita su fuente)
version: n/a
---

[AI Lab](../README.md) › [Diagramas](README.md) › Flujo agéntico de tareas

# Flujo agéntico de tareas

Una tarea recorre las etapas de explorar, analizar, planificar, implementar y revisar. Un orquestador, que es código y no un agente, decide cuándo se avanza, cuándo se reintenta y cuándo se para. Hay dos pausas para una persona.

```mermaid
flowchart TD
    T["Tarea nueva"] --> E["Explorar contexto<br/>solo lectura"]
    E --> A["Analizar"]
    A -->|"hay preguntas bloqueantes"| P1["Pausa: responde una persona"]
    P1 --> A
    A -->|"sin dudas"| PL["Planificar"]
    PL --> P2["Pausa: una persona aprueba el plan"]
    P2 --> I["Implementar una tarea del plan"]
    I --> V{"Verificación en verde"}
    V -->|"no, quedan reintentos"| I
    V -->|"no, sin reintentos"| S["Parada: se informa del fallo real"]
    V -->|"sí, quedan tareas"| I
    V -->|"sí, era la última"| R["Revisar contra los criterios"]
    R --> IN["Informe y cambios sin commit"]
    IN --> PR["Fuera del orquestador: PR, aprobación y CI/CD"]
```

El orquestador acaba en el informe. El despliegue lo hace el pipeline del proyecto tras la aprobación de una persona.

## Relacionado

- [Flujo de tareas automatizado con el Agent SDK](../herramientas/anthropic/agent-sdk/flujo-de-tareas-automatizado.md) — la nota que explica cada etapa y cada decisión.
- [Orquestador de tareas (ejemplo)](../herramientas/anthropic/agent-sdk/ejemplos/orquestador-de-tareas/README.md) — una implementación mínima de este flujo.
- [Bucle del agente](bucle-del-agente.md) — el ciclo interno de cada etapa, que este flujo envuelve en otro externo.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Diagramas](README.md)
