import { W, H, TAU, random, clamp, smooth, softLight, groundProjection } from "./motion-primitives.mjs";

// Altura del plano nítido, de la bruma y haces [origen, pie, ancho, luz].
// La luz rasante de Contacto deja el espacio superior casi en negro.
const rooms = {
  hoguera: { focus: 335, mist: 423, beams: [[990, 395, 146, .135], [1085, 632, 54, .06]] },
  "hoguera-archivos": { focus: 353, mist: 464, foreground: true },
  santuario: { focus: 416, mist: 551, beams: [[633, 454, 86, .115], [668, 803, 106, .09]] },
  herreria: { focus: 290, mist: 513, beams: [[754, 384, 118, .10]] },
  contacto: { focus: 532, mist: 480, beams: [] },
};
const origin = { x: 0, y: 0 };
const buffers = new WeakMap();

function surface(canvas, width, height) {
  const buffer = canvas.ownerDocument.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  return buffer.getContext("2d");
}

// Reducir en dos pasos de 2:1 incluye todas las filas de puntos. Tomar
// una sola muestra de cada cuatro produce bandas al mover la cámara.
function focus(ctx, room, offset, cache) {
  const { canvas } = ctx;
  const w = Math.ceil(canvas.width / 4), h = Math.ceil(canvas.height / 4);
  if (cache.blur?.canvas.width !== w || cache.blur.canvas.height !== h) {
    cache.half = surface(canvas, 2 * w, 2 * h);
    cache.blur = surface(canvas, w, h);
  }
  const { half, blur } = cache;
  half.clearRect(0, 0, 2 * w, 2 * h);
  half.drawImage(canvas, 0, 0, 4 * w, 4 * h, 0, 0, 2 * w, 2 * h);
  blur.globalCompositeOperation = "copy";
  blur.drawImage(half.canvas, 0, 0, w, h);
  const end = (room.focus + offset) * h / H;
  const mask = blur.createLinearGradient(0, end - 280 * h / H, 0, end);
  mask.addColorStop(0, "#0009");
  mask.addColorStop(1, "#0000");
  blur.globalCompositeOperation = "destination-in";
  blur.fillStyle = mask;
  blur.fillRect(0, 0, w, h);
  ctx.drawImage(blur.canvas, 0, 0, 4 * w * W / canvas.width, 4 * h * H / canvas.height);
}

// Los rayos se abren al atravesar la bóveda. Las interrupciones entre ellos
// y la niebla tienen una semilla fija para que el movimiento no haga ruido.
function daylight(ctx, room) {
  for (const [source, foot, width, light] of room.beams) {
    ctx.save();
    ctx.transform(1, 0, (foot - source) / room.mist, 1, source, 0);
    const y = room.mist * .5;
    softLight(ctx, 0, y, width * 2.3, y, "#fff", light * .51);
    for (let i = 0; i < 10; i++) {
      const u = random(i + source) - .5;
      softLight(ctx, u * width * 2, y, width * (.105 + random(i + 16) * .37),
        y, "#fff", light * (.13 + random(i + 31) * .28));
    }
    ctx.restore();
  }
}

// En los Archivos la luz entra por encima de la cámara. Los haces se
// estrechan al alejarse del espectador y terminan en la primera fila de losas.
const landingY = 563;
function archiveBeams(ctx) {
  for (const [source, foot, width, light] of [
    [310, 750, 210, .078], [229, 693, 51, .072], [278, 728, 20, .069],
    [342, 770, 64, .125], [401, 804, 23, .066], [488, 861, 49, .051],
  ]) {
    ctx.save();
    ctx.transform(1, 0, (foot - source) / landingY, 1, source, 0);
    softLight(ctx, 0, 301, width, 296, "#fff", light);
    softLight(ctx, 0, 464, width * .62, 138, "#fff", light * .68);
    ctx.restore();
    softLight(ctx, foot, landingY, width * 1.55, 27, "#fff", light * .85);
  }
}

function haze(ctx, room, time, shift) {
  for (let i = 0; i < 16; i++) {
    const t = time * (.06 + .07 * random(i + 5)) + i * 4;
    const x = 225 + 814 * random(i + 534) + 60 * Math.sin(t) + shift.x;
    const y = room.mist + 40 * (random(i + 55) - .5) + 6 * Math.sin(2 * t) + shift.y;
    softLight(ctx, x, y, 85 + 175 * random(i + 16), 8 + 34 * random(i + 71), "#fff", .031);
  }
}

// Se comparte el reloj de la escena. Cada mota nace y se apaga en el
// interior del encuadre, con distinta deriva cerca y lejos del objetivo.
const grains = Array.from({ length: 142 }, (_, i) => ({
  u: random(i + 713), v: random(i + 341), phase: random(i + 88),
  period: 9 + random(i + 592) * 17, drift: 14 + random(i + 91) * 54,
  size: .55 + random(i + 117) * .96, near: i % 9 === 0,
}));

