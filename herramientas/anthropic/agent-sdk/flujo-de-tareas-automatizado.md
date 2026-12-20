---
titulo: Flujo de tareas automatizado con el Agent SDK
fecha-verificacion: 2026-12-02
fuente: https://code.claude.com/docs/en/agent-sdk (páginas agent-loop, subagents, permissions, claude-code-features y structured-outputs); el diseño del flujo es propio
version: Claude Agent SDK para TypeScript (@anthropic-ai/claude-agent-sdk 0.3.334)
---

[AI Lab](../../../README.md) › [Herramientas](../../README.md) › [Anthropic](../README.md) › [Agent SDK](README.md) › Flujo de tareas automatizado

# Flujo de tareas automatizado con el Agent SDK

Cómo montar un flujo en el que **tú solo creas tareas** y un conjunto de agentes las analiza, las implementa y las revisa, parando donde hace falta una persona. Las partes que dependen del SDK están contrastadas con la documentación oficial; el diseño del flujo es propio y se presenta como tal.

## Qué es

Un **orquestador** (un programa, no un agente) recoge tareas de una cola y, para cada una, lanza agentes en un orden fijo. Cada etapa es una llamada a `query()` con su agente, sus herramientas y sus topes. El orquestador lee el resultado de cada etapa y decide: seguir, reintentar, pausar o parar.

[Diagrama: flujo agéntico de tareas](../../../diagramas/flujo-agentico-de-tareas.md)

## Cuándo usarlo y cuándo no

Sirve para tareas **acotadas y con criterio de aceptación comprobable**: un bug reproducible, un cambio pequeño con pruebas, una migración mecánica. Hay un proyecto con pruebas que dicen si algo está bien.

No sirve, o necesita una persona antes de empezar, cuando:

- La tarea es ambigua. El flujo se detiene en el análisis y devuelve preguntas.
- No hay pruebas ni forma de verificar. El agente puede escribir código sin que nada diga si funciona.
- Un error no se puede deshacer. Se automatiza hasta el pull request, nunca hasta producción.

## Las etapas

| Etapa | Quién | Herramientas | Qué devuelve |
|---|---|---|---|
| Explorar | Agente de solo lectura | `Read`, `Glob`, `Grep` | Informe de contexto con rutas y líneas |
| Analizar | Agente de solo lectura | `Read`, `Glob`, `Grep` | Preguntas bloqueantes, asunciones y criterios de aceptación |
| Planificar | Agente de solo lectura | `Read`, `Glob`, `Grep` | Lista ordenada de tareas con ficheros y verificación |
| Implementar | Agente con escritura, **una tarea por llamada** | Lectura, `Edit`, `Write` y solo el comando de pruebas | Resultado y ficheros tocados |
| Verificar | **El orquestador**, no un agente | El comando de pruebas del proyecto | Verde o rojo, con la salida real |
| Revisar | Agente de solo lectura | Lectura y `git diff`/`status`/`log` | Veredicto contra los criterios |

## Principios de diseño

1. **El flujo es código, no un agente.** Un agente que decide cuándo parar, reintentar o saltarse un paso lo hará mal alguna vez, y sin nadie delante. Un `switch` sobre el estado de la tarea es predecible, se puede probar y se puede leer.
2. **Cada decisión se toma sobre datos, no sobre prosa.** Las etapas que alimentan decisiones (analizar, planificar, implementar, revisar) devuelven JSON validado con `outputFormat`. El orquestador lee `listo`, `resultado` o `veredicto`; no interpreta texto.
3. **El estado vive fuera de la conversación.** Etapa, intentos y gasto están en un fichero por tarea. Si el proceso se cae o se compacta el contexto, se retoma donde estaba.
4. **Una tarea, una llamada.** El orquestador mantiene un resumen acumulado (tarea, resultado, ficheros) y solo eso viaja a la siguiente. Lo demás ya cumplió su función.
5. **Un reintento se justifica con información nueva.** Reenviar lo mismo da lo mismo. Aquí lo nuevo es la **salida real de la verificación**, que el orquestador entrega a la misma sesión con `resume`. Hay un tope de dos reintentos, y el contador se guarda **antes** de despachar el reintento.
6. **Parar es parar.** Tras agotar los reintentos no se salta la tarea ni se arregla por otra vía. Se informa del fallo real.
7. **Quien implementa no se evalúa a sí mismo.** La verificación la corre el orquestador y el revisor determina los cambios por su cuenta, sin el relato del implementador.

