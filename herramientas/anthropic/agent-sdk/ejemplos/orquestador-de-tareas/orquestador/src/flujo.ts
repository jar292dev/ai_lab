import { config, repositorio } from "./config.js";
import {
  esAnalisis, esImplementacion, esPlan, esRevision,
  esquemaAnalisis, esquemaImplementacion, esquemaPlan, esquemaRevision,
  type TareaPlan,
} from "./contratos.js";
import { ejecutarEtapa, type ResultadoEtapa } from "./etapa.js";
import {
  cargarEstado, escribir, estadoNuevo, guardarEstado, leerSiExiste,
  type Estado,
} from "./estado.js";
import { leerTarea, type Tarea } from "./tareas.js";
import { verificar } from "./verificacion.js";

const SOLO_LECTURA = ["Read", "Glob", "Grep"];

/**
 * El flujo es una máquina de estados en código. Los agentes resuelven cada etapa; esta función
 * decide si se sigue, se pausa o se para. Avanza hasta que hace falta una persona o hasta el final.
 */
export async function avanzar(id: string): Promise<Estado> {
  const tarea = leerTarea(id);
  let e = cargarEstado(id) ?? estadoNuevo(id);

  for (;;) {
    switch (e.etapa) {
      case "nueva":
        e = await analizarYPlanificar(tarea, e);
        break;
      case "esperando-respuestas": {
        const nuevas = leerSiExiste(id, "respuestas.md");
        if (!nuevas) return e; // sigue esperando a una persona
        // Se pasan al estado y se vacía el fichero: si el analista vuelve a preguntar, no se reprocesan.
        e.respuestas = [e.respuestas, nuevas].filter(Boolean).join("\n\n");
        escribir(id, "respuestas.md", "");
        e.etapa = "nueva";
        break;
      }
      case "esperando-aprobacion":
        if (!e.aprobado) return e; // sigue esperando a una persona
        e.etapa = "implementando";
        break;
      case "implementando":
        e = await implementarSiguiente(tarea, e);
        break;
      case "lista":
      case "detenida":
        return e;
    }
    guardarEstado(e);
  }
}

// --- Parada y contabilidad ---------------------------------------------------

function detener(e: Estado, motivo: string): Estado {
  return { ...e, etapa: "detenida", motivoParada: motivo };
}

function contabilizar(e: Estado, r: ResultadoEtapa): void {
  e.gastoUsd += r.costeUsd;
}

// --- Explorar, analizar, planificar -------------------------------------------

async function analizarYPlanificar(tarea: Tarea, e: Estado): Promise<Estado> {
  if (!e.contexto) {
    const r = await ejecutarEtapa({
      agente: "explorador",
      herramientas: SOLO_LECTURA,
      prompt: `Explora el repositorio para esta tarea y devuelve el informe de contexto.\n\n${tarea.texto}`,
    });
    contabilizar(e, r);
    if (!r.ok || !r.texto) return detener(e, `Explorar: ${r.error ?? "sin informe"}`);
    e.contexto = r.texto;
  }

  const respuestas = e.respuestas;
  const a = await ejecutarEtapa({
    agente: "analista",
    herramientas: SOLO_LECTURA,
    esquema: esquemaAnalisis,
    prompt: [
      "Analiza esta tarea contra el contexto.",
      `## Tarea\n${tarea.texto}`,
      `## Contexto\n${e.contexto}`,
      respuestas ? `## Respuestas de una persona a tus preguntas anteriores\n${respuestas}` : "",
    ].filter(Boolean).join("\n\n"),
  });
  contabilizar(e, a);
  if (!a.ok || !esAnalisis(a.estructurado)) return detener(e, `Analizar: ${a.error ?? "salida no válida"}`);
  const analisis = a.estructurado;
  e.analisis = analisis;

  if (!analisis.listo || analisis.preguntas.length > 0) {
    if (analisis.preguntas.length === 0) return detener(e, "El analista no está listo pero no formula preguntas");
    escribir(e.id, "preguntas.md", analisis.preguntas.map((p) => `- **${p.id}** ${p.pregunta}\n  _Por qué importa:_ ${p.motivo}`).join("\n"));
    return { ...e, etapa: "esperando-respuestas" };
  }

  const p = await ejecutarEtapa({
    agente: "planificador",
    herramientas: SOLO_LECTURA,
    esquema: esquemaPlan,
    prompt: [
      "Planifica la implementación.",
      `## Tarea\n${tarea.texto}`,
      `## Contexto\n${e.contexto}`,
      `## Asunciones\n${analisis.asunciones.join("\n")}`,
      `## Criterios de aceptación\n${analisis.criterios.join("\n")}`,
    ].join("\n\n"),
  });
  contabilizar(e, p);
  if (!p.ok || !esPlan(p.estructurado)) return detener(e, `Planificar: ${p.error ?? "salida no válida"}`);
  e.plan = p.estructurado.tareas;
  escribir(e.id, "plan.md", e.plan.map((t) => `## ${t.id} — ${t.titulo}\n- Ficheros: ${t.ficheros.join(", ")}\n- Verificación: ${t.verificacion}`).join("\n\n"));
  return { ...e, etapa: "esperando-aprobacion" };
}

// --- Implementar y verificar -------------------------------------------------

