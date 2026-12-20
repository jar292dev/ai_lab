export const NODE_IDS = [
  "worktree",
  "spec",
  "implement",
  "checks",
  "review",
  "publish",
  "cleanup",
  "close",
  "blocked",
  "done",
] as const

export type NodeId = (typeof NODE_IDS)[number]
export type ActiveNodeId = Exclude<NodeId, "done">

export interface IssueRef {
  number: number
  title: string
  body: string
  url?: string
}

export type NodeStatus = "ok" | "pass" | "block"

export interface TrailEntry {
  node: ActiveNodeId
  next: NodeId
  status?: NodeStatus
  error?: string
}

export interface RunState {
  issue: IssueRef
  phase: NodeId
  branch: string
  worktree: string
  specPath?: string
  planPath?: string
  attempt: number
  maxAttempts: number
  agentCalls: number
  maxAgentCalls: number
  feedback?: string
  reviewReport?: string
  prNumber?: number
  commit?: string
  error?: string
  startedAt: string
  updatedAt: string
  trail: TrailEntry[]
}

export interface NodeResult {
  status?: NodeStatus
  error?: string
  patch?: Partial<RunState>
}

export type NodeFn<Deps> = (state: RunState, deps: Deps) => Promise<NodeResult>

export type Nodes<Deps> = Record<ActiveNodeId, NodeFn<Deps>>

export type Edge = (state: RunState, result: NodeResult) => NodeId

function retryOrBlock(state: RunState): NodeId {
  return state.attempt < state.maxAttempts ? "implement" : "blocked"
}

/**
 * Aristas del grafo. Los errores duros no pasan por aquí: runGraph los manda
 * directamente a `blocked`. Solo checks y review tienen aristas condicionales.
 */
export const EDGES: Record<ActiveNodeId, Edge> = {
  worktree: () => "spec",
  spec: () => "implement",
  implement: () => "checks",
  checks: (state, result) => (result.status === "block" ? retryOrBlock(state) : "review"),
  review: (state, result) => {
    if (result.status === "pass") return "publish"
    if (result.status === "block") return retryOrBlock(state)
    return "blocked"
  },
  publish: () => "cleanup",
  cleanup: () => "close",
  close: () => "done",
  blocked: () => "done",
}

/**
 * Lee el marcador que el reviewer debe poner al principio de su respuesta.
 */
export function parseReviewVerdict(text: string): "pass" | "block" | undefined {
  const match = text.match(/VEREDICTO\s*:\s*(SIN BLOQUEANTES|CON BLOQUEANTES)/i)
  if (!match) return undefined
  return match[1].toUpperCase() === "SIN BLOQUEANTES" ? "pass" : "block"
}

export interface GraphRuntime {
  checkpoint: { save(state: RunState): Promise<void> }
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return typeof error === "string" ? error : JSON.stringify(error)
}

/**
 * Ejecuta el grafo hasta `done`. El estado decide el nodo actual; las aristas
 * deciden el siguiente; ningún modelo decide la transición.
 */
export async function runGraph<Deps extends GraphRuntime>(
  initialState: RunState,
  nodes: Nodes<Deps>,
  deps: Deps,
): Promise<RunState> {
  let state = initialState

  while (state.phase !== "done") {
    const node = state.phase as ActiveNodeId
    await deps.checkpoint.save(state)

    let result: NodeResult
    try {
      result = await nodes[node](state, deps)
    } catch (error) {
      result = { error: errorMessage(error) }
    }

    if (result.patch) state = { ...state, ...result.patch }
    if (result.error) state = { ...state, error: result.error }

    const next: NodeId = node === "blocked" ? "done" : result.error ? "blocked" : EDGES[node](state, result)

    if (next === "blocked" && !state.error) {
      state = { ...state, error: state.feedback ?? `El nodo ${node} bloqueó el bucle sin detalle` }
    }

    state = {
      ...state,
      phase: next,
      updatedAt: new Date().toISOString(),
      trail: [...state.trail, { node, next, status: result.status, error: result.error }],
    }
  }

  await deps.checkpoint.save(state)
  return state
}
