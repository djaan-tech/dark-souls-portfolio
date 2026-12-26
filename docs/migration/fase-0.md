# Fase 0 · Referencia local para la migración

24 de diciembre de 2026 · [Issue #10](https://github.com/djaan-tech/dark-souls-portfolio/issues/10) · [Plan de migración](PLAN_MIGRACION_DARKSOULS_III_REVISADO.md)

**Referencia de código** — `5fcfb5bcdb9782184d27950003d01f95e8d92bdc` en la rama local `feature/prototype-to-vue`. Usar este commit para comparar el comportamiento del prototipo durante la Fase 1. Los cambios posteriores de esta auditoría solo afectan a la documentación.

## Estado inicial y protección

La raíz Git es `dark-souls-portfolio/`. La copia principal comenzó en `docs/plan-migracion`, limpia y sincronizada, sin archivos sin seguimiento fuera de las exclusiones. La lectura y la escritura de `origin` apuntan a [djaan-tech/dark-souls-portfolio](https://github.com/djaan-tech/dark-souls-portfolio), repositorio privado cuya rama predeterminada es `main`.

Se revisaron estado, rama, remotos, cinco commits recientes, identidad local, worktrees y referencias tras `git fetch origin`. La comprobación de conectividad de Git pasó. Antes de integrar se creó y verificó una copia con historial completo de las cinco referencias en `../.git-backups/fase0-6fb25eb.bundle`. El archivo es local y solo cubre contenido confirmado de esas referencias.

Los otros dos worktrees permanecen en `5a442d4`. El de documentación estaba limpio. En `motion-previs-worktree` se dejaron intactos el cambio en `config/timeline.json` y cuatro módulos sin seguimiento en `prototype/` (`motion.mjs`, `motion-scenes.mjs`, `motion-figures.mjs` y `motion-primitives.mjs`). Esos cambios quedan fuera de la referencia.

## Cómo se obtuvo la base

| Origen | Comprobación y decisión |
|---|---|
| `main` | La rama local avanzó de `2d6a77f` a `dca8972` por avance rápido. Quedó idéntica a `origin/main`. |
| `feature/sonidos` | 14 commits exclusivos frente a uno de `main`. El árbol de `727b8f4` coincide con `ef7a93f` tras revertir el cambio de Sobre mí. |
| `docs/plan-migracion` | `6fb25eb` contiene sonidos y añade únicamente la revisión del plan. Su integración en la rama de trabajo produjo `2add126`. |
| `feature/about-me` | `13b1fc8` recupera el contenido de `671cc4c`. Aporta el SVG, HTML, CSS y los dos registros del cambio. La segunda integración produjo `5fcfb5b`. |

El propietario autorizó esta combinación en local. Se creó la rama con `python scripts/repo.py start 10 feature/prototype-to-vue`. Los tres conflictos afectaban a documentación. En `DESARROLLO.md` y `docs/NAVEGACION.md` se mantuvieron la cortina de T02, el sentido de entrada del caballero, las dos hogueras, el gesto adicional de T07 y las interacciones actuales del Santuario y Contacto. En `docs/REVISIONES.md` se conservaron tanto la observación del formulario del 10 de diciembre como las revisiones posteriores.

Una revisión independiente confirmó la ascendencia de las cuatro ramas y la resolución de los conflictos. El árbol Git de `prototype/` coincide con el de `13b1fc8` (`6d9bbf6771dddbd70f5a1094fd0a550e5f87dec6`). Tampoco cambiaron `config/`, `scripts/`, `tests/` ni `.github/` respecto de esa versión.

## Comprobaciones reproducibles

Desde la raíz Git, en PowerShell, cada comprobación de ascendencia debe devolver código 0 y la comparación de contenido debe quedar vacía.

```powershell
git status --short --branch
git rev-list --left-right --count main...origin/main
foreach ($ref in 'dca8972','727b8f4','6fb25eb','13b1fc8') {
    git merge-base --is-ancestor $ref 5fcfb5b
    if ($LASTEXITCODE) { throw $ref }
}
git diff --exit-code 13b1fc8 5fcfb5b -- prototype config scripts tests .github
git diff --check dca8972 5fcfb5b
python scripts/validate.py
python -m unittest discover -s tests -v
Get-ChildItem prototype -Recurse -File -Include *.js,*.mjs | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE) { throw $_.Name }
}
npm --prefix prototype test
```

| Prueba local | Resultado |
|---|---|
| Git 2.52.0 para Windows | Las cuatro referencias son ancestros. Diferencias de código y errores de espacios en blanco ausentes. |
| Python 3.13.6 | Validación de 7 perfiles TOML, 6 JSON, 18 SVG, backlog y reglas. Pasaron 8 de 8 pruebas. |
| Node 24.22.1 | Sintaxis válida en 28 archivos. Pasaron 52 de 52 pruebas con `node --test` desde `prototype/`. |
| Copia limpia de `git archive` | Se repitieron la validación y las 60 pruebas sin archivos ignorados. El servidor local respondió con HTTP 200 en 44 rutas del recorrido, revisión, tres JSON, módulos de ejecución, estilos y SVG. Los JSON se pudieron interpretar. |

Para inspeccionar el prototipo, ejecutar `python -m http.server 8000 --bind 127.0.0.1` desde la raíz y abrir [Recorrido](http://127.0.0.1:8000/prototype/) o [Revisión](http://127.0.0.1:8000/prototype/?revision).

## Límites y siguiente fase

- **CV.** El trono enlaza a `prototype/cv.pdf`. Existe en la copia principal y Git lo ignora. La copia limpia devolvió HTTP 404. Antes de publicar, acordar un recurso autorizado o cómo ocultar la descarga si falta. Se mantuvo el archivo privado fuera de Git.
- **Alcance de las pruebas.** Las peticiones HTTP comprueban disponibilidad. Quedan pendientes el recorrido visual P01–P18, audio en navegador, accesibilidad, rendimiento y móvil físico.
- **Publicación.** La última ejecución consultada de Actions en `main` pasó en `dca8972`. La rama local no se publicó y carece de ejecución remota. Pages está desactivado. No se creó PR ni se ejecutó una compilación de producción.
- **Fase 1.** Inventariar el prototipo HTML, CSS, módulos JavaScript, SVG, Canvas 2D y Web Audio. Documentar las equivalencias y el orden de migración según el apartado 4.3 del plan. Se mantienen los scripts Python y la estructura actual. No se añadieron dependencias ni se inició la implementación en Vue.
