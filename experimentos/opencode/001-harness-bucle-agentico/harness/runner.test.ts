import { test } from "node:test"
import assert from "node:assert/strict"
import { filterPendingIssues, parseRepo } from "./gitea.ts"
import { parseModelRef, type LoopConfig } from "./config.ts"
import { branchName, slugify } from "./naming.ts"
import { createInitialState } from "./runner.ts"

test("parseRepo exige owner/repo", () => {
  assert.deepEqual(parseRepo("jar/ai_vault"), { owner: "jar", name: "ai_vault" })
  assert.throws(() => parseRepo("sin-barra"))
  assert.throws(() => parseRepo("a/b/c"))
})

test("filterPendingIssues descarta PRs e issues con etiqueta de estado", () => {
  const stateLabels = ["agent:running", "agent:done", "agent:blocked"]
  const issues = [
    { number: 1, title: "nueva", labels: [{ id: 1, name: "agent" }] },
    { number: 2, title: "en curso", labels: [{ id: 1, name: "agent" }, { id: 2, name: "agent:running" }] },
    { number: 3, title: "hecha", labels: [{ id: 1, name: "agent" }, { id: 2, name: "agent:done" }] },
    { number: 4, title: "bloqueada", labels: [{ id: 1, name: "agent" }, { id: 2, name: "agent:blocked" }] },
    { number: 5, title: "PR", labels: [{ id: 1, name: "agent" }], pull_request: { url: "x" } },
    { number: 6, title: "sin etiqueta", labels: [] },
  ]

  assert.deepEqual(
    filterPendingIssues(issues, "agent", stateLabels).map((issue) => issue.number),
    [1],
  )
})

test("branchName genera una rama estable y sin acentos", () => {
  assert.equal(slugify("Añadir validación de email"), "anadir-validacion-de-email")
  assert.equal(branchName(12, "Añadir validación de email"), "issue/12-anadir-validacion-de-email")
  assert.equal(slugify("!!!"), "issue")
})

test("parseModelRef separa provider y modelo", () => {
  assert.deepEqual(parseModelRef("opencode-go/deepseek-v4.1-flash"), {
    providerID: "opencode-go",
    id: "deepseek-v4.1-flash",
  })
  assert.deepEqual(parseModelRef("opencode-go/modelo#high"), {
    providerID: "opencode-go",
    id: "modelo",
  })
  assert.equal(parseModelRef(undefined), undefined)
  assert.throws(() => parseModelRef("sin-barra"))
})

test("createInitialState arranca en worktree con los límites", () => {
  const config = { maxRounds: 3, maxAgentCalls: 12 } as LoopConfig
  const state = createInitialState({ number: 4, title: "x", body: "y" }, config)

  assert.equal(state.phase, "worktree")
  assert.equal(state.attempt, 0)
  assert.equal(state.maxAttempts, 3)
  assert.equal(state.agentCalls, 0)
  assert.equal(state.maxAgentCalls, 12)
  assert.deepEqual(state.trail, [])
})
