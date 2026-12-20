---
titulo: Límites y alucinaciones
fecha-verificacion: 2026-12-01
fuente: https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations · https://platform.claude.com/docs/en/about-claude/glossary · https://platform.claude.com/docs/en/about-claude/models/overview · https://platform.claude.com/docs/en/build-with-claude/citations · https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool · curso de Claude Academy «AI capabilities and limitations» (https://academy.claude.com/es/courses/ai-capabilities-and-limitations, lecciones next-token-prediction, knowledge, working-memory y when-properties-collide)
version: documentación de Claude Platform y curso de Claude Academy consultados el 2026-12-01; las páginas no indican fecha ni versión
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Límites y alucinaciones

# Límites y alucinaciones

> **Contrastado con fuentes oficiales de Anthropic**, con palabras propias, y con una distinción importante: la **documentación técnica** de Claude Platform dice poco sobre *por qué* alucina un modelo, y esa explicación procede sobre todo del **curso de Claude Academy**. Cada afirmación indica su origen. Lo que depende del modelo, del producto o de la versión **caduca** y va marcado. La página de citas solo se leyó en parte (ver [Qué no consta](#qué-no-consta)).

## En una frase

Una **hallucination (alucinación)** es un texto que el modelo genera con apariencia fiable pero que es incorrecto en los hechos o incoherente con el contexto que se le dio. Es una consecuencia de cómo funciona el modelo, no un fallo ocasional que se pueda eliminar del todo.

## Qué es una alucinación

La guía oficial de reducción de alucinaciones la define como la generación de texto **factualmente incorrecto o incoherente con el contexto dado**. Es la única definición oficial que consta: **el glosario de la documentación no tiene entrada** para este término.

## Por qué ocurre

> **Origen: curso de Claude Academy, no documentación técnica.** La documentación de Claude Platform no da causas. Lo siguiente es lo que explica el curso, resumido con palabras propias.

El curso lo explica con cuatro propiedades de un modelo de lenguaje. Dos de ellas están detrás de la mayoría de las alucinaciones:

- **Predicción del siguiente token.** El modelo genera texto pieza a pieza, como un autocompletado muy sofisticado. Eso da fluidez, y la misma mecánica da fabricación: ante la pregunta de si algo «es verdad» o solo «suena verdad», el mecanismo no distingue. El curso señala que la fabricación se concentra en la **especificidad**: nombres, fechas, cifras, citas textuales y direcciones web. Cuanto más concreta es una afirmación, más pide verificarse.
- **Conocimiento.** Lo que el modelo sabe sale de sus datos de entrenamiento: está **congelado en una fecha de corte** y su cobertura es desigual. Eso produce fallos por información obsoleta, sesgos heredados y lo que el curso llama «amnesia de fuentes» (el modelo no sabe atribuir de dónde procede lo que sabe).

El curso añade que **la mayoría de los fallos reales combinan dos propiedades**: por ejemplo, los detalles inventados suelen ser predicción del siguiente token más un conocimiento incompleto.

> **Interpretación.** Unir «predicción de texto» y «conocimiento incompleto» como causa de las alucinaciones es una lectura que cruza el glosario oficial (el preentrenamiento consiste en predecir lo siguiente) con el curso. Ninguna de las dos fuentes lo formula exactamente así.

## Otros límites de un modelo

| Límite | Qué dicen las fuentes | Origen |
|---|---|---|
| **Fecha de corte** | El modelo no conoce lo posterior a sus datos de entrenamiento, salvo que se le den herramientas. La documentación distingue la fecha hasta la que su conocimiento es más extenso y fiable de la de sus datos de entrenamiento, y publica ambas por modelo. | Documentación y curso |
| **Memoria de trabajo** | La ventana de contexto es un espacio de tamaño fijo, distinto de los datos de entrenamiento. El modelo no aprende de las correcciones de una conversación y una sesión nueva no recuerda la anterior. Ver [Contexto y ventana de contexto](contexto.md). | Documentación y curso |
| **Atención desigual** | En documentos largos, lo que queda enterrado en medio puede perderse. | Curso |
| **No determinismo** | Incluso con temperatura cero no es totalmente determinista: la misma entrada puede dar salidas distintas. | Documentación |
| **Información actual** | Con herramientas (búsqueda web, recuperación de documentos) puede acceder a datos posteriores al entrenamiento. La búsqueda web da contenido en tiempo real con citas, y el propio modelo decide cuándo buscar. | Documentación |
| **Sesgos y complacencia** | Puede heredar sesgos de los datos y aceptar premisas falsas con complacencia. | Curso (y el glosario menciona sesgos del ajuste fino) |
| **Errores de cálculo** | El curso cita las «matemáticas erróneas con confianza» como patrón de fallo. | Curso; no consta explicación en la documentación |
| **Instrucciones** | Las instrucciones cortas, concretas y verificables se siguen mejor que las abstractas o que las cadenas de razonamiento largas. | Descripción del curso |

> **Dato que caduca (2026-12-01):** las fechas de corte y los modelos concretos cambian. En las páginas consultadas, para los modelos actuales ambas fechas figuran en junio de 2026. No se enumeran aquí.

## Cómo reducirlas

La guía oficial ofrece técnicas, y **advierte que reducen las alucinaciones, pero no las eliminan del todo**:

| Técnica | Qué hace |
|---|---|
| **Allow Claude to say «I don't know»** | Dar permiso explícito para admitir incertidumbre, lo que puede reducir mucho la información falsa. |
| **Use direct quotes** | Con documentos largos, pedir primero extractos literales y después la tarea. La guía lo plantea para documentos de más de unos 20 000 tokens (cifra de la fuente). |
| **Verify with citations** | Exigir una cita de apoyo para cada afirmación y retirar la que no la tenga. |
| **Chain-of-thought verification** | Revisar el razonamiento del modelo cuando la respuesta parece errónea. |
| **Best-of-N** | Ejecutar el mismo prompt varias veces y comparar: las diferencias pueden delatar una alucinación. |
| **Iterative refinement** | Usar la respuesta como entrada para pedir una verificación o ampliación. |
| **External knowledge restriction** | Instruir al modelo para que use solo los documentos aportados y no su conocimiento general. |

Lo que consta de las **citas** como herramienta: permiten verificar de dónde sale cada afirmación. El detalle de esa página solo se leyó en parte.

La **retrieval-augmented generation (RAG)** (ver *RAG* en el glosario) recupera información de una base de conocimiento antes de generar, para anclar la respuesta en evidencia, y el glosario oficial advierte que su eficacia **depende de la calidad de esa base y de lo que se recupere**.

## ¿Sonar seguro implica acertar?

No. La documentación consultada no dice cuánto se puede fiar el modelo de lo que afirma sobre sí mismo. Lo que sí consta es que la honestidad (reconocer límites e incertidumbre) es un **objetivo** del marco de entrenamiento (*HHH*), no una garantía medida. El curso añade que el entrenamiento deja una calibración de confianza poco precisa: una cita inventada puede salir con el mismo tono seguro que un dato correcto, y el tono es igual de firme en temas comunes y de nicho. Que sonar seguro no implique acertar es, por tanto, una lectura del curso, y la documentación técnica no lo formula con esas palabras.

## Cuándo hay más riesgo y qué hacer

Las fuentes coinciden en dos criterios:

- **Cuanto más específica es una afirmación**, más justifica verificarla de forma independiente.
- **Cuanto mayor es el impacto de una decisión**, más necesaria es la verificación humana: la guía oficial recomienda validar la información crítica.

```mermaid
flowchart TD
    R[Respuesta del modelo] --> E{¿Incluye datos específicos?<br/>nombres, fechas, cifras, citas, URLs}
    E -- Sí --> V[Verificar de forma independiente]
    E -- No --> A{¿Es reciente, rara o de nicho?}
    V --> A
    A -- Sí --> H[Aportar la fuente: búsqueda, documentos o RAG]
    A -- No --> I{¿Es una decisión de alto impacto?}
    H --> I
    I -- Sí --> P[Verificación humana]
    I -- No --> U[Usar con las cautelas normales]
```

> **Síntesis de este lab** a partir de la guía oficial y del curso. Las fuentes no la presentan como un árbol de decisión: los tres criterios constan, y el orden y el diagrama son una lectura nuestra.

## Qué no consta

- **Glosario:** no hay entrada para *hallucination*. La definición sale de la guía de reducción de alucinaciones.
- **Causas:** la documentación técnica no formula las causas. Las de este documento son del curso o interpretación nuestra.
- **Cálculo, recuento y autodescripción:** no consta en la documentación leída una explicación de los errores de cálculo ni de recuento, ni si lo que el modelo dice de sí mismo es fiable.
- **Citas:** de esa página se leyó literalmente algo menos de la mitad. El resto (PDF y documentos de contenido propio) solo llegó como resumen, y por eso no se recoge.
- **Curso:** de las 13 lecciones se leyeron cuatro, y solo su texto escrito (los resúmenes y las transcripciones no cargaron). No se leyeron la de dirigibilidad, los próximos pasos ni el cuestionario.
- **Fechas de corte exactas:** están en una página de transparencia de Anthropic que no se abrió.
- **Fecha de las páginas:** ninguna indica fecha ni versión.

## Relacionado

- [Qué es un modelo de IA](modelo-de-ia.md) — cómo se entrena un modelo, de dónde vienen sus límites, y el no determinismo.
- [Contexto y ventana de contexto](contexto.md) — la memoria de trabajo y por qué más contexto no es mejor contexto.
- [Prompting](prompting.md) — cómo pedir con claridad y dar permiso para decir «no sé».
- [Capacidades y limitaciones de la IA](../cursos/etapa1/ai-capabilities-and-limitations.md) — ficha del curso en el que se apoya la parte de causas.
- [Glosario](../GLOSARIO.md) — definiciones breves de *Hallucination*, *Grounding* y *RAG*.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Fundamentos](README.md)
