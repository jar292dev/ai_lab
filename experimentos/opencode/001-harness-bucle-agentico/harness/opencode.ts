import { OpenCode } from "@opencode/client"
import { Service } from "@opencode/client/service"
import type { AgentRequest, AgentResult, AgentRunner } from "./agent.ts"
import type { ModelRef } from "./config.ts"

export interface OpenCodeAgentOptions {
  model?: ModelRef
  timeoutMs: number
}

async function waitWithTimeout(
  promise: Promise<void>,
  timeoutMs: number,
  onTimeout: () => Promise<void>,
  message: string,
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      void onTimeout()
        .catch(() => undefined)
        .finally(() => reject(new Error(message)))
    }, timeoutMs)
  })
  try {
    await Promise.race([promise, timeout])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/**
 * Abre una sesion de OpenCode por nodo contra el servicio local.
 *
 * Se usa @opencode/client + Service.ensure() en lugar del host embebido
 * @opencode/sdk: el host embebido no cargo el proveedor opencode-go de la
 * suscripcion en la CLI instalada; el servicio local si expone esos modelos.
 */
export class OpenCodeAgentRunner implements AgentRunner {
  model: ModelRef | undefined
  timeoutMs: number

  constructor(options: OpenCodeAgentOptions) {
    this.model = options.model
    this.timeoutMs = options.timeoutMs
  }

  async run(request: AgentRequest): Promise<AgentResult> {
    const endpoint = await Service.ensure()
    const client = OpenCode.make({ baseUrl: endpoint.url, headers: Service.headers(endpoint) })

    const session = await client.session.create({
      agent: request.agent,
      ...(this.model ? { model: this.model } : {}),
      location: { directory: request.cwd },
      title: request.title,
    })

    try {
      await client.session.prompt({ sessionID: session.id, text: request.prompt })
      await waitWithTimeout(
        client.session.wait({ sessionID: session.id }),
        this.timeoutMs,
        async () => {
          await client.session.interrupt({ sessionID: session.id }).catch(() => undefined)
        },
        `El agente ${request.agent} superó el tiempo límite de ${this.timeoutMs} ms`,
      )

      const messages = await client.session.context({ sessionID: session.id })
      const idle = [...messages].reverse().find((message) => message.type === "idle")
      if (idle && idle.type === "idle" && idle.outcome !== "succeeded") {
        const detail = idle.error ? `${idle.error.type}: ${idle.error.message}` : idle.outcome
        throw new Error(`La sesión ${session.id} de ${request.agent} terminó con ${detail}`)
      }

      const assistant = [...messages].reverse().find((message) => message.type === "assistant")
      const text =
        assistant && assistant.type === "assistant"
          ? assistant.content
              .filter((part) => part.type === "text")
              .map((part) => (part.type === "text" ? part.text : ""))
              .join("\n")
              .trim()
          : ""

      if (!text) throw new Error(`La sesión ${session.id} de ${request.agent} no devolvió texto`)

      return { sessionID: session.id, text }
    } catch (error) {
      await client.session.interrupt({ sessionID: session.id }).catch(() => undefined)
      throw error
    }
  }
}
