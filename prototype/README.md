# Animatic local · PREVIS-01

Este reproductor 2D usa los wireframes del repositorio para revisar composiciones, comprobar el reloj y probar la navegación semilineal. Está pensado para ejecutarse en local con Python 3 y un navegador moderno.

## Abrir el visor

Ejecuta este comando desde la raíz del repositorio y abre [el reproductor local](http://127.0.0.1:8000/prototype/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

En Windows también puedes usar `py -3` si `python` no está disponible. Sirve la raíz para que el visor pueda leer `config/timeline.json` y los SVG de `secciones/`. El reproductor funciona sin descargar recursos ni paquetes.

## Controles

- **Revisión** abre en Hoguera y permite seleccionar cualquiera de los cinco esquemas. Reproducir avanza hasta el final del intervalo. Pausar conserva el instante. El deslizador detiene la reproducción en el instante elegido y Reiniciar vuelve al inicio en pausa. Reproducir desde el último fotograma inicia otra vez.
- **Recorrido** enlaza Hoguera, Santuario, Herrería y Contacto. Usa la rueda sobre el visor, las flechas, Re Pág y Av Pág o los botones Anterior y Siguiente. Cada gesto activa un fundido automático. El teclado exige pulsaciones independientes. Grandes Archivos se puede seleccionar en revisión. Si entras al recorrido desde esa escena, se recupera el último nodo del recorrido.
- **Inventario** abre la capa provisional con el botón o la tecla I. Puedes cerrarla con I, Esc o Cerrar. El reloj conserva el fotograma y el estado de reproducción durante toda la pausa. El foco vuelve al control desde el que abriste la capa. I respeta los campos de escritura.

## Ajustes provisionales

Edita `config/timeline.json` y recarga el visor. `review.duration` fija el intervalo común de revisión en segundos. `transitions.T01.duration`, `T02.duration`, `T03.duration` y `reverse.duration` fijan los fundidos. `easing.camera` interpola el encuadre de revisión y `easing.fade` interpola los fundidos. Se admiten `linear`, `easeInOutSine` y `easeOutCubic`. `scroll.thresholdPx` y `scroll.rearmMs` fijan el desplazamiento mínimo y la pausa entre eventos de rueda para reconocer otro gesto.

Para comprobar la inercia, gira la rueda repetidamente durante un fundido y sigue girándola hasta que termine. La escena destino queda estable. Tras dejar quieta la rueda el tiempo de rearme, un gesto nuevo puede iniciar la siguiente transición. Prueba también el inventario a mitad del fundido y con la revisión ya pausada. El reloj debe conservar el instante de apertura en ambos casos y respetar el estado anterior al cerrar.

El zoom de revisión y los fundidos de recorrido son señales de diagnóstico. Los storyboards de las cinemáticas, el inventario funcional, el viaje al blog y el formulario pertenecen a sus Issues posteriores. El visor respeta la preferencia de movimiento reducido desactivando el zoom de revisión.

## Pruebas

Ejecuta las pruebas desde la raíz con Node.js 22+ y Python 3.

```sh
npm --prefix prototype test
python scripts/validate.py
python -m unittest discover -s tests -v
```

La suite de Node comprueba selección y reproducción independiente, avance y reinicio, independencia de la cadencia de fotogramas, pausa y reanudación, límites del recorrido, rearme de rueda y ajustes de tiempo e interpolación. Las comprobaciones de interacción, foco y legibilidad se realizan en el navegador.

También puedes ejecutar la suite con `node --test prototype/clock.test.mjs`.
