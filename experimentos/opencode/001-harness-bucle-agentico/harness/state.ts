import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import type { RunState } from "./graph.ts"

export class FileCheckpointStore {
  dir: string

  constructor(repoDir: string) {
    this.dir = path.join(repoDir, ".loop", "runs")
  }

  private file(issueNumber: number): string {
    return path.join(this.dir, `issue-${issueNumber}.json`)
  }

  async save(state: RunState): Promise<void> {
    await mkdir(this.dir, { recursive: true })
    const file = this.file(state.issue.number)
    const tmp = `${file}.tmp`
    await writeFile(tmp, `${JSON.stringify(state, null, 2)}\n`, "utf8")
    await rename(tmp, file)
  }

  async load(issueNumber: number): Promise<RunState | undefined> {
    try {
      const raw = await readFile(this.file(issueNumber), "utf8")
      return JSON.parse(raw) as RunState
    } catch {
      return undefined
    }
  }

  async listIncomplete(): Promise<RunState[]> {
    let entries: string[]
    try {
      entries = await readdir(this.dir)
    } catch {
      return []
    }
    const states = await Promise.all(
      entries
        .filter((entry) => entry.endsWith(".json"))
        .map(async (entry) => {
          try {
            const raw = await readFile(path.join(this.dir, entry), "utf8")
            const state = JSON.parse(raw) as RunState
            if (!state?.issue?.number || !state.phase) return undefined
            return state.phase === "done" ? undefined : state
          } catch {
            return undefined
          }
        }),
    )
    return states.filter((state): state is RunState => state !== undefined)
  }
}
