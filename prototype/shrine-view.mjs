import { W, H, TAU, clamp, smooth, mix, random, line, softLight, vignette, background } from "./motion-primitives.mjs";

// Coordinates on the oblique image, shared by the drawing and its HTML targets.
const locations = {
  "01": [.19, .71], "02": [.31, .46], "03": [.46, .79], "04": [.56, .48],
  "05": [.78, .66], "06": [.72, .305], "07": [.43, .23],
};
const connections = [["01", "02"], ["02", "03"], ["03", "04"], ["04", "05"],
["05", "06"], ["06", "07"], ["04", "07"]];

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function paving(ctx, fromX, fromY, width, height, pitch, length, base, grout) {
  ctx.fillStyle = grout;
  ctx.fillRect(fromX, fromY, width, height);
  for (let row = 0; row * pitch < height; row++) {
    for (let column = -1; column * length < width; column++) {
      const x = fromX + (column + (row % 2) / 2) * length;
      const y = fromY + row * pitch;
      const tone = Math.round(base + random(row * 53 + column) * 7);
      ctx.fillStyle = `rgb(${tone},${tone + 2},${tone + 8})`;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + length - 2, y + 2);
      ctx.lineTo(x + length + 18, y + pitch - 1);
      ctx.lineTo(x + 21, y + pitch - 1);
      ctx.fill();
      if (random(row * 99 + column) > .67) {
        line(ctx, grout, 1.6, x + length * .55, y + pitch, x + length * .64, y + pitch * .73,
          x + length * .68, y + pitch * .74, x + length * .76, y + pitch * .53);
      }
    }
  }
}

function drawStone(ctx) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-.105);
  paving(ctx, -W, -H, 2 * W, 2 * H, 60, 188, 29, "#17191e");
  ellipse(ctx, 0, 23, 524, 266, "#14151a");
  ellipse(ctx, 0, 13, 521, 264, "#32323b");
  ellipse(ctx, 0, 3, 517, 262, "#23232d");
  ellipse(ctx, 0, 0, 507, 253, "#3d3b41");
  for (let i = 0; i < 36; i++) {
    const a = TAU * i / 36;
    line(ctx, "#292930", 2.6, 507 * Math.cos(a), 253 * Math.sin(a), 473 * Math.cos(a), 231 * Math.sin(a));
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 473, 231, 0, 0, TAU);
  ctx.clip();
  paving(ctx, -530, -260, 1060, 530, 72, 196, 44, "#262732");
  ctx.restore();
  vignette(ctx, .66);
}

function drawWick(ctx, x, y, size, seed, color, time, intensity) {
  const flicker = 1 + .11 * Math.sin(seed + time * 5) + .065 * Math.sin(seed * 3 + time * 9);
  const h = size * flicker * (1 + intensity * .22);
  ctx.fillStyle = "#b8aa94";
  ctx.fillRect(x - size * .17, y, size * .34, size * .76);
  softLight(ctx, x, y - 2, size * 1.6, size * 2.3, color, .30);
  ctx.beginPath();
  ctx.moveTo(x, y + 1);
  const drift = Math.sin(time * 4 + seed) * size * .15;
  ctx.quadraticCurveTo(x - size * .45, y - size * .22, x + drift, y - h);
  ctx.quadraticCurveTo(x + size * .42, y - size * .26, x, y + 1);
  ctx.fillStyle = color;
  ctx.fill();
  ellipse(ctx, x, y - size * .17, size * .09, size * .20, "#fff4d8");
}

