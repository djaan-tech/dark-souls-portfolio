# Fase final · Estado de la web

El recorrido de [diseño preliminar](https://github.com/djaan-tech/dark-souls-portfolio/tree/chore/diseno-preliminar) se conserva en `69592a6`. La rama de entrega es [feature/web-final](https://github.com/djaan-tech/dark-souls-portfolio/tree/feature/web-final). La aplicación arranca en la raíz y se compila con Vite.

| Fases del plan | Resultado |
|---|---|
| 0–1 | [Base integrada](fase-0.md), [auditoría](prototype-audit.md) y [equivalencias](technology-equivalence.md). |
| 2–3 | [Estructura](../architecture/target-architecture.md), componentes Vue, TypeScript estricto, scripts y dependencias con archivo de bloqueo. |
| 4–5 | Reloj, gestos, estados y [secuencias](../animation-specs/recorrido.md). GSAP recibe los tiempos del reloj para los rótulos y las cabeceras. |
| 6–7 | Trama y partículas Canvas, iluminación, lector, diálogos, inventario, audio y descarga de `cv.txt` vacío. |
| 8 | Pruebas y compilación local. Queda la aceptación visual del propietario y la validación en dispositivos físicos. |
| 9 | Aplicación estática probada bajo una subruta. [Despliegue](../deployment/github-pages.md) pendiente de activación. |

## Evidencia local del 24 de diciembre de 2026

- `npm run check` comprobó tipos, formato, lint, 27 pruebas Vitest y compilación. Cuatro recorridos Playwright cubrieron navegación, inventario, diálogos, la descarga de cero bytes, viajes, revisión local y entrada táctil emulada. El servidor de prueba usa `/dark-souls-portfolio/`.
- Se validó la infraestructura con `python scripts/validate.py` y 8 pruebas Python. Pasaron 52 pruebas de Node del visor y los dos scripts de revisión del Santuario y la trama ASCII. Se probaron vistas de 320 × 700, 390 × 844 y 1366 × 900. Se comprobó también la Hoguera a 1158 × 901 con escala 1 y 1,25 y a 1920 × 1080.
- En Chromium a 1158 × 901, escala 1, se compararon los lienzos de revisión de las seis escenas y tres tiempos por clip (22 %, 59 % y 90 %) contra `5fcfb5b`. Coincidieron 29 de 30 muestras. Los cuatro píxeles de diferencia en T05 al 22 % también aparecieron al comparar dos instancias del original. Esta prueba solo compara el lienzo. Los elementos HTML se comprobaron por interacción.
- Muestreo de fotogramas del navegador durante 1,5 s por estado en el mismo equipo. Hoguera a 106 fps en la referencia y 91 fps en la compilación, Santuario a 36 y 58 fps respectivamente. Una sola muestra por escena no permite atribuir los cambios a una optimización concreta.

## Límites de la entrega

Las pruebas de audio verifican señales, archivos y cambios de estado con dobles de prueba. No incluyen una evaluación auditiva. Antes de publicar quedan la inspección manual de accesibilidad y rendimiento prolongado, el móvil físico, los datos de muestra y los permisos de distribución. El PDF privado no se usa en ninguna de las dos interfaces.
