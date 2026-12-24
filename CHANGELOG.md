# Changelog — software

## [Unreleased]
### Changed
- Grandes Archivos · La escalera se mueve con los estantes y sus bordes permanecen visibles al desplazar la cámara. El lector usa la misma retícula.
- Revisión · Al rebobinar, el visor vuelve a dibujar el fondo para evitar restos de fotogramas posteriores.
- README · El título de DarkSouls III usa OptimusPrinceps con una trama de puntos más grande en móvil.
- Rendimiento · Las salas iluminadas reutilizan las celdas que no cambian. Las superficies de dibujo limitan la resolución en pantallas densas. El lector en reposo deja de solicitar fotogramas y las secuencias se pausan al ocultar la pestaña.
- Entrega · La rama principal pasa a ser `feature/web-final`. GitHub Actions valida y despliega la compilación estática en Pages.
- Web · Vue 3, Vite, TypeScript y GSAP integran las seis escenas del recorrido, el lector, inventario y audio. El trono descarga un TXT vacío. Las pruebas de navegador cubren la aplicación compilada bajo una subruta.
- Migración · Se fija la referencia local del prototipo en `5fcfb5b` y se documentan las comprobaciones de la Fase 0 en [la auditoría](docs/migration/fase-0.md).
- Sobre mí · El alma tiene una sola punta curva, menos chispas y un brillo fijo.
- Mensajes · Los diálogos, Sobre mí, las disciplinas, Viajar y Contacto comparten el marco y el fondo de puntos del inventario en escala de grises.
- Mensajes · El caballero de la hoguera cuenta la historia de la Primera Llama en un texto desplazable. La nueva alma de jefe, los reflejos y las líneas de las fichas comparten la trama de puntos del inventario.
- Personajes · El caballero de la hoguera, el del Santuario y la Guardiana tienen diálogos al pulsarlos. Un alma de puntos ilustra la marca de Sobre mí.
- Santuario y Herrería · La marca del suelo cuenta la trayectoria de Daniel en tres mensajes. Las seis disciplinas abren fichas ilustradas con navegación por teclado. Viajar y Contacto incorporan frases del juego adaptadas al español.
- Sonido · La llamarada de ambas hogueras incorpora una ráfaga de fuego. El tercer golpe que revela al herrero combina el martillo con un yunque grabado. Ambas mezclas son de 16 bits.
- Sonido · Una grabación de fuego suavizada sustituye el ruido generado. Al viajar, un acorde acompaña el rótulo de destino. Las brasas, la llamarada y el acorde se reproducen en PCM de 16 bits.
- Sonido · La música de fondo y los efectos tienen controles independientes. Ambas hogueras crepitan y se avivan al pulsarlas. Los golpes del yunque coinciden con las chispas de la Herrería.
- Herrería · Se despeja el hueco oscuro a la derecha del herrero.
- Herrería y Grandes Archivos · El hierro tiene un acabado plateado con reflejos cálidos. Los haces de la biblioteca entran desde el primer plano e iluminan las losas frente a la hoguera.
- Recorrido · Los fondos se desenfocan gradualmente con la distancia. Se añaden haces de luz, bruma baja, partículas de distinta profundidad y reflejos en las hogueras, las velas, el yunque y la señal de Contacto.
- Interfaz · Los diálogos desenfocan la escena, el inventario ilumina las piezas seleccionadas y el lector atenúa los estantes detrás del texto.
- Santuario · Los arcos y las columnas se mueven juntos. Los tronos, los escalones y las velas comparten un segundo plano. Los pies y las sombras siguen la perspectiva de las losas.
- Contacto · El sombreado de los laterales cubre el encuadre completo al mover la cámara.
- Grandes Archivos · La trama de puntos acompaña a las estanterías para evitar cambios bruscos de brillo al mover el ratón.
- Herrería · Los seis carteles permanecen fijos mientras la cámara sigue el movimiento de la inscripción de Contacto. Las armas se mantienen pegadas a la pared y los dos arcos del fondo se desplazan más despacio.
- Inventario · Los iconos se dibujan con puntos de diámetro variable. Los marcos, los separadores y los arcos del fondo siguen la misma estética sin cambiar la distribución.
- Inventario · Las cinco categorías usan iconos originales. La cuadrícula de objetos, la vista previa en puntos y el estado del personaje comparten pantalla. Q y E cambian la categoría y Enter abre la ficha desde la pestaña activa o la selección.
- Recorrido · El paralaje y la ceniza de la primera Hoguera llegan al Santuario, Trayectoria, Herrería, Contacto y Grandes Archivos. El lector conserva el texto fijo sobre un fondo interactivo tenue.
- Primera Hoguera · El suelo gana perspectiva hacia la cámara. El caballero se mueve con su asiento y las rocas cercanas recorren más distancia que el fuego.
- Primera Hoguera · La ceniza regresa por curvas suaves a ritmos distintos y termina de encajar en la trama ASCII sin rebote.
- Primera Hoguera · El desplazamiento y el retorno siguen la fórmula de Tailor’d. Se retiran los remolinos y los niveles manuales de velocidad.
- Primera Hoguera · Los pases medios mueven la ceniza sin abrir el color por tramos. La ceniza asciende y sigue la dirección del ratón.
- Primera Hoguera · El color se mantiene estable al pasar despacio y el radio disminuye progresivamente al acelerar.
- Primera Hoguera · El color se funde gradualmente con los puntos grises de los bordes. Se conserva la apertura según la velocidad del cursor.
- Primera Hoguera · Los puntos responden al cursor con el movimiento de Tailor’d. El color apenas aparece en los pases rápidos y se extiende al frenar.
- Primera Hoguera · Los barridos rápidos revelan una franja más estrecha. La ceniza sigue la dirección del ratón y se separa a ambos lados.
- Primera Hoguera · La ceniza se reparte en corrientes laterales y recupera su posición más rápido al pasar el cursor.
- Primera Hoguera · El color ASCII aparece de inmediato. La ceniza se aparta a los lados del trazo y la apertura solo varía con la velocidad del cursor.
- Primera Hoguera · La trama ASCII permanece visible en el centro del halo incluso con el cursor quieto.
- Primera Hoguera · La nitidez avanza desde el centro sin ampliar el halo al detener el ratón.
- Primera Hoguera · Los puntos grises se apartan del cursor en reposo y regresan al moverlo.
- Primera Hoguera · El dibujo se ve nítido mientras el cursor permanece quieto. Los puntos ASCII vuelven al moverlo o salir de la escena.
- Primera Hoguera · El color se extiende al detener el cursor y recupera su alcance habitual al moverlo.
- Primera Hoguera · La ceniza responde desde el primer fotograma con una estela más corta y menos dispersión.
- La ceniza de la primera Hoguera responde a la velocidad y dirección del ratón. Tocar el fuego en las hogueras, la fragua y las velas del Santuario levanta chispas.
- Primera Hoguera · Los puntos grises se dispersan como ceniza siguiendo el gesto del ratón y vuelven de forma escalonada. Algunos se encienden brevemente en ámbar, sin halo.
- Primera Hoguera · Mayor separación de planos y desplazamiento de los puntos grises para descubrir el color bajo el cursor. La trama se recompone al salir. Audio ambiental sintetizado con control junto a Inventario y activación voluntaria.
- BF-02 y BF-03 · Prueba local de paralaje en cuatro planos para la primera Hoguera. El suelo, el caballero, el fuego y el acceso a Viajar se desplazan juntos. Pendiente de valoración visual.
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
