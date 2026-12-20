import { errorMessage, runGraph, type RunState } from "./graph.ts"
import { NODES, type LoopDeps } from "./nodes.ts"
import type { GiteaIssue } from "./gitea.ts"
import type { LoopConfig } from "./config.ts"
import { sleep } from "./process.ts"

export function createInitialState(issue: GiteaIssue, config: LoopConfig, now: Date = new Date()): RunState {
  const timestamp = now.toISOString()
  return {
    issue: {
      number: issue.number,
      title: issue.title,
      body: issue.body ?? "",
      url: issue.html_url,
    },
    phase: "worktree",
    branch: "",
    worktree: "",
    attempt: 0,
    maxAttempts: config.maxRounds,
    agentCalls: 0,
    maxAgentCalls: config.maxAgentCalls,
    startedAt: timestamp,
    updatedAt: timestamp,
    trail: [],
  }
}

async function runSafely(state: RunState, deps: LoopDeps): Promise<void> {
  try {
    const final = await runGraph(state, NODES, deps)
    deps.log(
      `issue #${state.issue.number}: fin (${final.phase}${final.prNumber ? `, PR #${final.prNumber}` : ""})`,
    )
  } catch (error) {
    deps.log(`issue #${state.issue.number}: error no controlado: ${errorMessage(error)}`)
  }
}

export interface RunDaemonOptions {
  once: boolean
}

export async function runDaemon(deps: LoopDeps, options: RunDaemonOptions): Promise<void> {
  const { config, gitea, log } = deps
  const stateLabels = [config.labels.running, config.labels.done, config.labels.blocked]

  for (const state of await deps.checkpoint.listIncomplete()) {
    log(`issue #${state.issue.number}: reanudando en fase ${state.phase}`)
    await runSafely(state, deps)
  }

  while (true) {
    const pending = await gitea.listPendingIssues(config.queueLabel, stateLabels)
    if (pending.length === 0) {
      if (options.once) return
      log(`sin issues pendientes; próxima pasada en ${config.pollMinutes} min`)
      await sleep(config.pollMinutes * 60_000)
      continue
    }

    const issue = pending[0]
    log(`issue #${issue.number} reclamado: ${issue.title}`)
    await gitea.addLabel(issue.number, config.labels.running)
    const state = createInitialState(issue, config)
    await runSafely(state, deps)
  }
}
