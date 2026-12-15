# Registro de revisiones

| Fecha | ID | Cambio / feedback | Estado |
|---|---|---|---|
| — | — | Valores iniciales de propuesta para revisión | Pendiente |
| 2026-12-01 | #1 · P01/P02/P12/P13 · D10/D11/D13 | Implementado el reproductor local PREVIS-01: cinco escenas seleccionables, reloj y controles de revisión, recorrido y capa provisional. Evidencia: 10 pruebas Node, 8 pruebas Python, validador de 17 SVG; Chromium de escritorio y emulación móvil 390×844, con selector de escenas, rueda, teclado, táctil y capa provisional. Se comprobó el override P13 de 1,25 s. Todos los recursos se sirven localmente. La duración de revisión de 6 s es configurable; fundidos de recorrido y zoom de revisión quedan registrados como señales diagnósticas provisionales. Capturas revisadas temporalmente, no incluidas en el repositorio. | Implementada; revisión humana pendiente; no aprobada ni entregada |

## Aprobación por bloque
- [ ] Hoguera → santuario
- [ ] Santuario → herrería
- [ ] Herrería → contacto
- [ ] Inventario global
- [ ] Marca oscura y viaje
- [ ] Blog
- [ ] Flujo integrado y accesibilidad básica

Para revisar una animación: indicar instante, qué debe cambiar, referencia y criterio de aceptación. No considerar aprobado automáticamente.

## V1.1 — 1 diciembre 2026
Confirmado: estructura inventario DSIII, blog tipo Obsidian con navegación izquierda, títulos de llegada blog/santuario por viaje. Propuestas de implementación: botón de viaje en blog, destino de retorno SANTUARIO estable (marca oscura sigue hacia HERO), banner 2,4 s, animación de detalle 0,12 s. Pendientes de validar con usuario. En la fecha de esta entrada, los storyboards eran estáticos y el animatic aún no estaba implementado; el estado actual de PREVIS-01 se registra abajo.

## PREVIS-01 — 2026-12-01 · #1
Reloj central y controles implementados en `feature/animatic-clock`. Evidencia y alcance según la fila de revisión: P01, P02, P12 y P13. La duración común de revisión configurada en 6 s y los fundidos/zoom usados para diagnosticar el recorrido son propuestas temporales, no decisiones artísticas aprobadas; revisar con D10 (gestos y rearme), D11 (tiempos y easing) y D13 (composición móvil y accesibilidad). La implementación no aprueba los storyboards, el ritmo ni la dirección artística; revisión humana pendiente. No implica merge ni entrega.

## Infraestructura de ingeniería (paquete 1.0)
Añadida configuración de siete agentes, trazabilidad GitHub y controles locales. No se modifican los timings ni criterios del producto V1.1. El remoto se configuró después; la previsualización completa sigue sin aprobación.

Formato de siguientes cambios: `AAAA-MM-DD | #Issue | Dxx/Pxx | antes → después y motivo | propuesta/aceptada/implementada/revisada/entregada | evidencia / PR`. No inventar números ni aprobar por el propietario.

## Revisión cinematográfica · 2026-12-02 · #8

La petición actual sustituye el cruce previo hacia la izquierda por una entrada desde el borde izquierdo hacia la derecha, el texto automático por una marca interactiva y el retorno directo al About me por un viaje al hero original. D15–D18 documentan los supuestos. El reloj está compartido por los bucles, la cortina manual, los ocho clips y los títulos. Criterios P01–P18 actualizados. La composición toma como referencia las dos imágenes facilitadas, sin incorporarlas al repositorio. La revisión del propietario sobre arte y ritmo queda pendiente.

**Evidencia local.** Pasaron 13 pruebas del reloj y 8 de infraestructura. Se validaron 18 SVG y se capturaron 28 fotogramas de los ocho clips en Chromium. T01 a 2,38 s, T02 a 0,86 s y T07 a 1,95 s mostraron negro completo en el lienzo. Se verificaron la marca de About me, la cortina parcial detenida, los tres impactos, el contacto simulado y el viaje completo hasta repetir T01. En emulación móvil de 390 × 844 se comprobó la selección táctil de detalle y la navegación del lector tras corregir su ancho. La ventana de escritorio probada fue de 1366 × 900. Las pruebas de navegador se realizaron con recursos locales.

**Pulido tras revisión en el visor · #8.** En ambas hogueras, Viajar distingue la ubicación actual deshabilitada del destino dorado y prescinde del botón de inventario. T01 conserva el seguimiento de las chispas. Tras el negro, la cámara encuadra los arcos altos, baja por el Santuario y se estabiliza antes de la entrada del caballero.