async function implementarSiguiente(tarea: Tarea, e: Estado): Promise<Estado> {
  const plan = e.plan ?? [];
  const siguiente = plan.find((t) => !e.cerradas.some((c) => c.id === t.id));
  if (!siguiente) return cerrar(tarea, e);
  if (e.gastoUsd > config.presupuestoTareaUsd) {
    return detener(e, `Presupuesto de la tarea agotado (${e.gastoUsd.toFixed(2)} USD)`);
  }

  let sesion: string | undefined;
  let salidaRoja = "";

  for (;;) {
    const gastados = e.intentos[siguiente.id] ?? 0;
    const r = await ejecutarEtapa({
      agente: "implementador",
      herramientas: [...SOLO_LECTURA, "Edit", "Write", `Bash(${config.bashImplementador})`],
      esquema: esquemaImplementacion,
      reanudar: sesion,
      prompt: sesion
        ? `La verificación del proyecto ha fallado tras tu cambio. Esta es la salida real:\n\n${salidaRoja}\n\nCorrige la tarea ${siguiente.id}.`
        : promptTarea(siguiente, e),
    });
    contabilizar(e, r);
    if (!r.ok || !esImplementacion(r.estructurado)) {
      return detener(e, `Implementar ${siguiente.id}: ${r.error ?? "salida no válida"}`);
    }
    const impl = r.estructurado;
    // «Fallida» la declara el propio implementador: no hay nada nuevo que aportarle, lo decide una persona.
    if (impl.resultado === "fallida") {
      return detener(e, `Implementar ${siguiente.id} fallida: ${impl.causaFallo ?? "sin causa indicada"}`);
    }

    const v = verificar(); // la verificación la corre el orquestador, no el implementador
    if (v.ok) {
      e.cerradas.push({ id: siguiente.id, ficheros: impl.ficherosTocados });
      return e;
    }
    // Un reintento solo se justifica con información nueva: aquí, la salida real de la verificación.
    if (gastados >= config.maxReintentos) {
      return detener(e, `Verificación en rojo tras ${gastados} reintentos en ${siguiente.id}:\n${v.salida}`);
    }
    e.intentos[siguiente.id] = gastados + 1;
    guardarEstado(e); // el contador se guarda ANTES de despachar el reintento
    sesion = r.sesion;
    salidaRoja = v.salida;
  }
}

function promptTarea(t: TareaPlan, e: Estado): string {
  // Solo viaja un resumen acumulado: una fila por tarea cerrada, no los informes completos.
  const hechas = e.cerradas.length
    ? e.cerradas.map((c) => `- ${c.id}: ${c.ficheros.map((f) => `${f.accion} ${f.ruta}`).join("; ")}`).join("\n")
    : "(ninguna todavía)";
  return [
    `Implementa esta tarea y solo esta.`,
    `## Tarea ${t.id}: ${t.titulo}\n- Ficheros: ${t.ficheros.join(", ")}\n- Verificación: ${t.verificacion}`,
    `## Criterios de aceptación\n${(e.analisis?.criterios ?? []).join("\n")}`,
    `## Lo que crearon las tareas anteriores\n${hechas}`,
    `## Comando de pruebas que puedes ejecutar\n${config.bashImplementador}`,
  ].join("\n\n");
}

// --- Cierre: verificación global, revisión e informe ----------------------------

async function cerrar(tarea: Tarea, e: Estado): Promise<Estado> {
  const v = verificar();
  if (!v.ok) {
    // Con la verificación en rojo no se despacha al revisor: su juicio cambiaría en cuanto se arregle.
    return detener(e, `La verificación de cierre está en rojo:\n${v.salida}`);
  }
  const r = await ejecutarEtapa({
    agente: "revisor",
    herramientas: [...SOLO_LECTURA, "Bash(git diff *)", "Bash(git status *)", "Bash(git log *)"],
    esquema: esquemaRevision,
    // No se le pasa la lista de cambios del implementador: debe determinarla él.
    prompt: [
      "Revisa el trabajo realizado.",
      `## Tarea original\n${tarea.texto}`,
      `## Criterios de aceptación\n${(e.analisis?.criterios ?? []).join("\n")}`,
      `## Plan\n${leerSiExiste(e.id, "plan.md") ?? "(sin plan)"}`,
      `## Verificación ejecutada por el orquestador\nEn verde. Repositorio: ${repositorio()}`,
    ].join("\n\n"),
  });
  contabilizar(e, r);
  if (!r.ok || !esRevision(r.estructurado)) return detener(e, `Revisar: ${r.error ?? "salida no válida"}`);
  const rev = r.estructurado;

  escribir(e.id, "informe.md", [
    `# Informe de ${e.id}`,
    `**Veredicto del revisor:** ${rev.veredicto}`,
    `**Verificación de cierre:** en verde`,
    `**Gasto estimado:** ${e.gastoUsd.toFixed(2)} USD`,
    `**No hay commit hecho.** Los cambios están sin guardar en ${repositorio()}.`,
    `## Hallazgos\n${rev.hallazgos.map((h) => `- [${h.severidad}] ${h.texto}`).join("\n") || "Ninguno."}`,
    `## Criterios sin cubrir\n${rev.criteriosSinCubrir.map((c) => `- ${c}`).join("\n") || "Ninguno."}`,
  ].join("\n\n"));
  return { ...e, etapa: "lista", veredicto: rev.veredicto };
}
