# Inventario global — adaptación del menú de Dark Souls III
## Referencia estructural obligatoria
No es un menú de tarjetas moderno. Tomar como referencia las pantallas Inventory y Status del manual oficial de Dark Souls III: https://www.fromsoftware.jp/manual/darksouls3/ps4/menu1.html y https://www.fromsoftware.jp/manual/darksouls3/ps4/menu2.html. Adaptar su jerarquía, barra de categorías, cuadrícula de objetos, datos densos y panel de inspección. No copiar recursos gráficos propietarios. Los SVG son composiciones de baja fidelidad, no réplicas exactas del juego.
## Composición
Overlay sobre la escena pausada; barra horizontal superior con tres categorías: Estadísticas, Proyectos, Logros. Estadísticas: identidad (nivel = edad, género masculino, origen Sant Cugat, clase hechicero creativo), atributos por herramienta (Adobe, lenguajes, sistemas operativos y demás), silueta de personaje opcional a derecha. Proyectos y logros: cuadrícula de celdas cuadradas a izquierda, nombre y vista previa del seleccionado a derecha. Clic abre ventana flotante de detalle con texto, imagen y enlaces placeholder; no basta con hover. Clic fuera de la ventana cierra únicamente el detalle. Hover/foco muestra breve resumen. Sin datos reales inventados, iconos finales, texturas ni puntuaciones definitivas.
## Movimiento y comportamiento
I abre/cierra desde todo estado, incluso durante transiciones, títulos de zona y blog. Congela reloj principal y posición. Overlay fade 0,18 s con reloj UI independiente. ESC cierra primero detalle y después inventario; I cierra inventario completo. Scroll interno independiente; botón equivalente móvil; I se ignora al escribir. Restaurar foco y estado exacto al cerrar. Propuesta: flechas para recorrer celdas, Enter para inspeccionar, pestañas con Tab; conservar la categoría en la sesión. No implementar equipamiento ni lógica de combate.
## Entregables
wireframe.svg (cuadrícula); wireframe-estadisticas.svg; wireframe-detalle.svg; wireframe-logros.svg; storyboard.svg. Tiempos en config/timeline.json. Criterios P08/P09/P15. Pendientes: escala, iconos, densidad y ubicación CV (D07/D12–D13).

Revisar también `storyboard.svg` para estados clave y movimiento.
