import { mkdir, readdir, readFile, rm } from "node:fs/promises"
import path from "node:path"
import {
  errorMessage,
  parseReviewVerdict,
  type GraphRuntime,
  type IssueRef,
  type NodeResult,
  type Nodes,
  type RunState,
} from "./graph.ts"
import { branchName, worktreeName } from "./naming.ts"
import { git } from "./git.ts"
import { runShell, tail } from "./process.ts"
import { buildImplementPrompt, buildReviewPrompt, buildSpecPrompt } from "./prompts.ts"
import type { AgentRunner } from "./agent.ts"
import type { LoopConfig } from "./config.ts"
import type { GiteaClient } from "./gitea.ts"
import type { FileCheckpointStore } from "./state.ts"

export interface LoopDeps extends GraphRuntime {
  config: LoopConfig
  gitea: GiteaClient
  agents: AgentRunner
  checkpoint: FileCheckpointStore
  log: (message: string) => void
}

function budgetError(state: RunState): string | undefined {
  return state.agentCalls >= state.maxAgentCalls
    ? `Presupuesto de llamadas a agentes agotado (${state.maxAgentCalls})`
    : undefined
}

async function listSpecFiles(worktree: string): Promise<string[]> {
  try {
    const entries = await readdir(path.join(worktree, "specs"), { recursive: true })
    return entries
      .map((entry) => `specs/${entry.replaceAll("\\", "/")}`)
      .filter((entry) => /\.(spec|plan)\.md$/.test(entry))
      .sort()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return []
    throw error
  }
}

function commitTitle(issue: IssueRef): string {
  const title = issue.title.trim().replace(/\s+/g, " ")
  const conventional = /^(feat|fix|docs|refactor|test|chore|perf|build|ci)(\(.+\))?!?:/i.test(title)
  return `${conventional ? title : `feat: ${title}`} (#${issue.number})`
}

function prBody(state: RunState): string {
  return [
    `Closes #${state.issue.number}`,
    "",
    `Spec: \`${state.specPath ?? "?"}\``,
    `Plan: \`${state.planPath ?? "?"}\``,
    "",
    "## Revisión",
    tail(state.reviewReport ?? "(sin informe)", 2500),
  ].join("\n")
}

