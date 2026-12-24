# Auditoría del visor local

La [base de Fase 0](fase-0.md) se comparó con la copia servida en [el puerto 8000](http://127.0.0.1:8000/prototype/). El HTML, el controlador, las escenas y la configuración temporal correspondían al directorio local. Para comparar sin depender de cambios posteriores se utilizó además un archivo Git de `5fcfb5b` con `prototype/` y `config/`.

## Recorrido observado

La entrada HTML monta un lienzo, capas superpuestas y diálogos nativos. El reloj controla seis escenas y ocho clips. El modo normal ocupa la ventana con una composición 16:9. En localhost, `?revision` permite seleccionar el instante de un clip. Python solo sirve archivos y ejecuta herramientas de validación.

| Punto | Interacciones conservadas |
|---|---|
| Hoguera | Fuego para viajar, relato desplazable, color y partículas bajo el puntero. |
| Santuario | Diálogos del caballero y la Guardiana, marca de Sobre mí, trono y siete hitos. |
| Herrería | Tres impactos introductorios, bucle del herrero y seis fichas navegables. |
| Contacto | Señal que abre enlaces de correo, GitHub y LinkedIn. |
| Segunda hoguera | Título de zona al llegar, avance independiente al lector y viaje de retorno. |
| Grandes Archivos | Árbol de notas, lector desplazable y retorno a la hoguera de la zona. |

El inventario pausa la escena y mantiene la selección. Los formularios antiguos descritos en revisiones históricas ya no representan la vista de Contacto.

## Recursos

El original lee `timeline.json`, `trayectoria.json` e `inventario-muestra.json` desde la carpeta de configuración. También usa hojas SVG, seis hojas CSS, una pista de ambiente y cuatro WAV locales. El PDF privado faltaba en una copia limpia. La instrucción posterior del propietario se aplica tanto al visor como a la web mediante un único TXT vacío.

Para repetir la comprobación, ejecutar `python -m http.server 8000 --bind 127.0.0.1` en la raíz y seguir [la guía del visor](../../prototype/README.md). La [tabla de equivalencias](technology-equivalence.md) recoge los movimientos de archivos.