function drawLight(ctx, node, seconds, sparkPeriod) {
  const { x, y, color, intensity, seed } = node;
  const size = 8.5 + 6 * y / H;
  ellipse(ctx, x + 5, y + size * .8, size * 2.1, size * .64, "#101217");
  ellipse(ctx, x, y + size * .54, size * 1.95, size * .6, "#3d3b3a");
  ellipse(ctx, x, y + size * .25, size * 1.82, size * .48, "#555250");
  softLight(ctx, x, y - size * .32, size * (3.25 + intensity), size * (3.6 + intensity), color, .24 + .18 * intensity);
  drawWick(ctx, x - size * .81, y, size * .58, seed + 1, color, seconds, intensity);
  drawWick(ctx, x + size * .78, y + 2, size * .59, seed + 2, color, seconds, intensity);
  drawWick(ctx, x, y - size * .32, size, seed, color, seconds, intensity);
  for (let i = 0; i < 5; i++) {
    const age = (seconds / sparkPeriod + i / 5 + seed * .17) % 1;
    const drift = Math.sin(seed + i * 3 + age * 3) * age * size * .72;
    ctx.save();
    ctx.globalAlpha = .6 * (1 - age) * (1 + intensity * .5);
    ellipse(ctx, x + drift, y - size * (1.15 + age * 3), 1.2, 1.8, color);
    ctx.restore();
  }
}

function create(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}

function drawBlackout(ctx, progress, [start, dark, reveal, end], sparkTime) {
  const opacity = smooth(clamp((progress - start) / (dark - start)))
    * (1 - smooth(clamp((progress - reveal) / (end - reveal))));
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = `rgba(0,0,0,${opacity})`;
  ctx.fillRect(0, 0, W, H);

  // El reloj sigue avanzando al invertir la cámara: las brasas siempre ascienden.
  ctx.save();
  for (let i = 0; i < 38; i++) {
    const age = (sparkTime * (.8 + .4 * random(i + 82)) + random(i + 11)) % 1;
    const spread = random(i + 231) - .5;
    const x = W * (.50 + spread * (.09 + age * .54)) + 6 * Math.sin(i + age * 5);
    const y = H * (.758 - .258 * smooth(progress) - age * (.31 + .46 * random(i + 61)));
    ctx.globalAlpha = Math.sin(Math.PI * age) * opacity;
    line(ctx, i % 4 === 0 ? "#fff0c1" : "#efaa66", 1.4 + random(i + 2), x, y, x - spread * 4, y + 3 + age * 6);
  }
  ctx.restore();
}

