# Animaciones y trayectorias

Tiempos de propuesta, en segundos. `config/timeline.json` contiene intervalos editables. Objetivo general: transiciones breves, 2–5 s salvo secuencias compuestas que necesiten más espacio; T01 dura 4,9 s sin reposo. Curvas suaves tipo easeInOutSine; impactos con ataque rápido y caída más lenta.

| ID | Intervalo local | Movimiento |
|---|---|---|
| T01 | 0–0,5 | Llamarada fugaz, logo se desvanece (propuesta), chispas salen arriba |
| T01 | 0,5–1,8 | Cámara asciende siguiendo chispas; escenario inicial sale del encuadre |
| T01 | 1,8–2,4 | Fundido completo a negro; cambio invisible de escenario |
| T01 | 2,4–3,9 | Cámara desciende: arquitectura superior primero, suelo después; máscara superior-inferior en sketch |
| T01 | 3,4–4,9 | Caballero de pie cruza derecha a izquierda con pose fija; About me entra al final; Guardiana derecha fija |
| T02 | 0–0,6 | Negro completo |
| T02 | 0,9 / 1,65 / 2,4 | Tres impactos; chispas breves; segundo puede insinuar espada/yunque, sin revelar todo |
| T02 | 2,55–3,3 | Revelación total después del tercero; carteles aparecen |
| HERRERIA | continuo | Bucle de martillo de 1,4 s; impactos de bucle no cuentan en los tres introductorios |
| T03 | 0–1,1 | Fundido a negro y aparición de señal luminosa |
| T04 | 0–1,8 | Disolución esquemática en cenizas y regreso a hoguera estable |
| T05 | 0–1,6 | Viaje al blog por fundido; banner GRANDES ARCHIVOS al llegar |
| REV | 0–0,7 | Fundido corto a escena estable anterior |
| INV | 0–0,18 | Aparición/cierre del panel, reloj principal pausado |
| CONTACTO | 0–0,25 | Apertura de formulario mock |

## Convenciones de cámara
Coordenadas del wireframe normalizadas: x de izquierda a derecha, y de arriba abajo, origen superior izquierdo. El área de trabajo de referencia es 16:9. La cámara es conceptual en Canvas/SVG; desplazamiento aparente de elementos y máscaras son sustitutos de una futura cámara 3D. No presentar esto como prueba de trayectoria tridimensional. Usa keyframes y easing configurables, y marca eventos de audio sin reproducir audio real.

## Revisión
Para cada transición verificar fotograma inicial, eventos clave y fotograma final. El reproductor de revisión permite buscar cualquier instante. Al cambiar de modo o reiniciar, limpiar eventos y evitar duplicación de impactos.

## Llegadas y animaciones de interfaz — V1.1
| ID | Intervalo | Movimiento |
|---|---|---|
| T05 / T06 | 0–0,6 | Fundido a negro desde origen |
| T05 / T06 | 0,6–0,8 | Negro, cambio invisible de destino |
| T05 / T06 | 0,8–1,6 | Fundido de entrada al destino estable |
| ZONE | 0–0,45 tras llegada | Título centrado, opacidad 0→1, sin movimiento brusco |
| ZONE | 0,45–1,95 | Título visible, lectura/navegación disponible |
| ZONE | 1,95–2,4 | Título desaparece (opacidad 1→0) |
| INV | 0–0,18 | Fondo atenuado + panel por opacidad; cierre inverso |
| DETAIL | 0–0,12 | Ventana flotante de objeto aparece; cierre inverso al clic fuera/ESC |
T05 termina en BLOG; T06 en SANTUARIO. Banner independiente del scroll, no interactivo, no intercepta clics; pausar con inventario y conservar el tiempo exacto. Cancelar banner al abandonar la escena. Títulos configurables: GRANDES ARCHIVOS / SANTUARIO DE ENLACE DEL FUEGO. Las duraciones son propuestas editables.
## Storyboards
Cada `storyboard.svg` representa estados clave y direcciones, no una animación ejecutable. Interpretar junto con timeline.json y fichas de sección. Los intervalos son locales a cada transición. No inferir movimiento del personaje entre cuadros si se especifica pose fija.
