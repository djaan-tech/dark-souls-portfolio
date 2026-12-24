import { W, H, clamp } from "./motion-primitives.mjs";
import { archiveTint } from "./archive-hall.mjs";

const painters = new WeakMap();
const stone = ["#4c5054", "#62676d", "#7d8288", "#a0a4a8", "#c5c6c4", "#ece9e1"];
const fire = ["#6e3624", "#9d502a", "#c77539", "#eda653", "#ffc674", "#ffe4af"];
const radii = [.08, .13, .18, .24, .30, .36];
const shrineStone = ["#343434", "#585858", "#828282", "#adadad", "#d9d9d9", "#f7f7f7"];
const shrineRadii = [.07, .11, .16, .21, .27, .33];
const fineGrid = new Set(["santuario", "herreria", "contacto"]);

// Seis valores por material, del fondo al reflejo. Los tonos claros aún
// tienen margen para distinguir acero, piedra, tapicería y fuego.
const slate = ["#3b414e", "#505a6c", "#6a778d", "#8c9caf", "#b3c2cf", "#dbe4eb"];
const flagstone = ["#433e38", "#60594f", "#82786b", "#aca091", "#cfc3b1", "#efe6d6"];
const iron = ["#434343", "#656565", "#898989", "#b1b1b0", "#d9d9d7", "#fcfcfa"];
const brick = ["#513744", "#805053", "#a86a60", "#c48b75", "#dda58a", "#f7c5a1"];
const velvet = ["#643747", "#874057", "#a45563", "#bb6d71", "#d99388", "#ffd0ab"];
const ash = ["#42424d", "#615f67", "#817f87", "#9f9ba1", "#c0bcbf", "#e9e3e0"];
const bronze = ["#74412e", "#a35b36", "#c87b43", "#e69856", "#ffbd75", "#ffda99"];
const ember = ["#ac3419", "#d94618", "#ff6621", "#ff9136", "#ffb957", "#ffdd89"];
const brass = ["#83552a", "#aa6b2b", "#d5953e", "#f0ac49", "#ffc465", "#ffe29b"];
const oak = ["#743c26", "#96502b", "#b86434", "#d47a40", "#e59158", "#ffb773"];
const enamel = ["#732138", "#9d2844", "#bc3853", "#de495b", "#f17576", "#ffa889"];

export const shrineMaterials = { flagstone, bronze, brass };

function litMaterial(scene, level, r, g, b, x, y) {
  if (scene === "santuario") {
    if (r > 140 && r - b > 35) return g > 120 ? "#fff2cc" : "#ffd286";
    if (r - g > 12 && b >= g) return velvet[level];
    if (g - b > 16 && r - g > 6) return brass[level];
    if (r - b > 23) return bronze[level];
    if (y >= 576) return flagstone[level];
    if (r - g >= 5 && b >= g - 2) return velvet[level];
    return b - r > 3 ? slate[level] : ash[level];
  }
  // En las paredes laterales distinguimos el esmalte, los remaches y la
  // madera del hierro. La llama y el destello del yunque ocupan el centro.
  if (x < 350 || x > 790) {
    if (r - g > 10 && b >= g - 3) return enamel[level];
    if (g - b > 8 && g - b >= (r - g) * .85) return brass[level];
    if (r - g > 10 && r > b) return oak[level];
  }
  if (r > 96 && r - b > 31) {
    if (r > 172 && g > 126) return "#fff0bc";
    return ember[Math.min(level, Math.max(0, Math.floor((r - 87) / 17)))];
  }
  if (r - b > 15 && r - g > 9) return bronze[level];
  // El enlosado comienza en la última hilada. Los hierros laterales del
  // decorado se dibujan en gris puro y se apoyan delante de las losas.
  if (y >= 510 && (b !== r || Math.abs(x - 640) < 150 || y > 620)) return flagstone[level];
  // Las herramientas son grises puros en el dibujo de muestreo. Así
  // conservan el metal al cambiar de posición con el ancho del visor.
  if (r === g && g === b) return iron[level];
  return b - r > 6 ? slate[level] : brick[level];
}

