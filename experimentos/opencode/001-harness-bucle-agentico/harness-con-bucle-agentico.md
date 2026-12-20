---
titulo: Harness con bucle agéntico
fecha-verificacion: 2026-12-20
fuente: ai_vault/Ejemplos/harness-bucle-agentico, nota original del 2026-12-19
version: cliente OpenCode 2.6.4
---

[AI Lab](../../../README.md) › [Experimentos](../../README.md) › [OpenCode](../README.md) › [Prototipo](README.md) › Harness con bucle agéntico

# Harness con bucle agéntico

Bucle de desarrollo SDD y TDD orquestado por un grafo duro en TypeScript. Sondea issues de Gitea, crea un worktree por issue, delega especificación, implementación y revisión en sesiones de OpenCode, y ejecuta sus propias comprobaciones antes de publicar.

## Qué lo compone

| Archivo | Función |
|---|---|
| [graph.ts](harness/graph.ts) | Define el estado, los nodos y las transiciones. |
| [nodes.ts](harness/nodes.ts) y [prompts.ts](harness/prompts.ts) | Ejecutan cada fase y construyen los prompts de las sesiones. |
| [runner.ts](harness/runner.ts) y [main.ts](harness/main.ts) | Arrancan el proceso, reanudan ejecuciones y toman issues de la cola. |
| [state.ts](harness/state.ts) | Persiste los puntos de reanudación. |
| [opencode.ts](harness/opencode.ts), [gitea.ts](harness/gitea.ts) y [git.ts](harness/git.ts) | Conectan el grafo con el servicio local de OpenCode, la API de Gitea y Git. |
| [package.json](package.json) y [.env.example](.env.example) | Recogen los comandos y las variables de entorno. |

## El grafo

Las transiciones son funciones sobre el estado. Las comprobaciones y la revisión pueden devolver el trabajo a implementación mientras queden rondas. Un error de un nodo conduce a `blocked`.

```mermaid
flowchart TD
    worktree --> spec --> implement --> checks
    checks -->|Pasan| review
    review -->|Sin bloqueantes| publish --> cleanup --> close --> done
    checks -->|Fallan y quedan rondas| implement
    review -->|Bloqueantes y quedan rondas| implement
    checks -->|Rondas agotadas| blocked
    review -->|Rondas agotadas| blocked
    blocked --> done
```

- `worktree` actualiza las referencias del clon y prepara una rama de trabajo a partir de la rama base.
- `spec` abre una sesión con `spec-writer` y comprueba que se han creado la especificación y el plan, con criterios de aceptación `CA-N` en la especificación.
- `implement` envía a `implementer` la especificación, el plan, el número de ronda y el feedback anterior.
- `checks` ejecuta en el worktree `TEST_COMMAND`, `LINT_COMMAND` y `TYPECHECK_COMMAND`, según la configuración. La salida de un fallo sirve como feedback para el siguiente intento.
- `review` lee el veredicto de `reviewer`. Un veredicto con bloqueantes devuelve el trabajo a implementación mientras queden rondas.
- `publish` hace commit y push, crea el PR y solicita el merge por API. `cleanup` y `close` retiran el worktree y la rama local, actualizan las etiquetas y cierran el issue.
- `blocked` registra el motivo, marca el issue como bloqueado y conserva el worktree disponible para inspección.

`MAX_ROUNDS` limita los intentos de implementación y `MAX_AGENT_CALLS` limita las llamadas a agentes. Sus valores predeterminados son 3 y 12, respectivamente.

## Cola, sesiones y reanudación

El runner selecciona issues abiertos con la etiqueta `agent` y sin las etiquetas de estado `agent:running`, `agent:done` o `agent:blocked`. El valor de `LOOP_LABEL` cambia el prefijo. Procesa un issue a la vez. El reclamo mediante etiquetas carece de atomicidad entre procesos.

Cada fase delegada abre una sesión de OpenCode en el worktree del issue. Los prompts y las transiciones viven en TypeScript. Las definiciones y los permisos de los agentes que invoca el grafo se configuran en el entorno de OpenCode.

El estado se guarda en `.loop/runs/issue-<n>.json` antes de cada nodo y al terminar. El runner retoma estados pendientes al arrancar. Si se interrumpe después de una acción externa y antes de guardar el avance, puede repetir esa acción.

Para reintentar un issue bloqueado, corrige el motivo y quita su etiqueta de bloqueo. En una pasada posterior, el grafo prepara de nuevo el worktree.

La API de Gitea usa `GITEA_TOKEN`. Git usa las credenciales del remoto del clon para el push. Si Gitea rechaza el merge, el nodo registra el fallo y el issue pasa a bloqueo.

## Relacionado

- [README del experimento](README.md#ejecución-en-un-repositorio-de-pruebas) explica cómo preparar un clon de pruebas y ejecutar el bucle.
- [SDD y TDD con agentes](../../../componentes/harness/sdd-y-tdd.md) desarrolla los criterios de aceptación y el ciclo de pruebas.
- [Bucles y grafos](../../../evolucion/uso-de-ia-para-desarrolladores.md#dos-conceptos-que-atraviesan-las-etapas) explica los patrones que aplica el prototipo.
