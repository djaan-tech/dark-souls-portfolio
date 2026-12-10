# Registro de revisiones

| Fecha | ID | Cambio / feedback | Estado |
|---|---|---|---|
| — | — | Valores iniciales de propuesta para revisión | Pendiente |
| 2026-12-01 | #1 · P01/P02/P12/P13 · D10/D11/D13 | Implementado el reproductor local PREVIS-01: cinco escenas seleccionables, reloj y controles de revisión, recorrido y capa provisional. Evidencia: 10 pruebas Node, 8 pruebas Python, validador de 17 SVG; Chromium de escritorio y emulación móvil 390×844, con selector de escenas, rueda, teclado, táctil y capa provisional. Se comprobó el override P13 de 1,25 s. Todos los recursos se sirven localmente. La duración de revisión de 6 s es configurable; fundidos de recorrido y zoom de revisión quedan registrados como señales diagnósticas provisionales. Capturas revisadas temporalmente, no incluidas en el repositorio. | Implementada; revisión humana pendiente; no aprobada ni entregada |

## Aprobación por bloque
- [ ] Hoguera → santuario
- [ ] Santuario → herrería
- [ ] Herrería → contacto
- [ ] Inventario global
- [ ] Marca oscura y viaje
- [ ] Blog
- [ ] Flujo integrado y accesibilidad básica

Para revisar una animación: indicar instante, qué debe cambiar, referencia y criterio de aceptación. No considerar aprobado automáticamente.

## V1.1 — 1 diciembre 2026
Confirmado: estructura inventario DSIII, blog tipo Obsidian con navegación izquierda, títulos de llegada blog/santuario por viaje. Propuestas de implementación: botón de viaje en blog, destino de retorno SANTUARIO estable (marca oscura sigue hacia HERO), banner 2,4 s, animación de detalle 0,12 s. Pendientes de validar con usuario. En la fecha de esta entrada, los storyboards eran estáticos y el animatic aún no estaba implementado; el estado actual de PREVIS-01 se registra abajo.

## PREVIS-01 — 2026-12-01 · #1
Reloj central y controles implementados en `feature/animatic-clock`. Evidencia y alcance según la fila de revisión: P01, P02, P12 y P13. La duración común de revisión configurada en 6 s y los fundidos/zoom usados para diagnosticar el recorrido son propuestas temporales, no decisiones artísticas aprobadas; revisar con D10 (gestos y rearme), D11 (tiempos y easing) y D13 (composición móvil y accesibilidad). La implementación no aprueba los storyboards, el ritmo ni la dirección artística; revisión humana pendiente. No implica merge ni entrega.

## Infraestructura de ingeniería (paquete 1.0)
Añadida configuración de siete agentes, trazabilidad GitHub y controles locales. No se modifican los timings ni criterios del producto V1.1. El remoto se configuró después; la previsualización completa sigue sin aprobación.

Formato de siguientes cambios: `AAAA-MM-DD | #Issue | Dxx/Pxx | antes → después y motivo | propuesta/aceptada/implementada/revisada/entregada | evidencia / PR`. No inventar números ni aprobar por el propietario.

## Revisión cinematográfica · 2026-12-02 · #8

La petición actual sustituye el cruce previo hacia la izquierda por una entrada desde el borde izquierdo hacia la derecha, el texto automático por una marca interactiva y el retorno directo al About me por un viaje al hero original. D15–D18 documentan los supuestos. El reloj está compartido por los bucles, la cortina manual, los ocho clips y los títulos. Criterios P01–P18 actualizados. La composición toma como referencia las dos imágenes facilitadas, sin incorporarlas al repositorio. La revisión del propietario sobre arte y ritmo queda pendiente.

**Evidencia local.** Pasaron 13 pruebas del reloj y 8 de infraestructura. Se validaron 18 SVG y se capturaron 28 fotogramas de los ocho clips en Chromium. T01 a 2,38 s, T02 a 0,86 s y T07 a 1,95 s mostraron negro completo en el lienzo. Se verificaron la marca de About me, la cortina parcial detenida, los tres impactos, el contacto simulado y el viaje completo hasta repetir T01. En emulación móvil de 390 × 844 se comprobó la selección táctil de detalle y la navegación del lector tras corregir su ancho. La ventana de escritorio probada fue de 1366 × 900. Las pruebas de navegador se realizaron con recursos locales.

**Pulido tras revisión en el visor · #8.** En ambas hogueras, Viajar distingue la ubicación actual deshabilitada del destino dorado y prescinde del botón de inventario. T01 conserva el seguimiento de las chispas. Tras el negro, la cámara encuadra los arcos altos, baja por el Santuario y se estabiliza antes de la entrada del caballero.

**Luz de llegada al Santuario · #8.** El fundido de T01 abarca todo el descenso. Los arcos empiezan a distinguirse desde negro y el Santuario alcanza su luz de reposo al terminar el movimiento, antes de la entrada del caballero.

**Trayectoria desde el cielo · #8.** Se elimina el zoom de llegada. La cámara desciende verticalmente desde el cielo negro y mantiene la escala del Santuario hasta detenerse frente a la escalinata.

## Comprobación local del 11 de diciembre de 2026 · #8

La copia de trabajo contenía el PDF y el JSON, pero el HTML del Santuario solo enlazaba la marca y el inventario aún presentaba fichas de muestra. Se conectaron el trono, las velas del arco central inferior y las colecciones al prototipo servido desde esta rama. La consulta tiene tiempos propios en el reloj. El retorno recupera el encuadre frontal. El perfil agrupa identidad y habilidades, herramientas y hobbies, e idiomas y sistemas. Experiencia y formación leen los mismos siete registros que la constelación.

En Chromium se recorrió T01 desde la Hoguera, se descargó el PDF original desde el trono y se activó el zoom pulsando las coordenadas del dibujo. Se comprobaron los siete hitos, sus datos en el inventario, la pausa durante el zoom, Escape, la recuperación del fotograma y el avance posterior hacia Herrería. Se probaron las cinco pestañas en 320, 375, 768 y 1258 píxeles. La prueba reproducible `scripts/check_shrine_preview.py` compara además los archivos de la rama con las respuestas del puerto local 8000 antes de probar la interacción. Hobbies queda pendiente de datos del propietario.

**Ajuste posterior · #8.** Al acercarse a las velas, el plano se funde a negro con chispas ascendentes y se revela la constelación. Daniel confirma que ha terminado ambos CFGS y cursa cuarto de Ingeniería Informática. La actualización figura en las fichas del inventario y en las luces del Santuario.

**Fundido de ida y vuelta · #8.** La cámara muestra un solo plano a cada lado de la pausa negra. Tanto al entrar en las velas como al volver al Santuario, el cambio de imagen sucede durante esa pausa y las chispas siguen subiendo.
