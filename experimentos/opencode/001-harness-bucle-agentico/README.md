---
titulo: Prototipo de harness con bucle agéntico
fecha-verificacion: 2026-12-20
fuente: ai_vault/Ejemplos/harness-bucle-agentico, nota original del 2026-12-19
version: pendiente
---

[AI Lab](../../../README.md) › [Experimentos](../../README.md) › [OpenCode](../README.md) › Prototipo de harness con bucle agéntico

# Prototipo de harness con bucle agéntico

## Hipótesis

Un grafo explícito permite controlar cuándo delegar, comprobar, reintentar o detener un flujo de desarrollo con agentes.

## Método

El prototipo en TypeScript se importó de `ai_vault/Ejemplos/harness-bucle-agentico`. La prueba original no registró la versión de la CLI de OpenCode. El paquete fija la versión del cliente mediante el archivo de bloqueo.

## Resultado

El diseño separa especificación, implementación, comprobaciones y revisión. El orquestador ejecuta las comprobaciones y usa sus resultados para decidir la transición, con límites de rondas y de llamadas al agente. Los roles tienen permisos distintos y cada fase usa una sesión separada.

El prototipo guarda puntos de reanudación. Si un proceso se interrumpe tras una escritura externa y antes de registrar su éxito, puede repetirla al reiniciar. El reclamo por etiquetas tampoco es atómico. El flujo completo con OpenCode y Gitea queda pendiente de validación.

## Archivos

- [Harness con bucle agéntico](harness-con-bucle-agentico.md) describe el grafo, sus fases y la reanudación.
- [Grafo](harness/graph.ts) y [nodos](harness/nodes.ts) definen las transiciones y lo que ejecuta cada fase.
- [Runner](harness/runner.ts) sondea issues de Gitea y [estado](harness/state.ts) guarda puntos de reanudación.
- [Prompts de los nodos](harness/prompts.ts) construye las solicitudes de especificación, implementación y revisión que el grafo envía a OpenCode.
- [Variables de ejemplo](.env.example) recoge los parámetros de ejecución sin credenciales.

## Pruebas locales

Desde esta carpeta, usa Node.js 22.18 o posterior.

```powershell
npm ci
npm test
npm run typecheck
```

La suite prueba las transiciones, los reintentos, la reanudación y la selección de issues con datos de prueba. En la importación pasaron las 13 pruebas y la comprobación de tipos con Node.js 22.20.0.

## Ejecución en un repositorio de pruebas

Copia el código a un clon de pruebas independiente. Instala las dependencias y copia `.env.example` a `.env`. Configura el repositorio de Gitea, las credenciales locales, el modelo y los comandos de comprobación.

Para ejecutar el flujo completo, el servicio local de OpenCode debe estar disponible y autenticado. Configura en ese entorno los agentes `spec-writer`, `implementer` y `reviewer` que solicitan los nodos, con permisos acordes a sus fases. Restringe al primero a escribir en `specs/` y deja al revisor en solo lectura.

`npm run loop:once` procesa una pasada de la cola y `npm run loop` inicia el sondeo periódico. Una ejecución puede consumir tokens del proveedor y, si el flujo llega a publicación, hacer commit, push, merge y cerrar issues. Usa una cola que puedas modificar y credenciales limitadas al repositorio de pruebas.

## Conclusión

Las comprobaciones y la parada pueden quedar en el grafo. Las transiciones con efectos externos necesitan reconciliar el estado antes de reintentar y requieren una decisión explícita sobre aprobación y publicación.

## Relacionado

- [SDD y TDD con agentes](../../../componentes/harness/sdd-y-tdd.md) desarrolla los criterios y las comprobaciones que usa el flujo.
- [Bucles y grafos](../../../evolucion/uso-de-ia-para-desarrolladores.md#dos-conceptos-que-atraviesan-las-etapas) explica los patrones que aplica el prototipo.
