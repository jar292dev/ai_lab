---
titulo: Claude Code 101
fecha-verificacion: 2026-11-30
fuente: https://academy.claude.com/es/courses/claude-code-101/what-is-claude-code
version: curso de 12 lecciones consultado el 2026-11-30; las páginas no muestran fecha de publicación (pie «© 2026 Anthropic PBC»)
---

[AI Lab](../../README.md) › [Cursos](../README.md) › Claude Code 101

# Claude Code 101

> Resumen con palabras propias. No copiar texto del curso.

## En una frase

Introducción práctica a Claude Code, el agente de programación de Anthropic: qué es, cómo trabaja, cómo instalarlo y usarlo en el día a día, y cómo personalizarlo con `CLAUDE.md`, subagentes, skills, MCP y hooks.

## Datos del curso

- **Plataforma:** Claude Academy, en español. 12 lecciones, más un cuestionario y una insignia de finalización.
- **Duración:** unos 78 minutos de lecciones (3 más el cuestionario). Los tiempos de las lecciones 1 a 6 se han interpretado a partir de un texto que pega el número de lección y los minutos, y los de la 7 a la 12 se confirman con la cabecera «Lección N de 12».
- **Público, requisitos previos y objetivos de aprendizaje:** la página no los declara.
- **Lo que no se pudo leer:** el vídeo ni la transcripción de ninguna lección, el contenido de las capturas de pantalla (solo sus pies de foto), las preguntas del cuestionario y lo que exige la insignia.

## Módulos

| Grupo | Lección | Min | Idea principal |
|---|---|---|---|
| Introducción | 1. ¿Qué es Claude Code? | 5 | Agente de código con acceso directo a ficheros, terminal y código |
| Introducción | 2. Cómo funciona Claude Code | 5 | El bucle agéntico, el contexto y los modos de permisos |
| Tu primer prompt | 3. Instalación de Claude Code | 6 | Dónde y cómo instalarlo, y qué superficie usar |
| Tu primer prompt | 4. Tu primer prompt | 6 | Alternar modos de permisos y probar el modo plan |
| Flujos de trabajo diarios | 5. Explorar → planificar → codificar → confirmar | 8 | Un flujo en cuatro fases para cambios no triviales |
| Flujos de trabajo diarios | 6. Gestión del contexto | 7 | Cuidar la ventana de contexto con `/compact`, `/clear` y `/context` |
| Flujos de trabajo diarios | 7. Revisión de código | 10 | Revisar el diff y pedir una revisión desde contexto limpio |
| Personalizando Claude Code | 8. El archivo CLAUDE.md | 10 | Memoria persistente que Claude lee al empezar |
| Personalizando Claude Code | 9. Subagentes | 6 | Delegar en asistentes con su propio contexto |
| Personalizando Claude Code | 10. Skills | 3 | Conocimiento que se carga solo cuando hace falta |
| Personalizando Claude Code | 11. MCP | 6 | Conectar herramientas y datos externos |
| Personalizando Claude Code | 12. Hooks | 6 | Automatismos deterministas en el ciclo de trabajo |

## Resumen por lección

### 1. ¿Qué es Claude Code?
Se presenta como herramienta de codificación agéntica: entiende el código, edita ficheros, ejecuta comandos y se conecta a herramientas de desarrollo, desde la terminal, VS Code, la aplicación de escritorio, la web y los IDE de JetBrains. Su diferencia con un chat es que trabaja sobre tu proyecto sin copiar y pegar. Introduce el agente como un modelo en bucle con acceso a herramientas, y tres ideas para usarlo bien: la ventana de contexto como memoria de trabajo, los modos de permisos y que puede equivocarse, por lo que hay que supervisarlo.

### 2. Cómo funciona Claude Code
Explica el **bucle agéntico**: recibe una petición, reúne contexto, actúa, verifica y repite hasta terminar. Cubre la ventana de contexto y su compactación automática, las herramientas con las que decide cuándo actuar y los cuatro modos de permisos: manual, aceptar ediciones, modo plan y modo automático. Advierte de los riesgos de saltarse los permisos.

Diagrama: [bucle del agente](../../diagramas/bucle-del-agente.md).

### 3. Instalación de Claude Code
Repasa los requisitos y las vías de instalación (terminal, extensiones de IDE, aplicación de escritorio y web), y aconseja cuál usar según el caso. Según la lección, necesita un plan de pago o acceso mediante un proveedor de nube; son datos que cambian, así que conviene comprobarlos en la documentación oficial antes de apoyarse en ellos.

### 4. Tu primer prompt
Muestra cómo alternar entre modos con una combinación de teclas y presenta el **modo plan**: Claude lee y analiza sin editar, hace preguntas y devuelve un plan. El ejemplo es añadir un interruptor de modo oscuro, y el ejercicio propone probar el modo plan en un proyecto que conozcas.

### 5. El flujo explorar → planificar → codificar → confirmar
Propone cuatro fases. Explorar y planificar se hacen en modo plan; para codificar hace falta definir criterios de éxito y apoyarse en pruebas; para confirmar, una revisión por un subagente revisor antes del commit. Aconseja guardar en `CLAUDE.md` las soluciones a problemas que se repiten.

```mermaid
flowchart LR
    E[Explorar<br/>modo plan] --> P[Planificar<br/>modo plan] --> C[Codificar<br/>criterios de éxito y pruebas] --> F[Confirmar]
```

### 6. Gestión del contexto
La ventana de contexto se llena y la compactación automática puede perder detalles. Tres comandos: `/compact` resume manteniendo el hilo, `/clear` empieza de cero y `/context` muestra el uso. Consejos: prompts específicos, desactivar los servidores MCP que no se usan y delegar en subagentes las tareas cuyo único valor es el resultado.

