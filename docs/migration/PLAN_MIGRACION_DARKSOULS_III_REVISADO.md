# Plan de migración y reorganización — DarkSouls III

> **24 de diciembre de 2026 · Fase 0 completada en local.** La [auditoría de la base](fase-0.md) fija la referencia en `5fcfb5b` para la Fase 1. La integración en `main` y la publicación siguen pendientes de aprobación.

## Resultado de la migración web

La implementación de `feature/web-final` conserva la experiencia local. La [hoja de ruta actualizada](migration-roadmap.md) distingue lo implementado de las propuestas de este plan. La referencia preliminar queda guardada en `chore/diseno-preliminar`. El propietario sustituyó la descarga privada por `public/cv.txt` vacío. La entrega a GitHub comprende el código en la rama web. Pages permanece desactivado.

## Estado de partida histórico

| Área | Comprobado | Pendiente |
| --- | --- | --- |
| Código de referencia | `feature/sonidos` en `727b8f4` recupera el contenido de `ef7a93f`. Incluye el marco gris de mensajes y el título y subtítulo del README. | Actualizar la descripción histórica del README en la revisión documental. |
| Sobre mí | La base incluye el ajuste de `13b1fc8` por decisión del propietario. | Usar esta silueta en las comparaciones de la Fase 1. |
| Base de integración | `feature/prototype-to-vue` reúne `main`, sonidos, el plan y Sobre mí en local. | Revisar la rama antes de publicarla. |
| Aplicación | Prototipo web funcional en HTML, CSS, módulos JavaScript, SVG, Canvas 2D y Web Audio | Introducir Vue, Vite y TypeScript por etapas. Evaluar la equivalencia de GSAP y PixiJS con el render actual. |
| Pruebas | En `5fcfb5b` pasaron 52 pruebas Node y 8 Python. La copia limpia respondió en 44 rutas, pero la descarga del CV devolvió 404. | Definir la disponibilidad del CV antes del despliegue. Quedan P01–P18, rendimiento, accesibilidad y móvil físico. |
| Publicación | Repositorio privado con CI existente. GitHub informa de Pages desactivado. | Acordar URL, comprobar disponibilidad de Pages y revisar recursos antes de publicar. |

## 0. Identidad y decisiones del proyecto

