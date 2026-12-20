import { execFile } from "node:child_process"
import { promisify } from "node:util"

const execFileAsync = promisify(execFile)

export async function git(args: string[], cwd: string): Promise<string> {
  try {
    const { stdout, stderr } = await execFileAsync("git", args, { cwd, maxBuffer: 16 * 1024 * 1024 })
    return [stdout.trim(), stderr.trim()].filter(Boolean).join("\n")
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; message?: string }
    const detail = (err.stderr || err.stdout || err.message || "").trim()
    throw new Error(`git ${args.slice(0, 2).join(" ")} falló: ${detail}`)
  }
}
