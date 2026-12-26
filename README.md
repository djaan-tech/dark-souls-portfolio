# Dark Souls III · Previsualización

Esta versión reúne las especificaciones del prototipo navegable de baja fidelidad. Sirve para revisar la composición, la cámara, el ritmo y las transiciones antes de producir el arte definitivo.

## Empezar

1. Consulta el [inicio rápido](START_HERE.md) y la [guía de desarrollo](DESARROLLO.md).
2. Revisa los esquemas editables y los storyboards de cada sección.
3. Usa la [especificación V1.1](ESPECIFICACION_V1_1.md) y los [criterios de aceptación](docs/ACEPTACION.md) durante la revisión.
4. Anota los cambios en el [registro de revisiones](docs/REVISIONES.md).

## Orden de trabajo
Hoguera y santuario → herrería → contacto → inventario global → marca oscura y viaje → blog → integración y pruebas. El inventario debe quedar accesible desde todos los estados, incluso durante las transiciones.

## Archivos
- `docs/`: alcance, navegación, animaciones, decisiones pendientes y criterios de aceptación.
- `secciones/`: siete fichas independientes con composición, movimientos, wireframes y referencias.
- `config/timeline.json`: tiempos iniciales para el prototipo; son editables, no valores aprobados definitivamente.
- `prototype/`: carpeta reservada para la implementación del prototipo.
- `references/`: referencias generales. Las imágenes de referencia no son assets para publicar.

No se incluyen modelos del juego, música, texturas, shaders ni interfaz final. El prototipo 2D no demuestra rendimiento ni calidad del futuro render 3D.

## V1.1

Los storyboards de las siete secciones recogen los fotogramas clave. La especificación incluye el inventario, el lector del blog, el regreso al santuario mediante T06 y los tiempos de los rótulos y detalles.

Consulta el [plan inicial](PLAN_INICIAL.md) y la [configuración de GitHub](docs/GITHUB_SETUP.md) antes de empezar.