| Elemento | Decisión |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| Nombre visible del proyecto | **DarkSouls III** |
| Subtítulo del README | _Portfolio project_ |
| Repositorio actual | [`djaan-tech/dark-souls-portfolio`](https://github.com/djaan-tech/dark-souls-portfolio) |
| URL candidata con el repositorio actual | `https://djaan-tech.github.io/dark-souls-portfolio/` (sin activar) |
| Hosting propuesto | GitHub Pages |
| Automatización | GitHub Actions |
| Framework web | Vue 3 + Vite |
| Lenguaje | TypeScript en modo estricto |
| Animaciones | GSAP + GSAP ScrollTrigger |
| Renderizado de efectos 2D | PixiJS |
| Efectos ASCII/dot art personalizados | Canvas 2D |
| Estilos e interfaz | CSS moderno |
| Motor 3D | **No utilizar Three.js** |
| Backend | No añadir backend salvo que la auditoría demuestre una necesidad real y aprobada |

### 0.1. Nombre visual y nombre técnico del repositorio

El encabezado de la raíz es `# DarkSouls III`. El título de la pestaña del navegador, el nombre de Daniel, la portada y el nombre del repositorio se conservan. El subtítulo ya está incluido. La composición ASCII del apartado 7 queda propuesta para la futura revisión del README.

El remoto actual es `https://github.com/djaan-tech/dark-souls-portfolio.git`. El nombre del proyecto puede cambiar sin renombrar el repositorio. Antes de configurar Pages, confirmar el destino con el propietario.

| Modalidad | Dirección predeterminada | Valor de `base` en Vite |
| --- | --- | --- |
| Sitio de proyecto con el repositorio actual | `https://djaan-tech.github.io/dark-souls-portfolio/` | `'/dark-souls-portfolio/'` |
| Sitio de usuario, si se aprueba usar el repositorio `djaan-tech.github.io` | `https://djaan-tech.github.io/` | `'/'` |

La dirección inicial `https://dark-souls-portfolio-project.github.io/` presupone un propietario llamado `dark-souls-portfolio-project`. Cambiar solo el nombre del repositorio de `djaan-tech` no genera esa URL. Conservar el remoto y la visibilidad privada. Verificar que la cuenta admite Pages desde un repositorio privado y qué audiencia tendrá el sitio antes de cualquier despliegue.

Consultar [los tipos de sitio y requisitos de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) y [la configuración de Vite para Pages](https://vite.dev/guide/static-deploy.html#github-pages).

## 1. Objetivo general

Migrar progresivamente el prototipo web de `prototype/` a Vue 3, Vite y TypeScript, conservando el trabajo visual, técnico y documental. Reutilizar primero los módulos que ya funcionan. Comparar cada sustitución con la versión de referencia antes de retirar código.

Python permite servir los archivos estáticos en local, validar el repositorio, comprobar vistas previas y gestionar Git. Estas herramientas siguen siendo útiles después de migrar la interfaz.

El resultado debe ser una aplicación estática desplegable en GitHub Pages, con código modular, documentación suficiente, pruebas automatizadas y un proceso de publicación controlado desde `main`.

## 2. Referencia externa de organización y presentación

Tomar como referencia de buenas prácticas de documentación, claridad de presentación y organización técnica el repositorio:

- [LeaGaj04/dark-souls-hub](https://github.com/LeaGaj04/dark-souls-hub)

Analizar especialmente:

- Presentación del proyecto y jerarquía del README.
- Documentación de tecnologías y arquitectura.
- Instrucciones reproducibles de instalación y ejecución local.
- Separación de código fuente, recursos públicos y documentación.
- Uso de TypeScript estricto y CSS organizado.
- Documentación visual mediante capturas cuando existan.
- Explicación de características y decisiones técnicas.

La referencia está desarrollada con Astro y documenta un flujo de publicación con Vercel. **No copiar su arquitectura Astro ni adoptar Vercel**: DarkSouls III utilizará Vue 3 + Vite y GitHub Pages. Tampoco copiar código, recursos gráficos, textos, marca ni elementos protegidos del repositorio de referencia. Utilizarlo únicamente como inspiración de organización y presentación profesional.

## 3. Reglas obligatorias para Codex y Git

### 3.1. Protección del estado actual

1. Inspeccionar el repositorio antes de modificar archivos.
2. Ejecutar y revisar, como mínimo:
   - `git status --short --branch`
   - `git branch --show-current`
   - `git remote -v`
   - `git log -5 --oneline`
   - `git config user.name`
   - `git config user.email`
3. Detectar cambios locales sin confirmar. No sobrescribirlos, descartarlos, limpiarlos ni incorporarlos accidentalmente a la migración.
4. No ejecutar `git reset --hard`, `git clean -fd`, `git push --force` ni comandos destructivos equivalentes.
5. No eliminar el prototipo web, sus recursos ni las herramientas Python hasta que la versión web haya superado los criterios de aceptación y el usuario haya aprobado su sustitución.
6. No reemplazar archivos de configuración sin leer primero su contenido y comprobar qué funcionalidad existente podría romperse.

### 3.2. Ramas y commits

- `main` representa siempre la versión estable.
- Comparar `origin/main` y `origin/feature/sonidos` en ambos sentidos. Comparar también `origin/feature/sonidos...origin/feature/about-me` para revisar el ajuste del alma. Para respetar el flujo de `docs/WORKFLOW.md`, partir de `main` limpio y actualizado cuando se haya integrado la versión de referencia mediante revisión humana. Si se mantiene la divergencia, acordar expresamente otra base antes de programar. La auditoría puede continuar en modo de lectura.
- Base acordada en la [Issue #10](https://github.com/djaan-tech/dark-souls-portfolio/issues/10) y preparada en local en `feature/prototype-to-vue`. Comparar con el commit fijo `5fcfb5b` aunque las ramas de origen avancen.
- No desarrollar directamente sobre `main`.
- No fusionar la rama en `main` sin revisión y aprobación humana.
- No publicar en producción desde una rama de trabajo.
- Si se realizan commits, utilizar exclusivamente el nombre y correo configurados en Git local. No sobrescribir la identidad de autor o committer.
- Antes de cada commit, contrastar `git var GIT_AUTHOR_IDENT` y `git var GIT_COMMITTER_IDENT` con la identidad local. No añadir a Codex como coautor. Para los envíos autorizados usar la autenticación local de GitHub.
- No hacer push ni abrir un Pull Request si el usuario no ha autorizado esa operación en el entorno de trabajo.

### 3.3. Forma de trabajo

- Trabajar por fases, validando cada una antes de avanzar.
- Mantener cambios pequeños y relacionados con la tarea.
- No introducir dependencias por conveniencia si la plataforma nativa ya resuelve el problema.
- No inventar información técnica: cualquier elemento desconocido debe marcarse como pendiente de auditoría.
- Actualizar la documentación cuando cambie la arquitectura, los comandos o el proceso de despliegue.
- Al terminar cada fase, informar de archivos modificados, pruebas ejecutadas, resultados y cuestiones pendientes.

## 4. Auditoría del prototipo web

### 4.1. Punto de partida

Desde la raíz de la copia Git `dark-souls-portfolio/`, servir el directorio completo para que las rutas relativas a `config/` funcionen.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

- [Recorrido](http://127.0.0.1:8000/prototype/) para la experiencia normal.
- [Visor de revisión](http://127.0.0.1:8000/prototype/?revision) para inspeccionar escenas y clips en localhost. Mantenerlo separado de los controles del portfolio.

| Responsabilidad actual | Archivos de referencia |
| --- | --- |
| Arranque, entrada, controles y configuración | `prototype/index.html`, `prototype/app.mjs` |
| Reloj, estados, gestos y transiciones | `prototype/clock.mjs`, `config/timeline.json` |
| Dibujo, figuras y profundidad | `prototype/motion.mjs`, `motion-scenes.mjs`, `motion-figures.mjs`, `ascii-dots.mjs` |
| Disipación, color y ambiente | `bonfire-flow.mjs`, `surface-flow.mjs`, `hearth-reveal.mjs`, `atmosphere.mjs` |
| Paneles, diálogos, inventario y retorno | `panels.mjs`, `messages.mjs`, `inventory-dots.mjs`, `dark-sign.mjs` |
| Música y efectos | `bonfire-audio.mjs`, `sound-effects.mjs`, `prototype/audio/` |
| Validación y automatización | `scripts/validate.py`, `scripts/repo.py`, `tests/test_repo.py`, `.github/workflows/ci.yml` |

Los módulos sin prefijo están en `prototype/`. El arranque lee `timeline.json`, `trayectoria.json` e `inventario-muestra.json` desde `../config/`. Verificar los tres en la compilación, incluidos los accesos bajo una subruta. Evitar exponer por error el resto de los archivos internos de configuración.

### 4.2. Inspección requerida

Examinar el repositorio completo y localizar:

- Punto de entrada y comandos de ejecución.
- Estructura de directorios y archivos.
- Herramientas Python y sus dependencias de desarrollo, separadas del código que ejecuta el navegador.
- Uso de HTML, CSS, JavaScript, Python, SVG, Canvas o bibliotecas gráficas.
- Sistema de escenas y estados.
- Temporizadores, animaciones, interpolaciones y curvas de aceleración.
- Eventos de ratón, coordenadas, velocidad y entrada táctil.
- Scroll y sincronización temporal.
- Sistema de partículas, humo, brasas y fuego.
- Renderizado ASCII/dot art, máscaras y capas.
- Gestión de audio.
- Imágenes, vídeos, fuentes, texturas y demás recursos.
- Resoluciones soportadas y comportamiento responsive.
- Limitaciones de rendimiento y dependencias obsoletas.

### 4.3. Documentación de auditoría

Crear:

- `docs/migration/prototype-audit.md`: tecnología identificada, comandos de ejecución, módulos, dependencias, recursos y comportamiento real.
- `docs/migration/technology-equivalence.md`: correspondencia entre cada responsabilidad actual y su implementación web propuesta.
- `docs/migration/migration-roadmap.md`: orden de migración, dependencias, riesgos y criterios de aceptación.

Cada conclusión debe estar respaldada por archivos, funciones o configuraciones concretas del repositorio. Diferenciar claramente los hechos observados de las recomendaciones.

## 5. Comportamiento y dirección artística que deben preservarse

La auditoría y migración deben considerar las decisiones del proyecto ya establecidas. No reinterpretarlas ni sustituirlas sin autorización.

### 5.1. Recorrido y contenido existentes

`clock.mjs` define seis estados de escena y ocho clips de revisión. El recorrido principal es Hoguera → Santuario → Herrería → Contacto. El viaje entre hogueras da acceso a Grandes Archivos y a su lector.

| Estado | Interacciones que deben conservarse |
| --- | --- |
| `hoguera` | Fuego interactivo, menú de viaje y caballero sentado. Su relato admite rueda, teclado, «Seguir leyendo» y «Volver al inicio» sin avanzar de escena. |
| `santuario` | El caballero explica la motivación del proyecto y la Guardiana responde con una reflexión. La marca del suelo abre las tres páginas de «Sobre mí» con el alma de jefe en puntos. Las siete velas presentan la trayectoria y el trono permite descargar el CV si está disponible. |
| `herreria` | Seis disciplinas con fichas navegables, iconos de puntos y acceso al inventario. Mantener el martillo sincronizado con los impactos. |
| `contacto` | La señal abre las vías de contacto por correo, GitHub y LinkedIn. Mantener los enlaces sin añadir un servicio de envío. |
| `hoguera-archivos` | Hoguera de Grandes Archivos, estanterías, rótulo de zona y viaje de regreso. |
| `archivos` | Árbol de notas, lector y conservación de la nota seleccionada. |

Proyectos y certificados se consultan en el inventario. «Reliquias» y «Fragmentos de alma» no son escenas independientes. Mantener los indicadores de muestra de aficiones, seis proyectos y cuatro certificados hasta recibir contenido aprobado. La experiencia y la formación comparten `config/trayectoria.json` con las velas.

### 5.2. Dibujo, cámara y transiciones

- Conservar el plano lógico de 1280 × 720, la composición 16:9 sobre negro y el aspecto ASCII dots. La comprobación visual actual se realiza solo a **1158 × 901, escala 1**. Reservar las pruebas móviles para el cierre.
- Preservar el color bajo la trama monocromática. En `hearth-reveal.mjs`, la máscara de saturación revela el color en torno al puntero. Los valores actuales de `hearthReveal` son radio 325,33 y desvanecimiento de 0,45 s.
- En `bonfire-flow.mjs`, las partículas se desplazan según la distancia al puntero. Los 66 ms de `ashDelayMs` afectan al retorno de la ceniza. Mantener la respuesta a nuevos impulsos y la trama base. Cualquier nueva dependencia de la velocidad del puntero debe evaluarse aparte.
- Mantener la cámara 2,5D sin deriva en reposo, los textos fijos y los bocadillos ligados a sus personajes. En el Santuario, los personajes descansan sobre el suelo y las columnas acompañan a los arcos. En Herrería, el metal plateado permanece unido a la pared y los arcos aportan profundidad. Conservar la luz frontal en Archivos y los laterales uniformes de Contacto.
- Usar los tiempos de `config/timeline.json` como referencia editable. T01 dura 5,5 s e incluye avivado, pulso, ascenso, negro, revelación de arriba abajo y entrada lateral del caballero.
- Solo la cortina inicial de T02 sigue la distancia de rueda. Después se reproducen tres impactos en 1,12, 1,86 y 2,60 s. El tercero revela al herrero y da paso al bucle. Preservar el bloqueo y rearme del gesto, el retroceso simplificado y los rótulos en los viajes T05 y T06.

### 5.3. Interfaz global y sonido

- **Inventario.** Abrir y cerrar con I o el botón global, también durante el viaje y en el lector. Pausar el reloj y reanudar en el mismo fotograma. Esc cierra la capa superior y restaura el foco. Conservar las cinco pestañas (Estadísticas, Objetos, Objetos clave, Logros y Hechizos), las fichas y la Marca Oscura, que devuelve a la hoguera de la zona.
- **Mensajes.** Conservar la retícula de puntos, las luces cálidas, el alma sobre su peana y los reflejos de las disciplinas. La rueda dentro del relato desplaza el texto incluso si el puntero sigue sobre el caballero. Comprobar la posición de lectura al volver del inventario.
- **Audio.** Mantener los dos botones de música y efectos junto al inventario, el inicio por gesto, la pausa al abrir el inventario u ocultar la pestaña y la reanudación según las preferencias. Conservar el MP3 de ambiente y cuatro WAV de 16 bits para brasas, llamarada, tercer golpe y llegada. Verificar los permisos de publicación de los recursos antes de distribuirlos.

## 6. Arquitectura web objetivo

Las siguientes tecnologías corresponden a la migración propuesta. Las reglas de Fase 1 en `AGENTS.md` acotan el prototipo a tecnologías nativas. Antes de instalar dependencias, aprobar el cambio de fase y documentar su alcance. Conservar el reloj central durante la transición para comparar ambos resultados.

### 6.1. Tecnologías

| Responsabilidad | Tecnología objetivo |
| --------------------------------------- | ----------------------------- |
| Aplicación y componentes | Vue 3, Composition API |
| Desarrollo y compilación | Vite |
| Tipado | TypeScript, modo estricto |
| Secuencias y transiciones | GSAP |
| Sincronización con scroll | GSAP ScrollTrigger |
| Partículas y renderizado 2D avanzado | PixiJS |
| Sistema ASCII y máscaras personalizadas | Canvas 2D |
| Interfaz, layouts y microinteracciones | CSS |
| Pruebas unitarias | Vitest |
| Pruebas de navegador | Playwright |
| Despliegue | GitHub Actions + GitHub Pages |

No incorporar Three.js, Pyodide ni un backend Python para ejecutar la web. No mantener dos motores de animación para la misma responsabilidad sin una justificación documentada.

### 6.2. Separación de responsabilidades

- **Vue:** composición de escenas, componentes, navegación, estado global, controles y ciclo de vida de interfaz.
- **GSAP:** timelines, secuencias temporales, transiciones y sincronización con scroll.
- **PixiJS:** renderizado 2D acelerado, contenedores, filtros, máscaras y partículas cuando aporten una ventaja real.
- **Canvas 2D:** algoritmo específico de puntos ASCII, revelado, disolución y efectos que necesiten control directo de píxeles.
- **CSS:** tipografía, disposición, responsive, estados visuales e interfaz convencional.

No delegar a GSAP el renderizado de miles de partículas individuales si resulta más eficiente actualizar un sistema de partículas mediante un ciclo de renderizado propio. Evitar redibujados completos innecesarios.

### 6.3. Gestión de instancias y ciclo de vida

- Evitar crear múltiples aplicaciones PixiJS o contextos WebGL sin necesidad.
- Evaluar un renderer compartido para los efectos gráficos y organizar los elementos por escena.
- Crear recursos de cada escena bajo demanda cuando sea conveniente.
- Al abandonar una escena, detener timelines, listeners, `requestAnimationFrame`, emisores y procesos que ya no se utilicen.
- Liberar texturas, referencias y recursos gráficos cuando proceda.
- Evitar que Vue, GSAP y PixiJS mantengan estados contradictorios sobre un mismo elemento.
- Separar el estado de navegación del estado interno de los efectos.

### 6.4. Estructura de directorios propuesta

Adaptar la estructura a la auditoría real; no mover archivos de forma mecánica ni crear directorios vacíos sin utilidad.

```text
.
├── public/
│   ├── fonts/
│   ├── images/
│   ├── audio/
│   └── textures/
│
├── src/
│   ├── app/
│   │   ├── App.vue
│   │   ├── router/
│   │   └── stores/
│   ├── core/
│   │   ├── scene-controller/
│   │   ├── animation/
│   │   ├── rendering/
│   │   ├── audio/
│   │   └── asset-manager/
│   ├── engines/
│   │   ├── gsap/
│   │   ├── pixi/
│   │   └── canvas/
│   ├── scenes/
│   │   ├── bonfire/
│   │   ├── sanctuary/
│   │   ├── blacksmith/
│   │   ├── contact/
│   │   ├── archive-bonfire/
│   │   └── archives/
│   ├── components/
│   │   ├── inventory/
│   │   ├── messages/
│   │   ├── navigation/
│   │   ├── audio-control/
│   │   └── transitions/
│   ├── data/
│   ├── styles/
│   ├── assets/
│   └── utils/
│
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── architecture/
│   ├── deployment/
│   ├── migration/
│   └── animation-specs/
├── .github/
│   ├── workflows/
│   └── ISSUE_TEMPLATE/
├── config/
├── prototype/
├── scripts/
├── CHANGELOG.md
├── README.md
├── AGENTS.md
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
└── .gitignore
```

### 6.5. Organización del contenido

Separar los datos del portfolio de los componentes que los representan.

- Mantener proyectos, habilidades, experiencia, certificaciones y datos del CV en módulos de contenido tipados.
- No duplicar la misma información en diferentes escenas.
- Mantener las rutas de imágenes y recursos centralizadas cuando sea útil.
- No incluir datos personales o contenido ficticio que el usuario no haya proporcionado o aprobado.
- Conservar los recursos originales y documentar su procedencia.

## 7. README y presentación del repositorio

El título de `README.md` ya es **DarkSouls III**. En una fase posterior, con aprobación para ampliar el README, actualizar el estado de desarrollo y la referencia histórica a `2c39eef`. Centrar el título ASCII y conservar el subtítulo actual en cursiva.

Utilizar un bloque HTML compatible con GitHub Markdown, por ejemplo:

```html
<div align="center">
  <pre>
####. .###. ####. #...# .#### .###. #...# #.... .####                   ##### ##### #####
#...# #...# #...# #..#. #.... #...# #...# #.... #....                   ..#.. ..#.. ..#..
#...# ##### ####. ###.. .###. #...# #...# #.... .###.                   ..#.. ..#.. ..#..
#...# #...# #..#. #..#. ....# #...# #...# #.... ....#                   ..#.. ..#.. ..#..
####. #...# #...# #...# ####. .###. .###. ##### ####.                   ##### ##### #####
  </pre>
  <em>Portfolio project</em>
</div>
```

El ASCII art puede ajustarse para mejorar legibilidad, proporción y centrado, pero debe representar claramente **DarkSouls III**. Mantener el subtítulo exactamente como `Portfolio project`, en cursiva. No sustituirlo por un banner de imagen.

Después del encabezado, el README debe contener:

1. Descripción breve del proyecto.
2. Estado actual del desarrollo.
3. Tecnologías principales.
4. Características y escenas.
5. Arquitectura resumida.
6. Requisitos previos.
7. Instalación local.
8. Comandos de desarrollo, pruebas y compilación.
9. Estructura de directorios.
10. Despliegue en GitHub Pages.
11. Documentación relacionada.
12. Créditos y licencias de recursos, cuando corresponda.

No inventar capturas, badges, estadísticas ni versiones. Añadir imágenes del proyecto únicamente cuando existan capturas reales y aprobadas.

## 8. Fases de ejecución

### Fase 0 — Inspección y seguridad del repositorio

**Objetivo:** conocer el estado real y proteger el trabajo existente.

Tareas:

- Ejecutar las comprobaciones Git del apartado 3.
- Identificar la raíz real del proyecto y los archivos sin seguimiento.
- Verificar el propietario, el repositorio y el remoto.
- Identificar cambios locales previos.
- Confirmar si el repositorio está limpio y si `main` está actualizado.
- Resolver la base según el apartado 3.2. Verificar que se conservan los cambios de todas las ramas autorizadas antes de iniciar la migración.

**Criterios de aceptación:** no se han perdido cambios, se conoce el remoto real y la tarea se desarrolla fuera de `main`.

### Fase 1 — Auditoría del prototipo y equivalencias

**Objetivo:** comprender completamente el prototipo antes de migrar.

Tareas:

- Completar los tres documentos de auditoría indicados en el apartado 4.
- Identificar los módulos que implementan cada escena y efecto.
- Registrar tiempos, posiciones, dimensiones, curvas, estados y parámetros relevantes.
- Identificar módulos ES y recursos reutilizables. Registrar por separado las herramientas Python que se mantienen.
- Distinguir entre comportamiento observado, especificación aprobada y decisiones pendientes.

**Criterios de aceptación:** los documentos permiten a otro desarrollador comprender cómo ejecutar el prototipo y cómo trasladar cada responsabilidad a la arquitectura web.

### Fase 2 — Limpieza y organización controlada del repositorio

**Objetivo:** establecer una estructura coherente sin romper el prototipo.

Tareas:

- Clasificar código, documentación, recursos, configuraciones y herramientas.
- Proponer un mapa de movimientos de archivos antes de ejecutarlos.
- Corregir duplicidades únicamente cuando se haya demostrado que son redundantes.
- Mantener `prototype/` ejecutable con sus rutas originales hasta aprobar la equivalencia y la sustitución.
- Separar recursos originales, recursos procesados y recursos exclusivos de la versión web.
- Crear o actualizar `.gitignore` sin ocultar archivos necesarios.
- Conservar `AGENTS.md` y proponer únicamente los ajustes de fase que requieran aprobación.
- Crear documentación de arquitectura y convenciones.

**Criterios de aceptación:** estructura comprensible, sin pérdida de archivos, con el prototipo todavía reproducible y con los movimientos documentados.

### Fase 3 — Infraestructura Vue + Vite

**Objetivo:** crear la base de la aplicación web.

Tareas:

- Configurar Vue 3, Vite y TypeScript estricto.
- Añadir únicamente las dependencias necesarias y compatibles.
- Configurar ESLint y Prettier.
- Añadir Vitest y Playwright cuando proceda.
- Crear la estructura modular del apartado 6.
- Preparar la ruta base según el apartado 0.1. Comprobar carga de módulos, JSON, SVG, audio y disponibilidad del CV en la subruta elegida.
- Implementar una pantalla inicial mínima que confirme que la aplicación compila y se ejecuta.
- Añadir scripts npm coherentes y documentados.

**Criterios de aceptación:** instalación reproducible mediante `npm ci`, ejecución local correcta, comprobación de tipos y build satisfactorios.

### Fase 4 — Sistema de escenas y migración funcional

**Objetivo:** trasladar el flujo de navegación antes de incorporar todos los efectos definitivos.

Tareas:

- Adaptar `createClock` y `createWheelGesture` al nuevo entorno, manteniendo los seis estados y contratos de transición.
- Definir contratos tipados para inicialización, activación, pausa, reanudación y destrucción.
- Implementar las escenas y sus transiciones provisionales.
- Mantener separados contenido, estado, interfaz y renderizado.
- Conservar el acceso global al inventario y a los controles independientes de música y efectos.
- Añadir gestión de errores y limpieza del ciclo de vida.

**Criterios de aceptación:** se puede recorrer el flujo completo sin instancias duplicadas, listeners huérfanos ni bloqueos de navegación.

### Fase 5 — Migración de animaciones

**Objetivo:** reproducir las secuencias del animatic mediante GSAP.

Tareas:

- Sincronizar las timelines de GSAP con el reloj de referencia. Evitar que dos temporizadores avancen la misma transición.
- Evaluar ScrollTrigger solo para la cortina de T02. Mantener el resto de las secuencias automáticas y evitar que el scroll interno de los paneles active el viaje.
- Registrar posiciones, duraciones, retrasos y curvas de aceleración.
- Implementar transiciones y estados de entrada/salida.
- Comprobar el comportamiento al entrar, salir, retroceder y recorrer rápidamente el scroll.
- Evitar que la reproducción de una escena anterior continúe cuando ya no corresponde.

**Criterios de aceptación:** la secuencia web respeta los acontecimientos, orden y composición del prototipo aprobado.

### Fase 6 — Migración gráfica y efectos

**Objetivo:** integrar PixiJS y Canvas de forma progresiva.

Orden recomendado:

1. Sistema ASCII de dos capas.
2. Máscara y revelado de color mediante el puntero.
3. Desplazamiento por proximidad y retorno de ceniza con pausa de 66 ms.
4. Fuego y brasas.
5. Humo y partículas ambientales.
6. Chispas de herrería.
7. Efectos auxiliares de luz y transición.

Tareas técnicas:

- Mantener el algoritmo ASCII en un módulo independiente.
- Definir claramente el tamaño lógico del render y su escala según la resolución.
- Evitar cambios de tamaño o densidad en la capa monocromática principal.
- Separar cálculo de entrada del ratón y frecuencia de renderizado.
- Utilizar `requestAnimationFrame` o el ticker del renderer de forma controlada, no varios bucles redundantes.
- Limitar partículas, reutilizar objetos mediante pooling cuando resulte adecuado y evitar asignaciones continuas innecesarias.
- Ofrecer una alternativa de calidad reducida para dispositivos menos potentes.

**Criterios de aceptación:** efectos visuales equivalentes a las especificaciones, limpieza correcta de recursos y funcionamiento estable en resoluciones objetivo.

### Fase 7 — Contenido, inventario, audio y responsive

**Objetivo:** completar la experiencia funcional.

Tareas:

- Migrar los datos existentes y conservar las muestras etiquetadas. Sustituirlas solo con contenido aprobado.
- Migrar las cinco pestañas, las fichas, los diálogos y la Marca Oscura. Comprobar pausa, reanudación y foco.
- Migrar los dos controles de sonido y validar la sincronización de los efectos.
- Garantizar que el audio respeta la interacción explícita del usuario y el estado de silencio.
- Mantener la adaptación existente. Reservar la revisión de otras resoluciones y la validación en móvil físico para el cierre, tras la revisión de escritorio a 1158 × 901 y escala 1.
- Añadir controles alternativos para interacción táctil y teclado.
- Respetar `prefers-reduced-motion` y evitar que el contenido esencial dependa de animaciones.

**Criterios de aceptación:** la experiencia se puede utilizar sin ratón, en pantallas pequeñas y con movimiento reducido; el inventario y audio funcionan de forma consistente.

### Fase 8 — Calidad, optimización y documentación

**Objetivo:** preparar una release candidata.

Tareas:

- Ejecutar comprobación de TypeScript.
- Ejecutar lint y formato.
- Ejecutar pruebas unitarias.
- Ejecutar pruebas de navegador sobre navegación, inventario, audio y carga.
- Comprobar consola, errores de red y rutas de recursos.
- Medir rendimiento en escenas con mayor carga gráfica.
- Comprobar memoria y limpieza al cambiar de escena.
- Optimizar imágenes, audio, fuentes y texturas.
- Documentar limitaciones conocidas y compatibilidad.

**Criterios de aceptación:** no hay errores críticos, la compilación es reproducible y las pruebas esenciales pasan.

### Fase 9 — GitHub Actions y GitHub Pages

**Objetivo:** publicar desde `main` de manera automatizada.

Tareas:

- Verificar que el repositorio corresponde a la cuenta/organización que debe servir el sitio.
- Confirmar la modalidad de Pages y la disponibilidad para el repositorio privado. Para un sitio de proyecto con el repositorio actual, configurar Vite con `base: '/dark-souls-portfolio/'` y comprobar el funcionamiento bajo esa ruta.
- Antes de activar la publicación, revisar los permisos de música, grabaciones, fuentes y referencias. `prototype/cv.pdf` es local y está excluido de Git. Probar el sitio sin PDF, revisar la información personal y acordar qué versión del CV se puede servir.
- Inspeccionar el contenido de `dist/`. Incluir solo los recursos y datos públicos aprobados. Excluir herramientas internas, capturas de trabajo, archivos de revisión y material de referencia.
- Configurar GitHub Pages para utilizar GitHub Actions como fuente de publicación.
- Ampliar el workflow de CI existente y conservar sus comprobaciones mientras convivan ambas versiones.
- Tras la aprobación para publicar, configurar el despliegue para pushes a `main` y ejecuciones manuales autorizadas desde `main`. Bloquear el job de publicación para cualquier otra referencia.
- Usar permisos mínimos necesarios (`contents: read`, `pages: write`, `id-token: write` en el job de publicación).
- Compilar en un entorno limpio usando `npm ci`.
- Ejecutar comprobaciones de tipos, lint, pruebas y build antes de publicar.
- Publicar el directorio `dist/` como artefacto de Pages.
- Utilizar las versiones vigentes y recomendadas de las GitHub Actions; revisar su documentación antes de fijarlas.
- Configurar concurrencia para evitar despliegues simultáneos conflictivos.
- Documentar la recuperación ante un despliegue fallido.

**Criterios de aceptación:** un merge aprobado en `main` produce una compilación correcta y una publicación verificable. Ninguna rama de desarrollo publica en producción.

Referencia oficial: [Vite — GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages).

## 9. Calidad, rendimiento y compatibilidad

Utilizar estos criterios como objetivos de validación, no como garantías anticipadas:

- Objetivo de 60 FPS en dispositivos de escritorio compatibles durante las escenas gráficas principales.
- No bloquear el hilo principal con cálculos innecesarios.
- No recalcular toda la escena si solo cambia una región pequeña.
- Ajustar resolución interna y calidad de efectos según capacidad del dispositivo.
- No iniciar audio automáticamente antes de la interacción permitida por el navegador.
- Evitar descargas de imágenes, audio o texturas que no se necesitan en la escena actual.
- Cargar de forma diferida los recursos pesados cuando proceda.
- Comprobar que la web sigue siendo navegable cuando los efectos gráficos no están disponibles.
- Durante el trabajo actual, comparar siempre a 1158 × 901 y escala 1 con teclado y ratón. En la revisión final, añadir un segundo motor de navegador, otras resoluciones y pruebas táctiles en móvil físico.

No sacrificar accesibilidad, navegación ni estabilidad para alcanzar un efecto visual.

## 10. Pruebas existentes y comandos previstos

### 10.1. Comandos disponibles hoy

Ejecutar desde la raíz de la copia Git.

```bash
python scripts/validate.py
python -m unittest discover -s tests -v
npm --prefix prototype test
```

El paquete `prototype/package.json` utiliza `node --test`. Conservar sus pruebas durante la migración a Vitest. Mantener las comprobaciones Python de infraestructura y contrastar el recorrido con `docs/ACEPTACION.md`.

### 10.2. Comandos para la futura aplicación Vue

Habilitar `npm ci` cuando existan el manifiesto y el archivo de bloqueo de la nueva aplicación.

Ajustar los nombres a la configuración real, pero procurar disponer de equivalentes para:

```bash
npm run dev
npm run build
npm run preview
npm run type-check
npm run lint
npm run format:check
npm run test:run
npm run test:e2e
```

No declarar scripts que no estén implementados. Documentar claramente cuáles son obligatorios y cuáles opcionales.

## 11. Separación de CI y despliegue en GitHub Actions

Ya existe un workflow de validación. Mantener el despliegue en un archivo independiente cuando se autorice esta fase.

### `.github/workflows/ci.yml`

Hoy se ejecuta en pull requests hacia `main`, pushes a `main` y activación manual. Utiliza Python 3.12 y Node 22, valida la estructura y las pruebas de infraestructura, comprueba la sintaxis de JavaScript y ejecuta las pruebas del prototipo. Mantener estos pasos al incorporar las comprobaciones de la aplicación Vue. Evaluar la ejecución en ramas de trabajo.

Pasos previstos para la nueva aplicación:

1. Checkout.
2. Configuración de Node compatible con la versión LTS seleccionada para el proyecto.
3. Instalación reproducible mediante `npm ci`.
4. Comprobación de tipos.
5. Lint.
6. Pruebas unitarias.
7. Build de producción.
8. Pruebas E2E cuando el entorno y el tiempo de ejecución lo permitan.

### `.github/workflows/deploy.yml`

Pendiente de crear. Usar `push` a `main` y `workflow_dispatch`, con la condición `github.ref == 'refs/heads/main'` en el job que publica, incluida la ejecución manual.

Debe:

1. Instalar dependencias de forma reproducible.
2. Ejecutar las validaciones requeridas.
3. Generar `dist/`.
4. Subir `dist/` como artefacto de GitHub Pages.
5. Publicar mediante las acciones oficiales de Pages.

No usar `gh-pages` como método alternativo si se adopta el despliegue oficial mediante artefactos de GitHub Actions. No publicar desde ramas `feature/*`.

## 12. Documentación final requerida

Mantener, como mínimo:

- `README.md`: presentación, tecnologías, instalación, comandos, arquitectura y despliegue.
- `AGENTS.md`: instrucciones permanentes para agentes de código.
- `docs/migration/prototype-audit.md`: auditoría del prototipo.
- `docs/migration/technology-equivalence.md`: mapa de migración.
- `docs/migration/migration-roadmap.md`: fases y criterios.
- `docs/architecture/target-architecture.md`: arquitectura final y responsabilidades.
- `docs/deployment/github-pages.md`: configuración, publicación y recuperación.
- `docs/animation-specs/`: especificaciones de escenas y animaciones que deban mantenerse.
- `CHANGELOG.md` y `docs/REVISIONES.md`: historial y decisiones de revisión ya existentes. Conservar también `docs/DECISIONES.md` y `docs/ACEPTACION.md`.

No duplicar documentación ni mantener archivos obsoletos sin indicar su estado.

## 13. Milestones y ramas sugeridas

Los nombres son propuestas; verificar las ramas y etiquetas existentes antes de crear otras.

| Milestone | Objetivo |
| ---------------------- | ----------------------------------------- |
| `v0.3-web-foundation` | Auditoría, organización y base Vue/Vite |
| `v0.4-web-motion` | Escenas, GSAP, PixiJS y Canvas |
| `v0.5-web-integration` | Contenido, inventario, audio y responsive |
| `v1.0.0-production` | Pruebas, optimización y GitHub Pages |

Ramas de trabajo posibles:

- `feature/prototype-to-vue`
- `feature/vue-foundation`
- `feature/scene-controller`
- `feature/gsap-animation`
- `feature/pixi-renderer`
- `feature/bonfire-web`
- `feature/global-inventory`
- `feature/performance`
- `feature/github-pages-deployment`

No crear todas las ramas por adelantado. Crear una rama por bloque de trabajo aprobado y mantener el alcance de cada Pull Request limitado.

## 14. Entrega de Codex al finalizar

Al terminar el trabajo autorizado, entregar un resumen que incluya:

1. Estado inicial del repositorio y rama de trabajo utilizada.
2. Tecnología del prototipo, forma de ejecución, módulos reutilizados y herramientas Python conservadas.
3. Estructura anterior y nueva estructura propuesta/implementada.
4. Archivos creados, movidos, modificados y eliminados, indicando el motivo.
5. Funcionalidades migradas y funcionalidades todavía pendientes.
6. Decisiones de arquitectura adoptadas y sus justificaciones.
7. Dependencias añadidas y motivo de cada una.
8. Pruebas y comandos ejecutados, con resultados reales.
9. Estado del build de producción.
10. Estado de GitHub Actions y GitHub Pages, sin afirmar que se ha publicado si no se ha verificado.
11. Riesgos, limitaciones y decisiones que requieren aprobación humana.
12. Pasos exactos para revisar localmente el resultado.

No marcar como completada una fase si sus criterios de aceptación no se han verificado.

## 15. Instrucción final de ejecución

Al iniciar la Fase 1, comprobar que la referencia de la Fase 0 sigue disponible y completar los tres documentos del apartado 4.3. Acordar el cambio de fase antes de reorganizar archivos o instalar dependencias.

Si durante la auditoría se descubre una incompatibilidad, una dependencia no identificada, una posible pérdida de funcionalidad o una discrepancia entre la URL deseada y el repositorio real, detener únicamente la operación afectada, documentar el hallazgo y continuar con las tareas seguras que no dependan de esa decisión.

Conservar el prototipo web y las herramientas Python. Cualquier retirada, integración de ramas o publicación en producción requiere aprobación humana.

El resultado final debe ser un repositorio profesional, organizado, documentado y reproducible, con una aplicación web **DarkSouls III — Portfolio project** preparada para GitHub Pages.
