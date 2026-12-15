# Inventario global — adaptación del menú de Dark Souls III
## Referencia estructural obligatoria
No es un menú de tarjetas moderno. Tomar como referencia las pantallas Inventory y Status del manual oficial de Dark Souls III: https://www.fromsoftware.jp/manual/darksouls3/ps4/menu1.html y https://www.fromsoftware.jp/manual/darksouls3/ps4/menu2.html. Adaptar su jerarquía, barra de categorías, cuadrícula de objetos, datos densos y panel de inspección. No copiar recursos gráficos propietarios. Los SVG son composiciones de baja fidelidad, no réplicas exactas del juego.
## Composición
El inventario se superpone a la escena pausada. El botón de texto «Inventario» indica la tecla I y permanece dentro del escenario, en la esquina superior derecha, también en el lector y en la consulta de trayectoria. Contacto y Viajar ofrecen el mismo acceso dentro de sus diálogos. La Marca Oscura se sitúa junto al título del inventario en las cinco pestañas. Un anillo de brasas dibujado con puntos rodea el centro oscuro. En pantallas estrechas se oculta la etiqueta visual y se conserva el nombre accesible.

1. Estadísticas.
2. Objetos / Proyectos.
3. Objetos clave / Experiencia laboral.
4. Logros / Certificados.
5. Hechizos / Formación, para estudios y formación.

En Estadísticas, la columna izquierda comienza con un retrato pequeño junto a Daniel Jan Lanero Nazar y su perfil profesional según el CV. Debajo figuran clase (Hechicero creativo), nivel (24, correspondiente a la edad), género (masculino) y origen (Sant Cugat). El bloque de habilidades reúne capacidad para trabajar en equipo, creativo y detallista. La columna central presenta herramientas arriba y aficiones debajo. La derecha reúne idiomas y sistemas operativos.

Las tres aficiones, los seis proyectos y los cuatro certificados de `config/inventario-muestra.json` son ejemplos ficticios autorizados por Daniel. Se identifican con «De muestra» en el encabezado de cada sección y en la inspección de las fichas. Para la versión definitiva queda pendiente sustituir estos ejemplos por datos confirmados.

Las cuatro colecciones comparten la cuadrícula, la vista previa y el detalle. El foco o el puntero actualizan el resumen. Una pulsación en la celda o en Inspeccionar abre el detalle. Un clic fuera del detalle permite volver a la selección. Experiencia muestra los tres empleos o prácticas recogidos en el CV. Formación muestra los cuatro estudios con el estado actualizado por Daniel. Ambas pestañas y las velas del Santuario consultan los mismos registros de `config/trayectoria.json`. El detalle reúne periodo, organización y, cuando constan, estado y tecnologías.

## Movimiento y comportamiento
I abre/cierra desde todo estado, incluso durante transiciones, títulos de zona y blog. Congela reloj principal y posición. Overlay fade 0,18 s con reloj UI independiente. ESC cierra primero detalle y después inventario; I cierra inventario completo. Scroll interno independiente; botón equivalente móvil; I se ignora al escribir. Restaurar foco y estado exacto al cerrar. Propuesta: flechas para recorrer celdas, Enter para inspeccionar, pestañas con Tab; conservar la categoría en la sesión. No implementar equipamiento ni lógica de combate.
## Entregables
wireframe.svg (cuadrícula); wireframe-estadisticas.svg; wireframe-detalle.svg; wireframe-logros.svg; storyboard.svg. Tiempos en config/timeline.json. Criterios P08/P09/P15. Pendientes: escala, iconos y densidad (D07/D12–D13).

Revisar también `storyboard.svg` para estados clave y movimiento.

## Comparación visual del inventario

Las tres capturas de `01_prototipo_actual/` documentan el punto de partida. En `02_dark_souls/`, la referencia `04_estado_atributos.webp` guía la composición por columnas, el orden vertical de grupos y la alineación de las filas de estado. Las otras capturas orientan la relación entre cuadrícula, inspección y estado de las colecciones. Las ilustraciones y los colores son provisionales y propios del inventario.

## Revisión #8

Comprobar I durante T01–T07, el retroceso, la cortina manual de T02 y ambos títulos de llegada. Desde Contacto o el menú de viaje, cerrar el inventario devuelve a la capa previa. Se preserva el desplazamiento del lector y la pausa manual de revisión.