**Luz de llegada al Santuario · #8.** El fundido de T01 abarca todo el descenso. Los arcos empiezan a distinguirse desde negro y el Santuario alcanza su luz de reposo al terminar el movimiento, antes de la entrada del caballero.

**Trayectoria desde el cielo · #8.** Se elimina el zoom de llegada. La cámara desciende verticalmente desde el cielo negro y mantiene la escala del Santuario hasta detenerse frente a la escalinata.

## Comprobación local del 11 de diciembre de 2026 · #8

La copia de trabajo contenía el PDF y el JSON, pero el HTML del Santuario solo enlazaba la marca y el inventario aún presentaba fichas de muestra. Se conectaron el trono, las velas del arco central inferior y las colecciones al prototipo servido desde esta rama. La consulta tiene tiempos propios en el reloj. El retorno recupera el encuadre frontal. El perfil agrupa identidad y habilidades, herramientas y hobbies, e idiomas y sistemas. Experiencia y formación leen los mismos siete registros que la constelación.

En Chromium se recorrió T01 desde la Hoguera, se descargó el PDF original desde el trono y se activó el zoom pulsando las coordenadas del dibujo. Se comprobaron los siete hitos, sus datos en el inventario, la pausa durante el zoom, Escape, la recuperación del fotograma y el avance posterior hacia Herrería. Se probaron las cinco pestañas en 320, 375, 768 y 1258 píxeles. La prueba reproducible `scripts/check_shrine_preview.py` compara además los archivos de la rama con las respuestas del puerto local 8000 antes de probar la interacción. Hobbies queda pendiente de datos del propietario.

**Ajuste posterior · #8.** Al acercarse a las velas, el plano se funde a negro con chispas ascendentes y se revela la constelación. Daniel confirma que ha terminado ambos CFGS y cursa cuarto de Ingeniería Informática. La actualización figura en las fichas del inventario y en las luces del Santuario.

**Fundido de ida y vuelta · #8.** La cámara muestra un solo plano a cada lado de la pausa negra. Tanto al entrar en las velas como al volver al Santuario, el cambio de imagen sucede durante esa pausa y las chispas siguen subiendo.

## Producción de Hoguera y T01 · 14 de diciembre de 2026

Primer tramo de `v0.2-motion`, sobre la previs aprobada en `9fc94a0`. La composición 2D original alimenta una retícula de puntos de tamaño y brillo variables. Los tonos de piedra y las siluetas se leen sobre negro, el fuego y las brasas conservan color cálido y el título mantiene su tipografía. El acabado continúa en el plano frontal al llegar al Santuario y al entrar o salir de esos planos mediante los fundidos existentes. La consulta de las velas y las demás escenas conservan su propio tratamiento de previs.

Criterios de este tramo. La llama debe crecer antes del ascenso y las brasas han de seguir visibles al desaparecer el suelo. Durante la pausa negra el lienzo debe quedar vacío. La cámara vuelve a bajar a escala fija y el caballero entra al estabilizarse el plano. El último fotograma de T01 debe coincidir con el Santuario en reposo. El viaje y el inventario deben poder activarse desde los mismos controles.

Comprobado en Chromium con una ventana de 1258 × 920 y toque emulado a 390 × 844. Se inspeccionaron siete fotogramas de T01, se midió negro completo a 2,36 s y se comparó píxel a píxel el final del clip con el Santuario en reposo. Se recorrió T01 con rueda y toque y se verificó la pausa del inventario. Pasaron 14 pruebas del reloj y 8 de infraestructura. La revisión visual del propietario y la fluidez en un móvil físico quedan pendientes.

**Contraste del Santuario.** La retícula recupera negro en los huecos de los arcos y conserva los perfiles de la piedra y las figuras en gris neutro. Cada llama concentra su brillo cálido en un área pequeña. El ajuste comienza al revelarse el Santuario en T01 y continúa en el plano estable.

**Lectura de los personajes.** Un halo oscuro de pocos píxeles sigue cada silueta. La trama del Santuario gana densidad para distinguir las placas y el casco del caballero, y la capucha, las manos y los pliegues de la Guardiana.

**Silueta de la Guardiana.** El redibujo define la capucha, el rostro en sombra y las mangas reunidas. La túnica cae cerca del cuerpo y se abre ligeramente en el bajo. El caballero gana un remate en la coraza. Los retoques se aplican al dibujo de las figuras.

