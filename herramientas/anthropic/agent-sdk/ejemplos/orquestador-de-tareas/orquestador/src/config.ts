import { resolve } from "node:path";

function entero(nombre: string, porDefecto: number): number {
  const valor = process.env[nombre];
  if (valor === undefined) return porDefecto;
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${nombre} debe ser un número positivo`);
  return n;
}

/** Todo lo que el operador decide. Nada de esto lo decide ni lo escribe un agente. */
export const config = {
  /** Dónde están las tareas pendientes (un .md por tarea). Sustituible por Redmine, Jira, issues... */
  dirTareas: resolve(process.env.ORQ_TAREAS_DIR ?? "./tareas-ejemplo"),
  /** Estado y artefactos de cada tarea: trabajo/<id>/ */
  dirTrabajo: resolve(process.env.ORQ_TRABAJO_DIR ?? "./trabajo"),

  /** Comando de verificación del proyecto objetivo. Lo ejecuta el orquestador, nunca un agente. */
  verificacion: process.env.ORQ_VERIFICACION ?? "npm test",
  /** Patrón de Bash que el implementador puede ejecutar (las pruebas de su tarea). */
  bashImplementador: process.env.ORQ_BASH_IMPLEMENTADOR ?? "npm test *",
  tiempoVerificacionMs: entero("ORQ_TIEMPO_VERIFICACION_MS", 300_000),

  /** Topes. maxBudgetUsd del SDK es una estimación: deja margen. */
  maxTurnosEtapa: entero("ORQ_MAX_TURNOS", 40),
  presupuestoEtapaUsd: entero("ORQ_PRESUPUESTO_ETAPA_USD", 2),
  presupuestoTareaUsd: entero("ORQ_PRESUPUESTO_TAREA_USD", 10),
  maxReintentos: 2,
};

/** Repositorio sobre el que trabajan los agentes. Obligatorio: no hay valor por defecto a propósito. */
export function repositorio(): string {
  const ruta = process.env.ORQ_REPO;
  if (!ruta) throw new Error("Define ORQ_REPO con la ruta del repositorio objetivo");
  return resolve(ruta);
}