function dust(ctx, scene, time, pose, wipe, density = 1) {
  const low = scene === "contacto";
  const books = scene === "hoguera-archivos";
  ctx.save();
  const opacity = ctx.globalAlpha;
  ctx.fillStyle = "#fff";
  const count = Math.round(grains.length * density);
  for (let i = 0; i < count; i++) {
    const { u, v, phase, period, drift, size, near } = grains[i];
    const t = (time / period + phase) % 1;
    const age = t < 0 ? t + 1 : t;
    const shift = (near ? pose?.ground : pose?.arches) ?? origin;
    const x = W * u + Math.sin(age * 5 + v * TAU) * drift + shift.x;
    const y = (low ? 543 - v * 90 : 140 + v * 477) + (age - .5) * (books ? 186 : -228) + shift.y;
    const edge = smooth(clamp(Math.min(x, W - x, y, H - y) / 118));
    let falloff = low ? clamp(1 - Math.abs(x - 640) / 525) : 1;
    if (scene === "herreria") {
      const wall = pose?.ground ?? origin;
      const gap = Math.hypot((x - wall.x - 834) / 95, (y - wall.y - 310) / 130);
      falloff = smooth(clamp((gap - 1) * 2));
    }
    const visibility = wipe ? clamp((wipe.edge + wipe.feather - y) / wipe.feather) : 1;
    const alpha = edge * falloff * visibility * Math.sin(age * Math.PI) ** 2;
    if (alpha < .02) continue;
    if (near) {
      softLight(ctx, x, y, size * 6, size * 6, "#fff", alpha * .22);
    } else {
      ctx.globalAlpha = opacity * alpha * (.22 + v * .48);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = opacity;
    }
  }
  ctx.restore();
}

function pool(ctx, x, y, w, h, light) {
  softLight(ctx, x, y, w, h, "#fff", light * .34);
  softLight(ctx, x, y, w * .42, h * .4, "#fff", light * .61);
  softLight(ctx, x, y, w * .18, h * .23, "#fff", light);
}

function localLight(ctx, scene, layers, time) {
  const { pose, impact, flash, air } = layers;
  const ground = pose?.ground ?? origin;
  const ledges = pose?.columns ?? origin;
  const pulse = .9 + .063 * Math.sin(time * 5.2) + .037 * Math.sin(time * 9.7);
  if (air.hearth) {
    const { x, y, scale, heat } = air.hearth;
    pool(ctx, x, y - 45, 154 * scale, 165 * scale, .26 * pulse * heat);
    pool(ctx, x, y + 10, 268, 35, .145 * pulse * heat);
  } else if (scene === "santuario") {
    for (const [x, y, , span] of air.candles) {
      const flicker = .93 + .07 * Math.sin(time * 4 + x);
      pool(ctx, x + ledges.x + span / 2, y + ledges.y - 7, span * .86, 45, .154 * flicker);
    }
    pool(ctx, 640 + ground.x, 605 + ground.y, 160, 25, .16 * pulse * air.message);
  } else if (scene === "herreria") {
    pool(ctx, 453 + ground.x, 434 + ground.y, 145, 128, .28 * pulse);
    pool(ctx, impact.x, impact.y, 210, 105, .06 + .45 * (flash ?? 0));
  } else if (scene === "contacto") {
    pool(ctx, 640 + ground.x, 547 + ground.y, 248, 58, .24 * pulse);
    softLight(ctx, 640 + ground.x, 550 + ground.y, 315, 5, "#fff", .17 * pulse);
  }
}

export function drawAtmosphere(ctx, scene, layers, reduced) {
  const room = rooms[scene];
  const frame = layers.air;
  if (!room || !frame || frame.opacity <= 0) return;
  const time = reduced ? 0 : frame.time;
  if (!buffers.has(ctx.canvas)) {
    const light = surface(ctx.canvas, Math.ceil(W / 3), H / 3);
    light.scale(light.canvas.width / W, light.canvas.height / H);
    buffers.set(ctx.canvas, { light });
  }
  const cache = buffers.get(ctx.canvas);
  const { light } = cache;
  if (cache.room !== room) {
    cache.room = room;
    cache.sun = surface(ctx.canvas, light.canvas.width, light.canvas.height);
    cache.sun.scale(light.canvas.width / W, light.canvas.height / H);
    if (room.foreground) archiveBeams(cache.sun);
    else daylight(cache.sun, room);
  }
  const offset = layers.fireOffset ?? origin;
  const top = offset.y + (frame.skyHeight ?? 0);
  ctx.save();
  ctx.globalAlpha = frame.opacity;
  if (frame.radius !== undefined) {
    ctx.beginPath();
    ctx.arc(layers.impact.x, layers.impact.y, frame.radius, 0, TAU);
    ctx.clip();
  }
  focus(ctx, room, top, cache);
  ctx.translate(offset.x, top);
  // Las luces difusas se componen a baja resolución. Los granos nítidos
  // se dibujan después, sobre el lienzo original.
  const back = layers.pose?.arches ?? origin;
  light.clearRect(0, 0, W, H);
  if (!room.foreground) light.drawImage(cache.sun.canvas, back.x, back.y, W, H);
  haze(light, room, time, layers.pose?.columns ?? origin);
  localLight(light, scene, layers, time);
  if (frame.wipe) {
    const { edge, feather } = frame.wipe;
    const curtain = light.createLinearGradient(0, edge, 0, edge + feather);
    curtain.addColorStop(0, "#000");
    curtain.addColorStop(1, "transparent");
    light.save();
    light.globalCompositeOperation = "destination-in";
    light.fillStyle = curtain;
    light.fillRect(0, 0, W, H);
    light.restore();
  }
  ctx.globalCompositeOperation = "screen";
  ctx.drawImage(light.canvas, 0, 0, W, H);
  if (!reduced) dust(ctx, scene, time, layers.pose, frame.wipe, layers.particles);
  if (room.foreground) {
    // La huella sigue la profundidad de la losa. La entrada de luz queda
    // fija en la cámara y el título se compone por encima de los haces.
    if (layers.pose) {
      const fireY = frame.hearth.y - layers.pose.ground.y;
      const floor = groundProjection(layers.pose, fireY);
      ctx.transform(1, 0, floor.dx + floor.x / landingY, 1 + floor.dy + floor.y / landingY, 0, 0);
    }
    ctx.drawImage(cache.sun.canvas, 0, 0, W, H);
  }
  ctx.restore();
}
