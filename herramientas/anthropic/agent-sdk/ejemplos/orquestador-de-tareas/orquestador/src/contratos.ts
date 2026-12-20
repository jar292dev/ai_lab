// Contratos de datos entre etapas. El orquestador decide sobre estos campos, no sobre texto libre.
// Cada esquema JSON se pasa a `outputFormat`; cada guarda valida lo recibido antes de usarlo.

export interface Pregunta { id: string; pregunta: string; motivo: string }
export interface Analisis { listo: boolean; preguntas: Pregunta[]; asunciones: string[]; criterios: string[] }

export interface TareaPlan { id: string; titulo: string; ficheros: string[]; verificacion: string }
export interface Plan { tareas: TareaPlan[] }

export interface FicheroTocado { ruta: string; accion: string }
export interface Implementacion {
  resultado: "completada" | "fallida";
  ficherosTocados: FicheroTocado[];
  resumen: string;
  causaFallo?: string;
}

export interface Hallazgo { severidad: "alta" | "media" | "baja"; texto: string }
export interface Revision {
  veredicto: "conforme" | "con-reservas" | "no-conforme";
  hallazgos: Hallazgo[];
  criteriosSinCubrir: string[];
}

const texto = { type: "string" } as const;
const listaDeTextos = { type: "array", items: texto } as const;

export const esquemaAnalisis = {
  type: "object",
  properties: {
    listo: { type: "boolean" },
    preguntas: {
      type: "array",
      items: {
        type: "object",
        properties: { id: texto, pregunta: texto, motivo: texto },
        required: ["id", "pregunta", "motivo"],
        additionalProperties: false,
      },
    },
    asunciones: listaDeTextos,
    criterios: listaDeTextos,
  },
  required: ["listo", "preguntas", "asunciones", "criterios"],
  additionalProperties: false,
} as const;

export const esquemaPlan = {
  type: "object",
  properties: {
    tareas: {
      type: "array",
      items: {
        type: "object",
        properties: { id: texto, titulo: texto, ficheros: listaDeTextos, verificacion: texto },
        required: ["id", "titulo", "ficheros", "verificacion"],
        additionalProperties: false,
      },
    },
  },
  required: ["tareas"],
  additionalProperties: false,
} as const;

export const esquemaImplementacion = {
  type: "object",
  properties: {
    resultado: { type: "string", enum: ["completada", "fallida"] },
    ficherosTocados: {
      type: "array",
      items: {
        type: "object",
        properties: { ruta: texto, accion: texto },
        required: ["ruta", "accion"],
        additionalProperties: false,
      },
    },
    resumen: texto,
    causaFallo: texto,
  },
  required: ["resultado", "ficherosTocados", "resumen"],
  additionalProperties: false,
} as const;

export const esquemaRevision = {
  type: "object",
  properties: {
    veredicto: { type: "string", enum: ["conforme", "con-reservas", "no-conforme"] },
    hallazgos: {
      type: "array",
      items: {
        type: "object",
        properties: { severidad: { type: "string", enum: ["alta", "media", "baja"] }, texto },
        required: ["severidad", "texto"],
        additionalProperties: false,
      },
    },
    criteriosSinCubrir: listaDeTextos,
  },
  required: ["veredicto", "hallazgos", "criteriosSinCubrir"],
  additionalProperties: false,
} as const;

// --- Guardas ---------------------------------------------------------------

type Obj = Record<string, unknown>;
const esObjeto = (x: unknown): x is Obj => typeof x === "object" && x !== null;
const esTexto = (x: unknown): x is string => typeof x === "string";
const esListaDe = (x: unknown, f: (v: unknown) => boolean): boolean => Array.isArray(x) && x.every(f);

const esPregunta = (x: unknown): boolean =>
  esObjeto(x) && esTexto(x.id) && esTexto(x.pregunta) && esTexto(x.motivo);

export const esAnalisis = (x: unknown): x is Analisis =>
  esObjeto(x) && typeof x.listo === "boolean" && esListaDe(x.preguntas, esPregunta) &&
  esListaDe(x.asunciones, esTexto) && esListaDe(x.criterios, esTexto);

const esTareaPlan = (x: unknown): boolean =>
  esObjeto(x) && esTexto(x.id) && esTexto(x.titulo) && esListaDe(x.ficheros, esTexto) && esTexto(x.verificacion);

export const esPlan = (x: unknown): x is Plan =>
  esObjeto(x) && esListaDe(x.tareas, esTareaPlan) && (x.tareas as unknown[]).length > 0;

const esFichero = (x: unknown): boolean => esObjeto(x) && esTexto(x.ruta) && esTexto(x.accion);

export const esImplementacion = (x: unknown): x is Implementacion =>
  esObjeto(x) && (x.resultado === "completada" || x.resultado === "fallida") &&
  esListaDe(x.ficherosTocados, esFichero) && esTexto(x.resumen) &&
  (x.causaFallo === undefined || esTexto(x.causaFallo));

const esHallazgo = (x: unknown): boolean =>
  esObjeto(x) && (x.severidad === "alta" || x.severidad === "media" || x.severidad === "baja") && esTexto(x.texto);

export const esRevision = (x: unknown): x is Revision =>
  esObjeto(x) && (x.veredicto === "conforme" || x.veredicto === "con-reservas" || x.veredicto === "no-conforme") &&
  esListaDe(x.hallazgos, esHallazgo) && esListaDe(x.criteriosSinCubrir, esTexto);
