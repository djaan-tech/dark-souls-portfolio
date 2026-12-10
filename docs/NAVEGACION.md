# Navegación de la previs · revisión #8

El recorrido comienza en la hoguera original. El selector de escenas y el deslizador pertenecen al modo Revisión. Allí pueden inspeccionarse seis estados estables y ocho clips sin realizar primero el recorrido.

| Origen | Entrada | Resultado |
|---|---|---|
| Hoguera inicial | Avanzar | T01 → Santuario. Al llegar se puede activar la marca del suelo para leer About me. |
| Santuario | Rueda | T02. El desplazamiento cubre la escena desde abajo. Parar mantiene la cortina y retroceder la abre. Alcanzado el negro, el reloj reproduce tres golpes y la apertura radial. |
| Santuario | Tecla o botón de avance | Reproduce automáticamente la cortina y la misma secuencia de golpes. |
| Herrería | Avanzar | T03 → Contacto. Tocar la señal abre el formulario local. |
| Hoguera inicial | `Viajar` → `Grandes Archivos` | T05 → hoguera de Grandes Archivos con el título `GRANDES ARCHIVOS`. El lector aún no se abre. |
| Hoguera de Grandes Archivos | Avanzar de nuevo | T07 → lector de notas, con árbol a la izquierda y texto a la derecha. La rueda dentro del lector desplaza el contenido. |
| Lector | Marca Oscura | T04 → hoguera de Grandes Archivos. |
| Hoguera de Grandes Archivos | `Viajar` → `Santuario de Enlace del Fuego` | T06 → hoguera inicial con el título `SANTUARIO DE ENLACE DEL FUEGO`. Sigue en reposo al desaparecer el título; hace falta otro gesto para reproducir T01. |
| Recorrido principal | Marca Oscura | T04 → hoguera original. |
| Estado estable con predecesor | Retroceder | Fundido corto al estado anterior; los impactos no se reproducen al revés. |

Las transiciones automáticas consumen un gesto. Se descartan nuevas solicitudes hasta terminar y se exige un gesto nuevo tras el rearme. La cortina inicial de T02 es la excepción vinculada a la rueda. Los botones permiten realizar el recorrido en pantalla táctil.

I o el botón abre el inventario desde cualquier escena, transición, banner o diálogo. Mientras está abierto se conserva escena, tiempo, desplazamiento y estado de reproducción. Esc cierra primero el detalle; I cierra el inventario. El foco vuelve al control de origen. I se puede escribir normalmente en campos de texto.

Los títulos se muestran una vez por llegada de T05 o T06. Cambiar de nota, cerrar una capa o volver mediante la Marca no los reinicia. Abandonar la zona cancela el título.
