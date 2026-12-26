import { W, H, clamp, smooth, random, sparkDot } from "../render/motion-primitives.mjs";
import { drawLights } from "../render/shrine-dots.mjs";
import { rasterSize } from "../render/resolution.mjs";

// Coordinates on the oblique image, shared by the drawing and its HTML targets.
const locations = {
  "01": [.19, .71], "02": [.31, .46], "03": [.46, .79], "04": [.56, .48],
  "05": [.78, .66], "06": [.72, .305], "07": [.43, .23],
};
const connections = [["01", "02"], ["02", "03"], ["03", "04"], ["04", "05"],
  ["05", "06"], ["06", "07"], ["04", "07"]];

function create(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}

function drawBlackout(ctx, progress, [start, dark, reveal, end], sparkTime, illuminate) {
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
    const hot = i % 4 === 0;
    sparkDot(ctx, x, y, 1.4 + random(i + 2), hot ? "#fff0c1" : "#efaa66", illuminate, hot);
  }
  ctx.restore();
}

export function createShrineView({ layer, info, canvas, hitos, onReturn }) {
  const stage = layer.parentElement;
  const image = create("canvas");
  image.width = W;
  image.height = H;
  image.setAttribute("aria-hidden", "true");
  const ctx = image.getContext("2d", { willReadFrequently: true });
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
  summary.setAttribute("aria-atomic", "true");
  const title = create("h2");
  const meta = create("p", "shrine-meta");
  const curtain = create("div", "shrine-curtain");
  curtain.id = "milestone-detail";
  const description = create("p", "shrine-description");
  curtain.append(description);
  summary.append(title, meta, curtain);
  const back = create("button", "", "Volver al Santuario");
  back.type = "button";
  back.id = "shrine-return";
  back.addEventListener("click", onReturn);
  info.append(summary, back);

  let hovered = null, focused = null, selected = null, previousTime = null;
  // Keep the text in place while the lower edge rolls back up.
  let detail = null, opening = 0;
  let offsetX = 0, offsetY = 0;
  const nodes = new Map();
  function setOpening(value) {
    opening = value;
    curtain.style.setProperty("--cut", `${100 * (1 - smooth(value))}%`);
  }
  function showInfo() {
    const current = hovered ?? focused ?? detail;
    const record = nodes.get(current)?.record;
    title.textContent = record?.titulo ?? "Trayectoria académica y profesional";
    if (record) {
      meta.replaceChildren(create("span", record.categoria, record.categoria), create("span", "", record.periodo));
    } else {
      meta.replaceChildren(create("span", "formación", "Formación"), create("span", "experiencia", "Experiencia"));
    }
    curtain.hidden = !detail || current !== detail;
    if (!detail) description.textContent = "";
    nodes.get(detail)?.button.setAttribute("aria-expanded", String(!curtain.hidden && selected === detail));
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
    button.setAttribute("aria-controls", curtain.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch" && stage.closest("[data-phone]")) return;
      hovered = record.id;
      showInfo();
    });
    button.addEventListener("pointerleave", event => {
      if (event.pointerType === "touch" && stage.closest("[data-phone]")) return;
      hovered = null;
      showInfo();
    });
    button.addEventListener("focus", () => {
      hovered = null;
      focused = record.id;
      showInfo();
    });
    button.addEventListener("blur", () => { focused = null; showInfo(); });
    button.addEventListener("click", () => {
      // Enter or Space takes precedence over a pointer resting on another light.
      hovered = null;
      // Algunos navegadores táctiles conservan el foco de la vela anterior.
      if (focused !== record.id && stage.closest("[data-phone]")) focused = null;
      if (selected === record.id) {
        selected = null;
      } else {
        if (detail !== record.id) {
          nodes.get(detail)?.button.setAttribute("aria-expanded", "false");
          setOpening(0);
        }
        detail = selected = record.id;
        description.textContent = record.descripcion;
      }
      showInfo();
    });
    const baseX = x * W, baseY = y * H;
    nodes.set(record.id, { baseX, baseY, x: baseX, y: baseY, seed, record, button, intensity: 0 });
    layer.append(button);
  }
  showInfo();
  function moveLights(dx, dy) {
    if (dx === offsetX && dy === offsetY) return;
    offsetX = dx;
    offsetY = dy;
    for (const node of nodes.values()) {
      node.x = node.baseX + dx;
      node.y = node.baseY + dy;
      node.button.style.left = `${node.x / W * 100}%`;
      node.button.style.top = `${node.y / H * 100}%`;
    }
  }
  function snapLayer(offset) {
    return {
      x: Math.round(offset.x * image.width / W) * W / image.width,
      y: Math.round(offset.y * image.height / H) * H / image.height,
    };
  }
  function render(progress, elapsedMs, timings, reducedMotion, monochrome, color, contact, pose, flow, particles = 1) {
    const move = smooth(clamp(progress));
    const [start, dark, reveal, end] = timings.blackoutProgress;
    const settle = 1 - smooth(clamp((progress - reveal) / (1 - reveal)));
    if (layer.hidden) layer.hidden = false;
    canvas.style.transformOrigin = "50% 75.8%";
    canvas.style.transform = `translateY(${-25.8 * move}%) scale(${1 + move * 3.4})`;
    // Los dos planos se intercambian dentro del negro, también en el retorno.
    canvas.style.visibility = progress < dark ? "visible" : "hidden";
    // Fit the whole map during blackout, before scrolling means "return".
    if (progress >= dark && !stage.hasAttribute("data-shrine")) {
      stage.setAttribute("data-shrine", "");
      stage.scrollIntoView({ block: "nearest", behavior: "instant" });
    } else if (progress < dark) {
      stage.removeAttribute("data-shrine");
    }
    image.hidden = progress <= reveal;
    info.hidden = image.hidden;
    info.style.opacity = smooth(clamp((progress - reveal) / (end - reveal)));
    layer.style.transform = `scale(${1 + .13 * settle}, ${1 + .05 * settle})`;
    const transitioning = progress < 1;
    if (info.inert !== transitioning) info.inert = transitioning;
    embers.hidden = progress <= start || progress >= end;
    if (!embers.hidden) drawBlackout(emberContext, progress, timings.blackoutProgress, elapsedMs / (1000 * timings.sparks), monochrome);
    if (layer.inert !== transitioning) layer.inert = transitioning;
    const delta = previousTime === null ? 0 : Math.max(0, elapsedMs - previousTime) / 1000;
    previousTime = elapsedMs;
    if (detail && (!selected || opening < 1)) {
      const step = reducedMotion ? 1 : delta / timings.curtain;
      setOpening(clamp(opening + (selected ? step : -step)));
      if (!selected && opening === 0) {
        detail = null;
        showInfo();
      }
    }
    for (const [id, node] of nodes) {
      if (node.button.hidden !== transitioning) node.button.hidden = transitioning;
      const target = Number(id === (hovered ?? focused ?? selected));
      const duration = id === selected ? timings.selection : timings.hover;
      node.intensity += Math.sign(target - node.intensity) * Math.min(Math.abs(target - node.intensity), delta / (duration || .25));
    }
    if (!ctx || image.hidden) return;
    if (monochrome) {
      const { width: w, height: h } = rasterSize(layer.clientWidth, layer.clientHeight);
      if (w && h && (image.width !== w || image.height !== h)) {
        image.width = w;
        image.height = h;
        ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
      }
    }
    // Keep the cached stone on the physical pixel grid and move the hotspots by the same amount.
    const mapPose = monochrome && !reducedMotion && pose
      ? { columns: snapLayer(pose.columns), ground: snapLayer(pose.ground) }
      : null;
    moveLights(mapPose?.ground.x ?? 0, mapPose?.ground.y ?? 0);
    drawLights(ctx, nodes, connections, elapsedMs / 1000, timings.sparks, monochrome, color, contact, mapPose, flow, reducedMotion, particles);
  }
  function reset() {
    embers.hidden = true;
    layer.hidden = true;
    stage.removeAttribute("data-shrine");
    info.hidden = true;
    canvas.style.removeProperty("transform-origin");
    canvas.style.removeProperty("visibility");
    canvas.style.removeProperty("transform");
    nodes.get(detail)?.button.setAttribute("aria-expanded", "false");
    detail = null;
    setOpening(0);
    hovered = null;
    focused = null;
    selected = null;
    previousTime = null;
    moveLights(0, 0);
    for (const node of nodes.values()) node.intensity = 0;
    showInfo();
  }
  const animating = () => Boolean(detail && (!selected || opening < 1));
  return { render, reset, animating };
}
