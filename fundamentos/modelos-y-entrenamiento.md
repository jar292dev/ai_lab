---
titulo: Ajuste fino, destilación y cuantización
fecha-verificacion: 2026-12-20
fuente: LLM/ y Fundamentos/ de ai_vault
version: n/a
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Ajuste fino, destilación y cuantización

# Ajuste fino, destilación y cuantización

Estas técnicas sirven para especializar un modelo, transferir parte de su comportamiento o reducir la memoria que necesita. La elección depende del objetivo y de qué capacidades debe conservar el resultado.

| Técnica | Qué cambia | Cuándo importa |
|---|---|---|
| Fine-tuning (ajuste fino) | Continúa el entrenamiento sobre datos más específicos, ajustando pesos o adaptadores. | Permite especializar comportamiento o formato. La calidad y cobertura de los ejemplos condicionan el resultado. |
| Distillation (destilación) | Entrena un modelo estudiante usando señales de un modelo profesor, como sus respuestas o probabilidades. | Permite transferir parte del comportamiento a un modelo más pequeño. Hay que medir qué capacidades conserva. |
| Quantization (cuantización) | Representa pesos u otros tensores con menor precisión. | Reduce la memoria necesaria. Los efectos sobre velocidad y calidad dependen del hardware, la tarea y la implementación. |

## Relacionado

- [Qué es un modelo de IA](modelo-de-ia.md) desarrolla el preentrenamiento, la inferencia y el razonamiento.
- [Embeddings y RAG](embeddings-y-rag.md) explica cómo aportar información actualizada durante la inferencia.