// Pesos de luminosidad de la composición de saturación de Canvas.
const luminance = (r, g, b) => .30 * r + .59 * g + .11 * b;
const dotLight = [...stone, ...fire].map(hex =>
  luminance(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))));
const greyDots = dotLight.map(value => `rgb(${Math.round(value)} ${Math.round(value)} ${Math.round(value)})`);

// Recupera el croma de los materiales apagados de frame1 sin saturar las llamas.
export function hearthDotColor(index, r, g, b, target = dotLight[index], saturation = 1, group = false) {
  const light = Math.max(1, luminance(r, g, b));
  const high = Math.max(r, g, b), low = Math.min(r, g, b);
  // Limita el exceso de naranja de las superficies bañadas por el fuego.
  const warm = clamp(((r - b) / light - .58) / .42);
  const boost = 1 + Math.max(0, target / light - 1) * (1 - .76 * warm);
  const gain = Math.min(3, boost, (255 - target) / (high - light || 1), target / (light - low || 1));
  // El rastro produce miles de tonos casi idénticos. Agrupar el croma
  // permite reutilizar trazados sin mover ni redimensionar los puntos.
  const tint = channel => {
    const delta = (channel - light) * gain * saturation;
    if (!group) return Math.round(target + delta);
    return Math.max(0, Math.min(255, Math.round(target) + Math.round(delta / 6) * 6));
  };
  return `rgb(${tint(r)},${tint(g)},${tint(b)})`;
}

function addDot(path, x, y, radius) {
  path.moveTo(x + radius, y);
  path.arc(x, y, radius, 0, Math.PI * 2);
}

// Las ilustraciones de estos materiales usan grises para fijar el relieve.
// Recupera su tono solo en la subcapa, sin tocar el umbral ni el tamaño.
function materialColor(scene, shade, r, g, b) {
  if (scene === "contacto" && Math.max(r, g, b) - Math.min(r, g, b) <= 6) [r, g, b] = [54, 49, 44];
  if (scene === "contacto" && shade < shrineStone.length) {
    return hearthDotColor(shade, r, g, b, parseInt(shrineStone[shade].slice(1, 3), 16));
  }
  return hearthDotColor(shade, r, g, b);
}

export function dotPainter(canvas) {
  if (!painters.has(canvas)) painters.set(canvas, createPainter(canvas));
  return painters.get(canvas);
}

// Paso entero y origen centrado para que todos los puntos caigan en la
// misma fracción del píxel físico, independientemente del zoom del navegador.
export function pixelGrid(width, height, desiredColumns) {
  const pitch = Math.max(1, Math.round(width / desiredColumns));
  const columns = Math.max(1, Math.round(width / pitch));
  const rows = Math.max(1, Math.round(height / pitch));
  const start = (size, count) => Math.floor((size - (count - 1) * pitch) / 2) + .5;
  return { columns, rows, pitch, x: start(width, columns), y: start(height, rows) };
}

export function dotColumns(displayWidth, scene) {
  const fine = fineGrid.has(scene);
  const step = fine ? 68 : 80;
  const minimum = fine ? 144 : 112;
  const maximum = fine ? 288 : 256;
  return displayWidth > 0 ? Math.max(minimum, Math.min(maximum, Math.round(displayWidth / step) * 16)) : 224;
}

