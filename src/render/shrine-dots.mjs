import { W, H, TAU, mix, clamp, random, background, reflection, softLight } from "./motion-primitives.mjs";
import { revealLighting } from "./hearth-reveal.mjs";
import { dotColumns, pixelGrid, shrineMaterials } from "./ascii-dots.mjs";
import { applyDotFlow } from "./surface-flow.mjs";

const { flagstone, bronze, brass } = shrineMaterials;
const review = {
  paving: "#93989d", rim: "#93989d", edge: "#dfdcd2", engraving: "#dfdcd2",
  thread: "#d5ad76", base: "#93989d", cup: "#dfdcd2", wax: "#dfdcd2",
};
const sanctuary = {
  paving: flagstone[3], rim: flagstone[2], edge: flagstone[4], engraving: brass[3],
  thread: brass[4], base: bronze[2], cup: brass[4], wax: "#ffe8bd",
};
const tones = {
  "formación": ["#4883b2", "#85ccff", "#d4f3ff"],
  "experiencia": ["#ac5424", "#ffa848", "#ffe4a8"],
};

function dot(ctx, x, y, radius) {
  ctx.moveTo(x + radius, y);
  ctx.arc(x, y, radius, 0, TAU);
}

function ink(ctx, color, opacity = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = opacity;
  ctx.fill();
  ctx.beginPath();
}

function segment(ctx, x, y, u, v, radius, pitch = 5) {
  const count = Math.max(1, Math.round(Math.hypot(u - x, v - y) / pitch));
  for (let i = 0; i < count; i++) dot(ctx, mix(x, u, i / count), mix(y, v, i / count), radius);
}

function ring(ctx, x, y, rx, ry, radius, step = 5, start = 0, end = TAU) {
  // Space the dots along the projected curve, including its foreshortened sides.
  for (let a = start; a < end;) {
    const s = Math.sin(a), c = Math.cos(a);
    dot(ctx, x + rx * c, y + ry * s, radius);
    a += step / Math.hypot(rx * s, ry * c);
  }
}

function paving(ctx, extent, pitch, strength, palette) {
  for (let row = -7; row < 8; row++) {
    const y = row * pitch;
    for (let col = -5; col < 5; col++) {
      const key = row * 73 + col;
      const x = col * extent + (row % 2) * extent * .5 + y * .21;
      const light = (.48 + random(key) * .68) * strength;
      segment(ctx, x, y, x + extent - 5, y, light);
      segment(ctx, x, y, x + pitch * .21, y + pitch, light * .86);
      if (random(key + 11) > .6) {
        segment(ctx, x + 17, y + 5, x + extent * .46, y + 5, light * .73);
        segment(ctx, x + 54, y, x + 69, y - 15, light * .8);
        segment(ctx, x + 69, y - 15, x + 81, y - 16, light * .67);
        segment(ctx, x + 81, y - 16, x + 88, y - 28, light * .62);
      }
    }
  }
  ink(ctx, palette.paving, .64);
}

// La elipse sigue la perspectiva de la sala. El grano, igual que en el
// Santuario frontal, cae siempre en la misma fracción del píxel físico.
function floorGrain(ctx, displayWidth) {
  const { width, height } = ctx.canvas;
  const grid = pixelGrid(width, height, dotColumns(displayWidth, "santuario"));
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 459, 223, 0, 0, TAU);
  ctx.clip();
  ctx.resetTransform();
  ctx.beginPath();
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.columns; col++) {
      const fleck = random(col + row * 937);
      dot(ctx, grid.x + col * grid.pitch, grid.y + row * grid.pitch, grid.pitch * (.08 + .14 * fleck));
    }
  }
  ink(ctx, flagstone[1], .64);
  ctx.restore();
}

function drawPaving(ctx, palette) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-.105);
  ctx.beginPath();
  paving(ctx, 188, 64, .94, palette);
  ctx.restore();
}

