# Especificación del prototipo V1.1

Lee DESARROLLO.md y el paquete completo antes de modificar archivos. Este proyecto es un homenaje fan-made no oficial, no comercial, inspirado en Dark Souls III. La primera fase consiste en una previsualización navegable de baja fidelidad para aprobar composición, movimientos y transiciones.

1. Revisa todas las fichas de secciones y docs; identifica contradicciones o decisiones aún pendientes. Usa los valores provisionales documentados cuando permitan avanzar y registra tus supuestos.
2. Crea `prototype/` con HTML, CSS y JavaScript modular (Canvas 2D o SVG), sin modelos 3D, texturas, interfaces elaboradas ni dependencias de terceros. Usa las figuras y regiones de los wireframes. No uses las referencias como gráficos finales.
3. Implementa el flujo principal: hero/hoguera → llamarada → ascenso → negro → descenso/revelación de arriba abajo → santuario/about me → negro → tres golpes → herrería → contacto. Mantén los personajes y direcciones especificadas. Crea el inventario global, la marca oscura, el viaje y blog esquemático.
4. Implementa selector de sketches, reproducción independiente, pausa, reinicio y deslizador temporal para revisión. En modo recorrido, el scroll activa transiciones automáticas bloqueadas hasta finalizar. El inventario debe abrir incluso durante ellas y reanudar el instante exacto al cerrar. Añade alternativas de teclado y táctiles.
5. Mantén los tiempos centralizados en `config/timeline.json`. Los detalles artísticos y valores no confirmados deben permanecer ajustables.
6. Comprueba los criterios de `docs/ACEPTACION.md`, añade pruebas reproducibles (en especial pausa/reanudación, tres golpes, revelación vertical y navegación inversa) y explica cómo ejecutar el prototipo. Registra resultados reales y limitaciones.

No avances a la fase de arte ni construyas el portfolio final. El resultado debe ser un sketch funcional, fácil de modificar y revisar. Prioriza primero la secuencia hoguera-santuario, después integra el resto sin alterar sus requisitos.

## Cambios V1.1
Además, usa todos los `storyboard.svg` para implementar los fotogramas clave. Lee las fichas actualizadas de inventario, viaje y blog: estructura Inventory/Status de DSIII; blog de dos columnas tipo Obsidian; viaje en ambos sentidos con título cinematográfico centrado. Implementa T06, zoneTitle y detail con la configuración central. Comprueba P15–P18. No construyas UI artística final.

## Revisión cinematográfica #8 (vigente)

Seguir las rutas de docs/NAVEGACION.md y los fotogramas de docs/ANIMACIONES.md. El caballero entra desde el borde izquierdo. About me requiere activar la marca del suelo. La cortina de T02 responde a la rueda y el tercer impacto abre la escena radialmente. T05 y T06 conectan las dos hogueras; T07 abre el lector. T06 permite repetir la introducción completa con el siguiente gesto.
