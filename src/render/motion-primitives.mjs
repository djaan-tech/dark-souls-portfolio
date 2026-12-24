export const W = 1280;
export const H = 720;
export const TAU = Math.PI * 2;
export const clamp = (n) => Math.max(0, Math.min(1, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

// Núcleo de un punto ASCII con un halo corto que se apaga con la partícula.
export function sparkDot(ctx, x, y, radius, color, illuminate, hot) {
  if (!illuminate) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
    return;
  }
  const extent = 4 * radius;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, extent);
  glow.addColorStop(0, "#fff9d8");
  glow.addColorStop(.21, hot ? "#ffedab" : "#ffba55");
  glow.addColorStop(.27, "#ff8e2770");
  glow.addColorStop(.55, "#ff671b24");
  glow.addColorStop(1, "#ff551000");
  ctx.fillStyle = glow;
  ctx.fillRect(x - extent, y - extent, extent * 2, extent * 2);
}

export function random(seed) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export function poly(ctx, color, ...points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, color, width, ...points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function softLight(ctx, x, y, width, height, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.translate(x, y);
  ctx.scale(width, height);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  rect(ctx, gradient, -1, -1, 2, 2);
  ctx.restore();
}

// El reflejo cambia la luz de los granos sin rellenar los huecos negros.
export function reflection(ctx, x, y, width, height, color, strength) {
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = clamp(strength);
  ctx.translate(x, y);
  ctx.scale(width, height);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, color);
  light.addColorStop(1, color + "00");
  rect(ctx, light, -1, -1, 2, 2);
  ctx.restore();
}

export function backdrop(ctx, colorTop, colorBottom, y = 0, height = H) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, colorTop);
  gradient.addColorStop(1, colorBottom);
  rect(ctx, gradient, 0, y, W, height);
}

export function vignette(ctx, strength = 0.64, margin = 0) {
  const gradient = ctx.createRadialGradient(W / 2, H * .48, H * .27, W / 2, H * .48, W * .58);
  gradient.addColorStop(0, "transparent");
  gradient.addColorStop(1, `rgba(0,0,0,${strength})`);
  rect(ctx, gradient, -margin, -margin, W + 2 * margin, H + 2 * margin);
}

// Proyección de las losas entre el apoyo de la figura y la primera fila.
// La transformación permite consultar el color de cada punto en el original.
export function groundProjection({ ground, rocks }, anchorY) {
  const dx = (rocks.x - ground.x) / (H - anchorY);
  const dy = (rocks.y - ground.y) / (H - anchorY);
  return { dx, dy, x: ground.x - anchorY * dx, y: ground.y - anchorY * dy };
}

export function pavingPlane(ctx, paint, pose, anchorY) {
  const projection = pose ? groundProjection(pose, anchorY) : { dx: 0, dy: 0, x: 0, y: 0 };
  const { dx, dy, x, y } = projection;
  ctx.save();
  ctx.transform(1, 0, dx, 1 + dy, x, y);
  background(ctx, paint, 192);
  ctx.restore();
  return projection;
}

const backgrounds = new WeakMap();

export function background(ctx, paint, margin = 0) {
  // Keep the architecture and paving off the per-frame drawing path.
  const doc = ctx.canvas?.ownerDocument;
  if (!doc) {
    paint(ctx);
    return;
  }
  if (!backgrounds.has(doc)) backgrounds.set(doc, new Map());
  const rasters = backgrounds.get(doc);
  if (!rasters.has(paint)) {
    const raster = doc.createElement("canvas");
    raster.width = W + 2 * margin;
    raster.height = H + 2 * margin;
    const surface = raster.getContext("2d");
    surface.translate(margin, margin);
    paint(surface);
    rasters.set(paint, raster);
  }
  ctx.drawImage(rasters.get(paint), -margin, -margin);
}

