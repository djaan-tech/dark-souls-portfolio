# Registro de revisiones

## Escaleras de Grandes Archivos y portada · 24 de diciembre de 2026

Los peldaños se dibujan junto con los estantes. Ambos comparten el desplazamiento de las columnas y la misma retícula en la hoguera y en el lector. Los bordes de esta escalera pasan de dos a cuatro píxeles de escena para que el muestreo conserve su relieve. La llama y las chispas siguen en primer plano.

La prueba de perspectiva de `scripts/check_ascii_preview.py` compara la escalera desde el centro y desde dos extremos de la cámara, descontando el movimiento de las columnas. La comprobación pasó a 320, 390, 1158, 1280 y 1366 píxeles de ancho en Chromium. La prueba de repetición del Santuario también detectó diferencias al rebobinar. El visor invalida el fondo guardado cuando el reloj retrocede.

El título del README conserva el nombre DarkSouls III y toma como referencia la trama de puntos de OneRing. El SVG usa los contornos de OptimusPrinceps Regular y amplía los puntos en pantallas estrechas. No requiere instalar la fuente.

## Rendimiento y publicación · 24 de diciembre de 2026

La superficie principal, el lector y las velas comparten un límite aproximado de 921 600 píxeles de dibujo y una densidad máxima de 2. Los elementos HTML mantienen su resolución. En el Santuario y la Herrería se conserva una capa de fondo y se repintan los puntos cuando han cambiado el color o los vecinos que determinan el contraste. Al comparar fotogramas acumulados con un repintado completo en Chromium, el resultado coincidió a 780, 1158 y 1280 píxeles de ancho.

Muestras locales de 1,7 segundos en Chromium, con el puntero sobre el escenario. Se midió la frecuencia del navegador antes y después de optimizar el dibujo. Las vistas móviles usan emulación a densidad 3 en el mismo ordenador.

| Vista | Hoguera, fps | Santuario, fps |
|---|---:|---:|
| 1440 × 900 | 82 → 78 | 60 → 104 |
| 390 × 844 | 92 → 103 | 63 → 86 |
| 844 × 390 | 77 → 100 | 49 → 100 |

La muestra de Hoguera en escritorio bajó ligeramente. Estas muestras cortas no miden el rendimiento sostenido de un dispositivo físico. La publicación autorizada incluye hacer público el repositorio y su historial, mantener `main` como referencia y desplegar desde `feature/web-final`.

## Fase final web · 24 de diciembre de 2026

El propietario eligió como referencia el recorrido local de `/prototype/` y pidió guardar por separado el diseño preliminar. Se mantiene la composición de puntos y el recorrido. La descarga del trono entrega `cv.txt` vacío en ambas versiones. El PDF local sigue fuera de Git. Se conserva el control del tiempo desde un único reloj y se reutiliza el renderizado Canvas. Véanse las [equivalencias](migration/technology-equivalence.md) y las [comprobaciones](migration/migration-roadmap.md).

## Base local de migración · 24 de diciembre de 2026 · #10

El propietario eligió integrar en local el plan, sonidos y el último ajuste de Sobre mí sobre `main` actualizado. La [auditoría de Fase 0](migration/fase-0.md) registra el resultado. Se conserva la observación del formulario del 10 de diciembre como historial. En la versión actual, Contacto ofrece enlaces de correo, GitHub y LinkedIn. La integración mantiene el código del prototipo y deja pendiente la revisión visual.

## Silueta del alma de Sobre mí · 24 de diciembre de 2026

La nueva referencia de Daniel guía la forma del alma. El contorno de puntos se estrecha hasta una sola punta y la base redondeada descansa sobre la peana. Se reduce el halo y se retira la pulsación de brillo solo en este icono.

## Mensajes en escala de grises · 24 de diciembre de 2026

Se ha retirado el dorado de las conversaciones, Sobre mí, las fichas de Herrería, Viajar y Contacto. Los mensajes reutilizan la textura y el marco de puntos del inventario. La escala de grises se aplica dentro de los mensajes, incluido el icono del alma. El inventario y las escenas conservan sus colores. Se comprobó el recorrido a 1158 × 901, escala 1.

## El relato de la hoguera y la luz de los mensajes · 23 de diciembre de 2026

