import { W, H, clamp } from "./motion-primitives.mjs";

const painters = new WeakMap();
const stone = ["#4c5054", "#62676d", "#7d8288", "#a0a4a8", "#c5c6c4", "#ece9e1"];
const fire = ["#6e3624", "#9d502a", "#c77539", "#eda653", "#ffc674", "#ffe4af"];
const radii = [.08, .13, .18, .24, .30, .36];
const shrineStone = ["#343434", "#585858", "#828282", "#adadad", "#d9d9d9", "#f7f7f7"];
const shrineRadii = [.07, .11, .16, .21, .27, .33];
const fineGrid = new Set(["santuario", "herreria", "contacto"]);

// La mezcla «color» de Canvas usa estos pesos para mantener la luminosidad.
const luminance = (r, g, b) => .30 * r + .59 * g + .11 * b;
const dotLight = [...stone, ...fire].map(hex =>
  luminance(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))));

function dotColor(index, r, g, b) {
  // Un único factor para los tres canales conserva sus proporciones de frame1.
  const scale = Math.min(dotLight[index] / luminance(r, g, b), 255 / Math.max(r, g, b));
  return `rgb(${Math.round(r * scale)},${Math.round(g * scale)},${Math.round(b * scale)})`;
}

function addDot(path, x, y, radius) {
  path.moveTo(x + radius, y);
  path.arc(x, y, radius, 0, Math.PI * 2);
}

export function dotPainter(canvas) {
  if (!painters.has(canvas)) painters.set(canvas, createPainter(canvas));
  return painters.get(canvas);
}

function createPainter(canvas) {
  const sample = canvas.ownerDocument.createElement("canvas");
  const ink = sample.getContext("2d", { alpha: false, willReadFrequently: true });
  function begin(displayWidth, scene) {
    const fine = fineGrid.has(scene);
    const step = fine ? 68 : 80;
    const minimum = fine ? 144 : 112;
    const maximum = fine ? 288 : 256;
    const columns = displayWidth > 0 ? Math.max(minimum, Math.min(maximum, Math.round(displayWidth / step) * 16)) : 224;
    const rows = Math.round(columns * H / W);
    if (sample.width !== columns || sample.height !== rows) {
      sample.width = columns;
      sample.height = rows;
    }
    return ink;
  }

  function paint(ctx, scene, liftAt, reveal) {
    const { width, height } = sample;
    const pixels = ink.getImageData(0, 0, width, height).data;
    const dx = W / width;
    const dy = H / height;
    const paths = Array.from({ length: 12 }, () => new Path2D());
    const colors = reveal ? new Map() : null;
    const fine = fineGrid.has(scene);
    const dotRadii = fine ? shrineRadii : radii;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    for (let row = 0; row < height; row += 1) {
      const y = (row + .5) * dy;
      for (let col = 0; col < width; col += 1) {
        const index = (row * width + col) * 4;
        const red = pixels[index], green = pixels[index + 1], blue = pixels[index + 2];
        const light = (red * .23 + green * .66 + blue * .11) / 255;
        const warm = red > 100 && red - blue > 30 && red - green > (fine ? 14 : 22);
        const left = col > 0 ? pixels[index - 3] : green;
        const top = row > 0 ? pixels[index - width * 4 + 1] : green;
        // A little local contrast preserves seams and armour rims at mobile density.
        const edge = Math.max(green - left, green - top, 0) / 255;
        const signal = fine && !warm
          ? clamp(Math.max(0, light - .12) * 4.2 + edge * 1.65)
          : clamp((light - .055) * (warm ? 2 : 2.85) + edge * .9);
        if (signal < .07) continue;

        const level = Math.min(5, Math.floor(Math.sqrt(signal) * 6));
        const radius = Math.min(dx, dy) * (warm ? radii[level] : dotRadii[level]);
        const x = (col + .5) * dx;
        const shade = level + (warm ? 6 : 0);
        const cy = liftAt ? y - liftAt(x, y) : y;
        addDot(paths[shade], x, cy, radius);
        // Una sola muestra y una sola geometría para las dos paletas.
        if (reveal && (x - reveal.x) ** 2 + (cy - reveal.y) ** 2 <= (reveal.radius + radius + 1) ** 2) {
          const color = dotColor(shade, red, green, blue);
          if (!colors.has(color)) colors.set(color, new Path2D());
          addDot(colors.get(color), x, cy, radius);
        }
      }
    }
    for (const [index, color] of [...(fine ? shrineStone : stone), ...fire].entries()) {
      ctx.fillStyle = color;
      ctx.fill(paths[index]);
    }
    if (colors) return layer => {
      layer.fillStyle = "#000";
      layer.fillRect(0, 0, W, H);
      for (const [color, dots] of colors) {
        layer.fillStyle = color;
        layer.fill(dots);
      }
    };
  }

  return { begin, paint };
}
