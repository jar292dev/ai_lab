---
titulo: Prompting
fecha-verificacion: 2026-12-01
fuente: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview · https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices · https://platform.claude.com/docs/en/about-claude/glossary
version: documentación de Claude Platform consultada el 2026-12-01; las páginas no indican fecha ni versión
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Prompting

# Prompting

> **Contrastado en parte con la documentación oficial** de Claude Platform (las tres páginas de `fuente`), con palabras propias. La página de buenas prácticas es larga y **solo se leyó literalmente algo menos de la mitad**; este documento se apoya en esa parte y deja fuera lo que solo se conoce por resúmenes automáticos (ver [Qué no consta](#qué-no-consta)). Casi todo lo que concierne a cómo responden los modelos **caduca**, y va marcado. Las páginas no llevan fecha de publicación.

## En una frase

El **prompting** es el trabajo de formular lo que se le pide a un modelo (instrucciones, contexto, ejemplos y la tarea) para que responda como se necesita.

## Qué es un prompt

Un **prompt** es el texto de entrada con el que se pide algo a un modelo. Parte de él puede ir como **system prompt (prompt de sistema)**: instrucciones iniciales que fijan el rol, el tono y las reglas antes de que empiece la conversación.

> **No consta en la documentación consultada.** El glosario oficial no define *prompt*, *system prompt* ni *prompt engineering*, ni *zero-shot* o *few-shot*. Las definiciones de este apartado son las del glosario del lab, no citas oficiales. Lo que sí consta es que la API tiene un parámetro propio para el sistema y que la documentación recomienda usarlo para dar un rol al modelo.

## Antes de escribir el prompt

La introducción oficial pide tener, **antes** de empezar a pulir un prompt:

1. **Criterios de éxito** definidos para el caso de uso.
2. **Una forma empírica de probarlos**, es decir, casos con los que medir.
3. **Un primer borrador** del prompt.

Sin eso, no se sabe si un cambio mejora algo. Además, **no todo fallo se resuelve con el prompt**: la documentación señala que la latencia y el coste a veces se mejoran más fácilmente cambiando de modelo, y menciona ajustes como el esfuerzo de razonamiento (*effort*) y el límite de tokens de salida. Antes de aplicar una técnica a otro modelo, se prueba con las propias evaluaciones.

```mermaid
flowchart TD
    C[Definir criterios de éxito] --> T[Preparar casos de prueba]
    T --> B[Redactar un borrador]
    B --> A[Aplicar técnicas de prompting]
    A --> M[Probar con los casos]
    M --> Q{¿Cumple los criterios?}
    Q -- No --> A
    Q -- Sí --> F[Prompt listo]
```

> **Ciclo sintetizado por este lab** a partir de la introducción oficial. El texto no lo presenta numerado como un ciclo: los tres requisitos previos y el contraste final con los criterios sí constan, y el bucle de iteración es una lectura nuestra.

## Técnicas

La introducción oficial dice que todas las técnicas viven en la página de buenas prácticas, que describe como la referencia viva. Las más importantes, con el nombre de la documentación:

| Técnica | Qué hace |
|---|---|
| **Be clear and direct** | Dar instrucciones explícitas y concretas. Prueba del colega: si alguien con poco contexto no entendería el prompt, el modelo tampoco. Pasos numerados si el orden importa. |
| **Add context** | Explicar **para qué** se pide algo. El modelo generaliza a partir del motivo. |
| **Use examples (few-shot / multishot)** | Incluir ejemplos relevantes y variados, dentro de etiquetas (`<example>`). La documentación recomienda unos tres a cinco. |
| **Structure with XML tags** | Delimitar las partes del prompt con etiquetas descriptivas y coherentes, y anidarlas si hay jerarquía. |
| **Give Claude a role** | Una frase de rol en el system prompt orienta el tono y el comportamiento. |
| **Long context prompting** | Con entradas largas, poner los datos arriba y la pregunta al final; envolver cada documento con etiquetas y pedir primero que cite los fragmentos relevantes. |
| **Control del formato** | Decir qué hacer en lugar de qué no hacer, y parecerse en estilo al formato que se quiere de salida. |
| **Tool usage** | Pedir acciones de forma explícita («cambia esta función» en vez de «¿podrías sugerir…?»), porque el modelo se toma lo pedido al pie de la letra. |

> **Dato que caduca:** la documentación dice, para la colocación en contexto largo, que poner la pregunta al final puede mejorar la respuesta hasta un 30 % **en sus propias pruebas**, y lo plantea para entradas largas, de unos veinte mil tokens en adelante. Es una cifra de la fuente, no un resultado general.

> **Dato que caduca:** el *prefill* (empezar la respuesta del modelo escribiendo su primera parte) deja de funcionar en los modelos recientes: la API rechaza un mensaje del asistente prellenado en el último turno. Las alternativas que da son las salidas estructuradas, instrucciones directas y herramientas con valores cerrados. En modelos anteriores sigue siendo válido.

## Cómo responden los modelos recientes

> **Dato que caduca:** esto depende de cada modelo y de cada versión, y la documentación lo describe por modelos concretos.

- Son más **concisos y directos**, y pueden omitir resúmenes tras usar herramientas; si se quieren, hay que pedirlos.
- Son **más literales**: «¿puedes sugerir…?» puede producir solo sugerencias.
- Son **más sensibles a las instrucciones del sistema**: un lenguaje agresivo («CRÍTICO», «DEBES») puede hacer que sobreactiven una herramienta. La documentación recomienda suavizarlo y explicar el motivo.
- La **longitud** y el estilo cambian entre versiones, y a veces bajar el esfuerzo no acorta la respuesta de forma fiable: hay que pedir la concisión explícitamente.

## Razonar: thinking frente a «piensa paso a paso»

La documentación recomienda hoy el **razonamiento adaptativo con esfuerzo** (el modelo decide si piensa y cuánto) frente al razonamiento manual con presupuesto de tokens, que cuenta como obsoleto y ya no se acepta en los modelos más nuevos. Dice que, en sus evaluaciones internas, el adaptativo rinde mejor. Se explica con más detalle en [Qué es un modelo de IA](modelo-de-ia.md#razonamiento-y-esfuerzo).

> **Solo por resumen, sin confirmar:** pedir en el prompt que el modelo piense paso a paso (*chain of thought* a mano) queda como recurso cuando el razonamiento está apagado. La documentación leída no usa ese nombre en la parte que se leyó literalmente, y los resúmenes no coinciden del todo sobre qué modelos tienen el razonamiento activo por defecto.

## Errores típicos

Los antipatrones que la parte leída señala:

- **Pedir algo vago** («crea un panel de analítica») en lugar de enumerar lo que debe tener.
- **Mayúsculas y prohibiciones sin motivo** («NUNCA…»): es preferible explicar por qué.
- **Dar solo negaciones** («no uses markdown»): mejor decir qué formato se quiere.
- **Pedir sugerencias cuando se quiere ejecución.**
- **Énfasis agresivo** que sobreactiva a los modelos recientes.

## El prompt entre otras palancas

El prompt es una palanca entre varias. Funcionan junto con él los **ejemplos** (que son el *few-shot*), el **system prompt**, las **herramientas** (con instrucciones claras de cuándo usarlas), el **contexto** que se aporta (qué entra y dónde se coloca, ver [Contexto y ventana de contexto](contexto.md)) y, sobre todo, las **evaluaciones** que dicen si algo mejoró. La documentación consultada **no usa el término «context engineering»** en estas páginas; el que sí lo hace es el artículo de ingeniería citado en el documento de contexto.

## Qué no consta

- **Páginas fusionadas:** las páginas de técnicas sueltas (claridad, ejemplos, XML, razonamiento, rol, encadenado, contexto largo) **ya no tienen contenido propio**: devuelven el mismo documento que la página de buenas prácticas. No se sabe si son redirecciones o una copia en caché.
- **Lectura parcial:** de la página de buenas prácticas se leyó literalmente alrededor de la mitad. Lo demás solo se conoce por resúmenes automáticos que no siempre coinciden, y por eso no se recoge aquí: el *chain of thought* manual, el encadenado de prompts, el trabajo agéntico de largo recorrido, los consejos por capacidades y la migración entre modelos.
- **Definiciones:** no constan las de prompt, system prompt, prompt engineering, zero-shot, few-shot, prompt template ni prompt injection.
- **Enlaces sin abrir:** la guía de pruebas, la generación de prompts con un metaprompt, la página de herramientas y las de razonamiento y esfuerzo.
- **Fecha:** ninguna de las páginas indica fecha o versión de documento.

## Relacionado

- [Contexto y ventana de contexto](contexto.md) — qué entra en el contexto del modelo, de lo que el prompt es solo una parte.
- [Qué es un modelo de IA](modelo-de-ia.md) — el razonamiento, el esfuerzo y el no determinismo que condicionan cómo responde un modelo a un prompt.
- [Límites y alucinaciones](limites-y-alucinaciones.md) — el permiso para decir «no sé» y otras técnicas contra las alucinaciones.
- [Introducción a las evaluaciones](../cursos/etapa2/introduction-to-evals.md) — ficha del curso sobre medir si un prompt cumple lo esperado.
- [Glosario](../GLOSARIO.md#p) — definiciones breves de *Prompt*, *System prompt* y *Prompt engineering*.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Fundamentos](README.md)
