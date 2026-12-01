# Navegación y estados

## Recorrido principal
HERO → T01 (llamarada/ascenso/negro/descenso) → SANTUARIO → T02 (negro/tres golpes/revelación) → HERRERIA → T03 (fundido) → CONTACTO.

## Ramas globales
- I / botón accesible: desde toda escena, durante cualquier transición y desde el blog → INVENTARIO. Se conserva `sceneId`, `transitionId`, progreso, dirección, posición de scroll y estado previo. Pausar reloj, bucles y entradas de navegación. Cerrar mediante I o ESC (primero cerrar detalle activo si ESC). Restaurar estado antes de reactivar reloj. Scroll dentro de panel no mueve cámara. I no actúa en campos de texto. No abrir dos inventarios.
- Marca oscura → T04 disolución en cenizas → HERO estable (sin repetir automáticamente la introducción). Clic en hoguera → menú de viaje → T05 → Grandes Archivos (banner de llegada) → árbol de notas a la izquierda y lectura a la derecha. Viaje de regreso desde el blog → T06 → SANTUARIO estable (banner de llegada); acceso mediante botón de viaje esquemático. Marca oscura sigue volviendo a HERO estable. El banner no se repite al cambiar de nota o cerrar inventario. I pausa también su reloj; salir de la zona lo cancela. Propuesta: desde una transición se cancela la anterior de forma controlada y la marca oscura tiene prioridad; si hay modal, cerrarlo primero.
- Señal luminosa → formulario y enlaces (solo mock); ESC/clic exterior cierra y recupera foco. No enviar datos.

## Control del scroll
Un gesto deliberado solicita avanzar/retroceder una escena. En modo recorrido, no vincular frames al scroll. Mientras se reproduce una transición, ignorar peticiones adicionales; al acabar, esperar un gesto nuevo (no acumular ni lanzar escenas por inercia). Retroceso: fundido corto a estado estable anterior; no invertir chispas o martillo. En blog y paneles, scroll convencional. El selector y scrub son controles internos de revisión, no navegación de producción.

Propuestas ajustables: umbral de rueda 60 px acumulados por gesto, 180 ms de rearme sin rueda, teclas flecha/página y botones táctiles equivalentes. En previsualización, ofrecer salto directo a cada escena para facilitar revisión. En producción prever navegación accesible y opción omitir intro.