export function arch(ctx, x, spring, width, height, floor, wall, rim, edge) {
  const radius = width / 2;
  ctx.beginPath();
  ctx.moveTo(x - radius, floor);
  ctx.lineTo(x - radius, spring);
  ctx.quadraticCurveTo(x - radius, spring - height * .61, x, spring - height);
  ctx.quadraticCurveTo(x + radius, spring - height * .61, x + radius, spring);
  ctx.lineTo(x + radius, floor);
  ctx.fillStyle = wall;
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(5, width * .068);
  ctx.stroke();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 1; i < 10; i += 1) {
    const row = i / 10;
    const distance = radius * (1 - row * row);
    const y = spring - height * row;
    line(ctx, wall, 2, x - distance - width * .042, y - 3, x - distance + 2, y + 3);
    line(ctx, wall, 2, x + distance + width * .042, y - 3, x + distance - 2, y + 3);
  }
}

export function column(ctx, x, y, end, width, bright, dark) {
  poly(ctx, dark, x - width * .55, end, x - width * .37, y, x + width * .37, y, x + width * .52, end);
  poly(ctx, bright, x - width * .53, end, x - width * .37, y, x - width * .18, y, x - width * .19, end);
  line(ctx, bright, width * .08, x - width * .05, end - 7, x + width * .09, y + 7);
  for (const [level, scale] of [[y, 1.03], [y + 10, .83], [end - 15, .95], [end - 4, 1.18]]) {
    rect(ctx, dark, x - width * scale / 2, level, width * scale, 9);
    line(ctx, bright, 2, x - width * scale / 2, level, x + width * scale / 2, level);
  }
}

export function steps(ctx, x, y, width, count, rise, side, lip, lipWidth = 2) {
  for (let i = 0; i < count; i += 1) {
    const yy = y + i * rise;
    const spread = width / 2 + i * rise * .57;
    poly(ctx, side, x - spread, yy + rise, x - spread + 7, yy, x + spread - 7, yy, x + spread, yy + rise);
    line(ctx, lip, lipWidth, x - spread + 6, yy + 2, x + spread - 6, yy + 2);
  }
}

export function floor(ctx, y, top, bottom, grout, seed, extraRow = 0) {
  backdrop(ctx, top, bottom, y, H - y);
  const rows = [0, .057, .137, .246, .385, .562, .772, 1];
  if (extraRow) rows.push(1 + extraRow / (H - y));
  for (let row = 0; row < rows.length - 1; row += 1) {
    const a = rows[row];
    const b = rows[row + 1];
    const start = mix(y, H, a);
    const end = mix(y, H, b);
    const half = mix(420, 1080, a);
    const nextHalf = mix(420, 1080, b);
    for (let column = -2; column < 16; column += 1) {
      const offset = (column + (row % 2) * .5) / 7 - 1;
      const left = W / 2 + offset * half;
      const right = W / 2 + (offset + 1 / 7) * half;
      const lowLeft = W / 2 + offset * nextHalf;
      const lowRight = W / 2 + (offset + 1 / 7) * nextHalf;
      const shade = random(seed + row * 73 + column);
      poly(ctx, shade > .48 ? `rgba(180,151,111,${.018 + shade * .07})` : `rgba(0,0,0,${.04 + shade * .24})`,
        left + 2, start + 1, right - 1, start + 1, lowRight - 2, end - 1, lowLeft, end - 1);
      line(ctx, grout, 1, left, start, lowLeft, end, lowRight, end);
      if (shade > .8) line(ctx, grout, 1.5, mix(left, right, .45), start, mix(left, right, .6), mix(start, end, .3), mix(lowLeft, lowRight, .7), end);
    }
  }
}

export function stone(ctx, x, y, width, height, seed) {
  const size = width * (.12 + random(seed) * .19);
  const light = ["#504032", "#342c26", "#66513d"][Math.floor(random(seed + .5) * 3)];
  poly(ctx, "#171415", x, y, x + size, y - height, x + width, y - height * .78, x + width * .91, y + height * .2);
  poly(ctx, light, x, y - height * .19, x + size, y - height, x + width, y - height * .78, x + width * .75, y - height * .34);
  poly(ctx, "#292521", x + width * .75, y - height * .34, x + width, y - height * .78, x + width * .91, y + height * .2);
}
