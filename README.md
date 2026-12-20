# AI Lab

Laboratorio de aprendizaje sobre inteligencia artificial y herramientas agénticas. Reúne fundamentos, apuntes de formación de Anthropic, configuraciones de ejemplo y experimentos con herramientas como OpenCode.

> Son apuntes personales, no material oficial de Anthropic. Los datos sobre IA caducan: cada documento indica su `fecha-verificacion`.

## Primer recorrido práctico con OpenCode

1. Lee [qué es un harness](componentes/harness/README.md#qué-es) para reconocer qué aportan las instrucciones y los controles de ejecución.
2. Prueba el [harness base de OpenCode](componentes/harness/ejemplos/opencode-base/README.md) en un proyecto aparte. Adapta las instrucciones y pídele al agente que identifique el comando de pruebas a partir de ellas.
3. Ejecuta las [pruebas locales del bucle agéntico](experimentos/opencode/001-harness-bucle-agentico/README.md#pruebas-locales). Verás cómo el flujo reintenta una fase cuando falla una comprobación y cómo termina al agotar las rondas.

## Mapa

| Carpeta | Contenido |
|---|---|
| [fundamentos/](fundamentos/) | Conceptos generales: LLMs, tokens, contexto, prompting, límites, seguridad |
| [evolucion/](evolucion/) | Cómo ha cambiado el uso de IA, de los chats y prompts al harness actual |
| [cursos/](cursos/) | Ruta de aprendizaje y fichas de cursos de Anthropic, con su estado de lectura |
| [herramientas/](herramientas/) | Los productos y su uso concreto: Claude API, Claude Code y Agent SDK |
| [componentes/](componentes/) | Agentes, subagentes, skills, hooks, comandos, MCP, memoria, permisos, plantillas y harness |
| [GLOSARIO.md](GLOSARIO.md) | Documento único con los términos por letra inicial y su definición |
| [experimentos/](experimentos/README.md) | Pruebas de herramientas agénticas y harness, organizadas por herramienta |
| [backups/](backups/README.md) | Copia y restauración local de configuraciones de herramientas agénticas |
| [diagramas/](diagramas/README.md) | Diagramas Mermaid reutilizables |

## Ruta de aprendizaje sugerida

1. [fundamentos/](fundamentos/) y [evolucion/](evolucion/) para el panorama.
2. [cursos/](cursos/) para la formación estructurada.
3. [herramientas/](herramientas/) para la práctica con los productos, empezando por [Claude API](herramientas/anthropic/claude-api/README.md) y [Claude Code](herramientas/anthropic/claude-code/README.md).
4. [componentes/](componentes/) para diseñar sistemas: empieza por la [guía de decisión](componentes/README.md#guía-de-decisión).
5. [experimentos/](experimentos/) para comprobar por tu cuenta lo aprendido.

## Convenciones

- Documentación en **español**, con los términos técnicos en inglés. Ejemplos de código en **TypeScript**.
- Las notas del lab llevan frontmatter con `titulo`, `fecha-verificacion`, `fuente` y `version`. Plantillas en [_meta/plantillas/](_meta/plantillas/).
- Los resúmenes de cursos están escritos con palabras propias y citan la fuente oficial.
- Los ejemplos de harness son copias saneadas y fechadas; no se activan dentro del repositorio. Instrucciones en cada ejemplo.
- Reglas completas para quien edita (persona o Claude) en [CLAUDE.md](CLAUDE.md).
