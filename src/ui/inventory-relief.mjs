// La textura se calcula en coordenadas del objeto, antes de reducirlo a puntos.
// Una misma pieza conserva las muescas al pasar de la casilla a la ficha.
const paper = new Set(["map", "certificate", "study", "dossier"]);
const leather = new Set(["bag", "tome", "profile", "project"]);

function grain(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - .5;
}

function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = x - i, b = y - j;
  const top = grain(i, j) * (1 - a) + grain(i + 1, j) * a;
  const base = grain(i, j + 1) * (1 - a) + grain(i + 1, j + 1) * a;
  return top * (1 - b) + base * b;
}

// Distancia al contorno, incluidos los huecos de la llave y el compás.
// Dos barridos bastan para redondear cantos sin filtros de desenfoque.
function edgeDistances(data, size) {
  const d = new Float32Array(size * size);
  for (let i = size + 1; i < d.length - size - 1; i++) {
    if (data[4 * i + 3] < 95) continue;
    d[i] = Math.min(d[i-1] + 1, d[i-size] + 1, d[i-size-1] + 1.41, d[i-size+1] + 1.41);
  }
  for (let i = d.length - size - 2; i > size; i--) {
    d[i] = Math.min(d[i], d[i+1] + 1, d[i+size] + 1, d[i+size+1] + 1.41, d[i+size-1] + 1.41);
  }
  return d;
}

export function wornSurface({ image, offsets, size }, id) {
  const surface = document.createElement("canvas");
  surface.width = surface.height = size;
  const ctx = surface.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, offsets.get(id), size, size, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size);
  const { data } = pixels;
  const distance = edgeDistances(data, size);
  const relief = new Float32Array(distance.length);
  const isPaper = paper.has(id), isLeather = leather.has(id);
  const bevel = isPaper ? 4 : isLeather ? 14 : 9;
  for (let i = 0; i < distance.length; i++) {
    const k = i * 4;
    if (!data[k+3]) continue;
    const x = i % size, y = Math.floor(i / size);
    const dust = grain(x, y);
    const stain = noise(x / 19, y / 22);
    const mottling = noise(x / 4, y / 4);
    const edge = Math.min(1, distance[i] / bevel);
    const red = data[k] - data[k+1];
    const wax = red > 44 && isPaper;
    let wear, shape;
    if (isPaper && !wax) {
      // Fibras, dobleces y sombra del borde de cada pliego.
      const u = x * .97 - y * .24;
      const folds = id === "map" ? Math.abs(Math.sin((u - 34) * .071)) : .3;
      shape = 4 * folds + 2.5 * stain;
      wear = noise(x / 10, y * .9) * .22 + stain * .55 - .16 * (1 - folds);
    } else if (isLeather) {
      const crease = noise((x + 7 * stain) / 7, y / 25);
      shape = 5 * crease + 7 * stain;
      wear = .52 * crease + .22 * mottling;
    } else {
      const scratch = Math.max(0, noise(x + y * .53, y / 17) - .24);
      const pit = Math.max(0, mottling - .18);
      shape = 2 * stain - 5 * pit - 3 * scratch;
      wear = stain * .5 - pit * 1.5 - scratch * 1.7;
    }
    const tone = (data[k] + data[k+1] + data[k+2]) / 765;
    relief[i] = shape + bevel * (2 * edge - edge * edge) * .85 +
      tone * 5 + (wax ? 4 : 0) + mottling * 1.3;
    const patina = 1 + wear + .34 * dust + .38 * mottling - .23 * (1 - edge);
    for (let c = 0; c < 3; c++) data[k+c] *= patina;
    if (distance[i] < 2 && dust + mottling < -.34) data[k+3] *= .35;
  }

  // Luz difusa de arriba a la izquierda, sin componente especular.
  for (let i = size + 1; i < relief.length - size - 1; i++) {
    const k = 4 * i;
    if (!data[k+3]) continue;
    const dx = (relief[i+1] - relief[i-1]) * .5;
    const dy = (relief[i+size] - relief[i-size]) * .5;
    const diffuse = (.64 + dx * .46 + dy * .61) / Math.sqrt(1 + dx * dx + dy * dy);
    const shade = .47 + .84 * Math.max(0, diffuse);
    for (let c = 0; c < 3; c++) data[k+c] = Math.min(208, data[k+c] * shade);
  }
  ctx.putImageData(pixels, 0, 0);
  return surface;
}

// Una base oscura conserva las incisiones finas entre los puntos de tinta.
export function dotRelief(surface, width) {
  const small = width < 80;
  const count = Math.max(18, Math.round(width / (small ? 1.6 : 3)));
  const pitch = 6;
  const side = count * pitch;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = canvas.height = count;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(surface, 0, 0, count, count);
  const { data } = ctx.getImageData(0, 0, count, count);
  canvas.width = canvas.height = side;
  ctx.drawImage(surface, 0, 0, side, side);
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = small ? "rgba(10,10,12,.36)" : "rgba(10,10,12,.56)";
  ctx.fillRect(0, 0, side, side);
  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < count * count; i++) {
    const k = 4 * i;
    if (data[k+3] < 35) continue;
    const light = (.3 * data[k] + .6 * data[k+1] + .1 * data[k+2]) / 208;
    const radius = pitch * (.30 + .16 * light) * Math.sqrt(data[k+3] / 255);
    const ink = c => Math.min(211, Math.round(20 + data[k+c] * 1.25));
    ctx.fillStyle = `rgb(${ink(0)} ${ink(1)} ${ink(2)})`;
    ctx.beginPath();
    ctx.arc((i % count + .5) * pitch, (Math.floor(i / count) + .5) * pitch, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas.toDataURL();
}
