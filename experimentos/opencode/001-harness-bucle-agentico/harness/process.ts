import { spawn } from "node:child_process"

export interface ShellResult {
  command: string
  code: number
  output: string
}

export function runShell(command: string, cwd: string): Promise<ShellResult> {
  return new Promise((resolve) => {
    const child = spawn(command, { cwd, shell: true, env: process.env, windowsHide: true })
    let stdout = ""
    let stderr = ""

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString()
    })
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    child.on("error", (error) => {
      resolve({ command, code: -1, output: error.message })
    })
    child.on("close", (code) => {
      resolve({ command, code: code ?? -1, output: `${stdout}${stderr}`.trim() })
    })
  })
}

export function tail(text: string, max = 3000): string {
  return text.length <= max ? text : `…${text.slice(-max)}`
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
