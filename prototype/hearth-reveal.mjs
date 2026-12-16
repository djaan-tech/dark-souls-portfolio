import { clamp, smooth } from "./motion-primitives.mjs";

export function createHearthReveal(settings) {
  const { radius, feather, follow, fade } = settings;
  const center = Math.ceil(radius);
  const side = center * 2;
  let crop, mask;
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

  function frame(state, blocked) {
    enabled = !blocked && state.scene.id === "hoguera" && state.mode === "route"
      && !state.transition && !state.inventory && !state.consultation && !state.zoneTitle;
    if (!enabled) {
      reset();
      return null;
    }
    const dt = previous === null ? 0 : Math.max(0, state.elapsed - previous) / 1000;
    previous = state.elapsed;
    strength = clamp(strength + (inside ? dt / follow : -dt / fade));
    return strength ? { x, y, radius, strength: smooth(strength), paint } : null;
  }

  // El recorte conserva la escala original. Solo cambia el alfa de la máscara.
  function paint(display, drawColor) {
    if (!crop) {
      const canvas = display.canvas.ownerDocument.createElement("canvas");
      canvas.width = canvas.height = side;
      crop = canvas.getContext("2d");
      mask = crop.createRadialGradient(center, center, radius * (1 - feather), center, center, radius);
      mask.addColorStop(0, "#000");
      mask.addColorStop(.25, "rgba(0,0,0,.84)");
      mask.addColorStop(.75, "rgba(0,0,0,.16)");
      mask.addColorStop(1, "transparent");
    }
    const left = Math.round(x) - center, top = Math.round(y) - center;
    crop.save();
    crop.translate(-left, -top);
    drawColor(crop);
    crop.restore();

    crop.save();
    crop.globalCompositeOperation = "destination-in";
    crop.fillStyle = mask;
    crop.fillRect(0, 0, side, side);
    crop.restore();

    display.save();
    // La trama superior fija la luz, la inferior solo aporta color.
    display.globalCompositeOperation = "color";
    display.globalAlpha = smooth(strength);
    display.drawImage(crop.canvas, left, top);
    display.restore();
  }

  return { get enabled() { return enabled; }, move, leave, reset, frame };
}
