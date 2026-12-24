import { W, H, arch, background, column, line, poly, random, rect, softLight, steps, groundProjection, pavingPlane } from "./motion-primitives.mjs";

// El mapa de materiales reutiliza la geometría y la semilla de cada volumen.
// Los grises originales siguen determinando el tamaño de los puntos.
const bindings = ["#883a3b", "#425c46", "#915235", "#6e3033", "#3c5151", "#855f3a", "#64444c"];
const floorLine = 470;
const shelfMargin = 24;
const fireY = 504;

function bookcase(ctx, bay, side, materials) {
  const x = 170 + bay * 163;
  const y = 66 - bay * 34;
  const shades = ["#303030", "#414141", "#595959", "#777777"];
  rect(ctx, "#070707", x, y, 163, 470 - y);
  for (let tier = 0; tier < 4; tier++) {
    const shelf = y + 70 + tier * (72 + bay * 7);
    for (let i = 0; i < 12; i++) {
      const seed = bay * 53 + tier * 197 + i + side * 199;
      if (random(seed) < .15) continue;
      const left = x + 15 + i * 12;
      const height = 16 + 28 * random(seed + .4);
      const lean = random(seed + .9) > .85 ? -7 : 0;
      const top = shelf - height;
      const ink = materials ? bindings[Math.floor(random(seed + .2) * bindings.length)]
        : shades[Math.floor(random(seed + .5) * shades.length)];
      poly(ctx, ink, left, shelf, left + lean, top, left + lean + 8, top, left + 8, shelf);
      if (height > 28) rect(ctx, materials ? "#e5aa4a" : "#aaa", left + lean, top + 5, 8, 3);
    }
    rect(ctx, materials ? "#593221" : "#353535", x, shelf, 163, 8);
    rect(ctx, materials ? "#aa7445" : "#888", x, shelf, 163, 3);
  }
  // Recessed braces under the last shelf leave the fire in silhouette.
  const base = y + 78 + 3 * (72 + bay * 7);
  line(ctx, materials ? "#69412c" : "#292929", 8, x + 8, base, x + 82, 458, x + 155, base);
  rect(ctx, materials ? "#97643e" : "#606060", x, y, 163, 8);
  column(ctx, x, y, 462, 26, materials ? "#b18452" : "#999", materials ? "#563527" : "#242424");
  rect(ctx, materials ? "#986235" : "#505050", x - 17, 460, 34, 8);
}

function paving(ctx, margin = 0) {
  const end = H + margin;
  const spread = 164 + margin * (164 - 65) / (H - floorLine);
  rect(ctx, "#080808", -margin, floorLine, W + 2 * margin, end - floorLine);
  for (let i = -10; i <= 10; i++) {
    line(ctx, "#474747", 3, 640 + i * 65, floorLine, 640 + i * spread, end);
  }
  for (const y of [floorLine, 483, 501, 527, 563, 611, 675]) {
    line(ctx, "#5c5c5c", 3, -margin, y, W + margin, y);
  }
  softLight(ctx, 640, 553, 225, 58, "#383838", .72);
}

function bookStacks(ctx, materials = false) {
  for (const [x, y, w, h] of [
    [112, 476, 122, 18], [125, 468, 88, 14], [326, 489, 72, 18],
    [1012, 560, 159, 24], [1004, 542, 114, 22], [1026, 524, 98, 21],
  ]) {
    poly(ctx, "#101010", x, y, x + w, y + 5, x + w - 18, y + h + 4, x - 5, y + h);
    line(ctx, materials ? (x < 640 ? "#803531" : "#3e5944") : "#666", 4, x + w, y + 5, x, y, x - 5, y + h, x + w - 18, y + h + 4);
    line(ctx, materials ? "#cbad74" : "#383838", 4, x + 4, y + 8, x + w - 12, y + 13);
  }
}

function vault(ctx) {
  arch(ctx, 640, 274, 320, 262, 464, "#080808", "#303030", "#aaa");
  arch(ctx, 640, 274, 298, 246, 464, "#080808", "#141414", "#888");
  arch(ctx, 640, 294, 224, 172, 470, "#030303", "#343434", "#bbb");
}

