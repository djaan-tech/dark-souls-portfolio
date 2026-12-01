# Criterios de aceptación — pruebas a ejecutar por Codex

- [ ] P01: la aplicación se ejecuta localmente según README de prototype sin descargar assets.
- [ ] P02: cada escena se selecciona y reproduce de forma independiente; slider, play/pausa y reinicio funcionan.
- [ ] P03: un gesto de scroll inicia una sola transición; scroll repetido durante ella no lanza otras; un gesto nuevo tras rearme funciona.
- [ ] P04: llamarada → ascenso → negro completo → revelación del santuario de arriba abajo. Inspeccionar frames antes, durante y después.
- [ ] P05: Guardiana permanece fija a derecha; caballero se mueve derecha a izquierda de pie, sin caminar ni levantarse; About me visible al final.
- [ ] P06: exactamente tres impactos previos al reveal de herrería; los siguientes pertenecen al bucle. Reiniciar no duplica eventos.
- [ ] P07: scroll inverso usa transición corta sin invertir la cinemática; contacto es el último nodo.
- [ ] P08: abrir inventario desde hero, santuario, herrería, contacto, blog y durante T01/T02; comprobar que progreso y estado no cambian durante pausa, y que reanuda el mismo instante al cerrar.
- [ ] P09: scroll en inventario no mueve escenas; detalle abre al clic, cierra fuera/ESC; cerrar inventario restaura foco. I no se activa al escribir.
- [ ] P10: marca oscura vuelve a hero estable desde todas las escenas; clic en hoguera abre destinos; elegir blog abre lista y detalle; regresar funciona.
- [ ] P11: señal abre formulario mock y redes; cierre funciona; no hay envío real.
- [ ] P12: botones/teclado equivalentes al scroll e inventario; interfaz de revisión separada de wireframe.
- [ ] P13: todos los tiempos provienen de configuración editable; decisiones no confirmadas registradas.
- [ ] P14: no se incluye arte final, assets complejos, backend o datos personales inventados.

Estado inicial: no ejecutados. Codex debe indicar resultados, pasos de reproducción y limitaciones; no marcar pruebas sin haberlas realizado.

## V1.1 — pruebas adicionales (pendientes de ejecutar)
- [ ] P15: comprobar las tres vistas separadas del inventario DSIII adaptado; cuadrícula en Proyectos/Logros, perfil/atributos en Estadísticas, detalle flotante que cierra sin cerrar inventario.
- [ ] P16: blog con árbol de notas a izquierda y lector a derecha, selección cambia nota, scroll normal; no mostrar lista central de tarjetas ni tercera columna por defecto. I funciona.
- [ ] P17: T05 muestra GRANDES ARCHIVOS exactamente una vez por llegada; T06 muestra SANTUARIO DE ENLACE DEL FUEGO exactamente una vez por llegada; sin repetir intro. Banner se desvanece y no bloquea lectura. Abrir inventario durante banner pausa y restaura el progreso; cambiar nota no lo repite. Marca Oscura sigue regresando a HERO estable.
- [ ] P18: comparar cada transición con su storyboard, documentar divergencias y ejecutar pruebas de fotogramas clave.
