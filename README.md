# DARK SOULS III — Portfolio | Fase 1: previsualización

Paquete de entrada para Codex. Objetivo: construir un prototipo navegable de baja fidelidad (animatic) que permita validar composición, cámara, ritmo, transiciones y estados antes de producir el arte definitivo.

## Empezar
1. Descomprime el ZIP y abre esta carpeta como proyecto en Codex.
2. Entrega el texto de `PROMPT_CODEX.md` a Codex. Debe leer `AGENTS.md` y `docs/` primero.
3. Revisa los SVG de cada carpeta `secciones/`: son wireframes iniciales editables, no gráficos finales.
4. Ejecuta el reproductor PREVIS-01 desde la raíz con `python -m http.server 8000 --bind 127.0.0.1` y abre [http://127.0.0.1:8000/prototype/](http://127.0.0.1:8000/prototype/). No requiere paquetes ni recursos externos. Consulta [las instrucciones del reproductor](prototype/README.md).
5. Revisa los esquemas con el selector de escenas y el recorrido; anota feedback en `docs/REVISIONES.md`. PREVIS-01 (#1) implementa el reloj y los controles de revisión. La aprobación humana de la parte artística y la entrega siguen pendientes; las demás escenas y funciones pertenecen a Issues posteriores.

## Orden de trabajo
Hoguera y santuario → herrería → contacto → inventario global → marca oscura y viaje → blog → integración y pruebas. El inventario debe quedar accesible desde todos los estados, incluso durante las transiciones.

## Archivos
- `docs/`: alcance, navegación, animaciones, decisiones pendientes y criterios de aceptación.
- `secciones/`: siete fichas independientes con composición, movimientos, wireframes y referencias.
- `config/timeline.json`: tiempos iniciales para el prototipo; son editables, no valores aprobados definitivamente.
- `prototype/`: reproductor local de baja fidelidad para PREVIS-01, con reloj central y controles de revisión/recorrido.
- `references/`: referencias generales. Las imágenes de referencia no son assets para publicar.

No se incluyen modelos del juego, música, texturas, shaders ni interfaz final. El prototipo 2D no demuestra rendimiento ni calidad del futuro render 3D.

## V1.1
Incluye storyboards SVG de fotogramas clave en las siete secciones, wireframes independientes de inventario y blog revisado. Los storyboard son guías estáticas; el reproductor PREVIS-01 aún no implementa sus cinemáticas completas. Añadidos T06 (retorno desde blog al santuario), zoneTitle y detail. Lee los cambios de V1.1 en AGENTS.md.

## Infraestructura profesional añadida
Para continuar el trabajo, sigue [START_HERE.md](START_HERE.md) y [configuración de GitHub](docs/GITHUB_SETUP.md). PREVIS-01 (#1) tiene implementación en `feature/animatic-clock`; no la recrees. El prompt operativo vigente es `PROMPT_WORKFLOW.md`; `PROMPT_CODEX.md` conserva la especificación de producto V1.1, no autoriza ejecutar todo en una sola tarea. Cada tarea posterior requiere su Issue y rama.