function createPainter(canvas) {
  const sample = canvas.ownerDocument.createElement("canvas");
  const ink = sample.getContext("2d", { alpha: false, willReadFrequently: true });
  let grid, previous, lastElapsed;
  // En las salas iluminadas cambian las llamas y los personajes, pero casi
  // toda la piedra permanece fija. Se conserva solo la última trama de fondo.
  const backing = canvas.ownerDocument.createElement("canvas");
  const base = backing.getContext("2d", { alpha: false });
  function begin(displayWidth, scene, nativeGrid, tracking, elapsed) {
    // Al rebobinar, reconstruir la trama sin conservar el suavizado de un fotograma posterior.
    if (elapsed < lastElapsed) previous = null;
    lastElapsed = elapsed;
    const desired = dotColumns(displayWidth, scene);
    grid = nativeGrid ? pixelGrid(canvas.width, canvas.height, desired) : null;
    const columns = grid?.columns ?? desired;
    const rows = grid?.rows ?? Math.round(columns * H / W);
    // Los lomos estrechos deben caer siempre en las mismas celdas. Compensamos
    // el movimiento al muestrear y desplazamos la trama ya iluminada al pintar.
    const padX = tracking ? Math.ceil(tracking.limit.x * columns / W) + 1 : 0;
    const padY = tracking ? Math.ceil(tracking.limit.y * rows / H) + 1 : 0;
    const width = columns + 2 * padX, height = rows + 2 * padY;
    if (sample.width !== width || sample.height !== height) {
      sample.width = width;
      sample.height = height;
    }
    ink.setTransform(columns / W, 0, 0, rows / H, padX, padY);
    if (tracking) {
      const { x = 0, y = 0 } = tracking.shift ?? {};
      ink.clearRect(-padX * W / columns, -padY * H / rows, width * W / columns, height * H / rows);
      ink.translate(-x, -y);
      grid.x += Math.round(x * canvas.width / W) - padX * grid.pitch;
      grid.y += Math.round(y * canvas.height / H) - padY * grid.pitch;
      grid.originX = x - padX * W / columns;
      grid.originY = y - padY * H / rows;
    }
    return ink;
  }

  function paint(ctx, scene, liftAt, reveal, lit = false, offset, flow, pose, surface = false) {
    const { width, height } = sample;
    flow?.grid(width, height);
    const pixels = ink.getImageData(0, 0, width, height).data;
    const dx = grid ? grid.pitch * W / canvas.width : W / width;
    const dy = grid ? grid.pitch * H / canvas.height : H / height;
    const x0 = grid ? grid.x * W / canvas.width : dx / 2;
    const y0 = grid ? grid.y * H / canvas.height : dy / 2;
    const materialX = (grid?.originX ?? 0) - (offset?.x ?? 0);
    const materialY = (grid?.originY ?? 0) - (offset?.y ?? 0);
    const binding = (col, row) => archiveTint(canvas.ownerDocument,
      materialX + (col + .5) * W / (grid?.columns ?? width),
      materialY + (row + .5) * H / (grid?.rows ?? height), pose);
    const paths = new Map();
    const moving = [];
    const sparks = [];
    const fine = fineGrid.has(scene);
    const palette = [...(fine ? shrineStone : stone), ...fire];
    const dotRadii = fine ? shrineRadii : radii;
    const display = ctx;
    // Con paso >= 4 el borde suavizado no llega a la celda contigua.
    // El revelado y las figuras se dibujan después sobre el lienzo visible.
    const cached = grid?.pitch >= 4 && lit && !liftAt && !flow;
    const packed = cached ? new Uint32Array(pixels.buffer) : null;
    const last = cached && previous?.scene === scene && previous.pitch === grid.pitch &&
      backing.width === canvas.width && backing.height === canvas.height ? previous.pixels : null;
    if (cached) {
      if (backing.width !== canvas.width) backing.width = canvas.width;
      if (backing.height !== canvas.height) backing.height = canvas.height;
      ctx = base;
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    }
    previous = cached ? { scene, pitch: grid.pitch, pixels: packed } : null;
    ctx.fillStyle = "#000";
    if (!last) ctx.fillRect(0, 0, W, H);

    for (let row = 0; row < height; row += 1) {
      const y = y0 + row * dy;
      for (let col = 0; col < width; col += 1) {
        const i = row * width + col;
        const index = i * 4;
        if (last) {
          // El contraste de cada punto también depende de su izquierda y arriba.
          if (last[i] === packed[i] && (!col || last[i-1] === packed[i-1]) &&
              (!row || last[i-width] === packed[i-width])) continue;
          const x = Math.floor(grid.x + col * grid.pitch - grid.pitch / 2);
          const top = Math.floor(grid.y + row * grid.pitch - grid.pitch / 2);
          ctx.fillRect(x * W / canvas.width, top * H / canvas.height, dx, dy);
        }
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
        const x = x0 + col * dx;
        const shade = level + (warm ? 6 : 0);
        const cy = liftAt ? y - liftAt(x, y) : y;
        let inkColor = palette[shade];
        if (flow) {
          const point = flow.sample(index / 4, x, cy);
          if (point) {
            // La capa de color permanece en su sitio. El punto gris se
            // aparta conservando su diámetro y su propio nivel de luz.
            const amount = point.color;
            const opacity = Math.round(8 * (1 - amount));
            const ash = Math.round(opacity * (1 - .84 * point.scatter));
            const group = ash * greyDots.length + shade;
            if (point.spark > .09) {
              const stage = Math.round(5 * point.spark);
              sparks[stage] ??= new Path2D();
              addDot(sparks[stage], point.x, point.y, Math.max(radius, dx * .23));
            } else if (ash) {
              moving[group] ??= new Path2D();
              addDot(moving[group], point.x, point.y, radius * (1 - .32 * point.scatter));
            }
            // Un barrido rápido deja solo la ceniza, sin duplicar la retícula fija.
            if (!amount) continue;
            const light = dotLight[shade] * amount;
            if (scene === "hoguera-archivos" && !warm) {
              const [r, g, b] = binding(col, row);
              const heat = clamp((red - blue) / 72);
              inkColor = hearthDotColor(shade, r + 38 * heat, g + 9 * heat, b - 8 * heat, light, amount, true);
            } else inkColor = hearthDotColor(shade, red, green, blue, light, amount, true);
          } else inkColor = greyDots[shade];
        } else if (lit) {
          inkColor = litMaterial(scene, level, red, green, blue, x, cy);
        } else if (surface || (reveal && (x - reveal.x) ** 2 + (cy - reveal.y) ** 2 <= (reveal.radius + radius + 1) ** 2)) {
          if (scene === "hoguera-archivos" && !warm) {
            // Sigue la cámara de T07 en las coordenadas del dibujo original.
            const [r, g, b] = binding(col, row);
            const heat = clamp((red - blue) / 72);
            inkColor = hearthDotColor(shade, r + 38 * heat, g + 9 * heat, b - 8 * heat);
          } else {
            inkColor = materialColor(scene, shade, red, green, blue);
          }
        }
        if (!paths.has(inkColor)) paths.set(inkColor, new Path2D());
        addDot(paths.get(inkColor), x, cy, radius);
      }
    }
    for (const [color, dots] of paths) {
      ctx.fillStyle = color;
      ctx.fill(dots);
    }
    if (cached) {
      display.save();
      display.resetTransform();
      display.drawImage(backing, 0, 0);
      display.restore();
    }
    if (moving.length || sparks.length) {
      ctx.save();
      moving.forEach((dots, group) => {
        ctx.globalAlpha = Math.floor(group / greyDots.length) / 8;
        ctx.fillStyle = greyDots[group % greyDots.length];
        ctx.fill(dots);
      });
      sparks.forEach((dots, stage) => {
        ctx.globalAlpha = .32 + .13 * stage;
        ctx.fillStyle = stage > 2 ? "#ffcd85" : "#df803d";
        ctx.fill(dots);
      });
      ctx.restore();
    }
  }

  return { begin, paint };
}
