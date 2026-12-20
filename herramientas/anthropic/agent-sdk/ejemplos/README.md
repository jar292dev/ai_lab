---
titulo: Ejemplos del Agent SDK
fecha-verificacion: 2026-12-02
fuente: n/a
version: n/a
---

[AI Lab](../../../../README.md) › [Herramientas](../../../README.md) › [Anthropic](../../README.md) › [Agent SDK](../README.md) › Ejemplos

# Ejemplos del Agent SDK

Código y configuración para reproducir lo que explican las notas de [Agent SDK](../README.md).

## Índice

| Ejemplo | Qué demuestra |
|---|---|
| [orquestador-de-tareas/](orquestador-de-tareas/README.md) | Un orquestador en TypeScript que lleva tareas por las etapas de explorar, analizar, planificar, implementar y revisar, con sus agentes y su configuración como si fuesen un `~/.claude/` |

## Estructura de un ejemplo

```
<ejemplo>/
├── README.md             qué demuestra, cómo se instala y qué gasta
├── CLAUDE.ejemplo.md     instrucciones (globales o de proyecto)
├── dot-claude/           réplica de .claude/: settings.json, agents/, skills/...
└── <código>/             el proyecto TypeScript, autocontenido
```

## Reglas

- **No se activan dentro del lab.** Un `.claude/` o un `CLAUDE.md` anidado se cargaría al trabajar en esa carpeta, por eso se usan `dot-claude/` y `CLAUDE.ejemplo.md`. Se instalan en **otro** sitio, renombrando.
- **No ejecutes el código aquí.** Son material didáctico y su comando de verificación, sus agentes y sus permisos están pensados para otro repositorio.
- Un ejemplo que gaste tokens lo avisa en su README. Sin secretos: las credenciales salen de variables de entorno.

## Relacionado

- [Agent SDK](../README.md) — las notas que explican lo que muestran estos ejemplos.
- [Ejemplos de harness](../../../../componentes/harness/ejemplos/README.md) — la misma convención de `dot-claude/` para copias de configuración real.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver al Agent SDK](../README.md)