## Dónde interviene una persona

| Punto | Por qué |
|---|---|
| Preguntas del análisis | Un agente no puede decidir lo que la tarea no dice. El flujo escribe las preguntas y espera las respuestas |
| Aprobación del plan | Es el último momento barato para corregir el rumbo; después cada cambio cuesta ejecución |
| Pull request | Revisión final y aprobación del despliegue, ya fuera del orquestador |

## Ejecutar sin nadie delante

Un proceso desatendido no tiene a quién preguntar, así que la seguridad se decide **antes**, no durante.

- **`permissionMode: "dontAsk"` y una lista de permitidos mínima.** Pasa lo que está en `allowedTools`; lo demás se deniega. Recuerda que `allowedTools` no restringe por sí solo.
- **Denegaciones explícitas** para lo que nunca debe ocurrir (`git push`, `git commit`, crear ramas, leer `.env`). Una regla acotada en `disallowedTools` se aplica en cualquier modo.
- **Topes por etapa y por tarea:** `maxTurns` y `maxBudgetUsd`, más un presupuesto total que lleva el orquestador. El de la SDK es una estimación y puede superarse.
- **Entorno aislado:** contenedor efímero, sin credenciales de producción, con acceso solo al repositorio de trabajo.
- **El texto de la tarea y el código del repositorio son entrada no fiable.** Si las tareas las escribe alguien más, pueden contener instrucciones para el agente. Por eso el comando de verificación sale de la configuración del operador y **nunca** de lo que escriba un agente.
- **Fijar `settingSources`.** No heredes la configuración de quien lanza el proceso por defecto.

## Del cambio al despliegue

El orquestador **no despliega**. Termina con los cambios en el árbol de trabajo y un informe. A partir de ahí:

1. Una persona, o un paso del pipeline con sus propias credenciales, crea la rama, hace el commit y abre el pull request. El agente no hace `commit` ni `push`.
2. El pipeline de integración continua repite la verificación en un entorno limpio.
3. Una persona aprueba. El despliegue lo ejecuta el pipeline de entrega, con los controles que ya tengas (aprobaciones, entornos, reversión).

El agente produce cambios candidatos y la ruta a producción sigue siendo la de siempre.

## Alternativas de alojamiento

| Opción | Quién aloja el bucle del agente | Cuándo |
|---|---|---|
| Agent SDK en tu infraestructura | Tú | Control total del flujo y de la configuración; es el caso de esta nota |
| Claude Code en modo no interactivo desde CI | Tu CI | Una sola etapa por tarea, sin orquestación propia (no contrastado en esta nota) |
| Managed Agents | Anthropic | No quieres alojar nada. Está en beta: verifica su estado y precios en su documentación |

## Relacionado

- [Qué es el Agent SDK](que-es-el-agent-sdk.md) — las opciones y los tipos de resultado que usa este flujo.
- [Orquestador de tareas (ejemplo)](ejemplos/orquestador-de-tareas/README.md) — una implementación mínima de este flujo, con sus agentes y su configuración.
- [Diagrama: flujo agéntico de tareas](../../../diagramas/flujo-agentico-de-tareas.md) — el recorrido completo de una tarea.
- [Harness](../../../componentes/harness/README.md) — este flujo es un harness que opera sin supervisión permanente.
- [Subagentes](../../../componentes/subagentes/README.md) — cada etapa usa un agente con herramientas y contexto propios.
- [Bucle del agente](../../../diagramas/bucle-del-agente.md) — el ciclo interno de cada etapa.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver al Agent SDK](README.md)
