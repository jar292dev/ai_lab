---
titulo: Embeddings y RAG
fecha-verificacion: 2026-12-20
fuente: LLM/Embedding.md y LLM/RAG.md de ai_vault
version: n/a
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Embeddings y RAG

# Embeddings y RAG

Un **embedding** representa una entrada como un vector que permite comparar similitud. La proximidad depende del modelo y de la métrica elegida. Una búsqueda semántica puede recuperar paráfrasis y pasar por alto identificadores que una búsqueda literal encontraría.

En *Retrieval-Augmented Generation, RAG* (generación aumentada por recuperación), el sistema busca información pertinente al recibir la pregunta y la añade al contexto disponible para el modelo.

1. Prepara el corpus, divide los documentos en fragmentos y conserva su procedencia.
2. Recupera candidatos mediante búsqueda semántica, literal o ambas. Reordénalos cuando haga falta para elegir qué contexto enviar.
3. Genera una respuesta con los fragmentos elegidos y comprueba que las afirmaciones importantes estén respaldadas por las fuentes.

La recuperación puede fallar por un corpus desactualizado, fragmentos que separan datos relacionados o resultados irrelevantes. Evalúa por separado si la búsqueda encontró la evidencia y si la respuesta la usó correctamente.

## Relacionado

- [Contexto y ventana de contexto](contexto.md) explica cuánto espacio hay para incorporar los fragmentos recuperados.
- [Límites y alucinaciones](limites-y-alucinaciones.md) explica cómo comprobar las afirmaciones de la respuesta.
- [Ajuste fino, destilación y cuantización](modelos-y-entrenamiento.md) compara técnicas para adaptar un modelo.
- [Building with the Claude API](../cursos/etapa2/building-with-the-claude-api.md#rag-y-búsqueda-agéntica) recoge prácticas de implementación de RAG.