El caballero de la primera hoguera relata el origen del fuego y el despertar de la ceniza. El texto es original y se inspira en los prólogos de [Dark Souls](https://en.wikiquote.org/wiki/Dark_Souls) y [Dark Souls III](https://darksouls3.wikidot.com/prologue). La rueda sobre el personaje o su bocadillo, el teclado y el botón de lectura permiten recorrer la historia sin avanzar de escena.

La ilustración de Sobre mí interpreta el alma dorada de la referencia con tres tamaños de punto. Las iluminaciones de los bocadillos, las fichas y los controles siguen la retícula de cuatro píxeles del inventario.

## Conversaciones y alma de jefe · 23 de diciembre de 2026

Los tres personajes hablan al pulsarlos o activarlos con el teclado. El primero cuenta el sacrificio de Gwyn. El segundo explica la motivación del portfolio y la Guardiana reflexiona sobre la huella de su autor. Son textos originales. Los bocadillos siguen la cámara y se cierran con Esc, con otra pulsación o al cambiar de escena. La marca de Sobre mí lleva una ilustración propia en tonos dorados, inspirada en la referencia de Daniel.

## Mensajes del Santuario y disciplinas de la Herrería · 23 de diciembre de 2026

Daniel facilitó dos referencias de Dark Souls III. La marca del suelo abre tres páginas con un sello de brasas propio. La biografía parte de los datos de trayectoria del CV. Las fichas de las seis disciplinas usan iconos de puntos, texto pautado y ejemplos del recorrido. Los botones y las flechas horizontales cambian de página. Esc devuelve el foco y la tecla I conserva la ficha al consultar el inventario.

Las frases de la Guardiana y del herrero son adaptaciones breves al español de sus diálogos. Las descripciones de los objetos se han escrito para el portfolio. El pie muestra la posición de lectura en lugar de simular valoraciones.

## Ráfaga de fuego y golpe de yunque · 23 de diciembre de 2026

Daniel aportó «gregorquendel-designed-fire-winds-swoosh-04-116788.mp3» y «freesound_community-anvil-hit-2-14845.mp3». La llamarada de 1,65 s combina el soplo inicial y la parte grave de la ráfaga con el fuego anterior. Para el tercer impacto de T02 se recortaron unos 447 ms previos al golpe del yunque y se mezcló la grabación con el martillo sintetizado. Los dos primeros golpes y el bucle conservan el sonido anterior. Las dos mezclas se guardan en WAV mono PCM de 16 bits a 32 kHz.

## Acentos de la hoguera y la Herrería · 23 de diciembre de 2026

La llamarada gana 4,6 dB al pulsar la hoguera y al iniciar el ascenso. El tercer golpe de entrada gana 3 dB al revelarse el herrero. Se conservan las muestras, los tiempos y el volumen del resto de la mezcla.

## Fuego grabado y llegada a cada zona · 23 de diciembre de 2026

Daniel pidió una hoguera más suave y realista y un aviso de llegada en el estilo de la música de fondo. Las brasas y la llamarada proceden del archivo «ronkoster2023-fireplace-with-crackling-sounds-2-min-rk-178392.mp3» facilitado por Daniel. Se han atenuado los extremos del espectro y los picos del crepitar. El bucle dura 72 segundos con un cruce de dos segundos entre los extremos.

El acorde de llegada es una composición original de 2,85 segundos con un ataque grave y resonancias afinadas con la música de fondo. Se tomó como referencia [Dark Souls New Area Sound](https://www.myinstants.com/es/instant/dark-souls-new-area-sound/). Suena una sola vez al aparecer cada título de zona en T05 y T06. Los tres archivos WAV son mono, PCM de 16 bits a 22 050 Hz y se cargan localmente al activar los efectos. La música y los golpes del martillo mantienen sus controles y niveles.

## Música, hogueras y yunque · 23 de diciembre de 2026

Daniel pidió incorporar «Firelink Shrine - 16-bit Ambient», separar el control de música y mejorar los efectos. En la copia local, la nota musical inicia o pausa la pista aportada por Daniel. Se reproduce en bucle al 27 % y continúa entre escenas. No se carga hasta pulsar el botón. El altavoz permite activar solo los efectos y conserva la preferencia tras un nuevo gesto. Al abrir el inventario o dejar la pestaña se interrumpe el audio y al volver se respetan las selecciones.

Se sustituye el viento periódico por un fondo grave con chasquidos irregulares en las dos hogueras. Al pulsar «Viajar» o iniciar el ascenso se oye una llamarada. La entrada de la Herrería y los golpes en bucle siguen los tiempos de T02. Los efectos se generan en local con Web Audio. La pista queda en la copia de trabajo, pendiente de verificar permisos antes de cualquier publicación.

## Herrería · Hueco del arco derecho · 23 de diciembre de 2026

Daniel señaló los puntos que aparecían a la derecha del herrero. Se redujo la luz de fondo bajo el umbral de la trama y se despejó la zona de polvo flotante. Se mantienen los destellos del golpe y el contorno del arco.

## Hierro y luz frontal · 23 de diciembre de 2026

Daniel pidió retirar el azul del hierro en la Herrería y llevar los haces de Grandes Archivos al primer plano. El espadón y las herramientas, la cabeza del martillo y el yunque usan tonos plateados. Se conservan el latón de la empuñadura y el reflejo del hierro caliente. En la biblioteca, la luz entra por encima de la cámara y alcanza las losas delante de la hoguera. La entrada de los haces permanece fija y su reflejo sigue la perspectiva del suelo.

Se revisaron las dos escenas en Chromium a 1158 × 901 y escala 1, con el ratón sobre el metal y la cámara de Grandes Archivos en el centro y en dos esquinas opuestas.

## Partículas, iluminación y profundidad · 23 de diciembre de 2026

Daniel pidió una revisión del ambiente en la rama `feature/detalles`, creada desde `0016467`. Las hogueras proyectan luz sobre el suelo y desprenden brasas con estelas cortas. En el Santuario entra luz por la bóveda y cada grupo de velas ilumina su apoyo. En la Herrería el reflejo del yunque responde a los golpes. El polvo desciende entre los estantes de Grandes Archivos. En Contacto la bruma se concentra sobre las losas. Los diálogos y el lector suavizan el fondo sin desenfocar los textos. Se mantiene la distribución del inventario.

El desenfoque se aplica antes de las figuras superpuestas, los rótulos y las chispas. El reloj del recorrido controla la deriva del polvo y la bruma. Con movimiento reducido se omiten el polvo y las estelas nuevas, se fija la bruma y se conserva la animación anterior de las llamas.

Se comprobó en Chromium a 1158 × 901 y escala 1 el recorrido, las siete velas, el viaje, el lector, los diálogos, la pausa del inventario, la reanudación y el cambio de preferencia de movimiento. Una prueba reproduce la cortina manual de T02 a los 280 ms y comprueba que la franja oculta quede negra. Pasaron 44 pruebas Node, 8 Python y la validación del proyecto. Quedan pendientes la valoración de Daniel y la revisión móvil final.

## Santuario y Contacto · Cámara y laterales · 23 de diciembre de 2026

Daniel amplió el paralaje del Santuario tomando la primera hoguera como referencia. Las columnas acompañan a los arcos. Los tronos, las plataformas y los escalones se desplazan a otra profundidad, junto con las velas, sus reflejos y las zonas de interacción. Las velas centrales permanecen sobre su escalón. El caballero y la Guardiana comparten con sus sombras el desplazamiento de la fila de losas que pisan. La marca sigue su propia fila del suelo.

En Contacto el sombreado se aplica al encuadre después de proyectar las losas. Así las zonas descubiertas por la cámara reciben el mismo tratamiento a izquierda y derecha. Se revisaron las dos escenas en Chromium a 1158 × 901 y escala 1.

## Santuario, Grandes Archivos y Herrería · 23 de diciembre de 2026

Daniel señaló cuatro ajustes. En el Santuario solo se desplazan los arcos de fondo. Las velas, sus reflejos y la zona que abre Trayectoria mantienen la posición. El caballero y la Guardiana comparten la línea de apoyo del suelo. En la Herrería, los dos arcos interiores se desplazan más despacio que la cámara, detrás de los pilares. El arco principal permanece unido al muro y a las armas. Los seis carteles siguen fijos en pantalla.

En Grandes Archivos los lomos estrechos cambiaban de brillo al cruzar la trama de puntos. El muestreo ahora acompaña a los estantes. En 33 posiciones de cámara con la animación detenida, la diferencia entre el mínimo y el máximo del canal verde medio de una franja de libros de la izquierda pasó de 7,72 a 0,25 sobre 255.

Se comprobó en Chromium a 1158 × 901 y escala 1. Se añadieron pruebas de movimiento de los arcos, estabilidad del primer plano y brillo de los libros. La revisión de móvil queda para el final del proyecto.

## Herrería · Carteles fijos · 23 de diciembre de 2026

Daniel pidió mantener los textos en pantalla y tomar como referencia el movimiento del mensaje final. La cámara aplica al taller el mismo desplazamiento que a la inscripción de Contacto. Los seis carteles mantienen su posición y tamaño. El texto y los bordes se iluminan al pasar el ratón o recibir el foco.

## Herrería · Cámara y armas · 23 de diciembre de 2026

Daniel pidió fijar las armas al muro. El espadón seguía al suelo, el escudo a las columnas y los arcos se desplazaban en sentido contrario. La Herrería comparte ahora un único desplazamiento de cámara entre el decorado, los carteles, el herrero y el punto de impacto. El sombreado cubre el margen que descubre la cámara. Se conservan el color al pasar el puntero y la ceniza.

En Chromium a 1158 × 901 y escala 1 se comprobaron el centro y las dos esquinas opuestas. La prueba de cámara compensa la traslación y compara el decorado píxel a píxel en el mismo instante. También se verificaron los tres impactos de entrada, los seis carteles y la salida hacia Contacto. Queda pendiente la valoración visual de Daniel.

## Inventario · Trama ASCII dots · 21 de diciembre de 2026

Daniel pidió conservar la distribución y trasladar el acabado de las escenas a los iconos, los marcos y el fondo. Los iconos usan la retícula de píxeles de las escenas, con un paso más fino para las miniaturas. La selección y la pieza ampliada conservan el color. Los arcos del fondo se dibujan con tres tamaños de punto. Las líneas de los paneles y la cuadrícula son punteadas.

Se compararon las posiciones y dimensiones de los elementos HTML visibles antes y después en Chromium a 1158 × 901 y escala 1. Coincidieron los 115 del perfil, los 123 de Objetos y los 147 con la ficha abierta. Se comprobaron las cinco categorías, las 17 fichas y la navegación con teclado y ratón. Pasaron 44 pruebas Node, 8 Python y la validación del proyecto. La valoración artística queda pendiente de Daniel.

## Inventario · 21 de diciembre de 2026 · P08, P09, P10 y P15

Daniel pidió acercar el inventario a las referencias de Dark Souls III y conservar la trama de puntos del portfolio. La vista de escritorio agrupa las cinco pestañas sobre la cuadrícula de 5 × 5 y reserva las otras columnas para la pieza seleccionada y el estado del personaje. Estadísticas conserva el perfil, las herramientas y los idiomas en tres columnas. Los dibujos son originales. Se mantienen los datos del CV y las etiquetas «De muestra».

En local, abrir `/prototype/?v=inventario-1` con I, cambiar la categoría con Q o E y recorrer las piezas con las flechas. Enter inspecciona la pieza desde su celda o la pestaña activa. Esc cierra una capa e I cierra el inventario completo.

Comprobado en Chromium a 1158 × 901 y escala 1. Se recorrieron las 17 fichas, se verificaron el foco y el cierre con Esc y clic exterior, y se probó la Marca en las dos zonas. En Revisión se compararon el lienzo y el tiempo durante la pausa en T01–T07 y el retroceso. En Recorrido se comprobó también la reanudación de T01 en marcha. Pasaron la validación del proyecto, 44 pruebas Node y 8 Python. Quedan pendientes otras resoluciones, la prueba en móvil físico y la valoración visual de Daniel.

## Recorrido · Paralaje y ceniza en todas las escenas

Se comparte la respuesta de la primera Hoguera, incluida la pausa de 66 ms antes del retorno de la ceniza. En los personajes, la señal y las velas se separa la tinta gris después de componer sus tramas. El color queda en la posición original de cada punto. Las chispas de contacto y del golpe del martillo se pintan al final.

Los controles siguen al trono, las velas, las marcas, los carteles y las dos hogueras. El mapa de Trayectoria tiene una cámara independiente. Las estanterías del lector se atenúan bajo las notas y el fondo deja de repintarse al asentarse la ceniza. Las fichas, los diálogos y el texto de las notas mantienen su posición.

Comprobación local a 1158 × 901 y escala 1. Se recorrieron las escenas, el mapa, el fundido manual, Contacto, la Marca Oscura, el viaje entre hogueras y la navegación entre notas. Se comprobó el movimiento reducido en la Hoguera y el Santuario. Se mantienen los modos locales de revisión y comparación.

## Primera Hoguera · Profundidad 2,5D

El suelo sigue a las columnas en la unión con el muro y a la llama en la base de la hoguera. La misma proyección sitúa al caballero sobre las losas. Los arcos se mueven levemente en sentido contrario a las rocas. El título permanece fijo y «Viajar» acompaña al fuego.

Se comparó el mismo recorrido a 1158 × 901 con escala 1. Se verificaron los extremos, el encuadre central, el movimiento reducido, el inventario y las transiciones.

## Primera Hoguera · Pausa de la ceniza

Se añaden 66 ms antes de iniciar el retorno de cada punto gris. El color se retira de inmediato y un nuevo impulso cancela la espera. La pausa se omite durante T01.

## Primera Hoguera · Recolocación de la ceniza

Se conserva el empuje del cursor y el cálculo de color. Al retirarse el puntero, los puntos más alejados regresan con una ligera curva y velocidades distintas. Los últimos píxeles se recogen más deprisa. La prueba comprueba que la distancia de cada punto a su celda disminuye hasta cero.

## Primera Hoguera · Movimiento de Tailor’d

Se recupera el cálculo por distancia al cursor del [módulo de referencia](https://www.tailord.design/assets/AsciiHomepage-DCtVW9d7.js). El radio es de 180 px, el empuje de referencia de 52 px y la interpolación del 26 % por actualización de 33 ms. Se retiran las corrientes y los umbrales de velocidad. La trama de color del portfolio conserva su posición y responde gradualmente a la cercanía del puntero.

## Primera Hoguera · Continuidad del barrido

El efecto se actualiza en cada fotograma. La velocidad se calcula con el tiempo entre eventos y se mantiene hasta 80 ms cuando faltan muestras. El color se cierra a partir de 700 px/s y vuelve a abrirse al bajar a 540 px/s. Se conserva el máximo de 126 px hasta 300 px/s. Al acelerar, la ceniza gris se eleva y deriva con el gesto mientras disminuye el empuje radial.

## Primera Hoguera · Apertura por tramos

Se mantiene el radio máximo de 126 px hasta 350 px/s. A 650, 950, 1300, 1700 y 2300 px/s el radio objetivo es del 80 %, 60 %, 40 %, 20 % y 0 %, respectivamente. Entre niveles se interpola suavemente. La mediana de tres muestras evita cierres por picos aislados. Se conservan el movimiento de la ceniza y la mezcla de los bordes.

## Primera Hoguera · Transición suave

Se retiró el borde tostado. La mezcla de color y ceniza varía ligeramente por punto en una franja de unos 100 px a máxima apertura. El centro permanece en color y la respuesta a la velocidad se conserva. Verificado en Chromium a 1158 × 901 sobre el caballero y la piedra.

## Primera Hoguera · Borde de papel quemado

Un radio compartido fija el contorno del color en torno al cursor. La textura del papel varía el borde hasta seis píxeles y tiñe una franja de puntos en tonos tostados. La ceniza conserva su movimiento independiente. Se comprobaron los gestos rápidos y lentos sobre el caballero y la piedra a 1158 × 901.
## Primera Hoguera · Apertura por velocidad

Se recuperó la base ash-12. El empuje de la trama gris sigue la fórmula del [módulo público de Tailor’d](https://www.tailord.design/assets/AsciiHomepage-DCtVW9d7.js), con 180 px de radio, 52 px de desplazamiento de referencia y un 26 % de interpolación por actualización de 33 ms. La variación por celda usa una semilla estable para que la trama sea reproducible.

La capa de color es propia del portfolio. A 0,72 px/ms la intensidad objetivo se reduce a la mitad y al frenar se recupera progresivamente. Los puntos de color permanecen en la retícula original. Se conservan el paralaje, las chispas de contacto y el reloj de T01.

## Primera Hoguera · Anchura según la velocidad

La anchura del centro de color disminuye hasta un 58 % al acelerar. La ceniza se reparte en dos corrientes orientadas por el último movimiento. La trama de color conserva su posición. Se comprobaron los barridos, el cambio de sentido y la pausa a 1158 × 901.

## Primera Hoguera · Dispersión lateral

La ceniza combina una separación mínima respecto al trazo con corrientes tangenciales y distancias propias de cada punto. El centro conserva la trama de color. La recuperación sigue una curva cúbica y supera el 79 % a los 200 ms. El ritmo se ajustó por aproximación a partir del cambio de luminosidad observado en una zona de [Tailor’d](https://www.tailord.design/) al retirar el cursor.

## Primera Hoguera · Ceniza lateral

Se elimina la expansión por tiempo de reposo. El centro del trazo conserva la retícula de color fija y queda libre de ceniza gris. La velocidad modula la anchura del trazo. Los puntos conservan el desplazamiento lateral al iniciar el retorno. Pruebas de reposo prolongado, inversión del gesto y entrada en T01.

## Primera Hoguera · Nitidez en la trama ASCII

La trama de color permanece fija y visible durante toda la pausa. La nitidez avanza desde el centro mediante la luminosidad y saturación de los puntos. Se retiró la superposición del dibujo continuo. En Chromium a 1158 × 901 se comprobó la separación entre puntos sobre el casco y la capa tras 3,8 segundos de reposo.

## Primera Hoguera · Halo de tamaño constante

El radio de referencia permanece en 226 unidades durante el gesto y en reposo. La nitidez progresa desde el centro hacia los bordes durante 720 ms. Se conserva el contorno irregular de la trama.

## Primera Hoguera · Apertura de la trama

Los puntos grises se desplazan desde su celda hacia destinos distintos alrededor del cursor. La capa nítida queda debajo de la ceniza. Al reanudar el gesto los puntos regresan al dibujo y recuperan su tamaño.

## Primera Hoguera · Dibujo nítido en reposo

El centro de la zona ampliada muestra el dibujo a resolución de pantalla con el mismo reloj y paralaje. Se mantiene visible durante toda la pausa. Los puntos reaparecen al mover o retirar el cursor. Verificado en Chromium a 1158 × 901.

## Primera Hoguera · Color en reposo

Tras 180 ms de pausa, el radio de referencia del color pasa de 226 a 372 unidades en 720 ms. El contorno conserva la variación de cada punto. Al mover el cursor, el nuevo trazo recupera el radio inicial y el anterior se desvanece con la ceniza.

## Primera Hoguera · Respuesta directa

Prueba de movimiento más contenido inspirada en [Tailor’d](https://www.tailord.design/). Las corrientes de ceniza cambian con la posición y la velocidad del cursor desde el primer fotograma. La amplitud base baja de 103 a 44 unidades. Al salir del trazo, la intensidad disminuye de inmediato y se agota entre 326 y 480 ms. Se mantienen el paralaje, las coordenadas del color y las chispas de contacto.

## Ceniza y contacto con el fuego

La velocidad del barrido determina el alcance y la dirección del gesto arrastra la trama gris. La capa de color permanece en su plano. Un nuevo gesto puede desviar puntos que todavía están en el aire.

Al cruzar o tocar una llama, las dos hogueras y la fragua lanzan hasta 17 chispas. Las velas del Santuario y del mapa lanzan 7. El efecto se interrumpe al cambiar de escena y se desactiva con movimiento reducido.

## Primera Hoguera · Estela de ceniza

Tomamos el movimiento de [Tailor’d](https://www.tailord.design/) como referencia. El gesto del ratón arrastra los puntos grises en direcciones distintas para evitar que se acumulen en un anillo. Cada punto tarda entre 1,26 y 1,85 segundos en volver. El color queda en su posición dentro de cada plano del paralaje.

Un 1,2 % de los puntos puede encenderse en ámbar durante 480 ms como máximo. Las chispas se apagan al comenzar T01. Pendiente de valoración visual a 1158 × 901.

## Primera Hoguera · Desplazamiento de la trama bajo el cursor

Daniel pidió retirar el efecto de quemado. Los puntos grises se apartan al pasar el puntero y dejan ver los materiales en sus posiciones originales. Cada celda conserva su diámetro y tiene una trayectoria propia. El desplazamiento y el color se estabilizan al detener el ratón. La vuelta a la trama tarda 520 ms y se pausa con Inventario.

Esta revisión retira el borde encendido, la emisión de cenizas y chispas del puntero, el sonido asociado al roce y la expansión de color al iniciar T01. Se conservan las brasas de la hoguera, el paralaje reforzado, el ambiente sonoro y la llamarada original de la transición. Los valores de `bonfire.radius`, `bonfire.displacement` y `bonfire.recoveryMs` permiten ajustar el efecto.

## Primera Hoguera · Profundidad reforzada y efectos ambientales

Daniel pidió aumentar la diferencia entre planos y aplicar los demás efectos al primer encuadre. Los límites horizontales pasan de 3/9/20/36 a 2/14/39/82 unidades. Los cuatro planos se guardan por separado y reciben el último evento del ratón sin interpolación. El control de viaje se desplaza junto al fuego. [La vista de comparación](http://127.0.0.1:8000/prototype/?sinParallax) conserva el revelado circular anterior y omite los extras.

La sección `bonfire` de la configuración ajusta el quemado, el rastro de unos 600 ms, las cenizas, la bruma, la luz y el halo. Al avanzar, T01 propaga el color desde el fuego y lo apaga en el fundido existente. Los gestos táctiles permiten revelar sin mover la cámara. La opción de movimiento reducido desactiva los nuevos efectos visuales.

El audio es síntesis original con Web Audio, ruido filtrado y ráfagas breves. El botón global junto a Inventario empieza apagado. Tras activarlo, el navegador puede recordar la preferencia. Cada nueva carga espera un gesto antes de generar sonido. El ambiente solo suena en la primera Hoguera y su salida por T01. Queda pendiente la valoración de Daniel.

## Primera Hoguera · Prueba de profundidad 2,5D

Daniel pidió aislar el paralaje para valorar la profundidad antes de añadir otros efectos. La referencia es `2c39eef`. En el recorrido local se puede alternar entre [la prueba](http://127.0.0.1:8000/prototype/) y [el encuadre original](http://127.0.0.1:8000/prototype/?sinParallax). Ambas vistas conservan el revelado cromático de la fase de color. Revisión mantiene el encuadre de referencia.

Los límites horizontales y verticales de `hearthDepth` se expresan en unidades del dibujo de 1280 × 720. Los arcos, columnas, suelo y rocas se componen antes de muestrear los puntos. El título permanece fijo. Al salir del dibujo se conserva el último ángulo. Inventario, T01 y el viaje mantienen la perspectiva visible al activarse. Con movimiento reducido se omite el paralaje.

Para comparar en Chromium a 1158 × 901, llevar el ratón del centro a cada esquina y observar los arcos detrás del casco y las rocas frente al pavimento. Comprobar también la pausa con I, el clic en Viajar y la salida hacia el Santuario desde un extremo. La intensidad queda pendiente de la valoración de Daniel. BF-02 y BF-03 son identificadores del plan local.

## Grandes Archivos y brillo de las chispas

El mapa de color de la biblioteca comparte la geometría de los libros, estantes y pilares con la trama original. La cámara desplaza ambas capas juntas al abrir el lector. Los fundidos de entrada y regreso de Trayectoria recuperan el ámbar sobre negro. Las chispas de las hogueras y el martillo comparten el núcleo claro y el halo corto.

En Chromium a 1158 × 901 se revisaron las dos estanterías, el suelo y la entrada al lector. En el recorrido público se comprobó el brillo durante el negro en ambos sentidos entre el Santuario y Trayectoria y la vuelta a gris al terminar.

## Chispas sobre la capa gris y ajuste de materiales

Las chispas de las dos hogueras y del martillo son la única excepción al blanco y negro fuera del puntero. Las llamas, las velas de Trayectoria, el resplandor del yunque y las partículas de Contacto siguen dentro de la máscara. Las losas usan grises cálidos y la piel del herrero conserva tonos naturales durante el golpe.

En Chromium a 1158 × 901 se compararon las dos hogueras, los tres golpes de entrada y un golpe del bucle con sus partículas aisladas. Sin el puntero sobre el dibujo, todos los píxeles en color coincidieron con las chispas. Entre golpes la Herrería quedó en gris.

## Blanco y negro en todo el recorrido inmersivo

La capa superior queda en escala de grises en los cinco escenarios, las transiciones y Trayectoria. Este criterio sustituye los anteriores sobre color ambiental y chispas permanentes. El ratón revela los materiales, las figuras, las llamas y sus reflejos dentro del mismo círculo. La máscara puede moverse y apagarse incluso con T02 detenido mediante la rueda.

En Chromium a 1158 × 901 se comprobaron las cinco escenas, las siete velas y una ficha seleccionada. Las capturas completas en reposo tenían los tres canales RGB iguales en todos los píxeles. Al pasar el ratón por los personajes, las velas y los objetos, el color quedó dentro del círculo. También se midieron 27 fotogramas de las ocho transiciones en reposo, incluidos los tres impactos de la fragua.

## Continuidad entre el Santuario y Trayectoria

El mapa de velas utilizaba la máscara monocroma de la Hoguera y un tinte azul uniforme. Ahora comparte con el Santuario la iluminación bajo el cursor, el paso de la trama y la paleta de piedra y metales. Las velas proyectan reflejos sobre los puntos de las losas. Formación conserva el azul y Experiencia el ámbar.

En Chromium a 1158 × 901 se compararon el reposo, el paso del puntero y la ficha abierta. Se verificaron las siete descripciones, la conservación de la selección tras abrir Inventario y los fundidos con chispas al entrar y volver con la rueda.

## Materiales de los objetos y personajes

El Santuario y la Herrería conservan más color al retirar el puntero. Los tronos, los escudos, las armas, las herramientas, los lingotes y el barril distinguen telas, esmalte, latón, madera y acero. La armadura, la espada, la túnica y las manos toman sus colores de la posición de cada punto dentro de la figura. La barba, el pelo, la piel, la manopla y el martillo del herrero siguen las transformaciones de sus respectivas articulaciones.

Se revisaron ambos lados de los dos escenarios y la figura central del herrero en Chromium a 1158 × 901. Los detalles de esmalte y latón son una interpretación artística. Queda pendiente la valoración de Daniel.

## Iluminación del Santuario y la Herrería

Se usaron como referencias de luz y color `01_santuario_original.webp`, `herrero.jpg` y `herrero2.jpg`. El recorrido deja una pequeña parte del color en reposo y muestra la paleta completa bajo el cursor. La máscara reduce la saturación hacia el exterior, conservando el brillo propio de cada material en los puntos más claros.

El Santuario combina pizarra azul, tronos granate y reflejos que fluctúan con las velas. En Herrería, el cabello plateado, la piel, los guantes y el acero tienen degradados ligados a la postura. Los reflejos del yunque siguen los impactos del reloj. Se comprobaron los dos planos en reposo y con el cursor a 1158 × 901 en Chromium, además del negro de los ocho clips. La valoración artística queda pendiente.

## Color interactivo en todos los planos ASCII

En `feature/arte-02-color-recorrido`, el radio y los fundidos de la Hoguera acompañan las ilustraciones y los clips del recorrido. La subcapa recupera los tonos de los arcos y las figuras del Santuario, el hierro y el cuero de la Herrería, las losas de Contacto y la madera de Grandes Archivos. En Trayectoria, el reloj de la consulta controla la máscara sobre la piedra y los hilos. Las siete luces mantienen su código de color.

El lector, los diálogos y el visor de revisión conservan su presentación. En Chromium se recorrieron los cinco escenarios y el mapa a 1158 × 901. Se comprobó el aumento de píxeles con color al mover el ratón, la apertura de una ficha y de Contacto, el viaje a Grandes Archivos y el regreso desde el lector. Pendiente de valoración visual de Daniel.

## Nitidez a pantalla completa y color de la Hoguera

La trama del recorrido se dibuja a la resolución física del lienzo. Los centros de los puntos mantienen un paso entero de píxeles para evitar bandas al escalar. La máscara del puntero comparte esa resolución y se superpone sin interpolación adicional. El visor de revisión conserva el lienzo de 1280 × 720.

La subcapa recupera contraste cromático en la tela, el cuero y la piedra. Se limita la ganancia en los reflejos anaranjados del fuego. Se mantienen los matices de `frame1.png`, la luminosidad de la trama, las chispas y el radio del puntero.

En Chromium se compararon capturas a 1158 × 901 y 1920 × 1080. En una superficie de prueba uniforme, todas las columnas interiores de puntos sumaron la misma intensidad de verde a esas dos resoluciones y al 125 % de escala en la primera. Queda pendiente verlo en el monitor de Daniel.

## Paleta de la subcapa de la Hoguera

Tras una prueba en azul pizarra, Daniel indicó usar la paleta de `frame1.png`. Se midieron la columna izquierda (#332b22), la derecha (#1f1f20), la tela (#2a3835), el cuero (#40291f) y la llama (#ffd093). La subcapa conserva las diferencias de color del dibujo continuo al ajustar la luminosidad a la de cada punto. Si un canal supera el rango disponible se reduce la saturación sin cambiar el matiz. Se mantienen la máscara, el reloj, las chispas y el plano monocromo en reposo.

## Sexta prueba de la Hoguera · 15 de diciembre de 2026

Daniel pidió un radio fijo y un 140 % más de superficie de color. La referencia elegida es el máximo de la quinta prueba. Multiplicar los 210 px anteriores por la raíz cuadrada de 2,4 da 325,33 px en el plano de 1280 × 720. La máscara conserva el borde suave y sigue al ratón sin medir su velocidad. Solo cambia la opacidad al entrar y salir del lienzo. Se mantienen las chispas ámbar y el alcance de la prueba en la primera Hoguera inmersiva.

En Chromium, tres capturas del mismo instante y destino del puntero coincidieron píxel a píxel tras un movimiento rápido, uno lento y en reposo. También se verificaron las chispas y la extensión del color a 1366, 390 y 320 px de ancho. La valoración visual y la comprobación en dispositivo físico siguen pendientes.

## Quinta prueba de la Hoguera · 15 de diciembre de 2026

Daniel pidió ampliar la zona de color y dejar solo las chispas en color sobre la primera Hoguera en blanco y negro. El radio máximo pasa de 138 a 210 px en la composición de 1280 × 720. El radio mínimo de 26 px, la velocidad de respuesta, la suavidad del borde y los tiempos de los clips se conservan.

Las 76 partículas ascendentes conservan sus trayectorias y su reloj. Se dibujan una sola vez como puntos ámbar sobre ambas capas y se atenúan antes de alcanzar el subtítulo. La llama y el resto de la escena quedan en gris fuera del puntero. El cambio se limita a la Hoguera inicial inmersiva.

En Chromium se comprobaron las chispas y el alcance del color a 1366, 390 y 320 px de ancho. A 1280 × 720 se midieron radios visibles de 26 px al cruzar rápido, 189 px al frenar y 209 px al detenerse. La comparación de fotogramas sincronizados con y sin puntero conservó todos los huecos negros y todos los píxeles visibles. Se comprobaron los regresos por la Marca, Viajar y retroceso. Quedan pendientes la valoración de Daniel y la prueba en móvil físico.

## Cuarta prueba de la Hoguera · 15 de diciembre de 2026

Daniel pidió que ambas capas tuvieran la misma trama ASCII dots. La Hoguera inicial inmersiva toma una sola muestra por punto para fijar su posición, diámetro y respiración en las dos capas. La superficie es monocroma. La capa inferior usa la proporción entre los canales de color de `frame1.png`. La composición de Canvas mantiene la luminosidad de la trama, de modo que el valor RGB final se adapta a la luz de cada punto. El dibujo continuo de la tercera prueba deja de mostrarse.

El movimiento rápido reduce el radio a 26 px y al frenar se abre hasta 138 px, medidos en la composición de 1280 × 720. La velocidad se calcula con el reloj de escena. El efecto se limita al color y no desplaza ni agranda los puntos. En el inventario de esta Hoguera la Marca se ilumina al pasar el ratón y sigue desactivada para el regreso.

En Chromium se compararon fotogramas sincronizados con y sin color sobre el caballero, la hoguera, el título y el muro. Ningún píxel negro se encendió ni se perdió un píxel visible. La diferencia máxima de luminosidad fue de medio nivel sobre 255 por redondeo. La prueba queda pendiente de valoración visual de Daniel y de comprobación en dispositivo físico.

## Tercera prueba de la Hoguera · 15 de diciembre de 2026

Daniel pidió acercar la Marca Oscura a la silueta adjunta y retirar el efecto de fuego del puntero. El nuevo contorno irregular incluye las puntas altas y las llamas interiores del borde inferior. La silueta es marfil sobre el inventario oscuro para conservar el contraste.

Solo la Hoguera inicial del recorrido inmersivo queda en blanco y negro, incluidos los puntos del fuego, el título y los controles. Bajo el ratón se dibuja la escena original a resolución completa con el mismo reloj de animación. Se recuperan los tonos planos del cuero de `frame1.png` en la capa inferior. La máscara de 110 px mezcla las capas únicamente en el 42 % exterior del radio cuando el puntero está en reposo. Se retiran la separación de puntos y el realce de brillo y saturación. Se mantienen los 0,12 s de seguimiento y los 0,45 s de salida.

El plano de la Hoguera se funde en blanco y negro al viajar, al usar la Marca o al retroceder desde el Santuario. T01 conserva el encendido y el ascenso de las chispas en color. El ratón solo descubre el dibujo cuando la escena está en reposo. El visor interno conserva la paleta anterior.

En Chromium a 1280 × 720 se verificaron los tres canales iguales en todo el lienzo en reposo, las muestras de capa, casco y cuero de la referencia al pasar el ratón y la continuidad en T04, T05, T06 y retroceso. La valoración visual de Daniel y la prueba en móvil físico siguen pendientes.

## Segunda prueba de la Hoguera · 15 de diciembre de 2026

Daniel pidió simplificar la Marca y ajustar el color de la primera escena a `frame1.png`. El icono del inventario queda en un solo aro de 40 puntos ámbar. Se mantiene la diferencia de luminosidad entre el estado disponible y el desactivado.

La capa de color utiliza el dibujo de la Hoguera previo a la conversión a puntos. Se comprobaron en la referencia los tonos de la tela (`#2a3835`), el casco (`#76604b` y `#473c31`) y el cuero (`#614737`). Se realzan la luz y el contraste de los puntos para compensar el fondo negro. La mezcla de color llega al 100 % en el centro y se difumina en el 42 % exterior del radio. Se conservan el movimiento, los tiempos y la composición. El resto de escenarios y `?revision` siguen sin esta interacción. Pendiente de valoración visual.

## Marca Oscura y prueba de luz en la Hoguera · 15 de diciembre de 2026

Daniel aprobó los diez criterios A01–A10 para una prueba local en `feature/arte-01-marca-y-color`. La revisión visual sigue pendiente. La Marca del inventario tiene un centro circular con brasas finas en el exterior. Se ilumina al recibir el puntero o el foco cuando es posible regresar a la hoguera.

Solo la Hoguera inicial inmersiva revela el color de la piedra, el acero, la tela y el cuero bajo el ratón. El radio es de 110 px sobre 1280 × 720, con intensidad del 62 %, borde difuminado en el 70 % del radio y separación máxima de 1,4 px. El seguimiento y la salida usan 0,12 y 0,45 s del reloj de escena. Se mantienen los tiempos de los clips. El visor `?revision` permite comparar sin la iluminación.

En Chromium se compararon fotogramas sincronizados con la copia inmersiva anterior a 950, 1090, 1280, 1440 y 1600 px de ancho. Coincidieron el reposo y las regiones de control fuera del puntero. A 1280 px se comprobaron también el centro de la llama, la recuperación, Inventario, Viajar, movimiento reducido, el inicio y negro de T01, el Santuario y el regreso por la Marca. Se verificó el tacto emulado a 390 px. Quedan pendientes el dispositivo físico y la decisión de Daniel sobre otros escenarios.

## Acabado definitivo · Fase 01 · 15 de diciembre de 2026

La rama ASCII queda como referencia en `66f0071`. La nueva rama local adapta el visor a la ventana con encuadre completo, navegación mínima y acceso a Inventario en la esquina superior derecha. El selector de modos y las herramientas de diagnóstico se reservan para `?revision` en la interfaz local. Se conservan el reloj, las composiciones, las interacciones y los tiempos. Pendiente de valoración visual.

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

## Verificación del animatic local · 2026-12-10 · #8

Referencia: [visor local](http://127.0.0.1:8000/prototype/), en un navegador de escritorio. Esta entrada documenta lo observado en la copia de trabajo local, no en la versión publicada en GitHub. Las notas anteriores quedan como historial de diseño.

| Comprobación | Resultado observado |
|---|---|
| T01 y About me | La rueda inicia el clip de 5,500 s. Pasa por negro y encuadra primero los arcos. En Revisión, la Guardiana permanece a la derecha y el caballero entra por la izquierda con pose fija una vez estabilizado el plano. Al llegar, `Leer marca` está cerrada; al pulsarla se abre `About me`. |
| Herrería y Contacto | En T02 se observó la apertura circular sobre la herrería. En Contacto, `Invocar contacto` abre un formulario de prueba con `Simular envío`; no se introdujeron ni enviaron datos. |
| Ida a Grandes Archivos | `Viajar → Grandes Archivos` muestra su título en la segunda hoguera. Otro avance abre el lector, con árbol de notas y zona de lectura. |
| Vuelta desde el lector | `Marca Oscura` vuelve a la hoguera de Grandes Archivos. Desde allí, `Viajar → Santuario de Enlace del Fuego` muestra el título en la hoguera inicial. No arranca la intro al desaparecer: una nueva acción de rueda inicia T01. |
| Inventario | Se abrió desde el lector y durante T01. En el clip se mostró `Reloj en pausa` y, al cerrar, el recorrido avanzó desde el punto de pausa. |

Alcance de esta revisión: documentación y comprobaciones puntuales de escritorio; no es una pasada completa de P01–P18. No se modifican código, configuración, recursos ni funcionamiento del visor.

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
