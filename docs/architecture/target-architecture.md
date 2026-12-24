# Arquitectura de la web

`index.html` carga `src/main.ts`. Vite compila Vue y las tres configuraciones de contenido en un sitio estático. La plantilla nativa de colecciones vive fuera del montaje de Vue para que el inventario pueda clonar su contenido.

1. `App.vue` monta escenario, lector, diálogos e inventario. Al montar inicia el recorrido y al desmontar libera recursos.
2. `engine/tour.ts` normaliza teclado, rueda, tacto y puntero. Un único bucle de animación llama al reloj de `engine/clock.ts` y entrega el estado a las capas y al audio. El cambio de tamaño actualiza la resolución sin reiniciar la escena.
3. `engine/presentation.ts` presenta controles reactivos. En reposo evita propagar a Vue el tiempo cambiante de las partículas. El lector conserva su propia selección.
4. `render/motion.mjs` compone la escena y los efectos sobre el lienzo. Los módulos de `ui/` gestionan el foco de los diálogos, los glifos y las luces. Las coordenadas de las interacciones siguen el plano dibujado.
5. El controlador de audio conserva preferencias, pausa el audio al ocultar la página y mantiene la música al abrir el inventario, y cancela las cargas pendientes al desmontar. El cierre del recorrido desconecta observadores, eventos globales, reloj y animación.

La web usa TypeScript estricto en los componentes, el motor y el audio. Los módulos de renderizado se validan con ESLint, Vitest y Playwright. El directorio `dist/` contiene la web estática.
