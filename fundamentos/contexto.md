---
titulo: Contexto y ventana de contexto
fecha-verificacion: 2026-12-01
fuente: https://platform.claude.com/docs/en/build-with-claude/context-windows · https://platform.claude.com/docs/en/build-with-claude/compaction · https://platform.claude.com/docs/en/build-with-claude/context-editing · https://platform.claude.com/docs/en/build-with-claude/prompt-caching · https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool · https://platform.claude.com/docs/en/about-claude/glossary · https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents (artículo de ingeniería, 2025-09-29)
version: documentación de Claude Platform consultada el 2026-12-01; las páginas de la documentación no indican fecha ni versión
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Contexto y ventana de contexto

# Contexto y ventana de contexto

> **Contrastado con la documentación oficial** de Claude Platform y con un artículo de ingeniería de Anthropic (las siete fuentes de arriba), con palabras propias. Lo que depende del modelo o de la versión, y el estado de las funciones (beta o estable), **caduca** y va marcado. Hay apartados que se apoyan solo en el artículo y no en la documentación, y se indica cuáles. Lo que no consta, y lo que solo se leyó en parte, está en [Qué no consta](#qué-no-consta).

## En una frase

El **context (contexto)** es todo lo que el modelo tiene delante al generar una respuesta, y la **context window (ventana de contexto)** es el máximo de tokens que cabe en él, entrada y salida incluidas.

## Qué entra en el contexto

Según la documentación, la ventana es la **memoria de trabajo** del modelo, algo distinto de los datos con los que se entrenó. Entra todo lo de una petición:

- las instrucciones de sistema;
- cada mensaje de la conversación, con los resultados de herramientas, imágenes y documentos que lleve;
- las definiciones de las herramientas disponibles;
- lo que el modelo genera en ese turno, **incluido su razonamiento**.

Cada respuesta informa de lo consumido en su campo de uso. Con [prompt caching](#gestionar-el-contexto) los tokens de la caché **siguen ocupando ventana**. Para estimar antes de enviar existe el conteo de tokens (ver [Tokens y tokenización](tokens.md)).

## La ventana es un límite en tokens

> **Dato que caduca (2026-12-01):** hay modelos con una ventana de 1 millón de tokens y otros con una de 200 mil, así que el tamaño **depende del modelo**. Este documento no los enumera: se consultan en la página de modelos de la documentación.

Una ventana mayor permite prompts más largos y complejos, y una menor limita la coherencia en conversaciones largas.

## Cómo crece el contexto en una conversación

En una conversación de varios turnos, cada petición **lleva el historial anterior completo** más el mensaje nuevo. La aplicación cliente es la que mantiene ese historial y lo reenvía. Por eso el contexto crece turno a turno aunque cada mensaje sea corto.

Sobre el razonamiento de turnos anteriores:

> **Dato que caduca:** en los modelos recientes la API conserva por defecto los bloques de razonamiento de turnos previos y cuentan como tokens de entrada. En los anteriores los descarta automáticamente. El razonamiento se factura como salida al generarse y, si se conserva, como entrada en las peticiones siguientes.

<!-- fuente: ../diagramas/acumulacion-del-contexto.md -->
```mermaid
sequenceDiagram
    participant A as Aplicación
    participant M as Modelo
    A->>M: Turno 1: instrucciones + mensaje 1
    M-->>A: Respuesta 1
    Note over A: Historial = mensaje 1 + respuesta 1
    A->>M: Turno 2: instrucciones + historial + mensaje 2
    M-->>A: Respuesta 2
    Note over A,M: El contexto crece en cada turno hasta acercarse al límite de la ventana
```

## Qué pasa cuando se llena

- **Si la entrada sola supera la ventana**, la petición se rechaza con un error de petición inválida («prompt demasiado largo»), en todos los modelos.
- **Si lo que se pasa es entrada más límite de salida:** en los modelos recientes la API acepta la petición y la generación se detiene al llegar al límite, con un motivo de parada propio (*model context window exceeded*). En los anteriores devuelve un error de validación. Es un **dato que caduca**.
- **Truncado:** la documentación no describe un recorte automático en la API. Solo menciona que las interfaces de chat pueden gestionar la ventana descartando lo más antiguo, y eso no consta para la API.

```mermaid
flowchart TD
    A[Petición] --> B{¿La entrada sola supera la ventana?}
    B -- Sí --> E1[Error 400: prompt demasiado largo]
    B -- No --> C{¿Entrada + límite de salida supera la ventana?}
    C -- No --> G[Genera la respuesta]
    C -- Sí --> D{¿Modelo reciente?}
    D -- Sí --> H[Acepta y para al llegar al límite:<br/>model_context_window_exceeded]
    D -- No --> E2[Error de validación]
```

## Más contexto no es mejor contexto

La documentación dice que, al aumentar los tokens, **bajan la precisión y el recuerdo**, y lo llama *context rot*. Concluye que **curar qué entra importa tanto como cuánto cabe**. El glosario oficial no tiene entrada para este término.

El artículo de ingeniería da una explicación (es su tesis, no una definición de la documentación):

- El contexto es un **recurso finito con rendimientos decrecientes**: el modelo tiene un «presupuesto de atención» que cada token consume.
- En la arquitectura transformer, cada token se relaciona con todos los demás, lo que hace crecer mucho las relaciones.
- Los modelos han visto más secuencias cortas que largas durante el entrenamiento.
- Es un **gradiente, no un precipicio**: con contextos largos siguen siendo capaces, pero con menos precisión al recuperar datos y razonar a largo alcance.

## Gestionar el contexto

El artículo define **context engineering (ingeniería de contexto)** como el conjunto de estrategias para curar y mantener el **conjunto óptimo de tokens** durante la inferencia, incluido todo lo que llega al modelo además del prompt: instrucciones de sistema, herramientas, servidores MCP, datos externos y el historial. Lo presenta como la evolución de *prompt engineering*: este se centra en escribir las instrucciones (sobre todo el prompt de sistema), y aquél trata **todo el estado del contexto** y es iterativo, porque se decide qué enviar cada vez.

Los principios que propone: buscar el conjunto **más pequeño de tokens de alta señal**, dar al prompt de sistema la «altura» justa (ni frágil ni vago), herramientas con poco solapamiento y salidas económicas en tokens, ejemplos canónicos y diversos en lugar de listas de reglas, y empezar por lo más simple que funcione.

Las técnicas, con el nombre que usa la fuente:

| Técnica | Qué hace | Origen |
|---|---|---|
| **Compaction (compactación)** | Resume los turnos antiguos en un resumen que escribe el servidor, para que la conversación siga más allá del límite sin código propio de resumen. | Documentación |
| **Context editing** | **Borra** contenido en lugar de resumirlo: resultados de herramientas antiguos (se sustituyen por un marcador) y bloques de razonamiento. Se aplica en el servidor antes de que el prompt llegue al modelo, y el cliente conserva el historial completo. | Documentación |
| **Prompt caching** | Reutiliza el prefijo ya procesado (herramientas, instrucciones y mensajes hasta un punto de corte), que debe coincidir exactamente. Ahorra tiempo y coste, pero **no cambia lo que ocupa** en la ventana ni la salida. | Documentación |
| **Memory tool** | El modelo pide operaciones sobre ficheros de memoria, que **la aplicación ejecuta** sobre el almacenamiento que controle. La memoria persiste entre sesiones y se lee bajo demanda. Combina con la compactación: ésta mantiene pequeño el contexto activo y la memoria conserva lo que debe sobrevivir al resumen. | Documentación |
| **Subagentes** | Cada subagente trabaja con una ventana limpia en una tarea concreta y devuelve al agente principal un resumen condensado. | Solo el artículo |
| **Recuperación just-in-time** | En vez de cargar todo, se guardan identificadores ligeros (rutas, consultas, enlaces) y los datos se cargan al ejecutar con herramientas. El enfoque híbrido carga `CLAUDE.md` al inicio y busca el resto bajo demanda. Es más lento y exige buena guía de herramientas. | Artículo (la memory tool aplica la idea) |
| **Notas externas** | El agente guarda notas fuera de la ventana (una lista de tareas, un fichero de notas) y las reinyecta más tarde. La memory tool es su implementación en la API. | Solo el artículo |

> **Dato que caduca:** la compactación y el context editing están en **beta** en las páginas consultadas, y la memory tool figura como **estable**, mientras que el artículo (de septiembre de 2025) la llamaba beta pública. El estado de cada función cambia: hay que comprobarlo en la documentación antes de usarlas.

Si necesitas recuperar una cita, una línea de código o un resultado exacto tras compactar, conserva la evidencia en un archivo y deja su ruta en el resumen.

## Contexto, coste y latencia

- Cada token del contexto cuenta para la ventana. El prompt caching cambia **lo que se paga** por esos tokens, no si cuentan.
- Borrar resultados de herramientas con context editing **invalida el prefijo cacheado** y obliga a una nueva escritura de caché. Conservar el razonamiento mantiene la caché.
- El glosario indica que la latencia depende del tamaño del modelo, el hardware, la red y la complejidad del prompt y de la respuesta.

## Context awareness

> **Dato que caduca:** según la documentación, solo dos modelos concretos de una generación anterior tienen *context awareness*: la API les inserta el presupuesto total y avisos del consumo restante. El resto de modelos no recibe esas etiquetas, y para darles un presupuesto explícito la página remite a *task budgets*, en beta. La propia página indica que uno de esos dos modelos está retirado.

En general, **no se debe asumir que el modelo sabe cuánto contexto le queda.**

## Qué no consta

- **Cifras y nombres de modelos:** este documento no da los tamaños de ventana por modelo ni la lista de modelos con cada comportamiento. Se consultan en la documentación.
- **Lectura parcial:** de la página de *context editing* se leyó literalmente un tercio y el resto fue un resumen automático, y de la de *prompt caching* poco más de una cuarta parte. Por eso no se recogen datos finos de esas páginas (como el umbral por defecto del borrado o los campos de uso de la caché), que **hay que verificar** antes de apoyarse en ellos.
- **Compactación:** solo se leyó la página de resumen, así que no consta el detalle de sus modalidades ni de sus cabeceras.
- **Glosario:** no tiene entradas para *context rot*, *context engineering* ni *context*.
- **Subagentes, recuperación just-in-time y notas externas:** solo constan en el artículo de ingeniería, no en las páginas de la documentación leídas. El artículo es una fuente de Anthropic, pero es un texto divulgativo fechado, no referencia de producto.
- **Fecha de las páginas:** las de la documentación no indican fecha ni versión.

## Relacionado

- [Tokens y tokenización](tokens.md) — la unidad en la que se mide la ventana y lo que cuesta.
- [Qué es un modelo de IA](modelo-de-ia.md) — el modelo cuya memoria de trabajo es el contexto.
- [Prompting](prompting.md) — cómo formular el prompt, la parte del contexto que escribe la persona.
- [Diagrama: delegación a un subagente](../diagramas/delegacion-a-subagente.md) — cómo se aísla el contexto de una tarea.
- [Glosario](../GLOSARIO.md#c) — definiciones breves de *Context*, *Context window*, *Context engineering* y *Compaction*.
- [Memoria](../componentes/memoria/README.md) — instrucciones y contexto persistentes entre sesiones, que se apoyan en estas técnicas.
- [Subagentes](../componentes/subagentes/README.md) — aislar el contexto de una tarea en una ventana propia.
- [Harness](../componentes/harness/README.md) — lo que decide qué entra en el contexto del modelo.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Fundamentos](README.md)