**Trama de la Guardiana.** La sombra se dibuja junto con el escenario. Los puntos de la figura se trazan después a la resolución del lienzo para conservar la separación entre las manos y los puños al cambiar el ancho de la ventana. La luz perfila el lado izquierdo de la túnica y disminuye hacia la derecha, con negro entre los pliegues. La figura sigue el descenso de T01 y la cortina de T02.

**Caballero de pie.** Tras la aprobación visual de la Guardiana, el caballero del Santuario adopta el mismo dibujo por puntos con una trama propia. Destacan las bandas del casco, la hombrera derecha y las placas de la coraza. Se conserva la pose durante la entrada lateral. En Chromium se comparó el plano a 360, 895 y 1098 px de ancho. La zona exterior al caballero permaneció igual y el final de T01 coincidió con el Santuario en reposo. El retoque queda pendiente de valoración visual.

## Producción de Herrería, Contacto y Grandes Archivos · 14 de diciembre de 2026

Daniel pidió continuar los demás escenarios con la misma estética. Se prolonga el trabajo local de `v0.2-motion` sobre el animatic de `9fc94a0`. Las incidencias #4, #5, #6 y #8 documentan la previs. La producción sigue pendiente de vinculación a una incidencia propia y de valoración visual. Se mantienen los valores de `config/timeline.json`.

**T02 y Herrería.** La cortina conserva las figuras del Santuario hasta el negro. El primer destello aísla el filo y el yunque. En el segundo aparece el herrero y la tercera chispa abre la sala. El arco de piedra enmarca al herrero, con el horno a la izquierda y los seis carteles en los laterales. El golpe del bucle vuelve al mismo punto. Los carteles también se funden al regresar desde Contacto.

**T03 y Contacto.** Las losas ocupan el tercio inferior. La inscripción usa una retícula blanca más fina para conservar la lectura en perspectiva. La señal y las partículas comparten la pausa del reloj. Se ajustó el rótulo tras medir un recorte en una ventana de 320 px.

**Viajes y Archivos.** La hoguera entre estanterías mantiene su título y el ascenso de brasas. La retícula se intercambia durante el negro y el lector conserva el árbol, los artículos y la navegación móvil. El cambio de altura del lector móvil se hace durante el negro para evitar desplazar la escena visible.

**Evidencia.** En Chromium se recorrieron ambas rutas a 1366 × 900 y con toque emulado a 390 × 844. Se probaron la cortina y su inversión, la pausa durante T02, el foco y el puntero de los carteles, el formulario simulado, el retroceso, la Marca, los viajes, el cambio de nota y el retorno. La prueba `scripts/check_ascii_preview.py` compara los fotogramas con rasterización por software para evitar variaciones de antialias al leer el lienzo. También se verificaron la descarga, las siete luces y el inventario con `scripts/check_shrine_preview.py`. Quedan pendientes la valoración del propietario y la fluidez en dispositivo físico.

### Retoque de Herrería y Contacto · 14 de diciembre de 2026

Daniel pidió estilizar el herrero según la imagen adjunta y encender la señal con los colores del fuego. Se redibujaron la figura y el yunque en una retícula independiente. El martillo sube por la izquierda del encuadre, con la otra mano sobre la pieza caliente. La apertura radial y el golpe siguen centrados en (640, 432). El torso, la barba y la melena se separan mediante sombras y puntos de distinta intensidad.

La inscripción conserva su posición y cambia de blanco a ámbar y naranja, con un núcleo claro, brasas ascendentes y reflejos en el suelo. El pulso, las chispas y el brazo dependen del reloj pausado por el inventario. La valoración artística sigue pendiente.

### Segunda versión del herrero · 14 de diciembre de 2026

Daniel descartó la primera figura y facilitó un recorte de 377 × 557 px. La nueva versión parte de los centros y radios luminosos medidos en ese recorte. Se separaron el torso, las piernas, los brazos, la mano con el martillo, la pieza caliente y el yunque. El código carga las coordenadas locales de `prototype/smith-points.mjs`. Las chispas, los arcos y el suelo proceden del escenario, sin cargar la imagen durante la reproducción.

En la pose alta se conserva la distribución de los puntos de la referencia. Durante el golpe el torso se inclina, el brazo gira desde el hombro y el codo y la mano de apoyo permanece junto a la pieza. Se despejó el contorno del martillo al cruzar la melena. El reloj y la posición del impacto siguen siendo los mismos. El resultado queda pendiente de valoración visual.

### Llegadas, respiración y contacto · 14 de diciembre de 2026

Daniel pidió separar el aviso de zona de la cabecera. En Recorrido, T05 y T06 conservan el fundido y el rótulo central de 2,4 s. Cuando se oculta, la cabecera y el subtítulo entran arriba durante 0,45 s. El inventario pausa la secuencia y avanzar la interrumpe. En Revisión se mantiene el fotograma de destino completo para comparar los clips.

