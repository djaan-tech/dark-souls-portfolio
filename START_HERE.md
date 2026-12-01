# Inicio rápido — repositorio local

1. Descomprime esta carpeta en tu equipo (no dentro de otra copia del proyecto). Instala Git, GitHub CLI (`gh`), Python 3.11+ y Node.js 22+ (para JS). En Windows usa PowerShell o Git Bash; `python` puede ser `py -3`.
2. Abre terminal en la raíz y lee `docs/GITHUB_SETUP.md`. Ejecuta los pasos de creación inicial tú mismo; el ZIP no contiene `.git`, credenciales ni un repositorio remoto creado.
3. Tras subir el commit inicial, instala los hooks y crea milestones, etiquetas e Issues mediante los comandos documentados. No subas imágenes propietarias de referencia.
4. Para ejecutar el reproductor PREVIS-01, abre una terminal en la raíz y ejecuta `python -m http.server 8000 --bind 127.0.0.1`; después abre [http://127.0.0.1:8000/prototype/](http://127.0.0.1:8000/prototype/). No descarga assets ni paquetes. La duración de revisión se puede ajustar en `config/timeline.json`; consulta [prototype/README.md](prototype/README.md) para los controles y pruebas.
5. Abre la raíz como proyecto local de Codex, revisa la configuración y los agentes/modelos disponibles; `PROMPT_WORKFLOW.md` es el prompt inicial. La Issue #1, PREVIS-01, ya está implementada en `feature/animatic-clock`: no la dupliques. Su revisión humana, aprobación artística, merge y entrega siguen pendientes.

La preproducción V1.1 y sus 17 SVG se conservan; AGENTS.md añade normas. El reproductor PREVIS-01 ya es ejecutable localmente. Esta Issue cubre el reloj, las escenas de diagnóstico y sus controles; no representa la aprobación de la previsualización completa. El paquete no inicia agentes autónomos ni conecta tu cuenta.
