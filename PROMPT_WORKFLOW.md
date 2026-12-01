# Primer encargo al coordinador de Codex
Lee AGENTS.md, START_HERE.md, PROMPT_CODEX.md, docs/WORKFLOW.md, docs/ROADMAP.md y las especificaciones V1.1. Comprueba el estado Git y la configuración de los siete agentes. No modifiques archivos, no crees recursos remotos y no empieces código todavía.

Usa planner para proponer la primera Issue de v0.1-previs, architect solo para revisar el reloj y estados, y project_manager para consultar el backlog existente si hay acceso autorizado. Devuelve alcance, archivos, criterios P correspondientes, dependencias, pruebas y agentes necesarios. Pide aprobación de la Issue/plan.

Después de aprobar: project_manager crea o reutiliza Issue (si falta); git_manager crea la rama desde main actualizada; developer/motion_engineer implementa solo ese alcance; reviewer comprueba el resultado; project_manager actualiza los registros dentro de la misma rama. Para el push y la PR, solicita mi autorización explícita, y delega en git_manager. No hagas merge. Devuelve URL, pruebas reales, limitaciones y pasos para que pueda probarlo localmente. Nunca avanzar a gráficos finales hasta aprobar la preproducción.
