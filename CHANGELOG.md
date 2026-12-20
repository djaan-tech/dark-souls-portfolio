# Changelog — software

## [Unreleased]
### Changed
- Los azules de la piedra del fondo pierden intensidad sin alterar el brillo de los puntos ni el azul de las velas de Formación.
- En el recorrido inmersivo, las chispas de las hogueras, los golpes del martillo y los fundidos de Trayectoria brillan en ámbar sobre la capa gris. El ratón revela el color en un radio de 325,33 px sin desplazar la trama de puntos.
- Grandes Archivos distingue el cuero de los libros, el dorado de los lomos, la madera de los estantes y la piedra del pavimento.
- Los suelos combinan grises cálidos y tonos de piedra. La piel del herrero sigue la luz de la fragua y los guantes y botas muestran el tono del cuero.
- La Hoguera utiliza la paleta de `frame1.png`. El Santuario y la Herrería distinguen los materiales de los personajes, tronos, armas y herramientas bajo el cursor.
- Trayectoria comparte la trama y la iluminación del Santuario. Al pasar el ratón se revelan las velas azules de Formación y las de color ámbar de Experiencia con sus reflejos sobre las losas.
- 2026-12-15. La Marca Oscura tiene un aro irregular que se ilumina al pasar el ratón en la Hoguera inicial.
- 2026-12-15. El inventario incorpora aficiones, proyectos y certificados de muestra. Contacto enlaza también con el perfil de LinkedIn de Daniel.
- 2026-12-15. La Marca Oscura pasa junto al título de Inventario en las cinco pestañas. El nuevo anillo de brasas en ASCII dots conserva el acceso por teclado y el regreso a la hoguera de cada zona.
- 2026-12-15. El espadón de la Herrería queda vertical y el escudo con espadas ocupa la pared de Inventario. Los carteles difuminan el decorado a su paso, también con el puntero o el foco de teclado.
- 2026-12-15. La Herrería estrena un fondo asimétrico de puntos, con el espadón de Guts en la pared izquierda, escudos, herramientas y objetos distintos a cada lado del yunque.
- 2026-12-15. Inventario pasa a la esquina superior derecha del escenario. El lector incorpora «Volver a Grandes Archivos» para regresar directamente a su hoguera.
- 2026-12-15. Vuelve el botón de texto de Inventario en la cabecera, Viajar y Contacto. Las fichas de las siete luces se despliegan como una cortina bajo el título y el periodo.
- 2026-12-14. La trayectoria usa el acabado ASCII dots e integra las fichas en el escenario. La rueda y el gesto vertical vuelven al Santuario. La Marca Oscura pasa al inventario y se accede desde el rótulo de puntos de la esquina.
- 2026-12-14. Contacto ilumina cada enlace como el menú Viajar. Los rótulos de llegada suben ligeramente y la entrada desde la vista previa de Archivos también muestra el título de zona antes de la cabecera.
- 2026-12-14. Los títulos de zona preceden a la cabecera de cada hoguera. Los dos caballeros y la Guardiana respiran en reposo. El cinturón refleja el fuego desde la izquierda. Contacto muestra correo y GitHub en lugar del formulario de prueba.
- 2026-12-14. Herrero reconstruido a partir del segundo recorte de Daniel con una trama articulada de puntos. La señal de Contacto se ilumina con los colores de la hoguera.
- 2026-12-14. Herrería, Contacto y la hoguera de Grandes Archivos comparten la trama ASCII dots. Se conservan los tiempos del animatic en T02–T07 y el retroceso. El lector adopta los tonos de los Archivos.
- 2026-12-14. Primer tramo de producción con trama ASCII dots para la Hoguera inicial y T01, incluida la llegada al Santuario.
- 2026-12-14. La Guardiana y el caballero de pie del Santuario conservan los detalles de la ropa y la armadura con tramas de puntos independientes del fondo.
### Fixed
- 2026-12-11 · #8. Restablecidas la descarga local del trono y la consulta de las siete luces en el recorrido. Reorganizados el estado y las cinco categorías del inventario con los datos del CV. Añadida una comprobación del navegador que detecta si el servidor sirve otra copia del proyecto.
### Added
- 2026-12-02 · #8. Previsualización cinematográfica interactiva con dos hogueras, siete transiciones principales y retroceso, inventario completo, lector y contacto local. Actualizados storyboards, wireframes, configuración y criterios. Pendiente de revisión humana.
- Base de especificaciones V1.1, storyboards y wireframes estáticos.
- Infraestructura de ingeniería: siete perfiles Codex, plantillas GitHub, scripts, hooks y validación estructural.
- 2026-12-01 · #1 (PREVIS-01): reproductor local de baja fidelidad con reloj central, revisión por escena y recorrido por rueda, teclado y controles. Cumple el alcance de P01, P02, P12 y P13; implementación en `feature/animatic-clock`, pendiente de revisión humana, merge y entrega.

La fase preliminar sigue en revisión y aún no tiene release. Los números de revisión de documentación se registran en docs/REVISIONES.md; no son versiones SemVer de software.

Para nuevos cambios: fecha ISO, Issue #N, descripción de impacto, y PR cuando se conozca. Organizar en Added, Changed, Fixed, Removed, Security. No duplicar cada commit ni marcar entregado hasta merge. Para una release aprobada por el propietario, mover entradas pertinentes bajo versión y fecha en una PR de release; el propietario crea tag/release tras merge.
