# Instrucciones permanentes — Codex

Lee README.md, docs/ALCANCE.md, docs/NAVEGACION.md, docs/ANIMACIONES.md, docs/DECISIONES.md, docs/ACEPTACION.md, config/timeline.json y las fichas de secciones. Para documentar la previs actual, la referencia es el [animatic local](http://127.0.0.1:8000/prototype/) tal como se ve y se usa. Si una ficha, un storyboard o una issue anterior difiere del visor aprobado, describe lo observado; no cambies el visor para que coincida con el documento. Los cambios de funcionamiento requieren una petición explícita.

- Construye exclusivamente la Fase 1: animatic y wireframes funcionales. Usa HTML/CSS/JS y SVG o Canvas 2D con figuras simples, etiquetas neutras y puntos de partículas. Sin dependencias externas obligatorias ni red. No usar React, Three.js, Blender ni shaders en esta fase; se evaluarán en producción.
- El resultado debe ejecutarse localmente. Controles de revisión separados del área del portfolio: selector de escenas, play/pausa, reinicio, avance temporal y modo recorrido. No convertir estos controles en UI final.
- Usa un reloj de animación y una máquina de estados central. No disperses timings; carga los de config/timeline.json (si usas fetch, proporciona servidor local e instrucciones). Permite edición de tiempos y easing sin reescribir escenas.
- Navegación semilineal: scroll activa secuencia automática; solo la cortina de entrada de T02 sigue la distancia de rueda. Ignorar nuevas solicitudes de avance durante la transición; rearme tras finalizar. Retroceso simplificado, nunca invertir la cinemática.
- La transición de hoguera asciende con las chispas, llega a negro y revela el santuario DE ARRIBA HACIA ABAJO. Caballero de pie entra desde fuera del borde izquierdo hacia la derecha con pose fija; Guardiana fija a la derecha. No animar caminar ni levantarse.
- Herrería: exactamente tres impactos antes de mostrar la escena completa, luego bucle; contacto al final.
- I abre/cierra inventario global desde cualquier escena, blog y transición. Pausa el reloj y conserva estado; scroll del inventario no controla escenas. Al cerrar, continuar exactamente en el mismo instante. ESC cierra la capa superior. Ignorar I al escribir. Botón equivalente para móvil.
- Marca Oscura vuelve a la hoguera de la zona. `Viajar` lleva a la hoguera de destino, no directamente al lector ni al About me. Para abrir el lector desde la hoguera de Grandes Archivos hay que avanzar de nuevo (T07). Contacto: la señal luminosa muestra enlaces de correo, GitHub y LinkedIn. No enviar mensajes reales.
- Identidad: alter ego ficticio, datos profesionales reales más adelante. Usar placeholders sin inventar proyectos, edad ni puntuaciones. No publicar dirección postal exacta.
- Dark Souls III: referencia artística futura. Eddy Naboulet solo tratamiento pixelado futuro, no animaciones, paleta ni composición. No descargar ni copiar assets propietarios. No afirmar que fan-made equivale a autorización de derechos.
- No sobreescribir documentos de decisiones silenciosamente. Registra cambios y supuestos en docs/REVISIONES.md. No aprobar arte o tiempos por el usuario.
- Añade instrucciones de ejecución, pruebas y reporte de limitaciones. No afirmar que se probó lo que no se ejecutó.

## Actualización V1.1 (prevalece sobre descripciones anteriores)
- Leer storyboards SVG por sección y timeline.json. Inventario: adaptar estructura Inventory/Status del manual DSIII (no UI de tarjetas), usar wireframes separados para perfil, objetos, logros y detalle.
- Blog minimalista tipo Obsidian: árbol izquierdo, lector derecho, navegación convencional; no construir biblioteca 3D en previs. Marca del lector vuelve a la hoguera de Grandes Archivos. El viaje de regreso conduce al hero original con título de Santuario y espera un gesto nuevo para T01.
- Banner de zona centrado al llegar por viaje a ambos destinos. Animarlo con reloj pausado por inventario. No repetir al cambiar nota, cerrar menú ni hacer scroll. Tiempos en T05, T06, zoneTitle y detail.
- P15–P18 son obligatorios; los SVG no son animaciones ejecutables.

## Normas de ingeniería y coordinación (paquete de infraestructura 1.0)
- Para el comportamiento observado el 10 de diciembre de 2026, consulta [la verificación del visor local](docs/REVISIONES.md#verificación-del-animatic-local--2026-12-10--8). Para tareas nuevas, consulta las decisiones aprobadas y la issue vigente; no cambies requisitos en silencio.
- Leer `docs/WORKFLOW.md`, `docs/ROADMAP.md`, `docs/GITHUB_SETUP.md`. El coordinador delega a los siete agentes de `.codex/agents/` solo cuando aporten valor. Escrituras secuenciales por defecto; no dos agentes sobre los mismos archivos.
- Cada tarea requiere Issue abierta y rama de trabajo, creada por git_manager antes de editar. Las ramas de feature/fix/docs/refactor/test/chore son temporales. No trabajar en main tras el commit inicial del propietario.
- Planner redacta criterios, project_manager registra Issue/milestone y cambios, developer o motion_engineer implementa, reviewer revisa con independencia, project_manager actualiza historial y git_manager prepara commits/PR. Solicitar autorización humana antes de acciones remotas no aprobadas; nunca integrar PR ni hacer push directo a main.
- Los permisos reales son los del proceso padre y de GitHub; los perfiles son instrucciones, no identidades aisladas ni servicios persistentes. No desactivar hooks o controles para superar bloqueos.
- No subir capturas/recursos con derechos sin permiso, secretos, datos personales ni archivos no relacionados. No hacer force push, no reescribir historia compartida. Cerrar Issues mediante merge humano de PR con Closes #N; no cerrar hitos por adelantado.
- Mantener CHANGELOG.md (Unreleased), docs/REVISIONES.md y ADR si procede. La revisión #8 actualiza los puntos incompatibles de V1.1; el primer hito de software aún no está entregado.
- Ejecutar `python scripts/validate.py` y `python -m unittest discover -s tests -v`. Son pruebas de infraestructura, no sustituyen P01–P18 ni la comprobación visual. Informar de pruebas no realizadas.
