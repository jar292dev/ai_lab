import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "./config.js";
import type { Analisis, Revision, TareaPlan } from "./contratos.js";

export type Etapa =
  | "nueva"                 // falta explorar y analizar
  | "esperando-respuestas"  // el analista dejó preguntas
  | "esperando-aprobacion"  // hay plan; falta que una persona lo apruebe
  | "implementando"
  | "lista"                 // terminó: hay informe
  | "detenida";             // paró; el motivo está en motivoParada

export interface TareaCerrada { id: string; ficheros: { ruta: string; accion: string }[] }

/** Lo único que se conserva entre llamadas. Vive en disco: sobrevive a una caída y a una compactación. */
export interface Estado {
  id: string;
  etapa: Etapa;
  motivoParada?: string;
  contexto?: string;
  analisis?: Analisis;
  /** Respuestas de una persona ya consumidas. Se acumulan aquí y respuestas.md se vacía. */
  respuestas?: string;
  plan?: TareaPlan[];
  aprobado: boolean;
  cerradas: TareaCerrada[];
  /** Reintentos ya gastados por tarea del plan. Se guarda ANTES de despachar cada reintento. */
  intentos: Record<string, number>;
  gastoUsd: number;
  veredicto?: Revision["veredicto"];
}

export function dirTarea(id: string): string {
  const dir = join(config.dirTrabajo, id);
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function estadoNuevo(id: string): Estado {
  return { id, etapa: "nueva", aprobado: false, cerradas: [], intentos: {}, gastoUsd: 0 };
}

export function cargarEstado(id: string): Estado | undefined {
  const ruta = join(dirTarea(id), "estado.json");
  return existsSync(ruta) ? (JSON.parse(readFileSync(ruta, "utf8")) as Estado) : undefined;
}

export function guardarEstado(e: Estado): void {
  const ruta = join(dirTarea(e.id), "estado.json");
  const tmp = `${ruta}.tmp`;
  writeFileSync(tmp, JSON.stringify(e, null, 2));
  renameSync(tmp, ruta); // escritura atómica: un corte no deja un JSON a medias
}

export function escribir(id: string, nombre: string, contenido: string): string {
  const ruta = join(dirTarea(id), nombre);
  writeFileSync(ruta, contenido);
  return ruta;
}

export function leerSiExiste(id: string, nombre: string): string | undefined {
  const ruta = join(dirTarea(id), nombre);
  if (!existsSync(ruta)) return undefined;
  const t = readFileSync(ruta, "utf8").trim();
  return t === "" ? undefined : t;
}
