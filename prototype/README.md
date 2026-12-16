# Animatic local · Previsualización cinematográfica

En la fase 01, la ruta predeterminada abre el recorrido inmersivo. Para usar los controles de revisión descritos aquí, abre [el visor interno local](http://127.0.0.1:8000/prototype/?revision) y selecciona Revisión.

El visor reúne las escenas y los clips del portfolio en Canvas 2D con controles de revisión y un recorrido interactivo.

## Abrir el visor

Desde la raíz del repositorio, inicia un servidor local y abre [el reproductor](http://127.0.0.1:8000/prototype/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

En Windows puedes sustituir `python` por `py -3`. Sirve la raíz para que el visor cargue `config/timeline.json`. Usa un navegador moderno. El visor funciona sin instalar paquetes y usa recursos locales.

Para habilitar la descarga en tu copia local, coloca el PDF original del paquete de referencias en `prototype/cv.pdf`. Git excluye este archivo. El enlace del trono es relativo al prototipo.

## Recorrido

### Prueba de color en la Hoguera inicial

En [la versión inmersiva](http://127.0.0.1:8000/prototype/), deja el puntero sobre Inventario. Solo las chispas que ascienden desde la Hoguera mantienen su color ámbar. La llama, el caballero y el entorno quedan en blanco y negro.

Cruza la escena con el ratón y frena entre la llama y el caballero. La zona que revela los tonos de `frame1.png` mantiene un radio de 325,33 px en la composición de 1280 × 720 a cualquier velocidad. Ambas capas usan los mismos puntos, con el mismo diámetro, posición, movimiento y luminosidad. Al salir del lienzo, el color se retira en 0,45 s y quedan las chispas. El [visor interno](http://127.0.0.1:8000/prototype/?revision) conserva la versión anterior de la escena.

La prueba se desactiva con movimiento reducido y al abrir Inventario o Viajar. Los gestos táctiles, los clips y los demás escenarios mantienen su funcionamiento. Pulsa **I** en la Hoguera inicial y pasa el ratón por la Marca Oscura. El aro se ilumina y sigue desactivado porque ya estás en el destino.

En `config/timeline.json`, `hearthReveal` define el radio fijo en píxeles de la composición de 1280 × 720, el ancho del borde suave como fracción del radio y los tiempos de entrada y salida en segundos.

### Navegación

- **Hoguera → Santuario.** La página abre en la hoguera. Usa la rueda sobre el visor, las flechas, Re Pág y Av Pág o Anterior y Siguiente. Una transición automática consume un gesto y espera otro al terminar. Pulsa la marca del suelo del Santuario para abrir About me.
- **Santuario → Herrería.** La rueda arrastra la máscara de abajo hacia arriba y desvanece el texto si está abierto. Invierte el giro antes de llegar al negro para volver al Santuario. Una pulsación de Siguiente o de una tecla de avance deja que el reloj complete ese primer tramo. Desde el negro, los tres golpes y la revelación circular son automáticos.
- **Herrería → Contacto.** Los carteles responden al cursor y al foco. Pulsa la señal de saponita para ver el correo y los perfiles de GitHub y LinkedIn. Al pasar el puntero o avanzar con Tab, la opción seleccionada se ilumina con el dorado de Viajar. Esc cierra el panel y devuelve el foco a la señal.
- **Grandes Archivos.** Pulsa la hoguera inicial y elige Grandes Archivos. El viaje llega a una segunda hoguera con su título de zona. Usa un gesto nuevo para abrir el lector. La rueda y las teclas de desplazamiento recorren el texto. En móvil, el botón Notas despliega el árbol.
- **Volver.** Pulsa «Volver a Grandes Archivos» al pie de la barra lateral del lector o junto a Notas en móvil. También puedes usar la Marca Oscura junto al título del inventario para regresar a la hoguera de la zona. Desde la hoguera de los Archivos, pulsa el fuego y elige Santuario de Enlace del Fuego. El viaje deja el hero original en reposo con el título de zona. Un gesto nuevo reproduce toda la introducción.
- **Inventario.** Pulsa I o el botón Inventario en la esquina superior derecha del escenario. El reloj conserva el fotograma y el estado de reproducción durante el overlay. Dentro del inventario, las flechas izquierda y derecha cambian de pestaña. Abre una celda para ver el detalle. Esc cierra primero la capa superior. I cierra el inventario completo y el foco vuelve al control anterior. I respeta los campos de escritura.

Al viajar entre hogueras, aparece primero el título de zona durante 2,4 s, centrado al 43 % de la altura de la escena. Cuando se desvanece, la cabecera y el subtítulo aparecen en su posición superior en 0,45 s. Se puede continuar en cualquier momento. El inventario pausa ambas fases. Para comprobar la llegada sin hacer el viaje, selecciona **Hoguera de Grandes Archivos** en Revisión y pasa a **Recorrido**.

El caballero sentado, el caballero de pie y la Guardiana respiran a ritmos distintos. Los periodos en segundos se ajustan en `breathing` dentro de `config/timeline.json`. La preferencia de movimiento reducido desactiva la respiración.

### Consultar el Santuario

En el plano frontal, pasa el cursor o el foco por el **trono superior** para ver «Descargar CV». Púlsalo para descargar el PDF. Las **velas del interior del arco inferior**, justo encima de la marca, abren un mapa de puntos. Cada luz muestra el título y el periodo de un hito al recibir el foco o el puntero. Pulsa una luz para desplegar su descripción bajo el subtítulo y pulsa de nuevo para recogerla. La cortina se pausa con el inventario y se omite con movimiento reducido. El inventario comparte los cuatro estudios y las tres experiencias de `config/trayectoria.json`.

Usa la rueda en cualquier sentido, desliza el dedo en vertical sobre el mapa, pulsa Esc o elige «Volver al Santuario» para recuperar el plano frontal. Desde la consulta, la Marca Oscura del inventario completa ese retorno y encadena la transición de cenizas a la hoguera.

## Revisión

El primer tramo de producción muestra la Hoguera y la llegada al Santuario con puntos ASCII. Para revisarlo, selecciona **T01 · Hoguera a Santuario** y recorre la llamarada a 0,36 s, el ascenso a 1,28 s, el negro a 2,36 s y el descenso entre 2,58 y 4,35 s. Al terminar el clip, compara el plano con la escena **Santuario**.

Para revisar los siguientes escenarios con la misma trama, usa estos puntos del deslizador.

- **T02 y Herrería.** Compara el negro a 0,86 s, el yunque a 1,12 s, el herrero a 1,86 s y la tercera chispa a 2,60 s. A 2,69 s se ve el inicio de la apertura circular. Compara 3,55 s con Herrería en reposo. Comprueba el espadón vertical y el escudo junto a Inventario. Pasa el puntero o el foco por los carteles para revisar el difuminado sobre el hacha y el broquel. Reproduce la escena para comprobar el bucle.
- **T03 y Contacto.** A 0,62 s queda el negro. La inscripción ámbar, las losas y las partículas emergen hasta 1,65 s. En la escena estable, pulsa la señal para comprobar los enlaces y el regreso desde el inventario.
- **Grandes Archivos.** Compara la llegada de T05 con la hoguera entre estanterías. En T07 revisa el ascenso de las brasas a 0,85 s, el negro a 1,95 s y la apertura del lector. La Marca vuelve a la hoguera local y T06 regresa al inicio.

Selecciona Revisión y elige una escena o un clip T01–T07 o de retroceso. Reproducir avanza hasta el final del intervalo. El deslizador pausa en el instante elegido y Reiniciar vuelve al inicio en pausa. Desde el fotograma final, Reproducir vuelve a empezar. Para comprobar un título de llegada, realiza el viaje completo en Recorrido.

Edita `config/timeline.json` y recarga el visor para cambiar duraciones, intervalos y curvas de interpolación. `review.duration` fija el intervalo para inspeccionar una escena estable. `scroll.thresholdPx` y `scroll.rearmMs` calibran los gestos automáticos. `scroll.forgeFadePx` fija el desplazamiento de rueda para llegar al negro desde Santuario. Los valores visuales son propuestas para revisión.

## Comprobar cambios

Ejecuta estos comandos desde la raíz con Node.js 22+ y Python 3.

```sh
npm --prefix prototype test
python scripts/validate.py
python -m unittest discover -s tests -v
```

Con el servidor en el puerto 8000, el PDF disponible y Playwright para Python con Chromium instalado, `python scripts/check_shrine_preview.py` compara los archivos servidos con los de esta rama. Después recorre la entrada desde la Hoguera, pulsa los elementos del dibujo y comprueba la descarga, las siete luces, sus fichas en el inventario y los dos regresos de la Marca Oscura con el teclado. Acepta `--browser` para usar un Chromium existente y `--captures .codex-local/entrega` para guardar capturas.

Con el mismo servidor y Chromium de Playwright, `python scripts/check_ascii_preview.py` comprueba las chispas ámbar sobre el fondo gris, la extensión del color y los tonos del casco, la capa y el cuero bajo el ratón. También verifica el negro de los ocho clips, los impactos, la continuidad del lienzo, la respiración de las figuras, la preferencia de movimiento reducido y los enlaces y el foco de Contacto a 1366, 390 y 320 px. Usa rasterización por software para comparar los píxeles. La lectura del blog se comprueba aparte en Recorrido.

En el navegador, prueba la pausa del inventario durante un viaje y durante la máscara de la herrería. Comprueba también que el About me solo aparece al pulsar la marca, que el lector conserva el desplazamiento al abrir el inventario y que un cambio de nota conserva el estado de llegada. Los dibujos geométricos, las notas y el inventario son material de previsualización.
