# Configuración GitHub (Windows / Linux / macOS)

Requisitos: Git, gh (GitHub CLI), Python 3.11+, Node.js 22+ para el código JS, Codex actualizado. En Windows, si `python` no funciona, sustituir por `py -3`. Ejecutar desde raíz. El propietario hace el arranque; no hay credenciales en el ZIP.

## 1. Autenticación y baseline
```sh
git --version
gh --version
python --version
gh auth login
gh auth status
gh auth setup-git
git init -b main
git status --short
git add .
git diff --cached --stat
git diff --cached
git commit -m "chore: establish repository baseline"
```
Configura git user.name y user.email si Git lo solicita. Revisa el diff y no incluyas material propietario, secretos o datos personales. Si ya existe un repo Git no repitas init ni sustituyas su historial: copia archivos en una rama de integración y revisa conflictos. Los hooks aún no se activan porque el primer push lo hace el propietario.

## 2. Crear repositorio privado (una sola vez)
```sh
gh repo create dark-souls-portfolio --private --source=. --remote=origin --push
python scripts/repo.py install-hooks
```
Si ya creaste un repo privado vacío en GitHub, usa `git remote add origin https://github.com/TU_USUARIO/dark-souls-portfolio.git` y `git push -u origin main` en vez de gh repo create; instala hooks después. Para un repo remoto no vacío, clona e integra en rama, no sobreescribas. Habilita Issues en Settings si están desactivadas. No publiques el repositorio sin revisar licencias.

## 3. Etiquetas, milestones y backlog (idempotente por nombre/ID)
```sh
python scripts/repo.py seed
python scripts/repo.py seed --apply
```
Sin `--apply` solo muestra lo que falta. Con `--apply` crea lo faltante (6 milestones, 9 labels, 7 Issues iniciales). No modifica ni reabre existentes, ni asigna fechas. Si detecta duplicados por título/ID se detiene. Verifica resultados en GitHub. Ante error de red, revisar recursos creados y repetir; no hay rollback remoto.

## 4. Protección real de main (manual)
Settings → Rules → Rulesets o Settings → Branches. Según plan, exigir PR para main, status check `validate`, bloquear force push y eliminación, resolver conversaciones, sin bypass innecesario. En proyecto individual no exigir 1 aprobación externa si no hay colaborador: GitHub no permite aprobar tu propia PR. Revisión humana por propietario antes del merge igualmente obligatoria. Las reglas para repos privados requieren un plan compatible (por ejemplo GitHub Pro); en Free privado los hooks son solo una barrera local y CI no impide un push directo. No cambiar visibilidad para eludirlo. El hook rechaza commits a main y pushes a main, tags o ramas no válidas desde esta copia; instalarlo en cada clon. Puede desactivarse manualmente y no protege otros clientes.

## 5. Tablero Kanban (manual)
En tu cuenta GitHub → Projects → New project → Board. Nombre: Dark Souls Portfolio. Añade estados Backlog, Ready, In progress, Review, Testing, Done; añade las Issues del repositorio. Vincula el proyecto al repositorio si procede. La automatización de Projects no se instala para evitar permisos OAuth extra; project_manager puede guiarte o actualizarlo si le das acceso explícito. No incluye fechas inventadas.

## 6. Codex
Abrir la raíz local, revisar y confiar en config del proyecto. Los perfiles usan IDs oficiales actuales, pero si Astra/Luna no está disponible cambia `model` a uno habilitado o elimina ese campo para usar el modelo heredado. No otorgar acceso sin sandbox. El agente principal lee AGENTS.md y delega por nombre; no se ejecutan solos. Iniciar con PROMPT_WORKFLOW.md.

## 7. Verificación y fuentes
`python scripts/validate.py` y `python -m unittest discover -s tests -v`. GitHub Actions valida cada PR contra main. No se incluye deploy ni hosting.
- https://developers.openai.com/codex/multi-agent
- https://developers.openai.com/codex/config-reference
- https://developers.openai.com/codex/models
- https://docs.github.com/en/get-started/using-github/github-flow
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- https://cli.github.com/manual/gh_api
