export interface GiteaLabel {
  id: number
  name: string
}

export interface GiteaIssue {
  number: number
  title: string
  body?: string
  state?: string
  labels?: GiteaLabel[]
  pull_request?: unknown
  html_url?: string
}

export interface PullRequest {
  number: number
  html_url?: string
  merged?: boolean
}

export interface CreatePullRequestInput {
  title: string
  body: string
  head: string
  base: string
}

export function parseRepo(repoSpec: string): { owner: string; name: string } {
  const parts = repoSpec.trim().split("/")
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error(`GITEA_REPO debe tener formato owner/repo: ${repoSpec}`)
  }
  return { owner: parts[0], name: parts[1] }
}

export function filterPendingIssues(
  issues: GiteaIssue[],
  queueLabel: string,
  stateLabels: string[],
): GiteaIssue[] {
  const excluded = new Set(stateLabels)
  return issues.filter((issue) => {
    if (issue.pull_request) return false
    const names = new Set((issue.labels ?? []).map((label) => label.name))
    if (!names.has(queueLabel)) return false
    for (const label of excluded) {
      if (names.has(label)) return false
    }
    return true
  })
}

export interface GiteaClientOptions {
  baseUrl: string
  token: string
  repo: string
  fetchImpl?: typeof fetch
}

export class GiteaClient {
  baseUrl: string
  token: string
  owner: string
  repo: string
  fetchImpl: typeof fetch
  labels: Map<string, GiteaLabel> | undefined

  constructor(options: GiteaClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "")
    this.token = options.token
    const parsed = parseRepo(options.repo)
    this.owner = parsed.owner
    this.repo = parsed.name
    this.fetchImpl = options.fetchImpl ?? fetch
  }

  private request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}/api/v1/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}${path}`
    return this.fetchImpl(url, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `token ${this.token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }).then(async (response) => {
      const text = await response.text()
      if (!response.ok) {
        throw new Error(`Gitea ${method} ${path} → HTTP ${response.status}: ${text.slice(0, 500)}`)
      }
      return (text ? JSON.parse(text) : undefined) as T
    })
  }

  async listPendingIssues(queueLabel: string, stateLabels: string[]): Promise<GiteaIssue[]> {
    const query = new URLSearchParams({
      state: "open",
      type: "issues",
      labels: queueLabel,
      limit: "50",
    })
    const issues = await this.request<GiteaIssue[]>("GET", `/issues?${query.toString()}`)
    return filterPendingIssues(issues, queueLabel, stateLabels)
  }

  async listLabels(): Promise<GiteaLabel[]> {
    const labels = await this.request<GiteaLabel[]>("GET", "/labels?limit=50")
    this.labels = new Map(labels.map((label) => [label.name, label]))
    return labels
  }

  async ensureLabel(name: string, color = "1d76db"): Promise<GiteaLabel> {
    if (!this.labels) await this.listLabels()
    const existing = this.labels?.get(name)
    if (existing) return existing
    const created = await this.request<GiteaLabel>("POST", "/labels", { name, color })
    this.labels?.set(name, created)
    return created
  }

  private async labelId(name: string): Promise<number> {
    if (!this.labels) await this.listLabels()
    const label = this.labels?.get(name)
    if (!label) throw new Error(`La etiqueta ${name} no existe en el repositorio`)
    return label.id
  }

  async addLabel(issueNumber: number, name: string): Promise<void> {
    await this.request<unknown>("POST", `/issues/${issueNumber}/labels`, { labels: [name] })
  }

  async removeLabel(issueNumber: number, name: string): Promise<void> {
    const id = await this.labelId(name)
    await this.request<unknown>("DELETE", `/issues/${issueNumber}/labels/${id}`)
  }

  async comment(issueNumber: number, body: string): Promise<void> {
    await this.request<unknown>("POST", `/issues/${issueNumber}/comments`, { body })
  }

  async closeIssue(issueNumber: number): Promise<void> {
    await this.request<unknown>("PATCH", `/issues/${issueNumber}`, { state: "closed" })
  }

  async createPullRequest(input: CreatePullRequestInput): Promise<PullRequest> {
    return this.request<PullRequest>("POST", "/pulls", input)
  }

  async mergePullRequest(index: number): Promise<void> {
    await this.request<unknown>("POST", `/pulls/${index}/merge`, {
      do: "merge",
      delete_branch_after_merge: true,
    })
  }
}
