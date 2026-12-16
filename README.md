# Portfolio de Daniel Jan · Dark Souls III

## Acabado definitivo · Fase 01

La rama local `feature/acabado-01-inmersion` parte de la fase ASCII conservada en `66f0071`. El [recorrido](http://127.0.0.1:8000/prototype/) ocupa la ventana y ajusta la imagen completa a 16:9 sobre negro. La rueda, las flechas de teclado y los controles discretos del borde inferior permiten avanzar y retroceder.

El [visor interno](http://127.0.0.1:8000/prototype/?revision) conserva el selector Recorrido/Revisión al servir la página en localhost. Es una separación de interfaz, sin autenticación.

**15 de diciembre de 2026 · Producción visual en ASCII dots.** El portfolio se recorre en un visor Canvas 2D. Las seis escenas y los ocho clips del animatic (T01–T07 y retroceso) conservan sus encuadres y tiempos. El acabado de puntos sobre negro está en revisión visual. Quedan pendientes la comprobación en móvil físico y la publicación de una versión estable.

## Abrir el portfolio

Desde la raíz del repositorio ejecuta

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre [el visor local](http://127.0.0.1:8000/prototype/). En **Recorrido**, usa la rueda, las flechas o los botones para pasar de la Hoguera al Santuario, la Herrería y Contacto. Pulsa el fuego para viajar a Grandes Archivos y avanza para abrir el lector. En **Revisión** puedes elegir una escena o recorrer un clip fotograma a fotograma.

Pulsa **I** para pausar y abrir el inventario. **Esc** cierra la capa superior. Para habilitar la descarga desde el trono, coloca una copia local del CV en `prototype/cv.pdf`. El PDF y las capturas de trabajo quedan fuera de Git.

## Últimos cambios

- **Inventario.** La Marca Oscura aparece junto al título en las cinco pestañas. El anillo de brasas devuelve a la hoguera de la zona. Cerrar el inventario reanuda el fotograma exacto.
- **Contenido de muestra.** Las aficiones, los seis proyectos y los cuatro certificados son ficticios. Se editan en [inventario-muestra.json](config/inventario-muestra.json). Experiencia y Formación comparten los datos del CV con las velas del Santuario.
- **Hoguera y Santuario.** La luz del fuego alcanza la armadura y los personajes respiran en reposo. Las siete velas de trayectoria despliegan sus fichas bajo el título. La rueda o un gesto vertical recuperan el plano frontal.
- **Herrería.** La cortina de T02 da paso a tres golpes y al bucle del herrero. El espadón vertical y el escudo con espadas ocupan paredes opuestas. El fondo se atenúa bajo los seis carteles interactivos.
- **Grandes Archivos.** El título de llegada se desvanece antes de aparecer la cabecera. El lector permite volver a la hoguera y conserva la nota seleccionada.
- **Contacto.** La señal encendida abre una lista con el correo, GitHub y LinkedIn. Cada enlace se ilumina con el puntero o el foco de teclado.

## Ramas

| Rama | Uso |
| --- | --- |
| [`feature/ascii-hoguera-t01`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/ascii-hoguera-t01) | **Producción activa.** Incluye el recorrido completo en ASCII dots y las pruebas del visor. |
| [`feature/previs-cinematica`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/previs-cinematica) | Animatic de referencia en `9fc94a0`, asociado a la [previsualización #8](https://github.com/djaan-tech/dark-souls-portfolio/issues/8). |
| [`main`](https://github.com/djaan-tech/dark-souls-portfolio/tree/main) | Documentación e infraestructura. Recoge la revisión de `docs/animatic-local` en la [PR #9](https://github.com/djaan-tech/dark-souls-portfolio/pull/9). El visor se ejecuta desde las ramas anteriores. |

## Comprobaciones

Con Python 3 y Node.js 22 o posterior, ejecuta

```sh
python scripts/validate.py
python -m unittest discover -s tests -v
npm --prefix prototype test
```

Con el servidor en el puerto 8000 y Chromium instalado para Playwright de Python, ejecuta `python scripts/check_ascii_preview.py` para comprobar los clips y la interfaz en escritorio y ventanas móviles. Con el PDF local, `python scripts/check_shrine_preview.py` verifica también el trono, las siete velas, las pestañas del inventario y los regresos por la Marca.

[Guía del visor](prototype/README.md) · [Navegación](docs/NAVEGACION.md) · [Tiempos](config/timeline.json) · [Criterios P01–P18](docs/ACEPTACION.md) · [Historial de revisiones](docs/REVISIONES.md) · [Cambios](CHANGELOG.md)
