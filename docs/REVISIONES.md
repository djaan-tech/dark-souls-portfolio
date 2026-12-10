# Registro de revisiones

| Fecha | ID | Cambio / feedback | Estado |
|---|---|---|---|
| — | — | Valores iniciales de propuesta para revisión | Pendiente |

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
Confirmado: estructura inventario DSIII, blog tipo Obsidian con navegación izquierda, títulos de llegada blog/santuario por viaje. Propuestas de implementación: botón de viaje en blog, destino de retorno SANTUARIO estable (marca oscura sigue hacia HERO), banner 2,4 s, animación de detalle 0,12 s. Pendientes de validar con usuario. Storyboards estáticos añadidos; animatic aún no implementado.

## Infraestructura de ingeniería (paquete 1.0)
Añadida configuración de siete agentes, trazabilidad GitHub y controles locales. No se modifican los timings ni criterios del producto V1.1. No se considera aprobada la previsualización ni creado el remoto.

Formato de siguientes cambios: `AAAA-MM-DD | #Issue | Dxx/Pxx | antes → después y motivo | propuesta/aceptada/implementada/revisada/entregada | evidencia / PR`. No inventar números ni aprobar por el propietario.

## Verificación del animatic local · 2026-12-10 · #8

Referencia: [visor local](http://127.0.0.1:8000/prototype/), en un navegador de escritorio. Esta entrada documenta lo observado en la copia de trabajo local, no en la versión publicada en GitHub. Las notas anteriores quedan como historial de diseño.

| Comprobación | Resultado observado |
|---|---|
| T01 y About me | La rueda inicia el clip de 5,500 s. Pasa por negro y encuadra primero los arcos. En Revisión, la Guardiana permanece a la derecha y el caballero entra por la izquierda con pose fija una vez estabilizado el plano. Al llegar, `Leer marca` está cerrada; al pulsarla se abre `About me`. |
| Herrería y Contacto | En T02 se observó la apertura circular sobre la herrería. En Contacto, `Invocar contacto` abre un formulario de prueba con `Simular envío`; no se introdujeron ni enviaron datos. |
| Ida a Grandes Archivos | `Viajar → Grandes Archivos` muestra su título en la segunda hoguera. Otro avance abre el lector, con árbol de notas y zona de lectura. |
| Vuelta desde el lector | `Marca Oscura` vuelve a la hoguera de Grandes Archivos. Desde allí, `Viajar → Santuario de Enlace del Fuego` muestra el título en la hoguera inicial. No arranca la intro al desaparecer: una nueva acción de rueda inicia T01. |
| Inventario | Se abrió desde el lector y durante T01. En el clip se mostró `Reloj en pausa` y, al cerrar, el recorrido avanzó desde el punto de pausa. |

Alcance de esta revisión: documentación y comprobaciones puntuales de escritorio; no es una pasada completa de P01–P18. No se modifican código, configuración, recursos ni funcionamiento del visor.