function drawPlatform(ctx, palette, displayWidth) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-.105);
  ctx.beginPath();
  // The raised lip occludes the paving. Only the front half shows its thickness.
  ctx.ellipse(0, 18, 535, 278, 0, 0, TAU);
  ink(ctx, "#000");
  ctx.save();
  ctx.ellipse(0, 0, 463, 226, 0, 0, TAU);
  ctx.clip();
  ctx.beginPath();
  paving(ctx, 191, 77, palette === sanctuary ? 1.05 : .77, palette);
  ctx.restore();
  ctx.beginPath();
  for (const depth of [8, 15, 23, 30]) {
    ring(ctx, 0, depth, 517 + depth * .21, 262, depth === 23 ? 1.42 : .95, 4.7, 0, Math.PI);
  }
  for (let i = 0; i < 44; i++) {
    const a = i * Math.PI / 44;
    const x = 518 * Math.cos(a), y = 262 * Math.sin(a);
    segment(ctx, x, y, x * 1.009, y + 31, .88);
  }
  ink(ctx, palette.rim, .74);
  ring(ctx, 0, 0, 522, 264, 1.06);
  ring(ctx, 0, 0, 460, 224, 1.11);
  ink(ctx, palette.rim, .86);
  ring(ctx, 0, 0, 514, 258, 1.58, 4.8);
  ring(ctx, 0, 0, 471, 231, 1.35, 4.8);
  ink(ctx, palette.edge, .87);

  // A pierced lozenge and a row of smaller cuts on each voussoir.
  for (let i = 0; i < 40; i++) {
    const a = TAU * i / 40, c = Math.cos(a), s = Math.sin(a);
    segment(ctx, 472 * c, 232 * s, 514 * c, 258 * s, 1.05);
    const mid = a + Math.PI / 40;
    const major = i % 5 === 2;
    const depth = major ? 18 : 10;
    for (const sign of [-1, 1]) {
      const b = mid + sign * (major ? .051 : .032);
      for (const side of [-1, 1]) {
        segment(ctx, (493 + side * depth) * Math.cos(mid), (245 + side * depth * .6) * Math.sin(mid),
          493 * Math.cos(b), 245 * Math.sin(b), major ? 1.35 : .97, 4.4);
      }
      dot(ctx, 493 * Math.cos(b), 245 * Math.sin(b), 1.25);
    }
    dot(ctx, 493 * Math.cos(mid), 245 * Math.sin(mid), major ? 2.5 : 1.65);
  }
  ink(ctx, palette.engraving, palette === sanctuary ? .92 : .65);
  if (palette === sanctuary) {
    floorGrain(ctx, displayWidth);
  } else {
    for (let i = 0; i < 2200; i++) {
      const a = random(i + 100) * TAU, r = Math.sqrt(random(i - 700));
      dot(ctx, Math.cos(a) * r * 459, Math.sin(a) * r * 223, .34 + .55 * random(i + .82));
    }
    ink(ctx, review.rim, .42);
  }
  ctx.restore();
}

function drawShade(ctx) {
  const shade = ctx.createRadialGradient(W / 2, H / 2, 236, W / 2, H / 2, 705);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(.64, "#0004");
  shade.addColorStop(1, "#000");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
}

function drawDais(ctx, palette = review, displayWidth) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  drawPaving(ctx, palette);
  drawPlatform(ctx, palette, displayWidth);
  drawShade(ctx);
}

function drawThread(ctx, a, b, t, palette) {
  const emphasis = Math.max(a.intensity, b.intensity);
  const phase = (t * .32 + a.seed * .17) % 1;
  const count = Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 5.7);
  for (let i = 1; i < count; i++) {
    const p = i / count;
    const weight = clamp(1 - Math.abs(p - phase) * 10);
    dot(ctx, mix(a.x, b.x, p), mix(a.y, b.y, p), .99 + emphasis * .55 + weight * .85);
  }
  ink(ctx, palette.thread, .54 + emphasis * .46);
  dot(ctx, mix(a.x, b.x, phase), mix(a.y, b.y, phase), 2.25);
  ink(ctx, "#fff0c1");
}

// En el móvil, los halos en reposo repiten la misma geometría local.
// El lienzo sigue aplicando la escala, el color y la opacidad de cada vela.
const halos = new WeakMap();
function halo(path, seed, intensity, count) {
  for (let i = 0; i < count; i++) {
    const key = seed * 301 + i;
    const a = random(key) * TAU;
    const r = Math.sqrt(random(key + .3));
    dot(path, Math.cos(a) * r * 63, Math.sin(a) * r * 43 - 8, (1.55 - r) * (1 + intensity * .32));
  }
}