function cases(ctx, materials = false) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(W / 2, 0);
    ctx.scale(side, 1);
    for (let bay = 0; bay < 3; bay++) bookcase(ctx, bay, side, materials);
    ctx.restore();
  }
}

// Los peldaños comparten el plano y la retícula de puntos de los estantes.
function libraryWall(ctx, materials = false) {
  cases(ctx, materials);
  steps(ctx, 640, 394, 158, 8, 10, "#101010", "#666666", 4);
  softLight(ctx, 614, 437, 85, 140, "#000", .91);
}

export function shelves(ctx, materials = false) {
  rect(ctx, "#030303", 0, 0, W, H);
  vault(ctx);
  libraryWall(ctx, materials);
  paving(ctx);
  bookStacks(ctx, materials);
}

function archiveFloor(ctx) {
  paving(ctx, 192);
  bookStacks(ctx);
}

const planes = [["arches", vault], ["columns", libraryWall, shelfMargin]];

export function depthShelves(ctx, pose) {
  if (!pose) {
    background(ctx, shelves);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  rect(ctx, "#030303", 0, 0, W, H);
  for (const [layer, draw, margin] of planes) {
    ctx.save();
    ctx.translate(pose[layer].x, pose[layer].y);
    background(ctx, draw, margin);
    ctx.restore();
  }
  pavingPlane(ctx, archiveFloor, pose, fireY);
  ctx.restore();
}

const materialMaps = new WeakMap();
const wallTint = [78, 74, 65];
const floorTint = [67, 60, 53];

function materialMap(doc, draw, left, top, width, height) {
  const map = doc.createElement("canvas");
  map.width = width;
  map.height = height;
  const ctx = map.getContext("2d");
  ctx.translate(-left, -top);
  draw(ctx, true);
  return { left, top, width, height, pixels: ctx.getImageData(0, 0, width, height).data };
}

function tintAt({ left, top, width, height, pixels }, x, y, under = null) {
  const column = Math.floor(x) - left;
  const row = Math.floor(y) - top;
  if (column < 0 || column >= width || row < 0 || row >= height) return under;
  const index = (row * width + column) * 4;
  const alpha = pixels[index + 3] / 255;
  if (alpha === 0) return under;
  if (alpha === 1) return pixels.subarray(index, index + 3);
  return [0, 1, 2].map(channel => pixels[index + channel] * alpha + (under?.[channel] ?? 8) * (1 - alpha));
}

export function archiveTint(doc, x, y, pose) {
  if (!materialMaps.has(doc)) materialMaps.set(doc, {});
  const maps = materialMaps.get(doc);
  let overFloor = y >= floorLine;
  let tint;
  if (pose) {
    // Los estantes y las pilas contienen todo el color del dibujo. Muestrear
    // sus planos antes de trasladarlos evita rehacer el mapa a cada fotograma.
    maps.cases ??= materialMap(doc, libraryWall, -shelfMargin, -shelfMargin, W + 2 * shelfMargin, floorLine + shelfMargin);
    maps.stacks ??= materialMap(doc, bookStacks, 0, floorLine - 8, W, 132);
    if (maps.pose !== pose) {
      maps.pose = pose;
      maps.projection = groundProjection(pose, fireY);
    }
    const projection = maps.projection;
    const v = (y - projection.y) / (1 + projection.dy);
    const u = x - projection.x - projection.dx * v;
    overFloor = v >= floorLine;
    const shelfTint = overFloor ? null : tintAt(maps.cases, x - pose.columns.x, y - pose.columns.y);
    tint = tintAt(maps.stacks, u, v, shelfTint);
  } else {
    maps.still ??= materialMap(doc, shelves, 0, 0, W, H);
    tint = tintAt(maps.still, x, y);
  }
  return tint && tint[0] !== tint[2] ? tint : overFloor ? floorTint : wallTint;
}
