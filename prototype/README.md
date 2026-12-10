# Animatic local · Previsualización cinematográfica

El visor reúne las escenas y los clips del portfolio en Canvas 2D con controles de revisión y un recorrido interactivo.

## Abrir el visor

Desde la raíz del repositorio, inicia un servidor local y abre [el reproductor](http://127.0.0.1:8000/prototype/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

En Windows puedes sustituir `python` por `py -3`. Sirve la raíz para que el visor cargue `config/timeline.json`. Usa un navegador moderno. El visor funciona sin instalar paquetes y usa recursos locales.

Para habilitar la descarga en tu copia local, coloca el PDF original del paquete de referencias en `prototype/cv.pdf`. Git excluye este archivo. El enlace del trono es relativo al prototipo.

## Recorrido

- **Hoguera → Santuario.** La página abre en la hoguera. Usa la rueda sobre el visor, las flechas, Re Pág y Av Pág o Anterior y Siguiente. Una transición automática consume un gesto y espera otro al terminar. Pulsa la marca del suelo del Santuario para abrir About me.
- **Santuario → Herrería.** La rueda arrastra la máscara de abajo hacia arriba y desvanece el texto si está abierto. Invierte el giro antes de llegar al negro para volver al Santuario. Una pulsación de Siguiente o de una tecla de avance deja que el reloj complete ese primer tramo. Desde el negro, los tres golpes y la revelación circular son automáticos.
- **Herrería → Contacto.** Los carteles responden al cursor y al foco. Avanza hasta la señal de saponita y púlsala para abrir el formulario de prueba. Los perfiles sociales son rótulos pendientes de enlazar y la simulación mantiene los datos en esta página.
- **Grandes Archivos.** Pulsa la hoguera inicial y elige Grandes Archivos. El viaje llega a una segunda hoguera con su título de zona. Usa un gesto nuevo para abrir el lector. La rueda y las teclas de desplazamiento recorren el texto. En móvil, el botón Notas despliega el árbol.
- **Volver.** La Marca Oscura vuelve a la hoguera de la zona. Desde el lector, vuelve primero a la hoguera de Grandes Archivos, púlsala y elige Santuario de Enlace del Fuego. El viaje deja el hero original en reposo con el título de zona. Un gesto nuevo reproduce toda la introducción.
- **Inventario.** Pulsa I o el botón de Inventario en cualquier punto. El reloj conserva el fotograma y el estado de reproducción durante el overlay. Dentro del inventario, las flechas izquierda y derecha cambian de pestaña. Abre una celda para ver el detalle. Esc cierra primero la capa superior. I cierra el inventario completo y el foco vuelve al control anterior. I respeta los campos de escritura.

### Consultar el Santuario

En el plano frontal, pasa el cursor o el foco por el **trono superior** para ver «Descargar CV». Púlsalo para descargar el PDF. Las **velas del interior del arco inferior**, justo encima de la marca, abren una vista oblicua. Cada luz muestra el título y el periodo de un hito y permite desplegar su descripción. Esc y «Volver al Santuario» restauran el plano frontal. En pantalla táctil se activan al tocar directamente cada elemento. El inventario comparte los cuatro estudios y las tres experiencias de `config/trayectoria.json`.

## Revisión

Selecciona Revisión y elige una escena o un clip T01–T07 o de retroceso. Reproducir avanza hasta el final del intervalo. El deslizador pausa en el instante elegido y Reiniciar vuelve al inicio en pausa. Desde el fotograma final, Reproducir vuelve a empezar. Para comprobar un título de llegada, realiza el viaje completo en Recorrido.

Edita `config/timeline.json` y recarga el visor para cambiar duraciones, intervalos y curvas de interpolación. `review.duration` fija el intervalo para inspeccionar una escena estable. `scroll.thresholdPx` y `scroll.rearmMs` calibran los gestos automáticos. `scroll.forgeFadePx` fija el desplazamiento de rueda para llegar al negro desde Santuario. Los valores visuales son propuestas para revisión.

## Comprobar cambios

Ejecuta estos comandos desde la raíz con Node.js 22+ y Python 3.

```sh
npm --prefix prototype test
python scripts/validate.py
python -m unittest discover -s tests -v
```

Con el servidor en el puerto 8000, el PDF disponible y Playwright para Python con Chromium instalado, `python scripts/check_shrine_preview.py` compara los archivos servidos con los de esta rama. Después recorre la entrada desde la Hoguera, pulsa los elementos del dibujo y comprueba la descarga, las siete luces y sus fichas en el inventario. Acepta `--browser` para usar un Chromium existente y `--captures .codex-local/entrega` para guardar capturas.

En el navegador, prueba la pausa del inventario durante un viaje y durante la máscara de la herrería. Comprueba también que el About me solo aparece al pulsar la marca, que el lector conserva el desplazamiento al abrir el inventario y que un cambio de nota conserva el estado de llegada. Los dibujos geométricos, las notas y el inventario son material de previsualización.
