import { clamp, random, sparkDot } from "./motion-primitives.mjs";

// Las llamas registran sus coordenadas al pintarse, incluido el paralaje.
export function createFireContact() {
  const targets = [], bursts = [];
  let scene, time, previous, inside, last = -Infinity;

  function leave() {
    previous = inside = null;
  }

  function begin(id, elapsed) {
    if (scene !== id || elapsed < time) {
      leave();
      bursts.length = 0;
      last = -Infinity;
    }
    scene = id;
    time = elapsed;
    targets.length = 0;
    return id ? api : null;
  }

  function flame(x, y, rx, ry) {
    targets.push({ x, y, rx, ry });
  }

  function move(x, y, press = false) {
    // Intersección del trazo con la llama, incluso entre dos eventos rápidos.
    const start = press || !previous ? { x, y } : previous;
    previous = { x, y };
    let hit = null, best = 1, over = null, nearest = 1;
    for (const f of targets) {
      const u = (x - f.x) / f.rx, v = (y - f.y) / f.ry;
      const dx = (x - start.x) / f.rx, dy = (y - start.y) / f.ry;
      const t = clamp((u * dx + v * dy) / (dx * dx + dy * dy || 1));
      const d = (u - t * dx) ** 2 + (v - t * dy) ** 2;
      if (d < best) { hit = f; best = d; }
      if (u * u + v * v < nearest) { over = f; nearest = u * u + v * v; }
    }
    const source = over ?? hit;
    const entered = source && (!inside || Math.abs(source.x - inside.x) > source.rx);
    inside = over;
    if (!source || (!press && !entered) || time - last < 120) return;
    last = time;
    bursts.push({ ...source, born: time });
  }

  function draw(ctx) {
    while (bursts.length && time - bursts[0].born >= 760) bursts.shift();
    if (!bursts.length) return;
    ctx.save();
    for (const { x, y, rx, born } of bursts) {
      const large = rx > 20;
      for (let i = 0; i < (large ? 17 : 7); i++) {
        const seed = born + i * 19 + x;
        const age = (time - born) / ((large ? 760 : 540) * (.65 + .35 * random(seed)));
        if (age >= 1) continue;
        const reach = large ? 155 : 68;
        const px = x + (random(seed + 1) - .5) * reach * age;
        const py = y - reach * age * (1 + random(seed + 2) * .75 - .88 * age);
        ctx.globalAlpha = 1 - age ** 2;
        sparkDot(ctx, px, py, (large ? 2 : 1.55) * (1 - .5 * age), i % 3 ? "#ffac4d" : "#ffedb3", false);
      }
    }
    ctx.restore();
  }
  const api = { begin, flame, move, leave, draw };
  return api;
}
