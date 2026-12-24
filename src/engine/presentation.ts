import { shallowReactive } from "vue";
import type { ClockState, SceneId } from "./clock";
const seconds = new Intl.NumberFormat("es", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
export const formatTime = (ms: number) => `${seconds.format(ms / 1000)} s`;
const sceneHints = {
  hoguera:
    "Habla con el caballero, pulsa la hoguera para viajar o desplaza la rueda para iniciar la secuencia.",
  santuario:
    "Habla con el caballero o la Guardiana. Pulsa el trono para descargar el CV, las velas del arco central para explorar la trayectoria o la marca del suelo para leer Sobre mí.",
  herreria:
    "Selecciona una disciplina para leer su ficha. Continúa hacia la señal.",
  contacto: "Pulsa la señal de saponita para abrir el contacto.",
  "hoguera-archivos":
    "Pulsa la hoguera para viajar o avanza para abrir el lector.",
  archivos:
    "Elige una nota o pulsa «Volver a Grandes Archivos» para regresar a la hoguera.",
};

function describe(state: ClockState) {
  if (state.consultation)
    return "Selecciona una luz para ver su ficha. Desplázate para volver al Santuario.";
  const { scene, transition, mode } = state;
  if (!transition)
    return mode === "review" && scene.id !== "santuario"
      ? scene.description
      : sceneHints[scene.id];
  if (mode === "review")
    return (
      "Clip " + (transition.id === "reverse" ? "de retroceso" : transition.id)
    );
  return state.manual
    ? "Continúa con la rueda para completar el fundido, o invierte el gesto para volver."
    : "La transición completa su curso con el reloj.";
}

function status(state: ClockState) {
  if (state.inventory) return "En pausa · Inventario";
  if (state.consultation) return "Trayectoria";
  if (state.mode === "review")
    return state.playing ? "En reproducción" : "En pausa";
  if (state.manual) return "Fundido con rueda";
  return state.transition ? "En transición" : "En recorrido";
}

// La animación ambiente no necesita actualizar los controles de Vue.
export function usePresentation() {
  const view = shallowReactive({
    active: undefined as SceneId | undefined,
    title: "",
    description: "",
    status: "",
    review: false,
    playing: false,
    clip: "",
    elapsed: 0,
    duration: 0,
    progress: 0,
    back: false,
    next: false,
  });
  function present(state: ClockState) {
    const { scene, transition } = state;
    view.title = transition
      ? scene.name + " → " + transition.to.name
      : scene.name;
    view.description = describe(state);
    view.status = status(state);
    view.review = state.mode === "review";
    view.active = transition ? undefined : scene.id;
    view.clip = transition?.id ?? "";
    view.playing = state.playing;
    view.back = state.canGoBack;
    view.next = state.canGoForward;
    if (view.review || transition) {
      view.elapsed = state.elapsed;
      view.duration = state.duration;
      view.progress = state.progress;
    }
  }
  return { view, present };
}
