import { W, H, clamp, smooth } from "./motion-primitives.mjs";

// Más recorrido cerca del centro y una llegada suave al límite, sin inercia.
function cameraAxis(position) {
  const n = 1 - 2 * clamp(position);
  return n * (1 + .18 * (1 - n * n));
}

// La perspectiva se conserva al salir del dibujo, abrir una capa o iniciar
// el viaje. Solo se vuelve al centro cuando la Hoguera deja de ser visible.
export function createHearthDepth(limits) {
  let pose = null;
  let pending, owner, pendingOwner;
  function move(x, y, state) {
    if (state.transition || state.inventory || state.zoneTitle) return;
    pendingOwner = state.scene.id;
    const u = cameraAxis(x / W);
    const v = cameraAxis(y / H);
    if (!u && !v) {
      pending = null;
      return;
    }
    pending = Object.fromEntries(Object.entries(limits).map(([name, range]) =>
      [name, { x: u * range.x, y: v * range.y }]));
  }
  function frame(state, artwork, reduced) {
    if (owner !== artwork || state.scene.id !== artwork || reduced) pose = null;
    owner = artwork;
    if (!reduced && !state.inventory && !state.transition && pendingOwner === artwork && pending !== undefined) pose = pending;
    // Si una pausa o T01 se adelanta al siguiente repintado, conservar
    // la perspectiva ya presentada, sin aplicar el evento pendiente.
    pending = undefined;
    return pose;
  }
  return { move, frame };
}

const falloff = [[0, 1], [.25, .84], [.75, .16], [1, 0]];

// Desatura la escena fuera del ratón antes de dibujar las chispas de fuego.
export function revealLighting(display, reveal) {
  display.save();
  const { a, d } = display.getTransform();
  display.resetTransform();
  display.globalCompositeOperation = "saturation";
  display.globalAlpha = 1;
  display.fillStyle = "#000";
  if (reveal) {
    const { x, y, radius, feather, strength } = reveal;
    // El mapa de velas puede tener una proporción distinta del plano 16:9.
    const mask = display.createRadialGradient(x * a, y * d, radius * a * (1 - feather), x * a, y * d, radius * a);
    for (const [stop, weight] of falloff) {
      mask.addColorStop(stop, `rgba(0,0,0,${1 - weight * strength})`);
    }
    display.fillStyle = mask;
  }
  display.fillRect(0, 0, display.canvas.width, display.canvas.height);
  display.restore();
}

export function createHearthReveal(settings) {
  const { radius, feather, follow, fade } = settings;
  let previous = null, strength = 0;
  let enabled = false, inside = false;
  let x = 0, y = 0;

  function move(px, py) {
    x = px;
    y = py;
    inside = true;
  }

  function leave() {
    inside = false;
  }

  function reset() {
    leave();
    strength = 0;
    previous = null;
  }

  function fading() {
    return inside ? strength < 1 : strength > 0;
  }

  function frame(state, blocked, artwork = state.scene.id, elapsed = state.consultation?.time ?? state.elapsed) {
    const map = state.consultation;
    enabled = !blocked && artwork !== "archivos" && state.mode === "route"
      && !state.inventory && !state.zoneTitle && (!map || (map.progress === 1 && !map.returning));
    if (!enabled) {
      reset();
      return null;
    }
    const dt = previous === null ? 0 : Math.max(0, elapsed - previous) / 1000;
    strength = clamp(strength + (inside ? dt / follow : -dt / fade));
    previous = state.manual && !fading() ? null : elapsed;
    return strength ? { x, y, radius, feather, strength: smooth(strength) } : null;
  }

  return { get enabled() { return enabled; }, fading, move, leave, reset, frame };
}
