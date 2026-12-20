import { loadConfig, parseModelRef } from "./config.ts"
import { GiteaClient } from "./gitea.ts"
import { FileCheckpointStore } from "./state.ts"
import { OpenCodeAgentRunner } from "./opencode.ts"
import { runDaemon } from "./runner.ts"

const config = loadConfig()
const gitea = new GiteaClient({
  baseUrl: config.giteaUrl,
  token: config.giteaToken,
  repo: config.giteaRepo,
})
const checkpoint = new FileCheckpointStore(config.repoDir)
const agents = new OpenCodeAgentRunner({
  model: parseModelRef(config.opencodeModel),
  timeoutMs: config.agentTimeoutMs,
})
const log = (message: string) => console.log(`[loop ${new Date().toISOString()}] ${message}`)

await gitea.ensureLabel(config.queueLabel, "1d76db")
await gitea.ensureLabel(config.labels.running, "fbca04")
await gitea.ensureLabel(config.labels.done, "0e8a16")
await gitea.ensureLabel(config.labels.blocked, "d93f0b")

log(`repo ${config.giteaRepo} · base ${config.baseBranch} · cola "${config.queueLabel}"`)
await runDaemon({ config, gitea, checkpoint, agents, log }, { once: process.argv.includes("--once") })
