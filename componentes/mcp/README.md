---
titulo: MCP
fecha-verificacion: 2026-12-20
fuente: Agentes/MCP.md (ai_vault)
version: n/a
---

[AI Lab](../../README.md) › [Componentes](../README.md) › MCP

# MCP

Cómo se conectan herramientas y datos externos al modelo mediante MCP.

## Qué es

*Model Context Protocol, MCP* (protocolo de contexto de modelo) estandariza cómo se conectan aplicaciones de IA con servidores que exponen herramientas, recursos o prompts. Consulta el [glosario](../../GLOSARIO.md) para la definición breve.

## Cuándo usarlo y cuándo no

Úsalo para integrar capacidades externas que pueden reutilizar varios clientes. Activa los servidores que aporten una capacidad concreta y considera qué datos quedan expuestos.

## Anatomía

La aplicación anfitriona coordina clientes MCP. Cada cliente mantiene la conexión con un servidor y usa las capacidades que ambos soportan.

## Ejemplos

[Ejemplo de MCP de OpenCode](../harness/ejemplos/opencode-mcp/README.md).

## Relacionado

- [Ejemplo de OpenCode con MCP](../harness/ejemplos/opencode-mcp/README.md) conserva ejemplos de declaraciones locales y remotas.
