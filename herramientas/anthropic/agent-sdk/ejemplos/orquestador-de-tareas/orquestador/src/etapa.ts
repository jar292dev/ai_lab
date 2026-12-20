import { query } from "@anthropic-ai/claude-agent-sdk";
import { config, repositorio } from "./config.js";

export interface OpcionesEtapa {
  /** Nombre del agente (fichero en .claude/agents/ de ~/.claude o del proyecto). */
  agente: string;
  prompt: string;
  /** Herramientas que se aprueban solas. Con dontAsk, lo que no esté aquí se deniega. */
  herramientas: string[];
  /** Esquema JSON de la salida, si la etapa alimenta una decisión. */
  esquema?: Record<string, unknown>;
  /** session_id de una llamada anterior, para dar información nueva a la misma sesión. */
  reanudar?: string;
}

export interface ResultadoEtapa {
  ok: boolean;
  texto?: string;
  estructurado?: unknown;
  sesion?: string;
  costeUsd: number;
  error?: string;
}

// Defensa en profundidad: también están en dot-claude/settings.json. Una regla acotada
// en disallowedTools se aplica en cualquier modo de permisos.
const SIEMPRE_DENEGADO = [
  "Bash(git push *)",
  "Bash(git commit *)",
  "Bash(git checkout -b *)",
  "Bash(git switch -c *)",
  "Bash(git rebase *)",
  "Bash(git reset --hard *)",
  "Bash(git worktree *)",
];

/** Una etapa = una llamada a query() con un agente, herramientas mínimas y topes. */
export async function ejecutarEtapa(o: OpcionesEtapa): Promise<ResultadoEtapa> {
  let resultado: ResultadoEtapa = { ok: false, costeUsd: 0, error: "La etapa terminó sin mensaje de resultado" };
  try {
    for await (const msg of query({
      prompt: o.prompt,
      options: {
        agent: o.agente,
        cwd: repositorio(),
        // Explícito: no heredar la configuración de quien lance el proceso.
        settingSources: ["user", "project"],
        // Sin nadie que conteste: pasa lo permitido y se deniega el resto.
        permissionMode: "dontAsk",
        allowedTools: o.herramientas,
        disallowedTools: SIEMPRE_DENEGADO,
        maxTurns: config.maxTurnosEtapa,
        maxBudgetUsd: config.presupuestoEtapaUsd,
        resume: o.reanudar,
        outputFormat: o.esquema ? { type: "json_schema", schema: o.esquema } : undefined,
      },
    })) {
      if (msg.type !== "result") continue;
      // Todos los subtipos traen coste y sesión, también los de error.
      const base = { sesion: msg.session_id, costeUsd: msg.total_cost_usd };
      resultado =
        msg.subtype === "success" && !msg.is_error
          ? { ...base, ok: true, texto: msg.result, estructurado: msg.structured_output }
          : { ...base, ok: false, error: `La etapa terminó con ${msg.subtype}` };
    }
  } catch (e) {
    // Un query() de una sola llamada lanza tras emitir un resultado de error; ese resultado ya está guardado.
    if (resultado.error === "La etapa terminó sin mensaje de resultado") resultado.error = String(e);
  }
  return resultado;
}