function drawLight(ctx, node, seconds, sparkTime, palette, fire, reduced, particles) {
  const { x, y, baseY = y, seed, intensity, record } = node;
  const [low, color, hot] = tones[record.categoria];
  const size = .82 + baseY / H * .38;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.ellipse(0, 6, 39, 15, 0, 0, TAU);
  ink(ctx, "#000");
  if (palette === sanctuary) {
    const glow = .18 + (reduced ? 0 : .025 * Math.sin(seconds * 4.2 + seed * 3)) + .17 * intensity;
    softLight(ctx, 0, -18, 58, 65, color, glow);
    softLight(ctx, 0, -15, 23, 30, hot, glow);
    softLight(ctx, 0, 19, 85, 15, color, glow * .7);
  }
  // Motas de luz alrededor de la llama.
  const count = particles < 1 ? 199 : 265;
  if (particles < 1 && (intensity === 0 || intensity === 1)) {
    if (!halos.has(node)) halos.set(node, []);
    const paths = halos.get(node);
    if (!paths[intensity]) {
      paths[intensity] = new Path2D();
      halo(paths[intensity], seed, intensity, count);
    }
    ctx.fillStyle = color;
    ctx.globalAlpha = .53 + intensity * .27;
    ctx.fill(paths[intensity]);
  } else {
    halo(ctx, seed, intensity, count);
    ink(ctx, color, .53 + intensity * .27);
  }
  ring(ctx, 0, 9, 33, 12, 1.25, 4.5);
  ring(ctx, 0, 12, 29, 10, 1.3, 4.5, 0, Math.PI);
  ink(ctx, palette.base);
  ring(ctx, 0, 5, 30, 10, 1.72, 4.6);
  ink(ctx, palette.cup, .85);
  if (intensity > 0) {
    ring(ctx, 0, 7, 43 + 4 * intensity, 18, 1.6, 5.4);
    ring(ctx, 0, 7, 48 + 4 * intensity, 21, .99, 5.4);
    ink(ctx, hot, intensity);
  }

  for (const wick of [-1, 1, 0]) {
    const cx = wick * 14, phase = seed * 3 + wick * 5 + seconds * 4.2;
    const base = wick ? -5 : -11;
    const height = (wick ? 15 : 27) * (1 + intensity * .34 + Math.sin(phase) * .11 + Math.sin(phase * 2.2) * .06);
    fire?.flame(x + cx * size, y + (base - height / 2) * size, 10 * size, (height / 2 + 5) * size);
    for (let py = base; py < 8; py += 4) {
      dot(ctx, cx - 2, py, 1.72);
      dot(ctx, cx + 2, py, 1.33);
    }
    ink(ctx, palette.wax, .93);
    for (let j = 0; j < 8; j++) {
      const h = j / 8;
      const dx = Math.sin(phase + h * 2) * h * h * 5;
      const width = (1 - h) * (wick ? 4 : 7);
      dot(ctx, cx + dx - width, base - height * h, 1.25);
      dot(ctx, cx + dx + width, base - height * h, 1.25);
    }
    ink(ctx, low);
    for (let j = 0; j < 7; j++) {
      const h = j / 6;
      dot(ctx, cx + Math.sin(phase + h * 2) * h * h * 5, base - height * h, 2.5 - h);
    }
    ink(ctx, color);
    for (let j = 0; j < 3; j++) dot(ctx, cx, base - j * 3, 1.9);
    ink(ctx, hot);
  }
  for (let i = 0; i < Math.round(14 * particles); i++) {
    const age = (sparkTime * (.78 + .41 * random(i)) + i / 14 + seed * .17) % 1;
    const dx = (random(i + seed * 23) - .5) * 38 + 6 * Math.sin(seed + i + age * 5);
    if (reduced || palette === review) dot(ctx, dx, -13 - age * (42 + intensity * 12), 1.8 * (1 - age * .8));
    else dot(ctx, dx, -13 - age * (42 + intensity * 23), (1.85 + .48 * intensity) * (1 - age ** 2));
  }
  ink(ctx, color, .78);
  ctx.restore();
}

const daisCache = new WeakMap();
function drawNativeLayer(ctx, paint, { x, y }, margin = 0) {
  const { width, height, ownerDocument } = ctx.canvas;
  const padX = Math.ceil(margin * width / W);
  const padY = Math.ceil(margin * height / H);
  let cache = daisCache.get(ctx.canvas);
  if (!cache || cache.width !== width || cache.height !== height) {
    cache = { width, height, layers: new Map() };
    daisCache.set(ctx.canvas, cache);
  }
  let raster = cache.layers.get(paint);
  if (!raster) {
    raster = ownerDocument.createElement("canvas");
    raster.width = width + 2 * padX;
    raster.height = height + 2 * padY;
    const stone = raster.getContext("2d");
    stone.setTransform(width / W, 0, 0, height / H, padX, padY);
    paint(stone, sanctuary, ctx.canvas.clientWidth);
    cache.layers.set(paint, raster);
  }
  ctx.drawImage(raster, x - padX * W / width, y - padY * H / height,
    raster.width * W / width, raster.height * H / height);
}

const origin = { x: 0, y: 0 };

export function drawLights(ctx, nodes, connections, seconds, sparkPeriod, lit, reveal, fire, pose, flow, reduced = false, particles = 1) {
  const palette = lit ? sanctuary : review;
  const sparkTime = seconds / sparkPeriod;
  const pavingOffset = pose?.columns ?? origin;
  const platformOffset = pose?.ground ?? origin;
  if (!lit) background(ctx, drawDais);
  else if (pavingOffset.x || pavingOffset.y || platformOffset.x || platformOffset.y) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    drawNativeLayer(ctx, drawPaving, pavingOffset, 32);
    drawNativeLayer(ctx, drawPlatform, platformOffset);
    drawShade(ctx);
  } else drawNativeLayer(ctx, drawDais, origin);
  ctx.save();
  ctx.beginPath();
  for (const [from, to] of connections) {
    const a = nodes.get(from), b = nodes.get(to);
    if (a && b) drawThread(ctx, a, b, sparkTime, palette);
  }
  for (const node of nodes.values()) {
    drawLight(ctx, node, seconds, sparkTime, palette, fire, reduced, particles);
    if (lit) {
      const { x, y, seed, record, intensity } = node;
      const flicker = .57 + .09 * Math.sin(seconds * 4.2 + seed * 3) + .25 * intensity;
      const color = tones[record.categoria][1];
      reflection(ctx, x, y + 6, 146 + intensity * 32, 86, color, flicker);
    }
  }
  ctx.restore();
  if (flow) applyDotFlow(ctx, flow, particles < 1);
  else if (lit) revealLighting(ctx, reveal);
  fire?.draw(ctx);
}
