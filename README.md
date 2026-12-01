# DARK SOULS III — Portfolio | Fase 1: previsualización

Paquete de entrada para Codex. Objetivo: construir un prototipo navegable de baja fidelidad (animatic) que permita validar composición, cámara, ritmo, transiciones y estados antes de producir el arte definitivo.

## Empezar
1. Descomprime el ZIP y abre esta carpeta como proyecto en Codex.
2. Entrega el texto de `PROMPT_CODEX.md` a Codex. Debe leer `AGENTS.md` y `docs/` primero.
3. Revisa los SVG de cada carpeta `secciones/`: son wireframes iniciales editables, no gráficos finales.
4. Codex construirá `prototype/` con un animatic ejecutable localmente, sin assets complejos ni backend. Aún no se incluye ese animatic; este paquete define su construcción.
5. Revisa cada sketch con el selector de escenas y el recorrido completo; apunta cambios en `docs/REVISIONES.md`.

## Orden de trabajo
Hoguera y santuario → herrería → contacto → inventario global → marca oscura y viaje → blog → integración y pruebas. El inventario debe quedar accesible desde todos los estados, incluso durante las transiciones.

## Archivos
- `docs/`: alcance, navegación, animaciones, decisiones pendientes y criterios de aceptación.
- `secciones/`: siete fichas independientes con composición, movimientos, wireframes y referencias.
- `config/timeline.json`: tiempos iniciales para el prototipo; son editables, no valores aprobados definitivamente.
- `prototype/`: destino de la implementación de Codex.
- `references/`: referencias generales. Las imágenes de referencia no son assets para publicar.

No se incluyen modelos del juego, música, texturas, shaders ni interfaz final. El prototipo 2D no demuestra rendimiento ni calidad del futuro render 3D.

## V1.1
Incluye storyboards SVG de fotogramas clave en las siete secciones, wireframes independientes de inventario y blog revisado. Los storyboard son guías estáticas; Codex debe animarlos. Añadidos T06 (retorno desde blog al santuario), zoneTitle y detail. Lee los cambios de V1.1 en AGENTS.md.

## Infraestructura profesional añadida
Antes de implementar, sigue [START_HERE.md](START_HERE.md) y [configuración de GitHub](docs/GITHUB_SETUP.md). El prompt operativo vigente es `PROMPT_WORKFLOW.md`; `PROMPT_CODEX.md` conserva la especificación de producto V1.1, no autoriza ejecutar todo en una sola tarea. No iniciar código hasta preparar la primera Issue y rama.
