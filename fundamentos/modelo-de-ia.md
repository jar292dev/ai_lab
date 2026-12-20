---
titulo: Qué es un modelo de IA
fecha-verificacion: 2026-12-01
fuente: https://platform.claude.com/docs/en/about-claude/glossary · https://platform.claude.com/docs/en/about-claude/models/overview · https://platform.claude.com/docs/en/intro · https://platform.claude.com/docs/en/build-with-claude/overview · https://platform.claude.com/docs/en/about-claude/model-deprecations
version: documentación de Claude Platform consultada el 2026-12-01; las páginas no indican fecha ni versión
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Qué es un modelo de IA

# Qué es un modelo de IA

> **Contrastado en parte con la documentación oficial** de Claude Platform (las cinco páginas de `fuente`), con palabras propias. Cada apartado indica qué sostiene la documentación y qué es explicación de concepto general que **no consta** en ella. Lo que depende del modelo o de la versión puede caducar y va marcado. Las páginas no llevan fecha de publicación: la única fecha fiable es la de consulta.

## En una frase

Un **model (modelo)** de IA es un programa que no está escrito a mano regla a regla, sino que se ha **ajustado con datos** para producir una salida (un texto, una clasificación, una imagen) a partir de una entrada.

## De qué está hecho

Un modelo tiene dos partes:

- **Arquitectura:** la estructura de cálculo, es decir, cómo se conectan las operaciones. En los modelos actuales suele ser una **neural network (red neuronal)** de muchas capas.
- **Parámetros, o pesos:** los números que ocupan esa estructura. Son lo que el entrenamiento ajusta y lo que realmente «sabe» el modelo. Un modelo guardado es, en esencia, esa lista de números más la descripción de la arquitectura.

> **No consta en la documentación consultada.** Esta descripción (arquitectura más pesos) es concepto general de aprendizaje automático. La documentación de Claude define el modelo de lenguaje por sus parámetros y su entrenamiento, pero no entra en este desglose.

## Cómo se obtiene: el entrenamiento

El modelo parte de unos pesos sin significado y se ajusta con datos hasta que sus salidas se parecen a las deseadas. Según la documentación, en un modelo como Claude el proceso tiene estas fases:

1. **Pretraining (preentrenamiento):** entrenamiento inicial sobre un corpus enorme de texto sin etiquetar. El modelo base aprende a predecir qué viene a continuación. Un modelo solo preentrenado **no es bueno de forma natural** para responder preguntas ni seguir instrucciones.
2. **Fine-tuning (ajuste fino):** seguir entrenando el modelo con datos adicionales para que adopte los patrones de ese conjunto. La documentación aclara que Claude **«no es un modelo de lenguaje en bruto»**: llega ya ajustado para ser un asistente.
3. **Reinforcement learning from human feedback, RLHF (aprendizaje por refuerzo con retroalimentación humana):** personas ordenan textos alternativos y el aprendizaje por refuerzo favorece los que valoran mejor, para que el comportamiento se acerque a las preferencias humanas. La documentación dice que Claude se entrena con RLHF.

La documentación menciona además *HHH* (útil, honesto e inofensivo) como marco de investigación que orienta el entrenamiento, pero no como una técnica distinta. **No nombra otras técnicas** en las páginas consultadas.

El entrenamiento es caro y ocurre **antes** de que nadie use el modelo.

## Cómo se usa: la inferencia

