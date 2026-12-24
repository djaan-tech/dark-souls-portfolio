# Compilación y entrega

Con Node 24, ejecutar `npm ci`, `npx playwright install chromium` y `npm run check`. El paquete estático se genera en `dist/`. Vite utiliza rutas relativas para admitir tanto la raíz como la subruta `/dark-souls-portfolio/`, que se verifica en Chromium. El directorio público contiene únicamente el archivo vacío `cv.txt`.

## GitHub Actions

El [flujo vigente](../../.github/workflows/ci.yml) valida la infraestructura y el visor. La [plantilla propuesta](ci.yml.example) incorpora las comprobaciones web y un despliegue desactivado por defecto. Para instalarla, revisar los cambios respecto al flujo vigente y actualizar `.github/workflows/ci.yml` con una credencial autorizada para modificar workflows. Una credencial OAuth necesita el permiso `workflow`.

El repositorio es privado. Antes de activar la publicación, comprobar la disponibilidad de Pages, la visibilidad del sitio, los permisos de los recursos y los datos de contacto.

Una vez autorizada la publicación, integrar la versión revisada en `main`, elegir GitHub Actions como origen de Pages y definir la variable de repositorio `PUBLISH_PAGES` con valor `true`. Ejecutar CI desde `main`. Solo se sube `dist/` y solo el trabajo de despliegue tiene permiso de escritura en Pages.

## Recuperación

Para detener despliegues nuevos, desactivar la variable. Para recuperar una versión anterior, revertir el cambio en una rama de trabajo, validar la compilación, integrar la corrección revisada y ejecutar el mismo flujo. Desactivar la variable por sí solo conserva la versión ya publicada.
