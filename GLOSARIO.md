---
titulo: Glosario
fecha-verificacion: 2026-11-30
fuente: definiciones propias, sin fuentes por decisión del proyecto
version: n/a
---

[AI Lab](README.md) › Glosario

# Glosario

Documento único. Cada término tiene una definición de máximo dos líneas, con palabras propias y sin fuentes. El único enlace es el del nombre del término a la nota del proyecto que lo desarrolla, si existe. Quien necesite el detalle lo encontrará en [fundamentos/](fundamentos/README.md), [componentes/](componentes/README.md) o [cursos/](cursos/README.md).

Nombre: inglés primero y español entre paréntesis; sin paréntesis si es un nombre propio o es idéntico. Orden: alfabético por el nombre inglés, agrupado por letra inicial. † = traducción propuesta por este lab, no de uso establecido.

**Ir a:** [A](#a) · [B](#b) · [C](#c) · [D](#d) · [E](#e) · [F](#f) · [G](#g) · [H](#h) · [I](#i) · [J](#j) · [K](#k) · [L](#l) · [M](#m) · [N](#n) · [O](#o) · [P](#p) · [Q](#q) · [R](#r) · [S](#s) · [T](#t) · [V](#v)

## A

- **[Agent (agente)](componentes/agentes/README.md)** — Sistema en el que un modelo decide por sí mismo los pasos y el uso de herramientas para cumplir un objetivo.
- **[Agent graph (grafo de agentes)](evolucion/uso-de-ia-para-desarrolladores.md#grafos)** † — Flujo de trabajo modelado como nodos (pasos o agentes) y aristas (transiciones) que fijan cómo se orquestan.
- **[Agent loop (bucle del agente)](evolucion/uso-de-ia-para-desarrolladores.md#agentic-loop-bucle-del-agente)** † — Ciclo que repite un agente (reunir contexto, actuar y verificar el resultado) hasta completar la tarea.
- **[Agent memory (memoria de agente)](componentes/memoria/README.md)** † — Información que un agente conserva entre sesiones para no empezar de cero cada vez.
- **Agent teams (equipos de agentes)** † — Varias sesiones de agente independientes que se coordinan entre sí; no son subagentes, que dependen de un agente principal.
- **Agentic development (desarrollo agéntico)** † — Desarrollo de software en el que un agente lee código, ejecuta comandos y hace cambios, y la persona dirige y verifica.
- **Artificial intelligence, AI (inteligencia artificial, IA)** — Campo que construye sistemas capaces de tareas que normalmente exigen inteligencia humana, como percibir, razonar o aprender.

## B

- **Benchmark** — Conjunto estándar de pruebas para comparar modelos de forma reproducible en una tarea o capacidad concreta.

## C

- **Chain of thought (cadena de pensamiento)** — Técnica en la que el modelo razona paso a paso antes de responder, lo que suele mejorar los resultados en tareas complejas.
- **[Claude Code](herramientas/anthropic/claude-code/README.md)** — Herramienta de codificación agéntica de Anthropic que lee código, edita ficheros y ejecuta comandos desde la terminal, el IDE u otras interfaces.
- **[CLAUDE.md](componentes/memoria/README.md)** — Fichero Markdown de instrucciones persistentes, escrito por la persona, que Claude Code carga al inicio de cada sesión.
- **[Compaction (compactación)](fundamentos/contexto.md)** † — Resumir la conversación para liberar espacio en la ventana de contexto y poder seguir trabajando sin perder lo esencial.
- **[Computation graph (grafo de cómputo)](evolucion/uso-de-ia-para-desarrolladores.md#grafos)** — Grafo dirigido de operaciones y variables que representa el cálculo de una red neuronal y permite entrenarla.
- **[Context (contexto)](fundamentos/contexto.md)** — Toda la información que el modelo tiene disponible al generar una respuesta: instrucciones, conversación, documentos y resultados de herramientas.
- **[Context engineering (ingeniería de contexto)](fundamentos/contexto.md)** † — Disciplina de decidir qué información entra en el contexto del modelo y cuándo, para que tenga lo necesario sin saturarlo.
- **[Context window (ventana de contexto)](fundamentos/contexto.md)** — Cantidad máxima de texto, medida en tokens, que un modelo puede considerar a la vez: instrucciones, conversación y resultados de herramientas.

## D

- **Distillation (destilación)** — Entrenar un modelo estudiante usando señales de un modelo profesor para transferir parte de su comportamiento.

## E

- **Effort (esfuerzo)** † — Ajuste de cuánto razonamiento dedica un modelo a una respuesta: más esfuerzo suele mejorar el resultado a costa de más latencia y consumo de tokens.
- **Embedding** — Representación numérica (un vector) de un texto u otro dato, en la que lo semánticamente parecido queda cerca.
- **Evaluation, eval (evaluación)** — Prueba sistemática, con casos y criterios definidos, que mide si un prompt, un modelo o un agente cumple lo esperado.

## F

- **Fine-tuning (ajuste fino)** — Seguir entrenando un modelo ya preentrenado con datos adicionales para que adopte los patrones de ese conjunto.
- **Frontmatter** — Bloque de metadatos, normalmente en YAML, al principio de un fichero Markdown y delimitado por líneas `---`, que describe el documento.

## G

- **[Graph (grafo)](evolucion/uso-de-ia-para-desarrolladores.md#grafos)** — Estructura de nodos y aristas. En IA tiene tres usos distintos: grafo de conocimiento, de agentes y de cómputo.
- **[Grounding (anclaje)](fundamentos/limites-y-alucinaciones.md)** † — Apoyar las respuestas de un modelo en información verificable, como documentos o datos aportados, para reducir las alucinaciones.
- **Guardrails (barreras de seguridad)** † — Controles que limitan lo que un modelo o agente puede decir o hacer, antes, durante o después de generar la respuesta.

## H

- **[Hallucination (alucinación)](fundamentos/limites-y-alucinaciones.md)** — Texto que un modelo genera con apariencia fiable pero factualmente incorrecto o incoherente con el contexto dado.
- **[Harness](componentes/harness/README.md)** — Conjunto de instrucciones, herramientas, permisos y entorno de ejecución que rodea a un modelo y lo convierte en un agente capaz de actuar.
- **[Hook](componentes/hooks/README.md)** — Automatismo que el harness ejecuta en un punto concreto del ciclo de trabajo, por ejemplo antes o después de usar una herramienta.
- **[Human in the loop (humano en el bucle)](herramientas/anthropic/agent-sdk/flujo-de-tareas-automatizado.md#dónde-interviene-una-persona)** † — Persona que revisa, corrige o aprueba en puntos concretos de un proceso automatizado antes de que continúe.

## I

- **Inference (inferencia)** — Usar un modelo ya entrenado para generar una salida a partir de una entrada, sin modificar sus pesos.

## J

- **Jailbreak** — Prompt diseñado para saltarse las restricciones de seguridad de un modelo y obtener respuestas que normalmente rechazaría.

## K

- **[Knowledge graph (grafo de conocimiento)](evolucion/uso-de-ia-para-desarrolladores.md#grafos)** — Conocimiento representado como grafo de entidades (nodos) y relaciones entre ellas (aristas).

## L

- **Large language model, LLM (modelo de lenguaje grande)** — Modelo de lenguaje con muchísimos parámetros, entrenado con grandes cantidades de texto, que genera texto, responde y resume.
- **Latency (latencia)** — Tiempo que pasa entre enviar una petición a un modelo y recibir la respuesta, o su primera parte.

## M

- **Machine learning (aprendizaje automático)** — Rama de la IA en la que un sistema mejora en una tarea a partir de datos, en lugar de seguir reglas escritas a mano.
- **[Model (modelo)](fundamentos/modelo-de-ia.md)** — Programa entrenado con datos que, dada una entrada, produce una salida; aquí, normalmente un modelo de lenguaje como Claude.
- **[Model Context Protocol, MCP (protocolo de contexto de modelo)](componentes/mcp/README.md)** † — Protocolo abierto que estandariza cómo se conectan a un modelo herramientas y fuentes de datos externas mediante servidores.

## N

- **Neural network (red neuronal)** — Modelo de capas de unidades simples conectadas, cuyos pesos se ajustan con datos para aproximar una función.
- **Neural processing unit, NPU (unidad de procesamiento neuronal)** — Chip especializado en ejecutar con eficiencia los cálculos de redes neuronales, habitual en portátiles y móviles; su capacidad se suele medir en TOPS.
- **Non-determinism (no determinismo)** † — Propiedad de un sistema que, con la misma entrada, puede producir salidas distintas; en un modelo de lenguaje viene del muestreo y se regula con parámetros como la temperatura.

## O

- **[Orchestrator (orquestador)](herramientas/anthropic/agent-sdk/flujo-de-tareas-automatizado.md#qué-es)** † — Código o agente que reparte el trabajo entre otros agentes y decide cuándo seguir, reintentar, pausar o parar.

## P

- **[Permission (permiso)](componentes/permisos/README.md)** — Regla que decide qué acciones puede hacer un agente sin preguntar, cuáles requieren confirmación y cuáles están prohibidas.
- **Plugin** — Paquete que agrupa piezas reutilizables (como skills, subagentes, hooks o comandos) para instalarlas juntas en un harness.
- **Pretraining (preentrenamiento)** — Fase inicial en la que un modelo aprende patrones del lenguaje a partir de enormes cantidades de texto, antes de cualquier ajuste posterior.
- **[Prompt](fundamentos/prompting.md)** — Texto de entrada con el que se pide algo a un modelo: instrucciones, contexto, ejemplos y la pregunta o tarea.
- **Prompt caching (caché de prompts)** — Reutilizar el procesamiento de la parte repetida de un prompt entre llamadas para reducir latencia y coste.
- **[Prompt engineering (ingeniería de prompts)](fundamentos/prompting.md)** — Disciplina de redactar y refinar las instrucciones, el contexto y los ejemplos de un prompt para que el modelo dé respuestas más fiables y útiles.
- **Prompt injection (inyección de prompts)** — Ataque en el que un texto malicioso, en la entrada o en datos externos, intenta que el modelo ignore sus instrucciones y haga otra cosa.

## Q

- **Quantization (cuantización)** — Reducir la precisión numérica con la que se representan pesos u otros tensores de un modelo.

## R

- **README.md** — Fichero Markdown en la raíz de un repositorio o carpeta que explica qué contiene y cómo usarlo, dirigido a personas.
- **Reasoning model (modelo de razonamiento)** — Modelo preparado para dedicar cómputo adicional al razonamiento durante la inferencia.
- **Reinforcement learning, RL (aprendizaje por refuerzo)** — Entrenamiento en el que un sistema aprende a actuar por ensayo y error, guiado por una señal de recompensa.
- **[Retrieval-augmented generation, RAG (generación aumentada por recuperación)](fundamentos/embeddings-y-rag.md)** — Técnica que busca información relevante en una fuente externa y la añade al prompt para que el modelo responda apoyándose en ella.

## S

- **Session (sesión)** — Conversación continua de trabajo con un agente, con su propio contexto, que empieza al iniciarlo y termina al cerrarlo o reiniciarlo.
- **[Skill](componentes/skills/README.md)** — Directorio con un SKILL.md que contiene instrucciones o un flujo de trabajo que Claude carga cuando la tarea lo requiere.
- **[Slash command (comando con barra)](componentes/comandos/README.md)** † — Atajo que la persona invoca escribiendo una barra y un nombre (/nombre) para lanzar un prompt o un flujo predefinido.
- **Spec-driven development, SDD (desarrollo guiado por especificaciones)** † — Trabajar escribiendo primero una especificación (qué y por qué) que guía el plan y la implementación y contra la que se valida.
- **Specification, spec (especificación)** — Documento que describe qué debe hacer un cambio o sistema y por qué, con requisitos y criterios de aceptación verificables, sin decir cómo implementarlo.
- **[Subagent (subagente)](componentes/subagentes/README.md)** — Asistente especializado con su propia ventana de contexto, instrucciones, herramientas y permisos, que devuelve un resumen al agente principal.
- **[System prompt (prompt de sistema)](fundamentos/prompting.md)** — Instrucciones iniciales que fijan el comportamiento, el rol y las reglas del modelo antes de que empiece la conversación.

## T

- **Temperature (temperatura)** — Parámetro que regula la aleatoriedad de las respuestas: valores bajos las vuelven más predecibles y valores altos, más variadas.
- **[Template (plantilla)](componentes/plantillas/README.md)** — Prompt, `CLAUDE.md` o agente reutilizable que sirve de punto de partida para tareas parecidas.
- **Tera operations per second, TOPS (billones de operaciones por segundo)** † — Medida de cuántos billones de operaciones por segundo puede ejecutar como máximo un chip de IA, normalmente con enteros de baja precisión; no equivale a rendimiento real.
- **Test-driven development, TDD (desarrollo guiado por pruebas)** — Escribir primero una prueba que falla, luego el código mínimo que la pasa y después refactorizar.
- **[Token](fundamentos/tokens.md)** — Unidad mínima de texto que procesa un modelo: una palabra, una subpalabra, un carácter o un byte.
- **[Tokenization (tokenización)](fundamentos/tokens.md)** — Proceso de dividir un texto en tokens y convertirlos en números, que es la forma en que un modelo recibe y produce lenguaje.
- **Tool (herramienta)** — Capacidad que un modelo puede invocar para actuar fuera del texto, como leer un fichero, ejecutar un comando o consultar un servicio.

## V

- **Vector database (base de datos vectorial)** — Base de datos que almacena embeddings y busca los más cercanos a una consulta, para recuperar información por significado.
- **Vibe coding** — Programar describiendo en lenguaje natural lo que se quiere y aceptar el código generado sin revisarlo en detalle.
