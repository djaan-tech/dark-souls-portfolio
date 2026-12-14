# Animaciones y puesta en escena · revisión #8

Todas las ventanas temporales se editan en `config/timeline.json` (segundos). El lienzo de referencia es 16:9 y su origen está arriba a la izquierda. Los tiempos se pueden inspeccionar con el selector de clips y el deslizador.

| Clip | Fotogramas y movimiento |
|---|---|
| T01 | Reposo, impulso suave, llamarada y ascenso siguiendo brasas. Desaparecen caballero y suelo antes del negro total. Desde el cielo negro, la cámara desciende a escala fija. Entran en cuadro primero los arcos altos, después las columnas y las velas y finalmente el suelo. Con la cámara estable, la Guardiana permanece a la derecha y el caballero entra desde fuera del borde izquierdo con una sola pose. Terminar con suelo y marca. El texto se activa con clic. |
| T02 | Cortina negra de abajo arriba; desvanece el texto si está abierto. Al completar la cortina: pausa negra, primer golpe casi en oscuridad, segundo con herrero y martillo más legibles, tercer golpe con chispas y apertura circular desde el contacto con el yunque. En reposo, el martillo usa un bucle independiente de esos tres golpes. |
| T03 | Oscurecer fragua, insinuar luz, dibujar señal de saponita y sostener pulso con partículas. |
| T04 | Disolver en cenizas, pasar por negro, reaparecer en la hoguera correspondiente a la zona. |
| T05 / T06 | Fundido de salida, negro y aparición de la hoguera de destino. En Recorrido se presenta el rótulo de zona al 43 % de la altura del lienzo. Cuando desaparece, la cabecera y el subtítulo aparecen en la posición superior. |
| T07 | Desde el hero de libros y estanterías, ascenso con chispas, negro y máscara que descubre el lector desde arriba. |
| reverse | Fundido corto al predecesor estable. |

En reposo, el caballero de la Hoguera, el del Santuario y la Guardiana respiran según los periodos de `breathing`. La elevación se atenúa hacia la cintura y mantiene fijos los apoyos. La preferencia de movimiento reducido del sistema desactiva este gesto.

El inventario detiene el reloj de escenas, ambientes, títulos y transiciones; el fundido del panel pertenece a la interfaz. Cada storyboard SVG muestra fotogramas de referencia. Los movimientos se ejecutan en el prototipo. Para el ritmo, usar como guía fundidos cortos de 0,4–0,8 s y medios de 0,8–1,2 s; la revisión humana determina los valores finales.
