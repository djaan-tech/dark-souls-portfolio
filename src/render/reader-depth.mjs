import { W, H } from "./motion-primitives.mjs";
import { depthShelves } from "./archive-hall.mjs";
import { dotPainter } from "./ascii-dots.mjs";
import { rasterSize } from "./resolution.mjs";

// Fondo independiente del árbol y del texto desplazable de las notas.
const frames = new WeakMap();
export function drawReaderDepth(canvas, pose, flow, resized) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const { width: w, height: h } = rasterSize(width, height);
  const previous = frames.get(canvas);
  const settling = flow.settling();
  if (!resized && !settling && previous && !previous.settling && previous.pose === pose &&
    canvas.width === w && canvas.height === h) return;
  frames.set(canvas, { pose, settling });
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const painter = dotPainter(canvas);
  const scene = "hoguera-archivos";
  const ink = painter.begin(width, scene, true);
  ink.setTransform(ink.canvas.width / W, 0, 0, ink.canvas.height / H, 0, 0);
  depthShelves(ink, pose);
  const display = canvas.getContext("2d");
  display.setTransform(w / W, 0, 0, h / H, 0, 0);
  painter.paint(display, scene, null, null, false, null, flow, pose);
}