Usar un modelo ya entrenado se llama **inference (inferencia)**: se le da una entrada y genera una salida. En ese momento, como concepto general, **los pesos no cambian**, y lo que varía entre una llamada y otra es solo lo que recibe como entrada, es decir, su [contexto](../GLOSARIO.md#c).

> **No consta de forma explícita en la documentación consultada.** Ninguna página afirma que los pesos no cambian al usar el modelo, que el modelo no aprende de las conversaciones ni que la API no guarde estado. Lo que sí indica, y es coherente con ello, es que cada identificador de modelo es una **instantánea fija** y que la memoria entre conversaciones la aportan las aplicaciones mediante herramientas, no el modelo. El glosario tampoco define «inferencia» como entrada propia.

```mermaid
flowchart LR
    D[Datos] --> P[Preentrenamiento] --> F[Ajuste fino] --> R[RLHF] --> M[Modelo: arquitectura + pesos]
    I[Entrada / contexto] --> M
    M --> S[Salida]
```

## Tipos de modelo

No hay una única clasificación. Dos ejes útiles:

- **Según lo que hacen con la entrada:** unos **predicen o clasifican** (¿es spam?, ¿qué probabilidad hay de…?) y otros **generan** contenido nuevo (texto, imagen, código).
- **Según los datos que manejan:** solo texto, solo imagen, o varias modalidades a la vez.

Un **large language model, LLM (modelo de lenguaje grande)** es, según la documentación, un modelo de lenguaje con muchísimos parámetros, entrenado con grandes cantidades de texto, capaz de generar texto, responder preguntas y resumir. Claude es una familia de modelos de este tipo. Trabaja con [tokens](tokens.md), no con palabras: trozos de texto en los que se divide la entrada.

### Qué admite un modelo de Claude

> **Dato que caduca (2026-12-01):** según la documentación, todos los modelos actuales admiten **texto e imagen como entrada** (y la plataforma describe también la lectura de PDF), y producen **texto** como salida. En las páginas consultadas no consta generación de imágenes, audio ni vídeo.

## Familias, niveles y versiones

Claude no es un único modelo, sino una **familia**. La documentación la presenta en **niveles** que equilibran inteligencia, velocidad y coste: uno para el razonamiento más exigente y el trabajo agéntico largo, otros intermedios y uno rápido para mucho volumen y baja latencia. Velocidad y coste se describen de forma comparativa, sin cifras.

Sobre cómo se nombran y se mantienen:

- **Identificador fijo:** la documentación afirma que cada identificador de modelo es una **instantánea fija** (*pinned snapshot*). Un alias, cuando existe, es un puntero cómodo que apunta a un identificador concreto.
- **Ciclo de vida:** un modelo pasa por **activo**, **legado**, **obsoleto** y **retirado**. Un modelo retirado deja de responder en la API, y la documentación indica un aviso de al menos 60 días para los modelos publicados. Un modelo obsoleto es probablemente menos fiable que uno activo.

> **Dato que caduca:** qué modelos concretos están en cada nivel y en cada fase del ciclo cambia con frecuencia. Por eso este documento no los enumera: se consultan en la página de modelos de la documentación.

El ciclo de vida de un modelo, según la documentación:

```mermaid
stateDiagram-v2
    [*] --> Activo
    Activo --> Legado
    Legado --> Obsoleto
    Obsoleto --> Retirado
    Retirado --> [*]
```

## Razonamiento y esfuerzo

Muchos modelos actuales pueden **razonar** antes de responder. La documentación llama *thinking* al mecanismo por el que el modelo trabaja el problema en bloques de pensamiento previos a la respuesta, y distingue un modo **adaptativo** (el modelo decide si piensa y cuánto) de un modo manual con presupuesto de tokens. **Effort (esfuerzo)** es el ajuste, con ese nombre oficial, que controla cuántos tokens gasta el modelo en una respuesta, y por tanto cuánta minuciosidad ofrece frente a eficiencia.

> **Dato que caduca:** qué modos admite cada modelo varía. La documentación indica que el modo manual con presupuesto está en desuso en algunos modelos y no se acepta en los posteriores, y que en algunos el razonamiento adaptativo está siempre activo.

## El no determinismo

La documentación afirma que, **incluso con temperatura cero**, los resultados no son totalmente deterministas y una misma entrada puede dar salidas distintas en llamadas distintas. La generación elige entre opciones probables, y la **temperature (temperatura)** regula cuánta aleatoriedad se permite: valores altos dan salidas más variadas, y bajos, más conservadoras.

> **Dato que caduca (2026-12-01):** la página de desuso indica que los parámetros de muestreo (`temperature`, `top_p`, `top_k`) se retiran en una versión reciente de la API y, para los modelos más nuevos, ya devuelven error si se usa un valor distinto del predeterminado. La recomendación oficial es omitirlos y guiar el comportamiento con el prompt. Antes de basarse en ellos, hay que comprobar el modelo y la versión de API concretos.

## Qué un modelo no es

- **No es una base de datos.** No guarda hechos en un sitio al que consultar: tiene pesos que codifican patrones. Por eso puede equivocarse con apariencia fiable (*hallucination*, alucinación). El glosario oficial no ofrece una advertencia directa sobre alucinaciones: solo menciona que una IA «honesta» no debería alucinar. La idea de que el modelo no «consulta» datos propios es concepto general.
- **No es un agente.** La documentación distingue acceso directo al modelo (la API de mensajes, con la que se construye el bucle del agente a mano) de un *agent harness* ya preparado que se ejecuta en infraestructura gestionada. Un agente es un modelo dentro de un [harness](../componentes/harness/README.md) con herramientas, permisos y un bucle que le deja actuar. El modelo solo produce salidas.
<!-- fuente: ../diagramas/modelo-harness-agente.md -->
```mermaid
flowchart LR
    subgraph Agente
        H[Harness<br/>instrucciones, herramientas, permisos y bucle]
        M[Modelo<br/>arquitectura + pesos]
        H -- contexto --> M
        M -- salida o petición de herramienta --> H
    end
    H -- acciones --> E[Entorno<br/>ficheros, comandos, servicios]
    E -- resultados --> H
```

- **No es determinista del todo** (ver arriba).
- **No lo sabe todo ni está al día.** Tiene un **corte de conocimiento**: la documentación distingue la fecha de corte de los datos de entrenamiento de la fecha hasta la que su conocimiento es más extenso y fiable, y ambas se publican por modelo (dato que caduca).
- **No es una persona ni «entiende» como una.** Se describe mejor por lo que hace (predecir la continuación más adecuada) y por dónde falla, que por analogías humanas. Esta idea es de concepto general y no consta como tal en la documentación consultada.

## Qué no consta

La documentación consultada **no da**:

- una afirmación explícita de que los pesos no cambian durante el uso ni de que la API no guarde estado;
- una definición de *inference*, *hallucination*, `top_p` ni `top_k` en el glosario (los dos últimos solo se nombran en la página de desuso);
- técnicas de alineamiento distintas de RLHF y del marco HHH;
- la fecha de publicación o la versión de las propias páginas.

Tampoco se leyeron las páginas enlazadas sobre identificadores y versiones, sobre cómo elegir modelo, sobre *thinking* y *effort* en detalle ni sobre la herramienta de memoria.

## Relacionado

- [Ajuste fino, destilación y cuantización](modelos-y-entrenamiento.md) compara técnicas de adaptación y sus efectos.
- [Tokens y tokenización](tokens.md) — la unidad en la que el modelo lee y escribe texto, con cómo se cuenta y qué se factura.
- [Límites y alucinaciones](limites-y-alucinaciones.md) — dónde falla un modelo y cómo reducir los errores.
- [Prompting](prompting.md) — cómo se le pide algo a un modelo y por qué su respuesta depende de ello.
- [Contexto y ventana de contexto](contexto.md) — la memoria de trabajo del modelo durante la inferencia.
- [Diagrama: modelo, harness y agente](../diagramas/modelo-harness-agente.md) — el modelo dentro de un harness, reutilizable en otras notas.
- [Glosario](../GLOSARIO.md#m) — la definición breve de *Model (modelo)* y de los términos de este documento.
- [Evolución del uso de IA para desarrolladores](../evolucion/uso-de-ia-para-desarrolladores.md) — cómo se ha pasado de usar un modelo en un chat a rodearlo de un harness y agentes.
- [Capacidades y limitaciones de la IA](../cursos/etapa1/ai-capabilities-and-limitations.md) — ficha del curso que profundiza en qué hacen bien y mal los modelos de lenguaje.
- [Harness](../componentes/harness/README.md) — lo que rodea a un modelo para convertirlo en agente.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Fundamentos](README.md)
