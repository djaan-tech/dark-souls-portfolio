# Equivalencias de la migración

| En la referencia de diseño | En la aplicación | Comprobación |
|---|---|---|
| HTML, controles y arranque de `app.mjs` | `src/App.vue`, `components/`, `engine/tour.ts` y `engine/presentation.ts` | Cambio de modo, nombres de escena, enfoque y teclas. |
| `clock.mjs` | `src/engine/clock.ts` y línea temporal GSAP pausada | Viaje, rearme, pausa, búsqueda y reinicio con Vitest. |
| `motion*.mjs`, figuras y fondos | `src/render/`, compartido con el visor | Comparación de lienzos a tiempos fijos. |
| Trama, máscara y ceniza | `ascii-dots.mjs`, `hearth-reveal.mjs`, `bonfire-flow.mjs` y `surface-flow.mjs` | Pruebas de cuadrícula, radio e interacción. |
| Notas y navegación | `ArchiveReader.vue` y `src/ui/notes.mjs` | Selección por teclado o puntero y retorno. |
| Inventario, mensajes y consulta | `InventoryDialog.vue`, `SceneDialogs.vue`, `SceneStage.vue` y `src/ui/` | Cinco pestañas, detalles, siete luces y Marca Oscura. |
| Música y efectos | `src/audio/*.ts`, `src/assets/audio/` | Estados de preferencia, pausa y señales con dobles de prueba. |
| Recursos CSS, SVG y descarga | `src/styles/`, `src/assets/`, `public/cv.txt` | Rutas relativas y descarga de cero bytes. |

La cortina de T02 usa distancia de rueda, con avance y retroceso antes del negro. La página inmersiva no tiene desplazamiento de documento que seguir con ScrollTrigger. El desplazamiento interior de los mensajes y notas se mantiene independiente.

Canvas 2D conserva las lecturas de píxeles, la trama y el orden de las capas. No se añadió PixiJS porque las escenas siguen necesitando ese tratamiento y no se demostró una mejora con otro renderizador. Los módulos de dibujo y algunos controladores DOM permanecen en JavaScript nativo para que también funcionen en el visor sin compilación.
