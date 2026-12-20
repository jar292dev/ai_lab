import { test } from "node:test"
import assert from "node:assert/strict"
import {
  parseReviewVerdict,
  runGraph,
  type ActiveNodeId,
  type GraphRuntime,
  type NodeResult,
  type Nodes,
  type RunState,
} from "./graph.ts"

function makeState(overrides: Partial<RunState> = {}): RunState {
  const now = "2026-12-19T00:00:00.000Z"
  return {
    issue: { number: 7, title: "Añadir validación", body: "Validar email" },
    phase: "worktree",
    branch: "",
    worktree: "",
    attempt: 0,
    maxAttempts: 3,
    agentCalls: 0,
    maxAgentCalls: 12,
    startedAt: now,
    updatedAt: now,
    trail: [],
    ...overrides,
  }
}

type Handler = (state: RunState) => NodeResult | Promise<NodeResult>

function makeNodes(overrides: Partial<Record<ActiveNodeId, Handler>> = {}): Nodes<GraphRuntime> {
  const handlers: Record<ActiveNodeId, Handler> = {
    worktree: () => ({ patch: { branch: "issue/7-anadir-validacion", worktree: ".worktrees/issue-7" } }),
    spec: () => ({
      patch: {
        specPath: "specs/0007-validacion/0007-validacion.spec.md",
        planPath: "specs/0007-validacion/0007-validacion.plan.md",
      },
    }),
    implement: (state) => ({ patch: { attempt: state.attempt + 1 } }),
    checks: () => ({ status: "ok" }),
    review: () => ({ status: "pass" }),
    publish: () => ({ patch: { prNumber: 1, commit: "abc1234" } }),
    cleanup: () => ({}),
    close: () => ({}),
    blocked: () => ({}),
    ...overrides,
  }

  const nodes = {} as Record<ActiveNodeId, (state: RunState, deps: GraphRuntime) => Promise<NodeResult>>
  for (const id of Object.keys(handlers) as ActiveNodeId[]) {
    nodes[id] = async (state) => handlers[id](state)
  }
  return nodes
}

const runtime: GraphRuntime = { checkpoint: { async save() {} } }

test("recorre el camino feliz hasta done", async () => {
  const saved: RunState[] = []
  const state = await runGraph(makeState(), makeNodes(), {
    checkpoint: {
      async save(current) {
        saved.push(current)
      },
    },
  })

  assert.equal(state.phase, "done")
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["worktree", "spec", "implement", "checks", "review", "publish", "cleanup", "close"],
  )
  assert.equal(state.attempt, 1)
  assert.equal(state.prNumber, 1)
  assert.ok(saved.length > 0)
})

test("un check fallido reintenta implement y bloquea al agotar rondas", async () => {
  const nodes = makeNodes({
    checks: () => ({ status: "block", patch: { feedback: "tests rojos" } }),
  })
  const state = await runGraph(makeState({ maxAttempts: 2 }), nodes, runtime)

  assert.equal(state.phase, "done")
  assert.equal(state.attempt, 2)
  assert.match(state.error ?? "", /tests rojos/)
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["worktree", "spec", "implement", "checks", "implement", "checks", "blocked"],
  )
})

test("un review con bloqueantes vuelve a implement y luego pasa", async () => {
  let reviews = 0
  const nodes = makeNodes({
    review: () =>
      ++reviews === 1
        ? { status: "block", patch: { feedback: "falta test CA-2" } }
        : { status: "pass" },
  })
  const state = await runGraph(makeState(), nodes, runtime)

  assert.equal(state.phase, "done")
  assert.equal(state.attempt, 2)
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    [
      "worktree",
      "spec",
      "implement",
      "checks",
      "review",
      "implement",
      "checks",
      "review",
      "publish",
      "cleanup",
      "close",
    ],
  )
})

test("un error duro manda a blocked", async () => {
  const nodes = makeNodes({ spec: () => ({ error: "spec-writer falló" }) })
  const state = await runGraph(makeState(), nodes, runtime)

  assert.equal(state.phase, "done")
  assert.equal(state.error, "spec-writer falló")
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["worktree", "spec", "blocked"],
  )
})

test("una excepción en un nodo se convierte en bloqueo", async () => {
  const nodes = makeNodes({
    worktree: () => {
      throw new Error("git no encontrado")
    },
  })
  const state = await runGraph(makeState(), nodes, runtime)

  assert.equal(state.phase, "done")
  assert.match(state.error ?? "", /git no encontrado/)
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["worktree", "blocked"],
  )
})

test("si el nodo blocked falla el grafo termina igualmente", async () => {
  const nodes = makeNodes({
    spec: () => ({ error: "boom" }),
    blocked: () => ({ error: "gitea caído" }),
  })
  const state = await runGraph(makeState(), nodes, runtime)

  assert.equal(state.phase, "done")
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["worktree", "spec", "blocked"],
  )
})

test("reanuda desde la fase guardada en el checkpoint", async () => {
  const state = await runGraph(makeState({ phase: "checks", attempt: 1 }), makeNodes(), runtime)

  assert.equal(state.phase, "done")
  assert.deepEqual(
    state.trail.map((entry) => entry.node),
    ["checks", "review", "publish", "cleanup", "close"],
  )
})

test("parseReviewVerdict entiende el marcador del reviewer", () => {
  assert.equal(parseReviewVerdict("VEREDICTO: SIN BLOQUEANTES\nTodo bien"), "pass")
  assert.equal(parseReviewVerdict("veredicto: con bloqueantes\nFalta un test"), "block")
  assert.equal(parseReviewVerdict("sin marcador"), undefined)
})
