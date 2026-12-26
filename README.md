# ![DarkSouls III](docs/assets/dark-souls-iii.svg)

<p align="center"><em>Portfolio project</em></p>

## Portfolio web

Portfolio interactivo de Daniel Jan Lanero Nazar, desarrollado con Vue 3, TypeScript, Vite, GSAP y Canvas 2D. La hoguera da paso a un recorrido de seis escenas por la trayectoria, las disciplinas, las notas y el contacto del autor.

**[Abrir el portfolio](https://djaan-tech.github.io/dark-souls-portfolio/)** · [Código de la web](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/web-final) · [Diseño preliminar archivado](https://github.com/djaan-tech/dark-souls-portfolio/tree/chore/diseno-preliminar)

## Autoría y pruebas

Concebí, diseñé e implementé este portfolio, desde la estructura del recorrido hasta las interacciones de cada escena. También me encargué de revisar el código y proponer mejoras.

Utilicé Codex para delegar en subagentes tareas de comprobación y verificación, incluidas pruebas de calidad y navegabilidad. Las [pruebas de navegación](tests/browser/portfolio.spec.ts) cubren, entre otros casos, el paso entre escenas, la vuelta a la hoguera y los controles táctiles en pantallas pequeñas.

## Ejecutar en local

Usa Node.js 24 y npm desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre [el portfolio](http://127.0.0.1:5173/). Con la rueda o las flechas, avanza desde la Hoguera hasta el Santuario, la Herrería y Contacto. Pulsa el fuego para viajar a Grandes Archivos y avanza una vez más para abrir el lector. **I** abre el inventario y pausa el recorrido. Si la música está activada, continúa sonando. **Esc** cierra la capa superior. Los controles de música y efectos son independientes.

El trono descarga `cv.txt`, un archivo vacío de demostración. La web no necesita el PDF personal. Para inspeccionar las escenas y los ocho clips, abre [Revisión](http://127.0.0.1:5173/?revision) desde localhost y selecciona Revisión.

## Explorar

- **Color al pasar el ratón o arrastrar el dedo.** El círculo conserva un radio de 180 px por cada 1280 px de ancho de la escena. Al levantar el dedo, el color se desvanece.
- **Luz y materiales.** Los arcos tienen azules más suaves, el suelo usa piedra cálida y el herrero distingue piel, cuero y acero. Las chispas de las hogueras, los golpes y los fundidos de Trayectoria brillan en ámbar sobre el gris. Las velas revelan azul o ámbar al pasar el ratón.
- **Biblioteca.** Los lomos, los dorados y la madera conservan su posición durante el movimiento de cámara. Vite asigna una huella de contenido a cada recurso compilado.
- **Inventario.** La Marca Oscura aparece junto al título en las cinco pestañas. El anillo de brasas devuelve a la hoguera de la zona. Cerrar el inventario reanuda el fotograma exacto.
- **Contenido de muestra.** Las aficiones, los seis proyectos y los cuatro certificados son ficticios. Se editan en [inventario-muestra.json](config/inventario-muestra.json). Experiencia y Formación comparten los datos del CV con las velas del Santuario.
- **Hoguera y Santuario.** La luz del fuego alcanza la armadura y los personajes respiran en reposo. Las siete velas de trayectoria despliegan sus fichas bajo el título. La rueda o un gesto vertical recuperan el plano frontal.
- **Herrería.** La cortina de T02 da paso a tres golpes y al bucle del herrero. El espadón vertical y el escudo con espadas ocupan paredes opuestas. El fondo se atenúa bajo los seis carteles interactivos.
- **Grandes Archivos.** El título de llegada se desvanece antes de aparecer la cabecera. Tres crónicas narran la historia de Lordran, Drangleic y Lothric, incluidas las expansiones y los finales alternativos. El lector conserva la nota seleccionada al volver a la hoguera.
- **Contacto.** La señal encendida abre una lista con el correo, GitHub y LinkedIn. Cada enlace se ilumina con el puntero o el foco de teclado.

## Arquitectura

- [App.vue](src/App.vue) monta el escenario, los diálogos y el inventario. El lector conserva la nota seleccionada durante los viajes.
- [Motor](src/engine/) coordina los gestos, el reloj, las transiciones y los títulos. [timeline.json](config/timeline.json) contiene las duraciones y curvas editables.
- [Renderizado](src/render/), [interacciones](src/ui/), [sonido](src/audio/) y [estilos](src/styles/) comparten los recursos de [src/assets](src/assets/).
- [Arquitectura de la web](docs/architecture/target-architecture.md) describe cómo se conectan el motor, la interfaz y el lienzo.

## Pruebas y compilación

```sh
npx playwright install chromium
npm run check
npm run preview
```

`check` ejecuta ESLint, Prettier, Vitest, la comprobación de tipos, la compilación y Playwright sobre una subruta. Para generar solo la web usa `npm run build`. El servidor de [previsualización](http://127.0.0.1:4173/) sirve `dist/`.

Usa `npm test` para comprobar el reloj, las transiciones, el renderizado y el audio. Con `npm run test:e2e` puedes probar la web compilada en Chromium.

## Publicación y recursos

El [flujo de GitHub Actions](.github/workflows/ci.yml) valida la web. Solo la rama principal `feature/web-final` puede desplegar `dist/` en [GitHub Pages](docs/deployment/github-pages.md). El material gráfico y sonoro procede del proyecto local.

[Historial de cambios](CHANGELOG.md)
