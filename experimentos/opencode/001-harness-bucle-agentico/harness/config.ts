import path from "node:path"

export interface ModelRef {
  providerID: string
  id: string
}

export interface LoopConfig {
  giteaUrl: string
  giteaToken: string
  giteaRepo: string
  repoDir: string
  baseBranch: string
  worktreeDir: string
  pollMinutes: number
  queueLabel: string
  labels: {
    running: string
    done: string
    blocked: string
  }
  maxRounds: number
  maxAgentCalls: number
  testCommand: string
  lintCommand: string
  typecheckCommand: string
  opencodeModel?: string
  agentTimeoutMs: number
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name]?.trim()
  if (!value) throw new Error(`Falta la variable de entorno ${name}`)
  return value
}

function positiveInt(env: NodeJS.ProcessEnv, name: string, fallback: number): number {
  const raw = env[name]?.trim()
  if (!raw) return fallback
  const value = Number(raw)
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${name} debe ser un entero positivo`)
  return value
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env, cwd: string = process.cwd()): LoopConfig {
  const giteaUrl = required(env, "GITEA_URL").replace(/\/+$/, "")
  const giteaToken = required(env, "GITEA_TOKEN")
  const giteaRepo = required(env, "GITEA_REPO")
  const queueLabel = env.LOOP_LABEL?.trim() || "agent"
  const testCommand = env.TEST_COMMAND?.trim() ?? "npm test"
  if (!testCommand) throw new Error("TEST_COMMAND no puede estar vacío")
  const opencodeModel = env.OPENCODE_MODEL?.trim() || undefined

  return {
    giteaUrl,
    giteaToken,
    giteaRepo,
    repoDir: path.resolve(cwd, env.REPO_DIR?.trim() || "."),
    baseBranch: env.BASE_BRANCH?.trim() || "main",
    worktreeDir: env.WORKTREE_DIR?.trim() || ".worktrees",
    pollMinutes: positiveInt(env, "POLL_MINUTES", 5),
    queueLabel,
    labels: {
      running: `${queueLabel}:running`,
      done: `${queueLabel}:done`,
      blocked: `${queueLabel}:blocked`,
    },
    maxRounds: positiveInt(env, "MAX_ROUNDS", 3),
    maxAgentCalls: positiveInt(env, "MAX_AGENT_CALLS", 12),
    testCommand,
    lintCommand: env.LINT_COMMAND?.trim() ?? "npm run lint",
    typecheckCommand: env.TYPECHECK_COMMAND?.trim() ?? "npm run typecheck",
    opencodeModel,
    agentTimeoutMs: positiveInt(env, "AGENT_TIMEOUT_MINUTES", 20) * 60_000,
  }
}

export function parseModelRef(value: string | undefined): ModelRef | undefined {
  if (!value) return undefined
  const base = value.split("#")[0]
  const slash = base.indexOf("/")
  if (slash <= 0 || slash === base.length - 1) {
    throw new Error(`OPENCODE_MODEL debe tener formato provider/model: ${value}`)
  }
  return {
    providerID: base.slice(0, slash),
    id: base.slice(slash + 1),
  }
}
