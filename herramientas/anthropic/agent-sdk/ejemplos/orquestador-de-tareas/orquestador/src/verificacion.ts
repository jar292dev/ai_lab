import { spawnSync } from "node:child_process";
import { config, repositorio } from "./config.js";

export interface ResultadoVerificacion { ok: boolean; salida: string }

/**
 * Ejecuta el comando de verificación del proyecto objetivo.
 * El comando sale de la configuración del operador (ORQ_VERIFICACION), NUNCA de lo que escriba un agente:
 * ejecutar un comando redactado por un modelo, a partir de una tarea que puede escribir un tercero,
 * sería una vía de ejecución remota de código.
 */
export function verificar(): ResultadoVerificacion {
  const r = spawnSync(config.verificacion, {
    cwd: repositorio(),
    shell: true,
    encoding: "utf8",
    timeout: config.tiempoVerificacionMs,
  });
  const salida = `${r.stdout ?? ""}${r.stderr ?? ""}`.slice(-6000); // el final es lo que más informa
  return { ok: r.status === 0, salida };
}
