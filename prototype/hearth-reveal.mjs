import { clamp, smooth } from "./motion-primitives.mjs";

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
