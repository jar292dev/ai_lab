---
titulo: Tokens y tokenización
fecha-verificacion: 2026-12-01
fuente: https://platform.claude.com/docs/en/about-claude/glossary · https://platform.claude.com/docs/en/build-with-claude/token-counting · https://platform.claude.com/docs/en/about-claude/pricing · https://platform.claude.com/docs/en/build-with-claude/context-windows
version: documentación de Claude Platform consultada el 2026-12-01; las páginas no indican fecha ni versión
---

[AI Lab](../README.md) › [Fundamentos](README.md) › Tokens y tokenización

# Tokens y tokenización

> **Contrastado con la documentación oficial** de Claude Platform (las cuatro páginas de `fuente`), con palabras propias. Las páginas no llevan fecha de publicación, así que la única fecha fiable es la de consulta. Lo que depende del modelo o puede cambiar va marcado como dato que caduca, y lo que la documentación no dice se anota en [Qué no consta](#qué-no-consta).

## En una frase

Un **token** es la unidad en la que un modelo lee y escribe texto. Antes de procesarlo, el texto se parte en tokens y se convierte en números; la **tokenización** es ese proceso.

## Qué es un token

Según la documentación, es la unidad más pequeña que maneja un modelo de lenguaje, y puede corresponder a una palabra, a un trozo de palabra, a un carácter o a un byte. Cuánto texto cubre un token depende del modelo y del idioma, por lo que **no equivale a una palabra**.

Normalmente no se ve: el texto se codifica antes de entrar en el modelo y se descodifica al salir. Se vuelve relevante cuando hay que mirar exactamente qué recibe o produce el modelo, o cuando hay que contar.

## La tokenización

Es el método con el que se decide cómo se parte el texto. La documentación señala dos efectos de esa decisión:

- **Tokens más grandes** hacen el procesamiento más eficiente.
- **Tokens más pequeños** permiten manejar palabras raras o desconocidas sin tener que dejarlas fuera.

El método elegido afecta al rendimiento, al vocabulario del modelo y a cómo trata lo que no ha visto. Además, **cada modelo tiene su tokenizador**: el mismo texto puede dar un número distinto de tokens según el modelo.

```mermaid
flowchart LR
    T[Texto] --> K[Tokenizador]
    K --> N[Tokens]
    N --> M[Modelo]
    M --> O[Tokens de salida]
    O --> X[Descodificación]
    X --> R[Texto]
```

## Por qué importa

Los tokens son la medida de casi todo lo que limita o cuesta usar un modelo:

- **Ventana de contexto:** el límite de lo que cabe en una petición se mide en tokens. Cuenta todo lo que se envía (instrucciones, mensajes, definiciones de herramientas, imágenes, documentos) y también lo que el modelo genera, incluido el razonamiento. Se desarrolla en [Contexto y ventana de contexto](contexto.md).
- **Límite de salida:** se fija también en tokens, y el razonamiento del modelo cuenta dentro de él.
- **Coste y latencia:** lo que se factura y el tiempo de respuesta crecen con los tokens procesados.

## Qué se factura por tokens

Sin precios, que cambian y los publica el proveedor, los conceptos son estos:

- Los **tokens de entrada**: instrucciones, mensajes, resultados de herramientas, imágenes y documentos.
- Los **tokens de salida**, incluido el razonamiento del modelo, que se factura como salida.
- La **caché de prompts**: escribir en la caché cuesta más que la entrada normal, y leer de ella cuesta mucho menos. Es la idea de *prompt caching* del glosario.
- Las definiciones de herramientas y sus llamadas y resultados, que también son entrada.
- Hay modificadores (procesamiento por lotes, residencia de datos, modo rápido) que cambian la tarifa, y los tokens de sistema que añade el propio proveedor no se facturan.

## Cómo se cuentan

La API ofrece un endpoint para contar los tokens de una petición **sin ejecutarla**, que acepta la misma estructura que una petición normal (instrucciones, herramientas, imágenes, PDF). Conviene saber:

- **Es una estimación:** el recuento real puede diferir en una pequeña cantidad.
- **Depende del modelo:** cuenta con el tokenizador del modelo que se indique, y la documentación recomienda recontar con el modelo que se vaya a usar.
- **Es gratuito**, pero tiene límites de peticiones por minuto, independientes de los de generación.
- No cubre todo: no admite algunas herramientas de servidor ni imágenes o documentos por URL o por fichero (hay que enviarlos codificados).

## Equivalencia con texto

Existe una equivalencia aproximada, pero **caduca**:

> **Dato fechado (2026-12-01):** el glosario oficial da unos 3,5 caracteres en inglés por token para los modelos de la generación más reciente, cuyo tokenizador genera en torno a un 30 % más de tokens para el mismo texto que el de los modelos anteriores. Son cifras aproximadas y dependen del contenido.

No se debe reutilizar la cifra de un modelo para calcular coste o ajuste a la ventana en otro: hay que recontar con el modelo concreto.

## Qué no consta

La documentación consultada **no da**:

- la equivalencia en caracteres por token para los modelos anteriores, ni para el español u otros idiomas;
- una definición operativa de «palabra» frente a «token»;
- la fecha de publicación o la versión de las propias páginas.

## Relacionado

- [Qué es un modelo de IA](modelo-de-ia.md) — el concepto de modelo, que lee y produce tokens, no palabras.
- [Contexto y ventana de contexto](contexto.md) — qué entra en el contexto y qué pasa cuando se llena la ventana que se mide en tokens.
- [Glosario](../GLOSARIO.md#t) — definiciones breves de *Token* y *Tokenization*.
- [Capacidades y limitaciones de la IA](../cursos/etapa1/ai-capabilities-and-limitations.md) — ficha del curso que parte de la predicción del siguiente token.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a Fundamentos](README.md)
