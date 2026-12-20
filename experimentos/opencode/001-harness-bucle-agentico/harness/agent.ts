export interface AgentRequest {
  agent: string
  cwd: string
  prompt: string
  title: string
}

export interface AgentResult {
  sessionID: string
  text: string
}

export interface AgentRunner {
  run(request: AgentRequest): Promise<AgentResult>
}
