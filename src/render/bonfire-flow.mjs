import { W, H, clamp, random, smooth } from "./motion-primitives.mjs";

// Movimiento de los caracteres de Tailor’d, adaptado a la retícula del lienzo.
// El color se calcula aparte y permanece en las coordenadas originales.
export function createDotFlow({ radius: baseRadius, displacement, hoverEase, hoverStepMs, ashDelayMs = 0, sparkRate }) {
  let radius = baseRadius;
  let pointer, tap, active, width, height, exiting = false;
  let changed = false, lastMove = -Infinity;
  let time = 0, lastStep = -Infinity, step = 0, scale = 1, scaleY = 1;
  let dx, dy, personality, light, ember, born, updated, returnAt;
  const result = { x: 0, y: 0, color: 0, spark: 0, scatter: 0 };

  function grid(w, h) {
    if (w === width && h === height) return;
    width = w;
    height = h;
    const size = w * h;
    dx = new Float32Array(size);
    dy = new Float32Array(size);
    personality = new Float32Array(size);
    light = new Float32Array(size);
    ember = new Uint8Array(size);
    born = new Float64Array(size).fill(-Infinity);
    updated = new Uint32Array(size);
    returnAt = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      personality[i] = random(i + 82) * 2 - 1;
      ember[i] = random(i + 926) < sparkRate ? 1 : 0;
    }
  }

  function move(x, y, touch = false) {
    pointer = { x, y };
    changed = true;
    tap = touch ? pointer : null;
  }

  function leave() {
    if (pointer) changed = true;
    pointer = null;
  }

  function reset() {
    if (step) {
      dx?.fill(0);
      dy?.fill(0);
      light?.fill(0);
      born?.fill(-Infinity);
      updated?.fill(0);
      returnAt?.fill(0);
    }
    active = pointer = tap = null;
    time = step = 0;
    lastStep = -Infinity;
    lastMove = -Infinity;
    changed = false;
    exiting = false;
  }

  function frame(elapsed, transition = false, displayWidth = W, displayHeight) {
    if (transition && !exiting) {
      // Al salir se conserva el último fotograma aunque cambie el reloj.
      pointer = active = tap = null;
      lastStep = elapsed;
      born?.fill(-Infinity);
      returnAt?.fill(0);
    }
    exiting = transition;
    time = elapsed;
    if (changed) {
      lastMove = time;
      changed = false;
    }
    const nextX = displayWidth > 0 ? displayWidth / W : 1;
    const nextY = displayHeight > 0 ? displayHeight / H : nextX;
    const dt = time - lastStep;
    if (scale === nextX && scaleY === nextY && dt < hoverStepMs && (active || !pointer && !tap)) return;
    scale = nextX;
    scaleY = nextY;
    // Un solo radio en píxeles CSS, también en superficies que no son 16:9.
    radius = baseRadius * scale;
    active = transition ? null : pointer ?? tap;
    tap = null;
    lastStep = time;
    step++;
  }

  function sample(i, x, y) {
    if (!step) return null;
    // La mayoría de las celdas están fuera del radio y no tienen estela.
    // Si vuelven a activarse empiezan desde su posición de reposo.
    if (!light[i] && !dx[i] && !dy[i]) {
      if (!active) return null;
      const u = (x - active.x) * scale, v = (y - active.y) * scaleY;
      if (u * u + v * v >= radius * radius) return null;
    }
    if (updated[i] !== step) {
      // Una celda que acaba de reaparecer no hereda un impulso antiguo.
      if (updated[i] + 1 < step) {
        returnAt[i] = 0;
        dx[i] = dy[i] = light[i] = 0;
        born[i] = -Infinity;
      }
      updated[i] = step;
      let targetX = 0, targetY = 0, color = 0;
      if (active) {
        const u = (x - active.x) * scale, v = (y - active.y) * scaleY;
        const d2 = u * u + v * v;
        if (d2 < radius * radius) {
          const distance = Math.sqrt(d2) || 1;
          const falloff = 1 - distance / radius;
          const twist = .6 * personality[i];
          const force = displacement * falloff ** 2 * (.7 + Math.abs(twist));
          targetX = (u - v * twist) * force / (distance * scale);
          targetY = (v + u * twist) * force / (distance * scaleY);
          color = smooth(clamp(falloff * 1.65));
          if (!light[i] && ember[i]) born[i] = time;
        }
      }
      const rx = dx[i] - targetX, ry = dy[i] - targetY;
      const returning = color < light[i] && rx * dx[i] + ry * dy[i] > 0;
      // Solo se retiene la ceniza. El color y los nuevos impulsos siguen al cursor.
      if (returning && !returnAt[i]) returnAt[i] = time + ashDelayMs;
      if (!returning) {
        returnAt[i] = 0;
        dx[i] -= rx * hoverEase;
        dy[i] -= ry * hoverEase;
      } else if (exiting || time >= returnAt[i]) {
        // Al retirarse el cursor, cada mota vuelve por una curva corta.
        // Los últimos píxeles se recogen más deprisa para encajar en la trama.
        const loose = smooth(clamp(Math.hypot(rx * scale, ry * scaleY) / 12));
        const settle = hoverEase * (1.36 - loose * (.62 + .12 * personality[i]));
        const turn = .075 * personality[i] * loose;
        dx[i] = targetX + rx * (1 - settle) - ry * turn;
        dy[i] = targetY + ry * (1 - settle) + rx * turn;
      }
      light[i] += (color - light[i]) * hoverEase;
      if (!color && light[i] < .005 && dx[i] ** 2 + dy[i] ** 2 < .09) {
        dx[i] = dy[i] = light[i] = 0;
      }
    }
    if (!light[i] && !dx[i] && !dy[i]) return null;
    result.x = x + dx[i];
    result.y = y + dy[i];
    result.color = smooth(clamp((light[i] - .12) / .76));
    result.scatter = clamp(Math.hypot(dx[i] * scale, dy[i] * scaleY) / displacement);
    result.spark = exiting ? 0 : result.scatter * clamp(1 - (time - born[i]) / 480);
    return result;
  }

  // Mantener viva la estela si la rueda detiene el fundido del Santuario.
  const settling = () => changed || Boolean(tap) || time - lastMove < 1200;
  // Una pulsación breve puede terminar antes de que se procese su primer fotograma.
  const hasPointer = () => Boolean(pointer || tap || active);
  return { move, leave, reset, frame, grid, sample, settling, hasPointer };
}
