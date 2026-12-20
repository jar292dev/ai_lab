---
titulo: Orquestador de tareas
fecha-verificacion: 2026-12-02
fuente: https://code.claude.com/docs/en/agent-sdk
version: Claude Agent SDK para TypeScript (@anthropic-ai/claude-agent-sdk 0.3.334)
---

[AI Lab](../../../../../README.md) › [Herramientas](../../../../README.md) › [Anthropic](../../../README.md) › [Agent SDK](../../README.md) › [Ejemplos](../README.md) › Orquestador de tareas

# Orquestador de tareas

> **Gasta tokens.** Cada etapa es una llamada real al modelo y el implementador edita ficheros. Los topes por defecto son 40 turnos y 2 USD por etapa, y 10 USD por tarea; ajústalos antes de lanzarlo sobre algo grande.

## Qué demuestra

Un flujo en el que solo creas tareas: un orquestador en TypeScript las lleva por las etapas de explorar, analizar, planificar, implementar y revisar con el Agent SDK. Muestra el reparto que explica [Flujo de tareas automatizado](../../flujo-de-tareas-automatizado.md): el control del flujo es código, las decisiones se toman sobre datos estructurados, el estado vive en disco y hay una persona en las preguntas del análisis y en la aprobación del plan.

Los agentes y la configuración están en `dot-claude/`, con la misma forma que tendría tu `~/.claude/`, de modo que el SDK los carga igual que lo haría Claude Code.

## Origen

Escrito para el lab.

## Qué se saneó

Nada: es un ejemplo propio, sin contenido corporativo ni credenciales.

## Contenido

```
orquestador-de-tareas/
├── README.md
├── CLAUDE.ejemplo.md          instrucciones que cargan todos los agentes
├── dot-claude/                réplica de ~/.claude/
│   ├── settings.json          denegaciones: git push/commit, ramas, .env...
│   └── agents/
│       ├── explorador.md      solo lectura; informe de contexto
│       ├── analista.md        solo lectura; preguntas, asunciones, criterios
│       ├── planificador.md    solo lectura; pasos ordenados
│       ├── implementador.md   escribe; una tarea por llamada
│       └── revisor.md         lectura y git de solo lectura; veredicto
└── orquestador/               el proyecto TypeScript
    ├── package.json · tsconfig.json
    ├── tareas-ejemplo/        una tarea de muestra (001-validar-email.md)
    └── src/
        ├── index.ts           procesar · estado · aprobar
        ├── flujo.ts           la máquina de estados: el flujo es código
        ├── etapa.ts           una etapa = una llamada a query()
        ├── contratos.ts       esquemas JSON y guardas de cada etapa
        ├── estado.ts          estado por tarea en trabajo/<id>/
        ├── tareas.ts          fuente de tareas (carpeta de .md; sustituible)
        ├── verificacion.ts    comando de pruebas, ejecutado por el orquestador
        └── config.ts          todo lo que decide el operador
```

## Cómo usarlo

No lo ejecutes dentro de este repositorio. Hace falta un **repositorio objetivo** con pruebas y un comando que las ejecute.

1. **Instala los agentes.** Copia `dot-claude/agents/` a `.claude/agents/` **del repositorio objetivo** y `CLAUDE.ejemplo.md` a su `CLAUDE.md`. También puedes instalarlos en `~/.claude/`; en ese caso **no sobrescribas tu `settings.json`**: fusiona a mano el bloque `deny`. Los agentes se llaman `explorador`, `analista`, `planificador`, `implementador` y `revisor`.
2. **Instala el orquestador.** Copia `orquestador/` fuera del lab y ejecuta `npm install` allí.
3. **Credenciales.** Las del API de Anthropic, en el entorno. Nunca en un fichero del repositorio.
4. **Configura**, con variables de entorno:

| Variable | Qué es | Por defecto |
|---|---|---|
| `ORQ_REPO` | Ruta del repositorio objetivo. **Obligatoria** | — |
| `ORQ_VERIFICACION` | Comando de pruebas que ejecuta el orquestador | `npm test` |
| `ORQ_BASH_IMPLEMENTADOR` | Patrón de `Bash` que puede ejecutar el implementador | `npm test *` |
| `ORQ_TAREAS_DIR` | Carpeta con las tareas (un `.md` por tarea) | `./tareas-ejemplo` |
| `ORQ_TRABAJO_DIR` | Dónde se guarda el estado | `./trabajo` |
| `ORQ_MAX_TURNOS`, `ORQ_PRESUPUESTO_ETAPA_USD`, `ORQ_PRESUPUESTO_TAREA_USD` | Topes | 40, 2, 10 |

5. **Ejecuta.**

```bash
npm run procesar            # avanza todas las tareas hasta que haga falta una persona
npm run estado              # en qué etapa está cada una
npm run aprobar -- 001-validar-email   # tras revisar trabajo/<id>/plan.md
```

El recorrido de una tarea:

1. `procesar` explora, analiza y, si no hay dudas, planifica. Si hay preguntas, las deja en `trabajo/<id>/preguntas.md` y para.
2. Contestas en `trabajo/<id>/respuestas.md` y vuelves a lanzar `procesar`.
3. Con el plan listo, lo lees en `trabajo/<id>/plan.md` y lo aprobas con `aprobar`.
4. `procesar` implementa **un paso por llamada**. Tras cada uno ejecuta `ORQ_VERIFICACION`; si está en rojo, devuelve la salida real a la misma sesión, con un máximo de **dos reintentos** (el contador se guarda en disco antes de cada reintento).
5. Al acabar, verifica de nuevo y llama al revisor, sin darle el relato del implementador. El resultado queda en `trabajo/<id>/informe.md`.

## Qué no hace

- **No hace commit, push, ramas ni despliegue.** Termina con los cambios sin guardar en el repositorio objetivo. Crear la rama, el pull request y desplegar es de una persona o de tu pipeline; ver [Del cambio al despliegue](../../flujo-de-tareas-automatizado.md#del-cambio-al-despliegue).
- **No lee una cola real.** Las tareas son ficheros `.md`. Para Redmine, Jira o issues de GitHub se sustituyen las dos funciones de `tareas.ts`.
- **El comando de verificación sale de la configuración.** Ningún agente decide qué comando se ejecuta.

## Qué se ha comprobado y qué no

- Los tipos compilan contra la versión del SDK indicada en el frontmatter.
- Las opciones del SDK que usa (`agent`, `settingSources`, `permissionMode`, `allowedTools`, `disallowedTools`, `maxTurns`, `maxBudgetUsd`, `outputFormat`, `resume`) y los tipos de resultado están contrastados con la documentación oficial.
- **No se ha ejecutado de principio a fin.** Dos puntos quedan por confirmar en la primera ejecución: que `agent` resuelve los agentes definidos solo como ficheros en `.claude/agents/` (la documentación dice «en `agents` o en la configuración»), y el comportamiento del modo `dontAsk` con el patrón de `Bash` del implementador. Si `agent` no los encuentra, se pueden pasar por la opción `agents`.

## Relacionado

- [Flujo de tareas automatizado](../../flujo-de-tareas-automatizado.md) — el diseño que implementa este ejemplo y sus límites.
- [Qué es el Agent SDK](../../que-es-el-agent-sdk.md) — las opciones y los resultados que usa `etapa.ts`.
- [Diagrama: flujo agéntico de tareas](../../../../../diagramas/flujo-agentico-de-tareas.md) — el recorrido de una tarea.
- [Harness](../../../../../componentes/harness/README.md) — `dot-claude/` es un harness mínimo: instrucciones, agentes y permisos.
- [Subagentes](../../../../../componentes/subagentes/README.md) — cada fichero de `agents/` es un agente con herramientas y contexto propios.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a ejemplos](../README.md)