export const NODES: Nodes<LoopDeps> = {
  async worktree(state, deps) {
    const { config } = deps
    const branch = branchName(state.issue.number, state.issue.title)
    const worktree = path.join(config.repoDir, config.worktreeDir, worktreeName(state.issue.number))

    await mkdir(path.dirname(worktree), { recursive: true })
    // Un issue bloqueado y reintentado puede dejar restos del intento anterior.
    await git(["worktree", "remove", "--force", worktree], config.repoDir).catch(() => undefined)
    await git(["worktree", "prune"], config.repoDir).catch(() => undefined)
    await rm(worktree, { recursive: true, force: true })
    await git(["branch", "-D", branch], config.repoDir).catch(() => undefined)

    await git(["fetch", "origin"], config.repoDir)
    await git(["worktree", "add", "-b", branch, worktree, `origin/${config.baseBranch}`], config.repoDir)
    deps.log(`issue #${state.issue.number}: worktree ${worktree} en rama ${branch}`)
    return { patch: { branch, worktree } }
  },

  async spec(state, deps) {
    const exhausted = budgetError(state)
    if (exhausted) return { error: exhausted }

    const before = await listSpecFiles(state.worktree)
    const result = await deps.agents.run({
      agent: "spec-writer",
      cwd: state.worktree,
      prompt: buildSpecPrompt(state),
      title: `issue #${state.issue.number} · spec`,
    })
    const after = await listSpecFiles(state.worktree)
    const created = after.filter((file) => !before.includes(file))
    const specPath = created.find((file) => file.endsWith(".spec.md"))
    const planPath = created.find((file) => file.endsWith(".plan.md"))

    if (!specPath || !planPath) {
      return {
        error: `spec-writer no creó spec y plan nuevos en specs/. Respondió: ${tail(result.text, 500)}`,
        patch: { agentCalls: state.agentCalls + 1 },
      }
    }

    const specContent = await readFile(path.join(state.worktree, specPath), "utf8")
    if (!/CA-\d+/.test(specContent)) {
      return {
        error: `La spec ${specPath} no contiene criterios CA-N`,
        patch: { agentCalls: state.agentCalls + 1 },
      }
    }

    deps.log(`issue #${state.issue.number}: spec ${specPath}`)
    return { patch: { agentCalls: state.agentCalls + 1, specPath, planPath } }
  },

  async implement(state, deps) {
    const exhausted = budgetError(state)
    if (exhausted) return { error: exhausted }
    if (!state.specPath || !state.planPath) return { error: "Faltan specPath o planPath en el estado" }

    const attempt = state.attempt + 1
    await deps.agents.run({
      agent: "implementer",
      cwd: state.worktree,
      prompt: buildImplementPrompt(state, attempt),
      title: `issue #${state.issue.number} · implement ${attempt}/${state.maxAttempts}`,
    })
    return { patch: { attempt, agentCalls: state.agentCalls + 1, feedback: undefined } }
  },

  async checks(state, deps) {
    const commands = [
      { label: "tests", command: deps.config.testCommand },
      { label: "lint", command: deps.config.lintCommand },
      { label: "typecheck", command: deps.config.typecheckCommand },
    ]
    const failures: string[] = []

    for (const { label, command } of commands) {
      if (!command) continue
      deps.log(`issue #${state.issue.number}: ${label} → ${command}`)
      const result = await runShell(command, state.worktree)
      if (result.code !== 0) {
        failures.push(`### ${label}: \`${command}\` (exit ${result.code})\n${tail(result.output, 2500)}`)
      }
    }

    if (failures.length > 0) {
      return { status: "block", patch: { feedback: `Fallaron los checks:\n\n${failures.join("\n\n")}` } }
    }
    return { status: "ok" }
  },

  async review(state, deps) {
    const exhausted = budgetError(state)
    if (exhausted) return { error: exhausted }
    if (!state.specPath || !state.planPath) return { error: "Faltan specPath o planPath en el estado" }

    const changedFiles = await git(["status", "--porcelain"], state.worktree)
    const result = await deps.agents.run({
      agent: "reviewer",
      cwd: state.worktree,
      prompt: buildReviewPrompt(state, changedFiles),
      title: `issue #${state.issue.number} · review`,
    })
    const verdict = parseReviewVerdict(result.text)

    if (!verdict) {
      return {
        error: `reviewer no devolvió un VEREDICTO reconocible. Respuesta: ${tail(result.text, 500)}`,
        patch: { agentCalls: state.agentCalls + 1, reviewReport: result.text },
      }
    }

    return {
      status: verdict === "pass" ? "pass" : "block",
      patch: {
        agentCalls: state.agentCalls + 1,
        reviewReport: result.text,
        feedback: result.text,
      },
    }
  },

  async publish(state, deps) {
    const { config, gitea } = deps
    const status = await git(["status", "--porcelain"], state.worktree)
    if (!status.trim()) return { error: "No hay cambios que commitear" }

    await git(["add", "-A"], state.worktree)
    await git(["commit", "-m", commitTitle(state.issue)], state.worktree)
    const commit = (await git(["rev-parse", "--short", "HEAD"], state.worktree)).split("\n")[0]
    await git(["push", "-u", "origin", state.branch], state.worktree)

    const pr = await gitea.createPullRequest({
      title: `#${state.issue.number} ${state.issue.title}`,
      body: prBody(state),
      head: state.branch,
      base: config.baseBranch,
    })
    deps.log(`issue #${state.issue.number}: PR #${pr.number} creado; mergeando en ${config.baseBranch}`)
    await gitea.mergePullRequest(pr.number)

    return { patch: { prNumber: pr.number, commit } }
  },

  async cleanup(state, deps) {
    await git(["worktree", "remove", "--force", state.worktree], deps.config.repoDir)
    await git(["branch", "-D", state.branch], deps.config.repoDir)
    deps.log(`issue #${state.issue.number}: worktree y rama local eliminados`)
    return {}
  },

  async close(state, deps) {
    const { config, gitea } = deps
    await gitea.removeLabel(state.issue.number, config.labels.running).catch(() => undefined)
    await gitea.addLabel(state.issue.number, config.labels.done)
    await gitea.comment(
      state.issue.number,
      [
        "Bucle agéntico completado.",
        "",
        `- PR: #${state.prNumber ?? "?"} mergeado en \`${config.baseBranch}\``,
        `- Commit: \`${state.commit ?? "?"}\``,
        `- Spec: \`${state.specPath ?? "?"}\``,
        `- Rondas: ${state.attempt}/${state.maxAttempts} · llamadas a agentes: ${state.agentCalls}/${state.maxAgentCalls}`,
      ].join("\n"),
    )
    await gitea.closeIssue(state.issue.number)
    return {}
  },

  async blocked(state, deps) {
    const { config, gitea, log } = deps
    const reason = state.error ?? state.feedback ?? "Bloqueado sin detalle"
    const failedNode = state.trail.at(-1)?.node ?? state.phase
    const body = [
      "El bucle agéntico se ha detenido.",
      "",
      "**Motivo**",
      "```",
      tail(reason, 4000),
      "```",
      "",
      `- Nodo: \`${failedNode}\``,
      `- Rondas: ${state.attempt}/${state.maxAttempts} · llamadas a agentes: ${state.agentCalls}/${state.maxAgentCalls}`,
      state.worktree ? `- Worktree conservado para inspección: \`${state.worktree}\`` : "",
      "",
      `Corrige el problema y quita la etiqueta \`${config.labels.blocked}\` para reintentar.`,
    ]
      .filter(Boolean)
      .join("\n")

    try {
      await gitea.removeLabel(state.issue.number, config.labels.running).catch(() => undefined)
      await gitea.addLabel(state.issue.number, config.labels.blocked)
      await gitea.comment(state.issue.number, body)
    } catch (error) {
      log(`issue #${state.issue.number}: no se pudo comentar o etiquetar el bloqueo: ${errorMessage(error)}`)
    }
    return {}
  },
}
