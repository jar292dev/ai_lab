---
titulo: Qué es el Agent SDK
fecha-verificacion: 2026-12-02
fuente: https://code.claude.com/docs/en/agent-sdk (y sus páginas typescript, agent-loop, subagents, permissions, claude-code-features y structured-outputs)
version: Claude Agent SDK para TypeScript (@anthropic-ai/claude-agent-sdk 0.3.334)
---

[AI Lab](../../../README.md) › [Herramientas](../../README.md) › [Anthropic](../README.md) › [Agent SDK](README.md) › Qué es el Agent SDK

# Qué es el Agent SDK

Una librería (Python y TypeScript) que ejecuta el agente de Claude Code dentro de tu propio proceso. Heredas sus herramientas integradas (leer, editar, buscar, ejecutar comandos), sus permisos, sus sesiones y sus hooks, y los controlas desde código. Este lab usa TypeScript.

```bash
npm install @anthropic-ai/claude-agent-sdk
```

El paquete incluye como dependencia opcional el binario nativo de Claude Code, así que normalmente no hace falta instalarlo aparte. Las credenciales de la API de Anthropic salen del entorno; el detalle de autenticación no se ha contrastado en esta nota: consúltalo en la documentación oficial antes de configurarlo.

## Cuándo usarlo y cuándo no

| Quieres | Usa | Qué obtienes |
|---|---|---|
| Embeber el agente de Claude Code en tu aplicación, en un proceso que tú operas | **Agent SDK** | Una librería con las capacidades de Claude Code |
| Trabajar de forma interactiva o lanzar tareas sueltas desde un terminal | **Claude Code (CLI)** | La interfaz de terminal de uso diario |
| Llamar a la API de Claude desde tu código | **Client SDK** | Acceso directo a la API; tú escribes el bucle de herramientas o usas el tool runner |
| Que Anthropic aloje el agente | **Managed Agents** | Un harness alojado con sesiones en un sandbox gestionado, configurado desde la API |

Elige el Agent SDK cuando quieras un agente que lea y modifique ficheros sin que construyas tú las herramientas, y estés dispuesto a alojarlo y a protegerlo. Si no quieres alojar nada, Managed Agents puede encajar mejor (está en beta: verifica su estado y precios en su documentación). Si solo necesitas una respuesta del modelo, basta la Client SDK.

## Anatomía de una llamada

`query()` devuelve un flujo asíncrono de mensajes. El último, de tipo `result`, trae el resultado y la contabilidad:

```ts
import { query } from "@anthropic-ai/claude-agent-sdk";

for await (const msg of query({ prompt: "Resume este repositorio", options: { allowedTools: ["Read", "Glob", "Grep"] } })) {
  if (msg.type === "result" && msg.subtype === "success") console.log(msg.result);
}
```

El campo `subtype` dice cómo terminó. **Compruébalo siempre**: un orquestador que solo mire el texto confunde un fallo con un éxito.

| `subtype` | Qué pasó | ¿Hay `result`? |
|---|---|:-:|
| `success` | Terminó con normalidad | Sí |
| `error_max_turns` | Alcanzó `maxTurns` | No |
| `error_max_budget_usd` | Alcanzó `maxBudgetUsd` | No |
| `error_during_execution` | Un error interrumpió el bucle | No |
| `error_max_structured_output_retries` | No logró una salida estructurada válida | No |

Todos los subtipos traen `total_cost_usd`, `num_turns` y `session_id`, de modo que se puede registrar el gasto y reanudar aunque falle. Un `query()` de una sola llamada lanza una excepción después de emitir un resultado de error: envuélvelo en `try/catch`.

## Opciones que importan para automatizar

| Opción | Para qué |
|---|---|
| `agent` | Nombre del agente que hace de hilo principal; debe estar en `agents` o en la configuración |
| `agents` | Define subagentes por código (`description`, `prompt`, `tools`, `model`...) |
| `settingSources` | Qué configuración del disco se carga: `"user"`, `"project"`, `"local"` |
| `allowedTools` | Herramientas que se aprueban solas. **No restringe**: las demás pasan a `permissionMode` |
| `disallowedTools` | Herramientas denegadas. Un nombre suelto la quita del contexto; una regla acotada como `Bash(rm *)` niega esas llamadas en cualquier modo |
| `permissionMode` | `default`, `acceptEdits`, `bypassPermissions`, `plan`, `dontAsk`, `auto` |
| `maxTurns` / `maxBudgetUsd` | Topes de turnos y de gasto estimado por llamada |
| `cwd` | Directorio de trabajo del agente |
| `outputFormat` | Salida estructurada: `{ type: "json_schema", schema }`; el resultado llega en `structured_output` |
| `resume` | Continúa una sesión por su `session_id` |
| `env` | Variables del subproceso. Sustituye al entorno, así que hay que repartir `process.env` |
| `canUseTool` | Función de permiso, solo se invoca cuando el flujo cae en una pregunta |
| `hooks` | Callbacks en eventos como `PreToolUse` |

Dos detalles que importan al ejecutar sin supervisión:

- `permissionMode: "dontAsk"` **deniega** lo que, de otro modo, preguntaría. Sin nadie que conteste, es el modo que no se queda esperando: pasa lo que está permitido y se rechaza el resto.
- `maxBudgetUsd` compara contra una **estimación** del cliente, que puede superarse: deja margen.

## La configuración del disco

Si no indicas `settingSources`, `query()` carga lo mismo que la CLI: usuario, proyecto y local. En un proceso desatendido conviene fijarlo de forma explícita, para no heredar sin querer la configuración de quien lo lanza.

| Fuente | Qué carga |
|---|---|
| `"user"` | `~/.claude/settings.json`, `CLAUDE.md`, reglas, skills, comandos y subagentes del usuario |
| `"project"` | `<cwd>/.claude/settings.json` y hooks, `CLAUDE.md`, reglas, skills, comandos y subagentes del proyecto |
| `"local"` | `CLAUDE.local.md` y `.claude/settings.local.json` |

Por eso un agente definido en `.claude/agents/` es el mismo con la CLI y con el SDK: es el mismo fichero. El [orquestador de ejemplo](ejemplos/orquestador-de-tareas/README.md) se apoya en esto.

## Subagentes

Se definen por código (`agents`) o con ficheros en `.claude/agents/`. Para que un agente delegue, la herramienta `Agent` debe estar permitida. La profundidad y la concurrencia se limitan con variables de entorno (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`, `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`).

## Qué no se ha contrastado

- Cómo resuelve exactamente la opción `agent` un agente definido solo en ficheros (la documentación dice «en `agents` o en la configuración»).
- El detalle de la autenticación.

## Relacionado

- [Flujo de tareas automatizado](flujo-de-tareas-automatizado.md) — cómo se usan estas opciones para encadenar etapas sin supervisión.
- [Orquestador de tareas (ejemplo)](ejemplos/orquestador-de-tareas/README.md) — las opciones de arriba, aplicadas en código.
- [Harness](../../../componentes/harness/README.md) — el concepto: instrucciones, herramientas y permisos alrededor del modelo.
- [Subagentes](../../../componentes/subagentes/README.md) — el concepto de delegar en un agente con contexto propio.
- [Claude Code](../claude-code/README.md) — la CLI, el otro modo de usar el mismo agente.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver al Agent SDK](README.md)