Los dos caballeros y la Guardiana respiran en reposo a ritmos distintos, configurables en `breathing`. El cinturón del caballero sentado recibe la luz desde la izquierda. Al invertir la cortina manual de T02 se recupera la fase de respiración que tenía el Santuario. Se conservan las duraciones de las transiciones.

Por petición de Daniel, Contacto sustituye el formulario de la previs por una lista con el correo que facilitó y el perfil GitHub del repositorio. Se omiten el teléfono y las redes sin confirmar. Esta decisión actualiza la parte de contacto de D18. Los dibujos de la previs se conservan como referencia histórica.

En Chromium se comprobaron ambos viajes, la pausa del aviso y la apertura y el cierre de Contacto a 1185 × 901 y con toque emulado a 390 × 844. A 1366, 390 y 320 px se compararon los apoyos y las cabezas con la respiración activa y con movimiento reducido. También pasaron las pruebas del reloj, los ocho clips, el CV, las siete velas y el inventario. Quedan pendientes la valoración visual de Daniel y la prueba en móvil físico.

### Menú de Contacto y posición de los rótulos · 14 de diciembre de 2026

Daniel pidió aplicar el tratamiento de Viajar a cada enlace de Contacto. Las filas de correo y GitHub se iluminan en dorado al pasar el puntero, recibir foco de teclado o pulsarlas. En pantallas estrechas los datos quedan bajo el nombre de cada opción.

El aviso de zona aparece al 43 % de la altura del lienzo en los dos viajes. Se conserva la posición de las cabeceras finales. Iniciar Recorrido desde la vista previa de la hoguera de Grandes Archivos reproduce ahora la presentación del título. La vista estática de Revisión sigue disponible para comparar fotogramas.

Se verificó en Chromium que el aviso y la cabecera no se solapan y que el fondo activo coincide con el de Viajar. Las pruebas cubrieron la navegación entre hogueras a 1366, 1314, 390 y 320 px y la entrada desde Revisión a 1314 y 320 px. La ruta local servía el HTML actualizado sin formulario. La pestaña de la captura original no estaba accesible para comprobar su estado.

### Trayectoria e inventario · 14 de diciembre de 2026

Daniel pidió aplicar el estilo del Santuario a la consulta de trayectoria, integrar la ficha en la escena y volver con la rueda. La vista oblicua conserva las siete posiciones y los tiempos del acercamiento. El pavimento, la piedra labrada, los recorridos y las velas se dibujan con puntos. Las cuatro luces azules corresponden a formación y las tres ámbar a experiencia. El título, el periodo y la descripción aparecen dentro del encuadre. En pantallas horizontales de poca altura el mapa y la ficha se sitúan en paralelo.

La rueda en ambos sentidos y el gesto táctil vertical devuelven al Santuario. Se mantienen el retorno con Esc y el botón. El inventario conserva la selección y pausa la animación. El rótulo tipográfico `[I] Inventario` queda en la esquina superior derecha y la Marca Oscura pasa al pie de las cinco pestañas. Si se usa desde las luces, primero se completa el retorno al plano frontal y después se viaja con T04. Esta ubicación actualiza D08 de la previs. No se modifican los storyboards originales.

Se verificaron en Chromium las siete luces, la descarga del CV, el negro con brasas en ambos sentidos, el retorno con rueda, los dos destinos de la Marca y los diálogos superpuestos. Se probaron fichas y gestos táctiles emulados en vertical y horizontal, incluidas las ventanas de 320 × 700, 390 × 844, 568 × 320 y 844 × 390. Quedan pendientes la valoración del propietario y la comprobación en dispositivo físico.

### Despliegue de las fichas y botón de Inventario · 15 de diciembre de 2026

Daniel pidió recuperar la tipografía anterior del botón de Inventario. La cabecera, Viajar y Contacto muestran el botón de texto con la tecla I. La Marca Oscura permanece al pie del inventario y el mapa mantiene su dibujo de puntos.

Al activar una vela, el título y el periodo se mantienen en su sitio. Una cortina con un borde dorado descubre la descripción de arriba abajo. Se reserva espacio para las fichas largas sin desplazar las luces durante la apertura. Una segunda pulsación sobre la misma vela recoge la ficha. La duración propuesta es de 0,46 s, ajustable en `shrine.curtain`. La preferencia de movimiento reducido omite la animación.

