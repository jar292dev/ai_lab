---
titulo: SDD y TDD con agentes
fecha-verificacion: 2026-12-20
fuente: Harness/Spec-Driven Development.md, Test-Driven Development.md y Organic Driven Development.md de ai_vault
version: n/a
---

[AI Lab](../../README.md) › [Harness](README.md) › SDD y TDD con agentes

# SDD y TDD con agentes

En *Spec-driven development, SDD* (desarrollo guiado por especificaciones), la especificación acuerda el comportamiento, alcance y criterios de aceptación antes de implementar. El plan ordena el trabajo y asocia cada criterio con una comprobación. Por ejemplo, si un criterio exige poder reintentar una operación sin duplicar registros, la prueba debe observar el estado final tras el reintento.

Con *Test-driven development, TDD* (desarrollo guiado por pruebas), añade primero una prueba enfocada y comprueba que falle por la conducta que falta. Implementa el mínimo que la haga pasar y refactoriza con las pruebas en verde. Para revisar el trabajo del agente, ejecuta las comprobaciones y coteja sus resultados con los criterios acordados.

Un ajuste pequeño y reversible puede resolverse con una comprobación directa. Cuando el cambio afecta a varios flujos, contiene decisiones abiertas o tiene efectos difíciles de revertir, resulta más útil acordar una especificación y un plan. Reevalúa el alcance si aparecen nuevos riesgos durante el trabajo.

## Relacionado

- [Orquestación del prototipo con OpenCode y Gitea](../../experimentos/opencode/001-harness-bucle-agentico/README.md) muestra cómo se aplicaron estas fases en un grafo.
