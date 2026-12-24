# Compilación y entrega

Con Node 24, ejecutar `npm ci`, `npx playwright install chromium` y `npm run check`. El paquete estático se genera en `dist/`. Vite utiliza rutas relativas para admitir tanto la raíz como la subruta `/dark-souls-portfolio/`, que se verifica en Chromium. El directorio público contiene únicamente el archivo vacío `cv.txt`.

## GitHub Actions

El [flujo de CI](../../.github/workflows/ci.yml) valida la rama web y las propuestas de integración en `main`. El despliegue está desactivado por defecto. El repositorio es privado y se debe comprobar la disponibilidad de Pages, la visibilidad del sitio, los permisos de los recursos y los datos de contacto antes de activar la publicación.

Una vez autorizada la publicación, integrar la versión revisada en `main`, elegir GitHub Actions como origen de Pages y definir la variable de repositorio `PUBLISH_PAGES` con valor `true`. Ejecutar CI desde `main`. Solo se sube `dist/` y solo el trabajo de despliegue tiene permiso de escritura en Pages.

## Recuperación

Para detener despliegues nuevos, desactivar la variable. Para recuperar una versión anterior, revertir el cambio en una rama de trabajo, validar la compilación, integrar la corrección revisada y ejecutar el mismo flujo. Desactivar la variable por sí solo conserva la versión ya publicada.
