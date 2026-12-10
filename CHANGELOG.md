# Changelog — software

## [Unreleased]
### Fixed
- 2026-12-11 · #8. Restablecidas la descarga local del trono y la consulta de las siete luces en el recorrido. Reorganizados el estado y las cinco categorías del inventario con los datos del CV. Añadida una comprobación del navegador que detecta si el servidor sirve otra copia del proyecto.
### Added
- 2026-12-02 · #8. Previsualización cinematográfica interactiva con dos hogueras, siete transiciones principales y retroceso, inventario completo, lector y contacto local. Actualizados storyboards, wireframes, configuración y criterios. Pendiente de revisión humana.
- Base de especificaciones V1.1, storyboards y wireframes estáticos.
- Infraestructura de ingeniería: siete perfiles Codex, plantillas GitHub, scripts, hooks y validación estructural.
- 2026-12-01 · #1 (PREVIS-01): reproductor local de baja fidelidad con reloj central, revisión por escena y recorrido por rueda, teclado y controles. Cumple el alcance de P01, P02, P12 y P13; implementación en `feature/animatic-clock`, pendiente de revisión humana, merge y entrega.

La fase preliminar sigue en revisión y aún no tiene release. Los números de revisión de documentación se registran en docs/REVISIONES.md; no son versiones SemVer de software.

Para nuevos cambios: fecha ISO, Issue #N, descripción de impacto, y PR cuando se conozca. Organizar en Added, Changed, Fixed, Removed, Security. No duplicar cada commit ni marcar entregado hasta merge. Para una release aprobada por el propietario, mover entradas pertinentes bajo versión y fecha en una PR de release; el propietario crea tag/release tras merge.
