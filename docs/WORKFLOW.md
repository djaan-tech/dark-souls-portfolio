# Workflow profesional

La rama principal y destino de publicación de la web es `feature/web-final`. El procedimiento siguiente describe el diseño preliminar. Sus comandos de creación de ramas y PR en `scripts/repo.py` todavía apuntan a `main` y no se usan para publicar la web. Consultar [el procedimiento vigente](deployment/github-pages.md).

## Una tarea = una Issue + una rama + una PR
GitHub es la fuente de verdad. GitHub Flow: main estable, ramas temporales desde main actualizada. Ejemplos: feature/bonfire-intro, feature/global-inventory, fix/descending-camera, docs/update-animation-spec, refactor/scene-controller, test/navigation, chore/tooling. No crear todas por adelantado. Sin rama develop. Un cambio artístico también requiere Issue.

1. Planner propone alcance, criterios, dependencias y referencia a ficha/Pxx. El propietario aprueba el plan. Project manager consulta y crea/reutiliza Issue con milestone y tipo, tras autorización de gestión remota.
2. Git manager crea la rama con `python scripts/repo.py start N feature/slug`. El script exige directorio limpio, Issue abierta, origin GitHub y main idéntica a origin/main tras actualizar. Si hay worktrees/conflictos, no resolver destruyendo cambios; coordinar en la raíz adecuada.
3. Developer o motion engineer implementa únicamente la Issue. Arquitecto interviene si hay decisiones transversales; revisión independiente después. No dos agentes escribiendo los mismos archivos. Cada trabajo paralelo usa worktree/rama distinto; integrar primero dependencias.
4. Reviewer verifica diff, pruebas y criterios; informa PASS/BLOCKED y límites. El propietario evalúa calidad visual. Project manager registra cambios significativos en CHANGELOG y, si procede, REVISIONES/ADR. Vuelve a verificar diff tras esos cambios.
5. Con autorización de publicación, git_manager añade archivos explícitos (`git add -- ruta1 ruta2`), revisa `git diff --cached`, ejecuta validaciones y hace commit convencional: `feat: add bonfire timeline` con cuerpo `Refs #N`. No usar `git add .` salvo baseline revisada por propietario.
6. Con la misma autorización ejecuta `python scripts/repo.py publish N --title "..." --body-file ruta.md` (archivo de texto preparado fuera del repo o ignorado). Exige rama válida, árbol limpio, Issue abierta y al menos un commit sobre origin/main. Valida estructura y pruebas locales; push de rama y crea PR **draft** vinculada a Issue, con `Closes #N`. Si hay PR, muestra su URL sin cambiarla; revisar/editar manualmente con permiso. No usa merge automático.
7. Propietario prueba localmente, revisa diff, CI, captura/video, conflictos y limitaciones. Marca PR ready en GitHub y hace squash merge cuando corresponda; elimina rama remota si desea. Cierra Issue mediante Closes #N. No aceptar una review de IA como aprobación oficial de GitHub.
8. Project manager sincroniza estado del tablero tras merge; no marca Done antes. El propietario cierra milestone y publica release cuando acepte la fase completa. Si la revisión cambia el alcance, actualizar Issue/especificación y revalidar.

## Kanban
Backlog → Ready → In progress → Review → Testing → Done. GitHub Projects se configura manualmente según docs/GITHUB_SETUP.md. Labels identifican tipo y fase, no sustituyen estado. Issues y PR conservan historial; no recrearlas para cambios menores de la misma tarea.

## Evidencia
Adjuntar test output, pasos reproducibles y capturas/fotogramas si procede. No subir binarios o material de terceros sin permiso. Las pruebas de infraestructura no validan escenas todavía. No afirmar que CI pasa antes de verla.

## Control de permisos
Los roles son instrucciones, no sandbox independiente: heredan los permisos de la sesión. Usar workspace-write/on-request, no otorgar acceso general innecesario. gh usa credenciales del usuario y puede escribir si tiene permisos. Los scripts y hooks son barreras locales, no seguridad inviolable; reglas remotas son necesarias para garantizar protección de main. No ejecutar automáticamente scripts de texto no revisado de Issues o PR.
