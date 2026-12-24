# Compilación y entrega

Con Node 24, ejecutar `npm ci`, `npx playwright install chromium` y `npm run check`. El paquete estático se genera en `dist/`. Vite utiliza rutas relativas para admitir tanto la raíz como la subruta `/dark-souls-portfolio/`, que se verifica en Chromium. El directorio público contiene únicamente el archivo vacío `cv.txt`.

## GitHub Actions

La rama predeterminada es `feature/web-final`. El [flujo de CI](../../.github/workflows/ci.yml) comprueba los cambios de esa rama y las propuestas de integración que la tengan como destino. La rama `main` conserva la versión histórica.

El [sitio](https://djaan-tech.github.io/dark-souls-portfolio/) se publica desde GitHub Actions. Un envío a `feature/web-final` o una ejecución manual desde esa rama puede desplegar la compilación si la variable `PUBLISH_PAGES` vale `true`. Las propuestas de integración no se despliegan. Solo el trabajo de despliegue tiene permisos de escritura en Pages.

El repositorio y su historial son públicos. En el sitio se sirve el contenido de `dist/`. El flujo comprueba que la descarga de `cv.txt` está vacía y excluye PDF. Para modificar el flujo desde GitHub CLI con OAuth se necesita el permiso `workflow`.

## Recuperación

Para detener despliegues nuevos, desactivar la variable. Para recuperar una versión anterior, revertir el cambio en una rama de trabajo, validar la compilación, integrar la corrección revisada y ejecutar el mismo flujo. Desactivar la variable por sí solo conserva la versión ya publicada.
