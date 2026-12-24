# Decisiones por cerrar

## Revisión cinematográfica · 2 de diciembre de 2026 · #8

Decisiones de implementación registradas antes de construir el recorrido.

- **D15 · Encuadre.** En la referencia de la hoguera, el fuego queda junto al eje central (aprox. x=42 %) y se ve a la izquierda de la espalda del caballero (x=56 %). En la del santuario, el altar, la escalinata y el arco central comparten eje. Usar ambos encuadres para los dibujos originales. Las proporciones y el ritmo quedan sujetos a revisión visual.
- **D16 · Control de la herrería.** Solo el primer tramo de T02 sigue la distancia de rueda. Hasta alcanzar el negro puede detenerse o retroceder. Teclado y botón reproducen ese tramo automáticamente. Después del negro, pausa, tres golpes y revelación radial avanzan por reloj. El texto se desvanece si el visitante abrió la marca.
- **D17 · Hogueras de zona.** T05 llega al hero de Grandes Archivos. Desde allí, un gesto inicia T07 hacia el lector. La Marca del lector devuelve a su hoguera local; en la propia hoguera el visitante ya está en casa. El menú local permite T06 al hero original con título de Santuario. T01 espera allí un gesto nuevo.
- **D18 · Contenido provisional.** El texto About me, los objetos, las notas y los perfiles sociales usan ejemplos identificados. El formulario es local. Cada título de llegada aparece una vez, se pausa con inventario y se cancela al salir; las selecciones de nota no generan llegadas.

Las reglas de navegación, identidad híbrida y dirección de cámara indicadas en ALCANCE ya se usan como base. No hace falta bloquear el prototipo por los siguientes detalles: usa propuestas explícitas, y pide aprobación antes del arte final.

| ID | Decisión | Base para el sketch | Pendiente de aprobar |
|---|---|---|---|
| D01 | Hero | plano fijo 16:9, caballero de espaldas en primer plano, fuego centrado ligeramente a su izquierda, logo zona superior | encuadre, logo, orientación exacta, subtítulo |
| D02 | Llamarada | 0,5 s, chispas ascendentes | amplitud, densidad, desaparición del logo |
| D03 | Ascenso/descenso | eje vertical, negro intermedio, revelación superior primero | desplazamiento 3D vs giro, FOV, curva exacta |
| D04 | Santuario | Guardiana derecha, caballero entra desde el borde izquierdo con pose fija, texto por clic | posiciones, escalas, técnica de traslado, texto y entrada |
| D05 | Herrería | tres golpes espaciados, herrero centro, carteles 3+3 | ritmo, intensidad, ubicación y cantidad real de carteles |
| D06 | Contacto | negro, señal inferior central, panel centrado | pulso, composición, campos, redes y cierre definitivo |
| D07 | Inventario | estructura Inventory/Status, cinco categorías, I global, pausa, CV en el trono | tamaño, escala de habilidades e iconos futuros |
| D08 | Marca oscura | acceso global, cenizas, retorno sin intro | dirección de partículas y duración final (acceso arriba a la izquierda) |
| D09 | Viaje/blog | viaje bidireccional, títulos de zona, blog de dos columnas tipo Obsidian | duración final, icono de retorno, búsqueda y árbol definitivo |
| D10 | Scroll | umbral y rearme provisionales; no cola de gestos | calibrar rueda, trackpad, táctil y teclas |
| D11 | Tiempos | config/timeline.json | ajustar easing, duración, solapamientos, reposos |
| D12 | Identidad | alter ego ficticio + perfil profesional real | nombre, edad, texto, skills y puntuaciones, proyectos, CV, certificados |
| D13 | Accesibilidad | 16:9 de referencia, controles alternativos | composición móvil, movimiento reducido, foco y legibilidad |
| D14 | Arte futuro | referencia Souls y pixelado separado | modelos/licencias, fuentes, texturas, paleta, shaders, audio, rendimiento |

Cada decisión se registra con ID, opción elegida, fecha y estado. D14 y servicios de contacto/hosting son de producción, no se implementan ahora.
