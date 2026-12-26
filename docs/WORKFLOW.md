# Workflow profesional

## Una tarea = una Issue + una rama + una PR
GitHub es la fuente de verdad. GitHub Flow: main estable, ramas temporales desde main actualizada. Ejemplos: feature/bonfire-intro, feature/global-inventory, fix/descending-camera, docs/update-animation-spec, refactor/scene-controller, test/navigation, chore/tooling. No crear todas por adelantado. Sin rama develop. Un cambio artístico también requiere Issue.

1. Define el alcance, los criterios de aceptación, las dependencias y las pruebas. Vincula la incidencia al hito correspondiente.
2. Crea una rama de trabajo a partir de la base actualizada con el árbol limpio. Coordina los cambios si existen varias copias de trabajo.
3. Implementa únicamente el alcance acordado. Registra las decisiones que afecten a varias secciones.
4. Solicita una revisión independiente. Comprueba el diff, los criterios técnicos y la calidad visual. Actualiza el historial de cambios y las revisiones antes de publicar.
5. Con autorización de publicación, añade archivos explícitos (`git add -- ruta1 ruta2`), revisa `git diff --cached`, ejecuta las validaciones y crea un commit convencional como `feat: add bonfire timeline` con cuerpo `Refs #N`. No usar `git add .` salvo baseline revisada por propietario.
6. Con la misma autorización ejecuta `python scripts/repo.py publish N --title "..." --body-file ruta.md` (archivo de texto preparado fuera del repo o ignorado). Exige rama válida, árbol limpio, Issue abierta y al menos un commit sobre origin/main. Valida estructura y pruebas locales; push de rama y crea PR **draft** vinculada a Issue, con `Closes #N`. Si hay PR, muestra su URL sin cambiarla; revisar/editar manualmente con permiso. No usa merge automático.
7. Propietario prueba localmente, revisa diff, CI, captura/video, conflictos y limitaciones. Marca PR ready en GitHub y hace squash merge cuando corresponda; elimina rama remota si desea. Cierra Issue mediante Closes #N.
8. Actualiza el tablero después de integrar los cambios. El propietario cierra milestone y publica release cuando acepte la fase completa. Si la revisión cambia el alcance, actualizar Issue/especificación y revalidar.

## Kanban
Backlog → Ready → In progress → Review → Testing → Done. GitHub Projects se configura manualmente según docs/GITHUB_SETUP.md. Labels identifican tipo y fase, no sustituyen estado. Issues y PR conservan historial; no recrearlas para cambios menores de la misma tarea.

## Evidencia
Adjuntar test output, pasos reproducibles y capturas/fotogramas si procede. No subir binarios o material de terceros sin permiso. Las pruebas de infraestructura no validan escenas todavía. No afirmar que CI pasa antes de verla.

## Control de permisos
Usa los permisos mínimos necesarios. GitHub CLI utiliza las credenciales locales. Revisa cualquier comando propuesto en incidencias o solicitudes de cambios antes de ejecutarlo. La protección de ramas se configura también en el repositorio remoto.