Diagrama: [acumulación del contexto](../../diagramas/acumulacion-del-contexto.md).

### 7. Revisión de código
Se revisa un cambio dos veces: primero lees el diff tú, y después pides una revisión desde un contexto limpio, sin el historial de la sesión que escribió el código.
- `/diff` muestra los cambios sin confirmar y requiere git (el curso no enseña git); `/rewind` deshace cambios, aunque no los hechos solo por comandos de shell, como instalar un paquete.
- Al leer, busca cambios no pedidos, pruebas debilitadas o borradas y dependencias nuevas.
- `/code-review` revisa sin editar, con niveles de esfuerzo `low` y `high`. Cada hallazgo se clasifica en arreglar ahora, preguntar por qué o dejarlo para después.
- Distingue `/code-review` de «Claude Code Review», un producto para equipos con repositorios de GitHub.

### 8. El archivo CLAUDE.md
Fichero Markdown en la raíz del proyecto que Claude lee al empezar cada sesión, como un guion de incorporación. Contiene el stack, los comandos y las convenciones. Hay un nivel de proyecto (compartido por control de versiones) y uno de usuario (solo para ti). Si no encuentra `CLAUDE.md` ni `CLAUDE.local.md`, la lección dice que lee `AGENTS.md`. Se pueden importar documentos con `@ruta`, pero cada importación se carga en cada sesión, así que hay que mantenerlo compacto. Recomienda empezar sin él, ver dónde corriges siempre al modelo y entonces ejecutar `/init`.

### 9. Subagentes
Claude puede delegar en subagentes que trabajan en paralelo, cada uno con su ventana de contexto aislada, y devuelven solo un resumen. Se definen en ficheros Markdown con frontmatter YAML, en `.claude/agents/` (proyecto) o `~/.claude/agents/` (todos los proyectos). La descripción dice cuándo se invoca. Se pueden personalizar con memoria persistente y precargando skills, que cargan su contenido completo en el contexto del subagente. Si la carpeta no existía al iniciar la sesión, hay que reiniciar Claude Code.

<!-- fuente: ../../diagramas/delegacion-a-subagente.md -->
```mermaid
sequenceDiagram
    participant P as Agente principal
    participant S as Subagente (ventana propia)
    P->>S: Tarea concreta
    Note over S: Trabaja con contexto limpio y sus propias herramientas
    S-->>P: Resumen condensado
    Note over P: Solo el resumen entra en su contexto
```

### 10. Skills
Una skill es un fichero `SKILL.md` que enseña a Claude a hacer algo una vez, y que se aplica sola cuando es relevante según su descripción. A diferencia de `CLAUDE.md`, no se carga siempre: al inicio solo entran el nombre y la descripción. Puede ser personal o de proyecto. Los comandos personalizados se han fusionado en las skills, y una opción del frontmatter (`disable-model-invocation: true`) impide que Claude las lance por su cuenta. Regla práctica: si explicas lo mismo repetidamente, es candidata a skill.

### 11. MCP
Estándar abierto para conectar Claude Code con herramientas y fuentes de datos externas; Claude decide cuándo usarlas. Se añaden con `claude mcp add`, hay servidores remotos (HTTP) y locales (stdio), y `/mcp` muestra su estado. Tienen tres alcances: local, usuario y proyecto (fichero `.mcp.json` en control de versiones). El coste de contexto es la advertencia clave: los nombres de herramientas ocupan contexto aunque no se usen, así que conviene deshabilitar los servidores que no se necesitan, y una CLI como `gh` puede ser más eficiente.

### 12. Hooks
Comandos que se ejecutan en puntos del ciclo de vida de Claude Code y que son **deterministas**: siempre se ejecutan, a diferencia de una instrucción en `CLAUDE.md`, que Claude puede no seguir. Se configuran en `settings.json` con un evento, un filtro opcional y un comando (eventos citados: `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop` y `Notification`). Un hook `PreToolUse` puede bloquear una acción: código de salida 0 continúa, 2 bloquea y envía el mensaje a Claude. Sirven para lo que el equipo necesita garantizar, no para lo que solo se sugiere. `/hooks` lista los configurados.

## Qué cubre en el lab

- [Claude Code (producto)](../../herramientas/anthropic/claude-code/README.md) — dónde se desarrollará la instalación, la CLI y los permisos (lecciones 1 a 6).
- [Memoria y contexto](../../componentes/memoria/README.md) — `CLAUDE.md` y la gestión del contexto (lecciones 6 y 8).
- [Subagentes](../../componentes/subagentes/README.md) — lección 9.
- [Skills](../../componentes/skills/README.md) — lección 10.
- [MCP](../../componentes/mcp/README.md) — lección 11.
- [Hooks](../../componentes/hooks/README.md) — lección 12.
- [Permisos](../../componentes/permisos/README.md) — los modos de permisos (lecciones 1, 2 y 4).
- [Uso de IA para desarrolladores](../../evolucion/uso-de-ia-para-desarrolladores.md) — el bucle agéntico y los agentes de terminal (etapa 6).
- [Glosario](../../GLOSARIO.md) — definiciones de los términos que aparecen aquí.

## Qué he aplicado

_Todavía nada._ Candidato natural: un experimento que mida si una skill propia mejora el resultado con y sin ella.

## Observaciones sobre el glosario

- La lección 10 dice que los comandos personalizados se han fusionado en las skills. La entrada *Slash command (comando con barra)* del glosario los trata como un atajo independiente y conviene revisarla.
- La lección 8 sitúa `AGENTS.md` como alternativa a `CLAUDE.md` cuando este no existe: dato a contrastar con la documentación oficial antes de usarlo.

<!-- retroenlaces:inicio -->
<!-- retroenlaces:fin -->

[← Volver a cursos](../README.md)
