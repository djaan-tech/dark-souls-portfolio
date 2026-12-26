import { W, H } from "./motion-primitives.mjs";
import { pixelGrid, dotColumns } from "./ascii-dots.mjs";
import { revealLighting } from "./hearth-reveal.mjs";

// Las figuras articuladas, los reflejos y la escritura tienen sus propias
// tramas. La celda transporta su tinta gris sin volver a muestrear el dibujo.
const buffers = new WeakMap();

export function applyDotFlow(ctx, flow, mobile = false) {
  const { width, height, clientWidth } = ctx.canvas;
  const grid = pixelGrid(width, height, dotColumns(clientWidth, "santuario"));
  const { columns, rows, pitch } = grid;
  const sx = width / W, sy = height / H;
  flow.grid(columns, rows);
  let cache = buffers.get(ctx.canvas);
  if (!cache || cache.size !== columns * rows) {
    const size = columns * rows;
    cache = { size, shifts: new Int32Array(size * 2), strength: new Float32Array(size * 3) };
    buffers.set(ctx.canvas, cache);
  }
  // La última pasada comprueba la extinción real de la estela, sin timeout.
  // Incluso en reposo, mantener la misma composición en escala de grises.
  if (mobile && cache.empty && !flow.hasPointer()) return revealLighting(ctx, null);
  const { shifts, strength } = cache;
  let left = columns, right = -1, top = rows, bottom = -1;
  for (let row = 0, i = 0; row < rows; row++) {
    const y = (grid.y + row * pitch) / sy;
    for (let col = 0; col < columns; col++, i++) {
      const x = (grid.x + col * pitch) / sx;
      const point = flow.sample(i, x, y);
      strength[i * 3] = point ? point.color : -1;
      if (!point) continue;
      const dx = Math.round((point.x - x) * sx), dy = Math.round((point.y - y) * sy);
      shifts[i * 2] = dx;
      shifts[i * 2 + 1] = dy;
      strength[i * 3 + 1] = (1 - point.color) * (1 - .84 * point.scatter);
      strength[i * 3 + 2] = point.spark;
      left = Math.min(left, col + Math.floor(dx / pitch), col);
      right = Math.max(right, col + Math.ceil(dx / pitch), col);
      top = Math.min(top, row + Math.floor(dy / pitch), row);
      bottom = Math.max(bottom, row + Math.ceil(dy / pitch), row);
    }
  }
  cache.empty = right < 0;
  if (cache.empty) return revealLighting(ctx, null);

  // Leer únicamente el área del gesto y su estela, en píxeles físicos.
  const x0 = Math.floor(grid.x - pitch / 2), y0 = Math.floor(grid.y - pitch / 2);
  left = Math.max(0, left);
  top = Math.max(0, top);
  right = Math.min(columns - 1, right);
  bottom = Math.min(rows - 1, bottom);
  const x = Math.max(0, x0 + left * pitch), y = Math.max(0, y0 + top * pitch);
  const w = Math.min(width, x0 + (right + 1) * pitch) - x;
  const h = Math.min(height, y0 + (bottom + 1) * pitch) - y;
  const image = ctx.getImageData(x, y, w, h);
  const pixels = image.data;
  if (!cache.ash || cache.ash.length < w * h) cache.ash = new Uint8ClampedArray(w * h);
  const ash = cache.ash;
  ash.fill(0, 0, w * h);
  const sparks = [];
  revealLighting(ctx, null);
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      const i = row * columns + col;
      const color = strength[i * 3], opacity = strength[i * 3 + 1];
      const dx = shifts[i * 2], dy = shifts[i * 2 + 1];
      const u = x0 + col * pitch - x, v = y0 + row * pitch - y;
      const endX = Math.min(w, u + pitch), endY = Math.min(h, v + pitch);
      const spark = strength[i * 3 + 2];
      let bright = false;
      for (let py = Math.max(0, v); py < endY; py++) {
        for (let px = Math.max(0, u); px < endX; px++) {
          const k = (py * w + px) * 4;
          const gray = .3 * pixels[k] + .59 * pixels[k + 1] + .11 * pixels[k + 2];
          if (color < 0) {
            pixels[k] = pixels[k + 1] = pixels[k + 2] = gray;
          } else {
            pixels[k] *= color;
            pixels[k + 1] *= color;
            pixels[k + 2] *= color;
            if (px + dx < 0 || px + dx >= w || py + dy < 0 || py + dy >= h) continue;
            const target = (py + dy) * w + px + dx;
            if (spark > .09) bright ||= gray > 30;
            else ash[target] = Math.max(ash[target], gray * opacity);
          }
        }
      }
      if (bright) sparks.push([grid.x + col * pitch + dx, grid.y + row * pitch + dy, spark]);
    }
  }
  for (let j = 0; j < w * h; j++) {
    if (!ash[j]) continue;
    const k = j * 4;
    pixels[k] += ash[j];
    pixels[k + 1] += ash[j];
    pixels[k + 2] += ash[j];
  }
  ctx.putImageData(image, x, y);
  if (!sparks.length) return;
  ctx.save();
  ctx.resetTransform();
  for (const [px, py, amount] of sparks) {
    ctx.globalAlpha = .32 + .65 * amount;
    ctx.fillStyle = amount > .5 ? "#ffcd85" : "#df803d";
    ctx.beginPath();
    ctx.arc(px, py, pitch * .23, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
