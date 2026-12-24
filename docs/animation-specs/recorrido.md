# Secuencias y gestos

Los intervalos se expresan en segundos, excepto los parámetros indicados en milisegundos. La referencia editable es [timeline.json](../../config/timeline.json). Las coordenadas se proyectan desde 1280 × 720.

| Clip | Duración | Acción |
|---|---:|---|
| T01 | 5,50 | Avivar el fuego, ascender, llegar a negro de 2,18 a 2,58, descender hasta 4,35 y deslizar al caballero desde la izquierda. |
| T02 | 3,55 | Cortina hasta 0,65, tres golpes en 1,12, 1,86 y 2,60 y apertura radial. |
| T03 | 1,65 | Salida de Herrería a Contacto. |
| T04 | 1,80 | Marca Oscura y disolución hacia la hoguera de la zona. |
| T05 y T06 | 1,60 cada uno | Viaje entre hogueras. El título dura 2,40 tras la llegada. |
| T07 | 3,05 | Entrada al lector tras un gesto nuevo en la segunda hoguera. |
| Retroceso | 0,70 | Fundido al estado anterior sin invertir los golpes. |

El umbral de avance es 60 px y el rearme requiere 180 ms sin rueda. La cortina manual de T02 se completa en 360 px. El botón y el teclado dejan la secuencia al reloj. La cámara aplica una curva sinusoidal, el fundido es lineal y el impacto usa salida cúbica.

La máscara de color tiene un radio de 325,33 unidades y tarda 0,45 s en retirarse. La ceniza espera 66 ms antes de regresar. El modo de movimiento reducido omite la respuesta de profundidad y las respiraciones. Para comparar fotogramas, abrir la revisión en localhost y mover el deslizador con la reproducción pausada.
