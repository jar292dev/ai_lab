import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config.js";

export interface Tarea { id: string; texto: string }

/**
 * Fuente de tareas: una carpeta con un .md por tarea; el id es el nombre del fichero.
 * Para otra fuente (Redmine, Jira, issues de GitHub) se sustituyen estas dos funciones
 * y el resto del orquestador no cambia.
 */
export function listarTareas(): string[] {
  if (!existsSync(config.dirTareas)) return [];
  return readdirSync(config.dirTareas)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .sort();
}

export function leerTarea(id: string): Tarea {
  const ruta = join(config.dirTareas, `${id}.md`);
  if (!existsSync(ruta)) throw new Error(`No existe la tarea ${id} en ${config.dirTareas}`);
  return { id, texto: readFileSync(ruta, "utf8") };
}
