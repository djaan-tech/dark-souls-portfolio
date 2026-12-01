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
