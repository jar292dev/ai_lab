import { avanzar } from "./flujo.js";
import { cargarEstado, guardarEstado, type Estado } from "./estado.js";
import { listarTareas } from "./tareas.js";

function linea(e: Estado): string {
  const extra =
    e.etapa === "detenida" ? ` — ${e.motivoParada}` :
    e.etapa === "esperando-respuestas" ? ` — responde en trabajo/${e.id}/respuestas.md` :
    e.etapa === "esperando-aprobacion" ? ` — revisa trabajo/${e.id}/plan.md y ejecuta: aprobar ${e.id}` :
    e.etapa === "lista" ? ` — veredicto ${e.veredicto}; informe en trabajo/${e.id}/informe.md` : "";
  return `${e.id}: ${e.etapa} (${e.cerradas.length}/${e.plan?.length ?? "?"} tareas, ${e.gastoUsd.toFixed(2)} USD)${extra}`;
}

const [, , orden, arg] = process.argv;

switch (orden) {
  case "procesar": {
    for (const id of arg ? [arg] : listarTareas()) console.log(linea(await avanzar(id)));
    break;
  }
  case "estado": {
    for (const id of listarTareas()) {
      const e = cargarEstado(id);
      console.log(e ? linea(e) : `${id}: sin empezar`);
    }
    break;
  }
  case "aprobar": {
    if (!arg) throw new Error("Uso: aprobar <id>");
    const e = cargarEstado(arg);
    if (e?.etapa !== "esperando-aprobacion") throw new Error(`${arg} no está esperando aprobación`);
    guardarEstado({ ...e, aprobado: true });
    console.log(`${arg}: plan aprobado. Ejecuta «procesar» para continuar.`);
    break;
  }
  default:
    console.log("Uso: procesar [id] | estado | aprobar <id>");
}
