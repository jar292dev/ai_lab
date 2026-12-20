import type { RunState } from "./graph.ts"

function issueHeader(state: RunState): string {
  const body = state.issue.body.trim() || "(vacío)"
  return `Issue #${state.issue.number}: ${state.issue.title}\n\nCuerpo del issue:\n${body}`
}

export function buildSpecPrompt(state: RunState): string {
  return [
    issueHeader(state),
    "",
    "Trabaja como spec-writer en el directorio actual (el worktree del issue).",
    "Crea la spec y el plan en specs/{NNNN}-{slug}/ siguiendo tu rol.",
    "- No hagas preguntas: si falta un dato, decide lo razonable y anótalo como supuesto en la spec.",
    "- No commitees ni ejecutes git.",
    "",
    "Responde con un resumen breve: rutas creadas, criterios CA-N y supuestos.",
  ].join("\n")
}

export function buildImplementPrompt(state: RunState, attempt: number): string {
  const feedback = state.feedback?.trim()
  return [
    issueHeader(state),
    "",
    `Trabaja como implementer en el directorio actual (worktree del issue). Ronda ${attempt}/${state.maxAttempts}.`,
    `Spec: ${state.specPath}`,
    `Plan: ${state.planPath}`,
    "",
    feedback
      ? `Feedback de la ronda anterior (checks fallidos o hallazgos bloqueantes del reviewer):\n${feedback}\n`
      : "Es la primera ronda: implementa todos los CA-N del plan.",
    "",
    "Reglas de la ronda:",
    "- TDD estricto: test que falla antes de implementar (Rojo) e implementación mínima que lo pasa (Verde).",
    "- Si hay feedback, corrige primero esos puntos y después completa lo que falte.",
    "- No modifiques specs/. No commitees ni pushees. No instales dependencias. No hagas preguntas.",
    "- Ejecuta tests, lint y typecheck y no inventes resultados.",
    "",
    "Devuelve un informe breve: CA-N cubiertos, comandos ejecutados y resultado real.",
  ].join("\n")
}

export function buildReviewPrompt(state: RunState, changedFiles: string): string {
  const files = changedFiles.trim() || "(sin cambios detectados)"
  return [
    issueHeader(state),
    "",
    "Trabaja como reviewer en el directorio actual (worktree del issue).",
    `Spec: ${state.specPath}`,
    `Plan: ${state.planPath}`,
    "",
    `Ficheros modificados:\n${files}`,
    "",
    "Revisa los cambios contra la spec, comprueba que cada CA-N tiene test y que no hay comportamiento no especificado.",
    "No modifiques ficheros ni ejecutes comandos. No hagas preguntas.",
    "Empieza tu respuesta con exactamente una de estas dos líneas:",
    "VEREDICTO: SIN BLOQUEANTES",
    "VEREDICTO: CON BLOQUEANTES",
    "Después lista los hallazgos por severidad (BLOQUEANTE, RECOMENDADO, INFORMATIVO) con fichero:línea.",
  ].join("\n")
}