En Chromium se probaron las siete velas, el cierre y el cambio de ficha, la activación por teclado con el puntero sobre otra vela y la pausa del inventario durante el despliegue. También se revisaron las fichas en móvil emulado vertical y horizontal. La valoración visual y la prueba en dispositivo físico siguen pendientes.

### Inventario dentro de la escena y regreso desde el lector · 15 de diciembre de 2026

Daniel señaló la esquina superior derecha del encuadre para Inventario y el pie de la barra lateral para el regreso del lector. El acceso al inventario conserva su texto y la tecla I. En escenas estrechas la tecla se coloca encima del texto. La barra de modos se mantiene fuera de la escena. Al elegir una escena desde los controles inferiores, el visor recupera su posición si la barra estaba tapando la esquina.

«Volver a Grandes Archivos» queda fijo bajo el árbol. En móvil comparte la fila con Notas. Se ha reutilizado el retorno de la Marca Oscura por T04 hasta la hoguera local, sin repetir el anuncio de zona. La nota seleccionada se mantiene al entrar de nuevo.

Se comprobó la posición y el regreso en Chromium a 1286 × 974, 720 × 768, 568 × 320, 390 × 844 y 320 × 700, con teclado, ratón y toque emulado. También se comprobaron los títulos de las siete fichas con el acceso a Inventario dentro del encuadre. Quedan pendientes la valoración de Daniel y la prueba en móvil físico.

### Laterales de la Herrería · 15 de diciembre de 2026

Daniel pidió sustituir la pareja de barriles repetidos y decorar las paredes. A partir de sus referencias se dibujó en puntos el espadón de Guts, suspendido en diagonal en la pared izquierda. Bajo él quedan el hacha y los lingotes. El arco derecho aloja un escudo con espadas cruzadas. Las tenazas, la maza, el broquel y el único barril cierran el plano. Se reservó la barra de herramientas para lienzos de al menos 830 px de ancho, con espacio suficiente bajo Inventario.

El decorado forma parte del fondo estático. Comparte la apertura circular de T02 y el fundido de T03. En Chromium se comprobaron ambos extremos de la transición, los seis carteles con el puntero y el foco, y la pausa del inventario a 1286, 800, 390 y 320 px. Se mantienen el herrero, los tiempos y el encuadre. Queda pendiente la valoración visual de Daniel.

### Integración del decorado con los carteles · 15 de diciembre de 2026

Daniel pidió colgar el espadón en vertical, acercar el hacha a Prototipado, subir el broquel tras Herramientas y sustituir la barra superior por el escudo con espadas cruzadas. El escudo ocupa la pared derecha y se adapta al espacio entre el arco e Inventario. Los lingotes se desplazaron ligeramente con el hacha para separar las siluetas.

Los carteles difuminan el fondo y conservan el texto y sus bordes nítidos. Se comprobó en Chromium la iluminación con el puntero y con Tab, la pausa del inventario, la apertura de T02 y el fundido de T03 a 1286, 800, 390 y 320 px. Las pruebas móviles son emuladas. Sigue pendiente la valoración visual de Daniel.

### Marca Oscura en la cabecera · 15 de diciembre de 2026

Daniel pidió situar la Marca a la derecha del título de Inventario. El anillo de puntos ámbar y rojos rodea un centro oscuro. Se dibuja una vez y permanece quieto durante la pausa. El pie conserva el tiempo de escena. En ventanas estrechas el botón muestra solo el anillo y mantiene su nombre accesible.

Se comprobó la cabecera en Chromium a 1286, 577, 568, 390 y 320 px de ancho. Se verificaron las cinco pestañas, el regreso a ambas hogueras desde el inventario y la desactivación de la Marca al llegar. Quedan pendientes la valoración visual de Daniel y la prueba en móvil físico.

### Inventario de muestra y LinkedIn · 15 de diciembre de 2026

Daniel autorizó ejemplos ficticios para dar contenido a las secciones vacías. Estadísticas incluye tres aficiones, Objetos presenta seis proyectos de diseño e ingeniería y Logros reúne cuatro certificados. Los ejemplos se identifican en la interfaz y se guardan en `config/inventario-muestra.json`. Las fichas de Experiencia y Formación conservan los siete hitos del CV. En móvil horizontal se compactaron las celdas para mostrar los seis proyectos a la vez a 568 × 320.

Contacto incorpora el perfil de LinkedIn indicado por Daniel. Se verificaron el resaltado de las tres filas, la navegación con teclado, la apertura de las diez fichas y la recuperación del foco. Chromium abrió el destino de LinkedIn en una pestaña independiente con respuesta simulada. La prueba comprueba la URL y deja fuera el contenido del perfil externo. Las ventanas móviles y el tacto se emularon.
