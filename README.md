# DarkSouls III

<p align="center"><em>Portfolio project</em></p>

## Fase 02 · Color interactivo y recorrido inmersivo

La versión de referencia está publicada en [`feature/arte-02-color-recorrido`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/arte-02-color-recorrido) en el [commit `2c39eef`](https://github.com/djaan-tech/dark-souls-portfolio/commit/2c39eef35729cacf58d112b2049cd913e8790fc3). El [recorrido](http://127.0.0.1:8000/prototype/) ocupa la ventana y conserva el encuadre 16:9 sobre negro. Las cinco escenas ilustradas y el lector comparten el reloj de los ocho clips del animatic (T01–T07 y retroceso).

El [visor interno](http://127.0.0.1:8000/prototype/?revision) permite revisar fotogramas desde localhost. Esta separación de interfaz carece de autenticación.

**Siguiente etapa · Fase final.** Queda revisar el contenido de muestra y el CV, comprobar accesibilidad, rendimiento y navegación en móvil físico, y aprobar la versión estable antes de publicarla.

## Abrir el portfolio

Desde la raíz del repositorio ejecuta

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre [el visor local](http://127.0.0.1:8000/prototype/). En **Recorrido**, usa la rueda, las flechas o los botones para pasar de la Hoguera al Santuario, la Herrería y Contacto. Pulsa el fuego para viajar a Grandes Archivos y avanza para abrir el lector. En **Revisión** puedes elegir una escena o recorrer un clip fotograma a fotograma.

Pulsa **I** para pausar y abrir el inventario. **Esc** cierra la capa superior. Para habilitar la descarga desde el trono, coloca una copia local del CV en `prototype/cv.pdf`. El PDF y las capturas de trabajo quedan fuera de Git.

## Últimos cambios

- **Color bajo el ratón.** El fondo en blanco y negro revela los materiales en un círculo de 325,33 px sobre el plano de 1280 × 720. El color se retira en 0,45 s. La trama se ajusta a los píxeles de la pantalla.
- **Luz y materiales.** Los arcos tienen azules más suaves, el suelo usa piedra cálida y el herrero distingue piel, cuero y acero. Las chispas de las hogueras, los golpes y los fundidos de Trayectoria brillan en ámbar sobre el gris. Las velas revelan azul o ámbar al pasar el ratón.
- **Biblioteca.** Los lomos, los dorados y la madera conservan su posición durante el movimiento de cámara. El visor versiona los módulos para evitar mezclas de archivos en caché.

- **Inventario.** La Marca Oscura aparece junto al título en las cinco pestañas. El anillo de brasas devuelve a la hoguera de la zona. Cerrar el inventario reanuda el fotograma exacto.
- **Contenido de muestra.** Las aficiones, los seis proyectos y los cuatro certificados son ficticios. Se editan en [inventario-muestra.json](config/inventario-muestra.json). Experiencia y Formación comparten los datos del CV con las velas del Santuario.
- **Hoguera y Santuario.** La luz del fuego alcanza la armadura y los personajes respiran en reposo. Las siete velas de trayectoria despliegan sus fichas bajo el título. La rueda o un gesto vertical recuperan el plano frontal.
- **Herrería.** La cortina de T02 da paso a tres golpes y al bucle del herrero. El espadón vertical y el escudo con espadas ocupan paredes opuestas. El fondo se atenúa bajo los seis carteles interactivos.
- **Grandes Archivos.** El título de llegada se desvanece antes de aparecer la cabecera. El lector permite volver a la hoguera y conserva la nota seleccionada.
- **Contacto.** La señal encendida abre una lista con el correo, GitHub y LinkedIn. Cada enlace se ilumina con el puntero o el foco de teclado.

## Ramas

| Rama | Uso |
| --- | --- |
| [`feature/arte-02-color-recorrido`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/arte-02-color-recorrido) | Base publicada para la fase final. |
| [`feature/arte-01-marca-y-color`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/arte-01-marca-y-color) | Primera prueba de color interactivo en la Hoguera. |
| `feature/acabado-01-inmersion` | Referencia local del recorrido inmersivo. |
| [`feature/ascii-hoguera-t01`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/ascii-hoguera-t01) | Referencia ASCII. Incluye el recorrido completo en ASCII dots y las pruebas del visor. |
| [`feature/previs-cinematica`](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/previs-cinematica) | Animatic de referencia en `9fc94a0`, asociado a la [previsualización #8](https://github.com/djaan-tech/dark-souls-portfolio/issues/8). |
| [`main`](https://github.com/djaan-tech/dark-souls-portfolio/tree/main) | Documentación e infraestructura. Recoge la revisión de `docs/animatic-local` en la [PR #9](https://github.com/djaan-tech/dark-souls-portfolio/pull/9). El visor se ejecuta desde las ramas anteriores. |

## Comprobaciones

Con Python 3 y Node.js 22 o posterior, ejecuta

```sh
python scripts/validate.py
python -m unittest discover -s tests -v
git diff --check
npm --prefix prototype test
```

Con el servidor en el puerto 8000 y Chromium instalado para Playwright de Python, ejecuta `python scripts/check_ascii_preview.py` para comprobar los clips y la interfaz en escritorio y ventanas móviles. Con el PDF local, `python scripts/check_shrine_preview.py` verifica también el trono, las siete velas, las pestañas del inventario y los regresos por la Marca.

[Guía del visor](prototype/README.md) · [Navegación](docs/NAVEGACION.md) · [Tiempos](config/timeline.json) · [Criterios P01–P18](docs/ACEPTACION.md) · [Historial de revisiones](docs/REVISIONES.md) · [Cambios](CHANGELOG.md)