export function createShrineView({ layer, info, canvas, hitos, onReturn }) {
  const image = create("canvas");
  image.width = W;
  image.height = H;
  image.setAttribute("aria-hidden", "true");
  const ctx = image.getContext("2d");
  layer.setAttribute("role", "group");
  layer.setAttribute("aria-label", "Siete luces de la trayectoria académica y profesional");
  layer.append(image);
  const embers = image.cloneNode();
  embers.id = "shrine-embers";
  embers.hidden = true;
  layer.after(embers);
  const emberContext = embers.getContext("2d");

  const summary = create("div");
  summary.id = "milestone-info";
  summary.setAttribute("aria-live", "polite");
  const title = create("h2");
  const meta = create("p", "shrine-meta");
  const description = create("p", "shrine-description");
  summary.append(title, meta, description);
  const back = create("button", "", "Volver al Santuario");
  back.type = "button";
  back.id = "shrine-return";
  back.addEventListener("click", onReturn);
  info.append(summary, back);

  let hovered = null, focused = null, selected = null, previousTime = null;
  const nodes = new Map();
  function showInfo() {
    const current = hovered ?? focused ?? selected;
    const record = nodes.get(current)?.record;
    title.textContent = record?.titulo ?? "Trayectoria académica y profesional";
    meta.textContent = record ? [record.categoria, record.periodo].join(" · ") : "Formación · luz azul   /   Experiencia · luz ámbar";
    description.hidden = !record || current !== selected;
    description.textContent = description.hidden ? "" : record.descripcion;
  }
  for (const [seed, record] of hitos.entries()) {
    const position = locations[record.id];
    if (!position) continue;
    const [x, y] = position;
    const button = create("button", "shrine-light");
    button.type = "button";
    button.style.left = `${x * 100}%`;
    button.style.top = `${y * 100}%`;
    button.setAttribute("aria-label", `${record.titulo}, ${record.periodo}, ${record.categoria}`);
    button.setAttribute("aria-controls", "milestone-info");
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("pointerenter", () => { hovered = record.id; showInfo(); });
    button.addEventListener("pointerleave", () => { hovered = null; showInfo(); });
    button.addEventListener("focus", () => {
      hovered = null;
      focused = record.id;
      showInfo();
    });
    button.addEventListener("blur", () => { focused = null; showInfo(); });
    button.addEventListener("click", () => {
      nodes.get(selected)?.button.setAttribute("aria-pressed", "false");
      selected = record.id;
      button.setAttribute("aria-pressed", "true");
      showInfo();
    });
    nodes.set(record.id, {
      x: x * W, y: y * H, color: record.categoria === "formación" ? "#b6dcea" : "#ffc984",
      seed, record, button, intensity: 0
    });
    layer.append(button);
  }
  showInfo();
  function render(progress, elapsedMs, timings = {}) {
    const move = smooth(clamp(progress));
    const [start, dark, reveal, end] = timings.blackoutProgress;
    const settle = 1 - smooth(clamp((progress - reveal) / (1 - reveal)));
    if (layer.hidden) layer.hidden = false;
    if (info.hidden) info.hidden = false;
    canvas.style.transformOrigin = "50% 75.8%";
    canvas.style.transform = `translateY(${-25.8 * move}%) scale(${1 + move * 3.4})`;
    // Los dos planos se intercambian dentro del negro, también en el retorno.
    canvas.style.visibility = progress < dark ? "visible" : "hidden";
    image.hidden = progress <= reveal;
    layer.style.transform = `scale(${1 + .13 * settle}, ${1 + .05 * settle})`;
    const transitioning = progress < 1;
    embers.hidden = progress <= start || progress >= end;
    if (!embers.hidden) drawBlackout(emberContext, progress, timings.blackoutProgress, elapsedMs / (1000 * timings.sparks));
    if (layer.inert !== transitioning) layer.inert = transitioning;
    const delta = previousTime === null ? 0 : Math.max(0, elapsedMs - previousTime) / 1000;
    previousTime = elapsedMs;
    for (const [id, node] of nodes) {
      if (node.button.hidden !== transitioning) node.button.hidden = transitioning;
      const target = Number(id === (hovered ?? focused ?? selected));
      const duration = id === selected ? timings.selection : timings.hover;
      node.intensity += Math.sign(target - node.intensity) * Math.min(Math.abs(target - node.intensity), delta / (duration || .25));
    }
    if (!ctx || image.hidden) return;
    background(ctx, drawStone);
    for (const [from, to] of connections) {
      const a = nodes.get(from), b = nodes.get(to);
      if (!a || !b) continue;
      const emphasis = Math.max(a.intensity, b.intensity);
      line(ctx, `rgba(219,192,145,${.32 + .52 * emphasis})`, 1 + emphasis * .65, a.x, a.y - 8, b.x, b.y - 8);
      const phase = (elapsedMs / 1000 / (timings.sparks || 1.1) * .32 + a.seed * .17) % 1;
      ellipse(ctx, mix(a.x, b.x, phase), mix(a.y, b.y, phase) - 8, 1.7, 1.7, "#bfa67d");
    }
    for (const node of nodes.values()) drawLight(ctx, node, elapsedMs / 1000, timings.sparks || 1.1);
  }
  function reset() {
    embers.hidden = true;
    layer.hidden = true;
    info.hidden = true;
    canvas.style.removeProperty("transform-origin");
    canvas.style.removeProperty("visibility");
    canvas.style.removeProperty("transform");
    nodes.get(selected)?.button.setAttribute("aria-pressed", "false");
    hovered = null;
    focused = null;
    selected = null;
    previousTime = null;
    for (const node of nodes.values()) node.intensity = 0;
    showInfo();
  }
  return { render, reset };
}
