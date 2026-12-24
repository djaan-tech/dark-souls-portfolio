import { dotRelief, wornSurface } from "./inventory-relief.mjs";
import { icons as tabs, symbols } from "./sheets.mjs";
import { pixelGrid } from "../render/ascii-dots.mjs";

// Muestras de los mismos símbolos que usa <use>. El SVG original se mantiene
// visible hasta que se ha leído la hoja y también si falla su decodificación.
async function readSheet(file) {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw new Error(file);
  const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
  const symbols = [...svg.querySelectorAll("symbol")];
  const size = 160;
  svg.setAttribute("width", size);
  svg.setAttribute("height", symbols.length * size);
  const offsets = new Map();
  for (const [i, symbol] of symbols.entries()) {
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#" + symbol.id);
    use.setAttribute("y", i * size);
    use.setAttribute("height", size);
    svg.append(use);
    offsets.set(symbol.id, i * size);
  }
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  return { image, size, offsets };
}

// En los dibujos pequeños el paso es más fino para conservar los contornos.
// La luminosidad gobierna tanto el diámetro como el tono de cada punto.
function printIcon({ image, size, offsets }, id, side, pitch) {
  const grid = pixelGrid(side, side, side / pitch);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = canvas.height = grid.columns;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, offsets.get(id), size, size, 0, 0, grid.columns, grid.rows);
  const { data } = ctx.getImageData(0, 0, grid.columns, grid.rows);
  canvas.width = canvas.height = side;
  const small = side / pitch < 36;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;
    if (alpha < .12) continue;
    const light = (.30 * data[i] + .59 * data[i + 1] + .11 * data[i + 2]) / 255;
    const radius = pitch * (small ? .235 + .267 * light : .21 + .21 * light) * Math.sqrt(alpha);
    const x = grid.x + (i / 4 % grid.columns) * pitch;
    const y = grid.y + Math.floor(i / 4 / grid.columns) * pitch;
    const tone = Math.min(255, small ? 60 + light * 220 : 115 + light * 170);
    const color = channel => Math.round(tone + (data[i + channel] - light * 255) * 1.15);
    ctx.fillStyle = `rgb(${color(0)} ${color(1)} ${color(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas.toDataURL();
}

export function setupInventoryDots(inventory, detail, forge) {
  let active = true;
  const sheets = new Map();
  const surfaces = new Map();
  const prints = new Map();
  const icons = [inventory, detail, forge].flatMap(panel => [...panel.querySelectorAll("svg use")].map(use => use.ownerSVGElement));

  function paint(svg) {
    const use = svg.querySelector("use");
    const [file, id] = (use.getAttribute("href") ?? "").split("#");
    const sheet = file ? sheets.get(new URL(file, document.baseURI).href) : undefined;
    if (!sheet?.offsets.has(id)) {
      svg.querySelector("image")?.remove();
      use.removeAttribute("opacity");
      return;
    }
    const width = Math.min(svg.clientWidth, svg.clientHeight);
    if (!width) return;
    const side = Math.round(width * devicePixelRatio);
    const pitch = Math.max(2, Math.round((width > 80 ? 4 : 2) * devicePixelRatio));
    const forgeIcon = forge.contains(svg);
    const key = [file, id, width, forgeIcon ? side : 0].join("/");
    if (!prints.has(key)) {
      if (prints.size >= 64) prints.clear();
      if (forgeIcon) {
        prints.set(key, printIcon(sheet, id, side, pitch));
      } else {
        const source = file + "#" + id;
        if (!surfaces.has(source)) surfaces.set(source, wornSurface(sheet, id));
        prints.set(key, dotRelief(surfaces.get(source), width));
      }
    }
    let ink = svg.querySelector("image");
    if (!ink) {
      ink = document.createElementNS(svg.namespaceURI, "image");
      ink.setAttribute("width", "100%");
      ink.setAttribute("height", "100%");
      svg.append(ink);
    }
    ink.setAttribute("href", prints.get(key));
    use.setAttribute("opacity", "0");
  }

  const resize = new ResizeObserver(entries => entries.forEach(entry => paint(entry.target)));
  const selection = new MutationObserver(entries => entries.forEach(entry => paint(entry.target.ownerSVGElement)));
  for (const svg of icons) {
    resize.observe(svg);
    selection.observe(svg.querySelector("use"), { attributeFilter: ["href"] });
  }
  for (const file of [symbols, tabs]) readSheet(file).then(result => {
    if (!active) return;
    sheets.set(file, result);
    icons.forEach(paint);
  }).catch(error => console.warn("No se pudo tramar el icono", error));
  return () => {
    active = false;
    resize.disconnect();
    selection.disconnect();
    prints.clear();
    surfaces.clear();
  };
}
