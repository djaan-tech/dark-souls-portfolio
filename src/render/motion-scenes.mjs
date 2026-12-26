import { W, H, TAU, random, mix, clamp, poly, line, rect, backdrop, softLight, reflection, vignette, background, arch, column, steps, floor, stone, sparkDot, pavingPlane, groundProjection } from "./motion-primitives.mjs";
import { seatedKnight, standingKnight, guardian, drawShrineFigure } from "./motion-figures.mjs";
import { smith } from "./smith.mjs";
import { forgeDecor, wallCrest } from "./forge-decor.mjs";
import { shelves, depthShelves } from "./archive-hall.mjs";

export const fires = {
  hoguera: { x: 538, y: 497, scale: 1.22 },
  "hoguera-archivos": { x: 614, y: 504, scale: 1.05 },
};
export const strike = { x: 640, y: 432 };

// Componer antes del muestreo ASCII mantiene una sola retícula para ambos
// colores. Cada plano cubre al anterior, sin desplazar el título ni la máscara.
function ruins(ctx) {
  backdrop(ctx, "#111317", "#302821");
  farArches(ctx);
  ruinWall(ctx);
  ruinFloor(ctx);
  nearRocks(ctx);
}

function farArches(ctx) {
  arch(ctx, 675, 225, 546, 320, 455, "#121517", "#252626", "#343235");
  arch(ctx, 628, 274, 302, 197, 445, "#101113", "#29282a", "#323132");
  arch(ctx, 1019, 241, 349, 240, 450, "#101113", "#232324", "#2f2c2d");
  poly(ctx, "#141719", 877, 459, 1000, 372, 1128, 366, 1280, 264, 1280, 485);
  steps(ctx, 1003, 384, 248, 6, 12, "#1e1e1d", "#332d27");
}

function ruinWall(ctx) {
  rect(ctx, "#383029", -24, -24, 316, 24);
  rect(ctx, "#383029", -24, 0, 24, 430);
  poly(ctx, "#292522", 0, 0, 292, 0, 294, 54, 272, 71, 279, 196, 260, 231, 278, 305, 253, 398, 0, 459);
  poly(ctx, "#49382b", 0, 0, 125, 0, 193, 113, 185, 225, 219, 335, 258, 391, 0, 437);
  for (let row = 0; row < 11; row += 1) {
    for (let brick = -1; brick < 5; brick += 1) {
      const shade = random(row * 61 + brick + 52);
      const x = brick * 75 + (row % 2) * 35;
      const y = row * 37 + (x * .07);
      const end = Math.min(x + 73, 272 - y * .081);
      if (end > x) {
        poly(ctx, shade > .48 ? "#493b30" : "#383029", x, y, end, y + 1, end - 2, y + 35, x + 1, y + 31);
        line(ctx, "#29241f", 2, x + 2, y + 30, end, y + 33, end, y + 1);
        line(ctx, "#554435", 1, x + 4, y + 2, end - 4, y + 4);
      }
    }
  }
  column(ctx, 285, 9, 381, 48, "#493e32", "#2b2623");
  column(ctx, 961, 102, 403, 54, "#272728", "#1a1b1b");
}

const floorBack = 405;
const floorMargin = 144;

// La unión con el muro y el pie de la llama fijan la perspectiva del suelo.
export function floorOffset(pose, y) {
  if (!pose) return { x: 0, y: 0 };
  const t = (y - floorBack) / (fires.hoguera.y - floorBack);
  return {
    x: mix(pose.columns.x, pose.ground.x, t),
    y: mix(pose.columns.y, pose.ground.y, t),
  };
}

function ruinFloor(ctx) {
  rect(ctx, "#222123", -floorMargin, floorBack, W + 2 * floorMargin, H - floorBack + floorMargin);
  floor(ctx, floorBack, "#332b25", "#222123", "#171719", 53, 80);
  for (let i = 0; i < 44; i += 1) {
    const side = i % 2;
    const x = side ? 780 + 505 * random(i + 73) : 348 * random(i + 23) - 25;
    const y = floorBack + 79 * random(i + 97);
    stone(ctx, x, y, 35 + 88 * random(i + 5), 14 + 31 * random(i + 17), i + 41);
  }
}

function nearRocks(ctx) {
  for (const [x, y, width, height, seed] of [[-36, 628, 184, 82, 9], [104, 669, 144, 62, 16], [6, 734, 265, 108, 11], [210, 727, 103, 56, 27], [1154, 622, 108, 41, 5], [1196, 692, 210, 72, 22]]) {
    stone(ctx, x, y, width, height, seed);
  }
}

// Conservar una textura por plano, independientemente de cuántos eventos
// lleguen entre fotogramas. El recorte evita desbordamientos al ascender.
const planes = [["arches", farArches, 12], ["columns", ruinWall, 24],
  ["ground", ruinFloor, floorMargin], ["rocks", nearRocks, 132]];
function depthRuins(ctx, pose) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  backdrop(ctx, "#111317", "#302821");
  for (const [name, draw, margin] of planes) {
    ctx.save();
    if (pose && name === "ground") {
      // Desplazamiento lineal por fila sobre la textura ya dibujada.
      const start = floorOffset(pose, 0);
      const end = floorOffset(pose, H);
      ctx.transform(1, 0, (end.x - start.x) / H, 1 + (end.y - start.y) / H, start.x, start.y);
    } else if (pose) ctx.translate(pose[name].x, pose[name].y);
    background(ctx, draw, margin);
    ctx.restore();
  }
  ctx.restore();
}

function title(ctx, main, subtitle, opacity, grey) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  softLight(ctx, W / 2, 115, 460, 110, grey ? "#0a0a0a" : "#090a0d", .9);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "59px Georgia, serif";
  ctx.fillStyle = grey ? "#dedede" : "#ebddbf";
  ctx.letterSpacing = "7px";
  ctx.fillText(main, W / 2, 125);
  line(ctx, grey ? "#747474" : "#837158", 1, 410, 146, 584, 146);
  line(ctx, grey ? "#747474" : "#837158", 1, 696, 146, 870, 146);
  poly(ctx, grey ? "#8d8d8d" : "#a38a65", 640, 141, 646, 146, 640, 151, 634, 146);
  ctx.fillStyle = grey ? "#c1c1c1" : "#d5bda0";
  ctx.font = "18px Georgia, serif";
  ctx.letterSpacing = "1px";
  ctx.fillText(subtitle, W / 2, 182);
  ctx.restore();
}

export function hearthTitle(ctx, scene, opacity, grey = false) {
  const library = scene === "hoguera-archivos";
  if (library && opacity > 0) {
    // Let the title read over the two innermost rows of books.
    softLight(ctx, 640, 111, 520, 135, "#000", opacity);
  }
  title(ctx, library ? "Grandes Archivos" : "Portfolio",
    library ? "Crónicas de la Primera Llama" : "Diseño / Ingeniería informática", opacity, grey);
}

function coals(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  poly(ctx, "#483122", -94, 10, -62, -5, -34, -9, -17, -23, 18, -22, 41, -9, 76, -4, 97, 8, 48, 17, -39, 21);
  poly(ctx, "#773c24", -71, 6, -43, -4, -26, -6, -14, -17, 26, -14, 54, 0, 63, 10, -7, 14);
  line(ctx, "#4a221b", 11, -42, -4, 33, 6);
  line(ctx, "#48251b", 10, -31, 7, 24, -12);
  line(ctx, "#bf6536", 2.4, -43, -8, 13, -2, 37, 4);
  line(ctx, "#b4582d", 3, -31, 4, 16, -12);
  for (let i = 0; i < 32; i += 1) {
    const xx = (random(i + 4) - .5) * 127;
    const yy = (random(i + 61) - .5) * 23;
    const size = 1 + random(i + 34) * 3.2;
    poly(ctx, i % 3 === 0 ? "#ee9a54" : "#a85031", xx, yy, xx + size, yy - 1, xx + size + 1, yy + size, xx - 1, yy + size);
  }
  poly(ctx, "#665d50", -7, -3, 3, -5, 6, -111, 1, -115, -3, -108);
  line(ctx, "#a98668", 2, -3, -7, 2, -111);
  line(ctx, "#715238", 5, -14, -111, 17, -108);
  line(ctx, "#412a22", 5, 2, -113, 4, -131);
  poly(ctx, "#83614c", 2, -136, 8, -132, 4, -127, -1, -131);
  ctx.restore();
}

function flame(ctx, x, y, time, scale, heat) {
  const pulse = .9 + .09 * Math.sin(time * 10) + .05 * Math.sin(time * 23);
  const height = 124 * scale * pulse * heat;
  const width = 39 * scale * (1 + (heat - 1) * .28);
  softLight(ctx, x, y - height * .32, width * 5, height * 1.72, "#ba562a", .28);
  softLight(ctx, x, y - height * .18, width * 2.3, height * .82, "#ffd190", .32);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, height);
  for (let i = 0; i < 7; i += 1) {
    const base = (random(i + 7) - .5) * 1.5;
    const height = .28 + random(i + 34) * .58 + Math.sin(time * (7 + i) + i) * .13;
    const wind = Math.sin(time * 6 + i * 1.5) * .5 - .13;
    const palette = ["#a5482c", "#d06a34", "#e6924d", "#f4b170", "#eea054", "#ffd093", "#fce3b9"];
    poly(ctx, palette[i], base - .32, .03, base - .39, -.22, base + wind * .12, -height * .59,
      base + wind, -height, base + .13, -height * .67, base + .36, -height * .42, base + .24, -.09);
  }
  poly(ctx, "#fff0ce", -.31, .035, -.35, -.136, -.16, -.26, -.12 + .14 * Math.sin(time * 14), -.59, .07, -.25, .31, -.132, .19, .035);
  ctx.restore();
  softLight(ctx, x, y, width * 1.38, height * .25, "#ffaf59", .4);
}

export function motes(ctx, time, count, seed, color, x, y, width, height, intensity = 1, dots = false, trails = false) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const life = 3.5 + 6 * random(seed + i + 55);
    const phase = ((time / life + random(seed + i * 7)) % 1 + 1) % 1;
    const offset = (random(i + seed + .3) - .5) * width;
    const yy = y - phase * height;
    const sway = Math.sin(phase * 5 + i) * (8 + 14 * phase);
    const xx = x + offset * (.3 + .7 * phase) + sway;
    const size = .35 + 1.6 * random(seed + i + .7);
    const light = Math.sin(Math.PI * phase) * (.2 + .75 * random(seed + i));
    if (dots) {
      // Las chispas se extinguen antes de cruzar el subtítulo.
      ctx.globalAlpha = Math.sqrt(light) * intensity * clamp((yy - 196) / 72);
      const radius = (.65 + size * .78) * (trails ? 1.18 - .44 * phase : 1);
      const drift = trails ? Math.sin(i * 3 + phase * 14) * phase * 12 : 0;
      sparkDot(ctx, xx + drift, yy, radius, color, true, i % 4 === 1);
      if (trails && i % 5 === 0) {
        ctx.globalAlpha *= .48;
        sparkDot(ctx, xx + drift - Math.cos(phase * 5 + i) * 1.7, yy + radius * 2, radius * .53, color, true, false);
      }
    } else {
      ctx.globalAlpha = clamp(light * intensity);
      line(ctx, color, size, xx, yy, xx + .7 + phase * 1.2, yy - size * 2);
    }
  }
  ctx.restore();
}

function breath(time, period) {
  return period && time > 0 ? (1 - Math.cos(TAU * time / period)) * .5 : 0;
}

export function hearth(ctx, scene, time, heat = 1, titleOpacity = 1, layers, opacity = 1) {
  const library = scene === "hoguera-archivos";
  const pose = layers?.pose;
  const dx = pose?.ground.x ?? 0, dy = pose?.ground.y ?? 0;
  const { scale } = fires[scene];
  const x = fires[scene].x + dx, y = fires[scene].y + dy;
  if (layers) layers.air = { time, opacity, hearth: { x, y, scale, heat } };
  if (library) ctx.imageSmoothingQuality = "medium";
  const atmosphere = !library && layers?.atmosphere;
  if (library && pose) depthShelves(ctx, pose);
  else if (pose || atmosphere) depthRuins(ctx, pose);
  else background(ctx, library ? shelves : ruins);
  const flicker = .57 + .21 * Math.sin(time * 8) + .13 * Math.sin(time * 16.3) + .09 * Math.cos(time * 4.7);
  if (atmosphere) {
    // Dos bancos de bruma se mezclan con la piedra antes del muestreo.
    for (let i = 0; i < 2; i++) {
      const drift = 65 * Math.sin(time * (.18 + .04 * i) + 4 * i);
      const bank = i ? pose?.columns : pose?.arches;
      softLight(ctx, 326 + 625 * i + drift + (bank?.x ?? 0), 375 + 21 * i + (bank?.y ?? 0),
        380, 54, "#acb6bd", atmosphere.mist);
    }
    softLight(ctx, x - 138, y - 104, 344, 216, "#fe9743", atmosphere.light * flicker);
  }
  softLight(ctx, x, y, 355, 91, "#af682f", .46);
  softLight(ctx, x - 176, y - 214, 307, 271, "#997049", .14);
  softLight(ctx, x, y - 94, 234, 176, "#b75b34", .18 + .09 * (heat - 1));
  for (let i = 0; i < 9; i += 1) {
    const phase = (time * .17 + i / 9) % 1;
    softLight(ctx, x - phase * 52 + Math.sin(phase * 6 + i) * (10 + 26 * phase),
      y - 67 - phase * 274, 16 + phase * 47, 28 + phase * 68, "#ab8e76", Math.sin(phase * Math.PI) * .08);
  }
  coals(ctx, x, y, scale);
  flame(ctx, x, y, time, scale, heat);
  layers?.fire?.flame(x, y - 40 * scale, 37 * scale, 49 * scale);
  if (layers?.referencePalette) {
    const trails = layers.trails;
    layers.fireSparks = display => motes(display, time, Math.round((trails ? 94 : 76) * (layers.particles ?? 1)), 134,
      "#f5a85d", x, y + 17, 510, 458, opacity, true, trails);
  } else {
    motes(ctx, time, 76, 134, "#f5a85d", x, y + 17, 510, 458, .56 + (heat - 1) * .22);
  }
  if (!library) {
    const seat = floorOffset(pose, 587);
    const liftAt = seatedKnight(ctx, 720 + seat.x, 587 + seat.y, 1.48, breath(time, layers?.breathing?.seated), layers?.referencePalette);
    if (atmosphere) {
      softLight(ctx, fires.hoguera.x + 104 + seat.x, fires.hoguera.y - 58 + seat.y, 95, 155, "#ffac56", atmosphere.light * flicker);
      softLight(ctx, x, y + 44, 228, 64, "#ff9d41", atmosphere.light * flicker);
    }
    if (layers) layers.liftAt = liftAt;
  } else {
    const shelves = pose?.columns ?? { x: 0, y: 0 };
    softLight(ctx, 282 + shelves.x, 421 + shelves.y, 111, 121, "#964c26", .22);
    softLight(ctx, 1019 + shelves.x, 427 + shelves.y, 120, 115, "#964c26", .24);
  }
  motes(ctx, time, 25, 371, "#e29c5c", x + 71, y + 185, 1130, 355, .47);
  if (atmosphere) {
    motes(ctx, time * .65, 56, 821, "#c2c1bc", 640 + (pose?.rocks.x ?? 0), 750 + (pose?.rocks.y ?? 0), 1460, 468, .65);
  }
  vignette(ctx, .91);
  hearthTitle(ctx, scene, titleOpacity);
}

const still = { x: 0, y: 0 };

function plane(ctx, paint, shift, margin = 32) {
  ctx.save();
  ctx.translate(shift.x, shift.y);
  background(ctx, paint, margin);
  ctx.restore();
}

function shrineBackdrop(ctx) {
  backdrop(ctx, "#15171b", "#1a1b1e");
  softLight(ctx, 640, 76, 630, 290, "#34383c", .26);
  poly(ctx, "#20252d", 0, 0, 341, 69, 410, 172, 287, 448, 0, 526);
  poly(ctx, "#20242b", 1280, 0, 939, 69, 870, 172, 993, 448, 1280, 526);
}

function shrineVault(ctx) {
  arch(ctx, 640, 208, 538, 231, 455, "#101216", "#3b3e43", "#666a70");
  arch(ctx, 640, 274, 389, 227, 473, "#101216", "#2f3237", "#55595e");
  arch(ctx, 640, 301, 320, 178, 473, "#121418", "#282b30", "#4b4d51");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(640, 0);
    ctx.scale(side, 1);
    arch(ctx, 302, 297, 251, 125, 444, "#161c23", "#343b44", "#51565a");
    arch(ctx, 475, 280, 254, 184, 494, "#171b22", "#323941", "#53585e");
    arch(ctx, 627, 248, 242, 165, 531, "#13181d", "#303942", "#444b50");
    for (let i = 0; i < 5; i += 1) {
      line(ctx, "#3d454d", 1.2, 263 + 30 * i, 110 - 10 * i, 568 + 17 * i, 63 + 13 * i);
    }
    column(ctx, 189, 190, 424, 43, "#575b5e", "#303640");
    column(ctx, 398, 211, 480, 65, "#484b51", "#2a3139");
    column(ctx, 567, 171, 521, 73, "#3e454e", "#252b32");
    ctx.restore();
  }
}

function shrineThrones(ctx, colored = false) {
  arch(ctx, 640, 484, 156, 80, 597, "#11161b", "#393b3e", "#575557");
  arch(ctx, 640, 483, 98, 66, 595, "#17171c", "#292c30", "#4b4547");
  // The main throne and the two ranks of stepped platforms below it.
  poly(ctx, "#24252a", 608, 334, 595, 266, 602, 242, 623, 225, 646, 211, 673, 224, 686, 246, 678, 334);
  poly(ctx, "#4a4547", 613, 322, 601, 267, 609, 243, 642, 215, 645, 253, 637, 298, 657, 321);
  poly(ctx, colored ? "#75253b" : "#41332e", 633, 234, 643, 218, 665, 230, 674, 250, 667, 287, 654, 309, 639, 292);
  line(ctx, colored ? "#ac7d32" : "#74625c", 2, 602, 267, 610, 245, 642, 215, 674, 232, 684, 249);
  steps(ctx, 640, 326, 142, 4, 13, "#383335", "#565456");
  steps(ctx, 640, 378, 253, 4, 14, "#323238", "#4b4b50");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(640, 0);
    ctx.scale(side, 1);
    for (const [x, y, width, height] of [[169, 427, 145, 75], [302, 460, 151, 85], [483, 506, 230, 105]]) {
      arch(ctx, x, y + height * .59, width * .74, height * .48, y + height, "#11151a", "#2f3237", "#4d4a4b");
      steps(ctx, x, y - 9, width, 3, 9, "#352c2b", "#5a4b44");
      poly(ctx, "#30292a", x - 24, y - 12, x - 37, y - 71, x - 28, y - 91, x - 13, y - 98, x + 15, y - 86, x + 28, y - 63, x + 35, y - 11);
      poly(ctx, colored ? "#79273d" : "#473636", x - 22, y - 20, x - 37, y - 67, x - 28, y - 90, x - 13, y - 97, x + 5, y - 72, x - 9, y - 46);
      line(ctx, colored ? "#a87931" : "#6e5445", 2, x - 32, y - 69, x - 27, y - 90, x - 12, y - 97, x + 14, y - 86);
      steps(ctx, x + 88, y + 7, 27, 7, 8, "#3c393a", "#625448");
    }
    ctx.restore();
  }
}

const coloredThrones = ctx => shrineThrones(ctx, true);
const shrineFloorY = 576;
const shrineMarkY = 605;
const feet = shrineFloorY + 2;

// El dibujo y los controles de conversación siguen la misma fila de losas.
export function shrineFeetOffset(pose, projection) {
  if (!pose) return still;
  const plane = projection ?? groundProjection(pose, shrineMarkY);
  return { x: plane.x + feet * plane.dx, y: plane.y + feet * plane.dy };
}

function shrineFloor(ctx) {
  rect(ctx, "#22252e", -192, shrineFloorY, W + 384, H - shrineFloorY + 96);
  floor(ctx, shrineFloorY, "#343840", "#22252e", "#22252b", 182, 96);
}

const shrineCandles = [
  [607, 354, 10, 78], [711, 358, 7, 53], [521, 396, 12, 118], [693, 396, 11, 104],
  [391, 422, 10, 90], [797, 422, 9, 90], [252, 454, 13, 135], [926, 454, 12, 119],
  [65, 504, 24, 201], [1018, 504, 23, 220], [607, 553, 13, 73], [355, 493, 6, 38], [887, 493, 6, 38],
];

function candleReflections(ctx, time, skyHeight, shift) {
  for (const [x, y, , span] of shrineCandles) {
    const flicker = .38 + .13 * Math.sin(time * 4 + x) + .08 * Math.sin(time * 7.3 + y);
    reflection(ctx, x + shift.x + span / 2, y + shift.y + skyHeight - 4, span * .68 + 32, 63, "#ffb56d", flicker);
  }
}

function candles(ctx, time, shift, fire) {
  for (const [baseX, baseY, count, span] of shrineCandles) {
    const x = baseX + shift.x, y = baseY + shift.y;
    softLight(ctx, x + span / 2, y + 3, 10 + span * .62, 18, "#cc9361", .26);
    for (let i = 0; i < count; i += 1) {
      const seed = baseX * 51 + i + baseY;
      const xx = x + span * ((i + random(seed)) / count);
      const yy = y + random(seed + .5) * 6;
      const height = 3 + random(seed + .2) * 7;
      const alpha = .77 + .22 * Math.sin(time * (3 + random(seed)) + seed);
      rect(ctx, "#817268", xx, yy - height, 2 + i % 3, height);
      const tip = yy - height - 6 - alpha * 3;
      fire?.flame(xx + 1, tip + 4, 7, 9);
      softLight(ctx, xx + 1, yy - height, 12, 14, "#ff9c4e", alpha * .64);
      poly(ctx, "#ffa54e", xx - 1.2, yy - height - 1, xx + 1, tip, xx + 4, yy - height - 1);
      poly(ctx, "#ffe4ae", xx, yy - height - 1, xx + 1.4, tip + 2, xx + 3, yy - height - 1);
    }
  }
}

function groundMark(ctx, x, y, opacity, time) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= opacity;
  const pulse = .85 + Math.sin(time * 2.55) * .12 + Math.sin(time * 4.1) * .03;
  const color = "#ffc08a";
  softLight(ctx, 0, 0, 122, 31, "#b76439", pulse * .32);
  softLight(ctx, 0, 0, 87, 17, color, pulse * .24);
  const symbols = [
    [-84, 5, -66, -6, -59, -4, -68, 0, -63, 4, -86, 7],
    [-56, 5, -50, 0, -35, -1, -34, -5, -20, -8, -27, -1, -19, 1, -39, 6],
    [-16, 5, -10, -3, 5, -6, 8, -8, 19, -6, 12, -1, 20, 2, 5, 3, 0, 7],
    [25, 4, 32, -4, 48, -7, 54, -5, 44, -2, 47, 1, 61, 0, 55, 5],
    [65, 5, 72, -3, 86, -7, 92, -4, 81, 0, 88, 3, 72, 7],
  ];
  for (let i = 0; i < symbols.length; i += 1) {
    ctx.save();
    ctx.globalAlpha *= pulse * (.77 + .04 * i);
    poly(ctx, color, ...symbols[i]);
    ctx.restore();
  }
  ctx.restore();
}

export function shrine(ctx, time, { knightX = 363, message = 1, layers, skyHeight = 0, visibility = () => 1 } = {}) {
  const pose = layers?.pose;
  const structure = pose?.columns ?? still;
  const mark = pose?.ground ?? still;
  const near = pose?.rocks ?? still;
  background(ctx, shrineBackdrop);
  plane(ctx, shrineVault, pose?.arches ?? still, 12);
  plane(ctx, layers?.referencePalette ? coloredThrones : shrineThrones, structure);
  const projection = pavingPlane(ctx, shrineFloor, pose, shrineMarkY);
  steps(ctx, 640 + structure.x, 556 + structure.y, 122, 7, 11, "#272a31", "#4c4a4a");
  vignette(ctx, .58);
  candles(ctx, time, structure, layers?.fire);

  // Los pies siguen la misma fila de losas. Las figuras permanecen verticales.
  const { x: dx, y: dy } = shrineFeetOffset(pose, projection);
  const x = 900 + dx, y = feet + dy;
  knightX += dx;
  softLight(ctx, x, y, 74, 14, "#030407", .8);
  drawShrineFigure(ctx, guardian.shadow, x, y);
  softLight(ctx, knightX, y, 77, 12, "#030406", .85);
  drawShrineFigure(ctx, standingKnight.shadow, knightX, y);
  function figures(display) {
    guardian.dots(display, x, y + skyHeight, visibility, breath(time, layers?.breathing?.guardian), layers?.referencePalette);
    standingKnight.dots(display, knightX, y + skyHeight, visibility, breath(time, layers?.breathing?.standing), layers?.referencePalette);
  }
  if (layers) {
    layers.air = { time, opacity: visibility(0), skyHeight, candles: shrineCandles, message };
    layers.figures = figures;
    layers.reflections = display => candleReflections(display, time, skyHeight, structure);
  } else figures(ctx);
  groundMark(ctx, 640 + mark.x, shrineMarkY + mark.y, message, time);
  motes(ctx, time, 46, 167, "#d5b890", 640 + near.x, 669 + near.y, 1320, 660, .27);
}

// La cámara puede descubrir un poco de muro y suelo fuera del encuadre.
const shopMargin = 64;

function shopVault(ctx) {
  rect(ctx, "#070708", -shopMargin, -shopMargin, W + 2 * shopMargin, H + 2 * shopMargin);
  // Mortar catches the light near the arch and disappears behind the signs.
  for (let row = 0; row < 11; row++) {
    for (let brick = 0; brick < 14; brick++) {
      const x = brick * 94 + row % 2 * 47;
      const y = row * 46 + 18;
      const shade = random(row * 61 + brick);
      line(ctx, shade > .6 ? "#4c4c50" : "#39393d", 3, x, y, x + 89, y, x + 89, y + 42);
    }
  }
  arch(ctx, 643, 269, 548, 286, 508, "#080809", "#353538", "#9d9da0");
  arch(ctx, 643, 269, 520, 269, 508, "#09090b", "#18181b", "#78787b");
}

// Los dos arcos del fondo se ven por el hueco del arco principal.
// Sus patas se prolongan por detrás del suelo al mover la cámara.
function shopArches(ctx) {
  for (const x of [480, 808]) {
    arch(ctx, x, 312, 247, 173, 528, "#0b0b0d", "#313135", "#78787a");
  }
}

function shopColumns(ctx) {
  for (const x of [193, 366, 915, 1087]) {
    const near = x === 366 || x === 915;
    column(ctx, x, 157, 502, near ? 44 : 32, near ? "#828287" : "#37373b", "#222226");
    if (near) {
      for (const y of [159, 177, 456, 474]) {
        rect(ctx, "#49494c", x - 24, y, 48, 7);
        line(ctx, "#969699", 3, x - 25, y, x + 25, y);
      }
    }
  }
  arch(ctx, 454, 385, 158, 129, 477, "#130f0e", "#353539", "#a9a9aa");
  for (let i = 0; i < 17; i++) {
    const x = 393 + i * 7;
    const y = 450 + random(i + 8) * 13;
    poly(ctx, i % 3 ? "#673c24" : "#bb6229", x, y, x + 7, y - 6, x + 14, y, x + 10, y + 8, x, y + 9);
  }
  steps(ctx, 453, 471, 182, 3, 13, "#19191c", "#838385");
}

function shopFloor(ctx, margin = 0) {
  rect(ctx, "#0a0a0d", -margin, 510, W + 2 * margin, H - 510 + margin);
  for (const y of [511, 528, 552, 589, 644, 713]) {
    line(ctx, "#424245", 3, -margin, y, W + margin, y);
  }
  for (let i = -8; i <= 8; i++) {
    line(ctx, "#48484b", 3, 640 + 86 * i, 510, 640 + (195 + margin * 109 / (H - 510)) * i, H + margin);
  }
}

function shopFront(ctx, colored = false) {
  shopColumns(ctx);
  shopFloor(ctx, shopMargin);
  vignette(ctx, .9, shopMargin);
  forgeDecor(ctx, colored);
}

// El caché de fondos usa la identidad del dibujo. El visor conserva sus grises.
const coloredShopFront = ctx => shopFront(ctx, true);

export function sparks(ctx, t, count, speed, spread, seed = 233, opacity = 1, illuminate = false, origin = strike) {
  if (t < 0 || t >= 1) return;
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI * (.10 + random(seed + i) * .83);
    const distance = speed * (.22 + random(seed + i * 3) * .78);
    const x = origin.x + Math.cos(angle) * distance * t * spread;
    const y = origin.y + Math.sin(angle) * distance * t + 168 * t ** 2;
    const size = 1.1 + 1.9 * random(seed + i + .4);
    ctx.globalAlpha = opacity * (1 - t) * (.6 + .4 * random(seed + i + .7));
    const color = i % 4 === 1 ? "#ffe4ad" : "#ed9852";
    sparkDot(ctx, x, y, size, color, illuminate, i % 4 === 1);
    if (t > .05 && i % 3 !== 0) {
      ctx.fillStyle = color;
      ctx.globalAlpha *= .54;
      ctx.beginPath();
      ctx.arc(x - Math.cos(angle) * size * 3, y - Math.sin(angle) * size * 3, size * .6, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function shop(ctx, time, lift, layers, { introImpact, radius, opacity = 1 } = {}) {
  // El taller sigue el desplazamiento de la inscripción de Contacto.
  // Los carteles se mantienen fijos sobre el encuadre en el HTML.
  const camera = layers.pose?.ground ?? still;
  const impact = layers.impact = { x: strike.x + camera.x, y: strike.y + camera.y };
  if (introImpact === undefined) {
    layers.air = { time, opacity, radius };
    ctx.imageSmoothingQuality = "medium";
    ctx.save();
    ctx.translate(camera.x, camera.y);
    background(ctx, shopVault, shopMargin);
    ctx.save();
    ctx.beginPath();
    ctx.rect(366, 0, 549, 508);
    ctx.clip();
    const rear = layers.pose?.columns ?? still;
    plane(ctx, shopArches, { x: rear.x - camera.x, y: rear.y - camera.y });
    ctx.restore();
    background(ctx, layers.referencePalette ? coloredShopFront : shopFront, shopMargin);
    wallCrest(ctx, layers.displayWidth, layers.referencePalette);
    if (layers.referencePalette) {
      // Mantener el hueco del arco por debajo del umbral de la trama.
      softLight(ctx, 837, 315, 214, 267, "#897b69", .09);
      softLight(ctx, 466, 434, 206, 173, "#ed6724", .24 + .018 * Math.sin(time * 5.3));
    }
    softLight(ctx, 452, 463, 149, 133, "#a6502a", .42);
    flame(ctx, 453, 464, time + 1, .57, .87);
    layers.fire?.flame(453 + camera.x, 444 + camera.y, 22, 26);
    softLight(ctx, strike.x, strike.y + 105, 238, 53, "#878787", .23);
    motes(ctx, time, 43, 62, "#dd7b3d", 499, 554, 509, 403, .42);
    // Let the outline read against the stone joints behind the moving arm.
    softLight(ctx, 631, 321, 202, 244, "#000", .94);
    softLight(ctx, 644, 534, 206, 75, "#000", .9);
    // Narrow contact shadows and the lit lip of the stone under each foot.
    for (const x of [541, 759]) {
      softLight(ctx, x, 560, 61, 13, "#030303", .94);
      line(ctx, "#5e5e5e", 3, x - 33, 565, x + 24, 565);
    }
    line(ctx, "#545454", 3, 574, 573, 706, 573);
    ctx.restore();
  }
  layers.figures = display => smith(display, lift, {
    opacity, introImpact, radius, displayWidth: layers.displayWidth, colored: layers.referencePalette,
  }, impact);
  layers.reflections = display => {
    const flicker = .59 + .13 * Math.sin(time * 4.7) + .07 * Math.sin(time * 9.3);
    reflection(display, 451 + camera.x, 443 + camera.y, 266, 218, "#ff8748", flicker);
    reflection(display, 813 + camera.x, 251 + camera.y, 250, 346, "#dbc4a4", .24);
    if (layers.flash) reflection(display, impact.x, impact.y, 267, 213, "#ffca62", layers.flash);
  };
}

function contactGround(ctx) {
  rect(ctx, "#000", 0, 0, W, H);
  // A low horizon and progressively wider flagstones. Break the lit edges
  // so only fragments of the floor emerge from the dark.
  const courses = [471, 481, 496, 520, 561, 621, 710, 820];
  for (let row = 0; row < courses.length - 1; row++) {
    const y = courses[row], end = courses[row + 1];
    const near = (end - 395) * 1.65;
    const far = (y - 395) * 1.65;
    for (let col = -6; col < 6; col++) {
      const offset = col + (row % 2 ? .5 : 0);
      const left = 640 + offset * far;
      const right = left + far;
      const seed = row * 37 + col + 73;
      const shade = random(seed);
      const edge = shade > .62 ? "#454545" : "#303030";
      const dx = (near - far) * offset;
      poly(ctx, shade > .55 ? "#272727" : "#171717", left + 6, y + 3, right - 5, y + 3,
        left + dx + near - 7, end - 4, left + dx + 5, end - 4);
      line(ctx, edge, 3, left + 3, y + 2, right - far * random(seed + .7) * .5, y + 2);
      line(ctx, "#414141", 3, left + 2, y + 4, left + dx + 2, end - 4);
      for (let i = 0; i < 16; i++) {
        const t = random(seed * 19 + i);
        const x = left + dx * t + random(seed * 19 + i + .5) * mix(far, near, t);
        rect(ctx, "#434343", x, mix(y, end, t), 4 + 8 * random(i + seed), 3);
      }
    }
  }
  softLight(ctx, 640, 547, 248, 71, "#000", 1);
}

// Compact, oblique strokes drawn in a finer grid than the surrounding stone.
const inscription = [
  [2, 14, 17, 7, 28, 4, 8],
  [17, 9, 5, 31, 4, 10, 17],
  [6, 25, 4, 14, 17, 7, 24],
  [8, 15, 20, 6, 13, 20, 3],
  [2, 21, 14, 4, 23, 8, 16],
  [9, 13, 18, 30, 2, 5, 8],
  [4, 14, 17, 6, 28, 5, 2],
];

function signalDots(ctx, time, opacity, pulse) {
  ctx.save();
  ctx.translate(640, 547);
  const heat = ["#ff661b", "#ff9f35", "#ffd379", "#fff6cb"];
  for (let i = 0; i < inscription.length; i++) {
    for (const [row, bits] of inscription[i].entries()) {
      for (let col = 0; col < 5; col++) {
        if (!(bits & (1 << col))) continue;
        const x = (i * 7 + col - 23) * (4.25 + .04 * row) - (row - 3) * 1.9;
        const y = (row - 3) * 3.65;
        const flicker = Math.sin(time * 6 + i * 1.8 + col * .8);
        const glow = 1 - Math.abs(row - 3) / 4 + .18 * flicker;
        ctx.fillStyle = heat[Math.floor(clamp(glow) * 3)];
        ctx.globalAlpha = opacity * (.76 + .24 * pulse);
        ctx.beginPath();
        ctx.arc(x, y, 1.54 + .58 * pulse + .12 * flicker, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function signalSparks(ctx, time, opacity) {
  ctx.save();
  ctx.translate(640, 547);
  for (let i = 0; i < 38; i++) {
    const life = 3.5 + 6 * random(186 + i);
    const age = (time / life + random(131 + i * 7) + 1) % 1;
    const x = (random(i + 131.3) - .5) * (156 + age * 345) + Math.sin(age * 5 + i) * 16;
    ctx.fillStyle = age > .62 ? "#ff6d22" : i % 4 ? "#ffae50" : "#ffe7ad";
    ctx.globalAlpha = opacity * Math.sin(age * Math.PI) * (.55 + .45 * random(i + 131));
    ctx.beginPath();
    ctx.arc(x, 8 - age * 209, 1 + random(i + 131.7) * 1.6, 0, TAU);
    ctx.fill();
  }
  // Short-lived sparks detach from the hot edges of individual strokes.
  for (let i = 0; i < 28; i++) {
    const age = (time * (.7 + random(i) * 1.5) + random(i + 80) + 3) % 1;
    const x = (random(i + 70) - .5) * 193 + Math.sin(age * 5 + i) * 4;
    const y = -8 - age * (9 + 32 * random(i + 190));
    ctx.globalAlpha = opacity * (1 - age) ** 1.5;
    ctx.fillStyle = age < .2 ? "#ffba4c" : "#ff641c";
    ctx.beginPath();
    ctx.arc(x, y, 1.8 - age * .75, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function contact(ctx, time, reveal, layers, opacity = 1) {
  if (reveal <= 0) return;
  const pulse = .85 + Math.sin(time * 2.55) * .12 + Math.sin(time * 4.1) * .03;
  const light = clamp((reveal - .17) / .83);
  layers.air = { time, opacity: opacity * light };
  ctx.save();
  ctx.globalAlpha *= clamp(reveal * 2.4);
  ctx.imageSmoothingQuality = "medium";
  const pose = layers.pose;
  const ground = pose?.ground ?? still;
  pavingPlane(ctx, contactGround, pose, 547);
  // El oscurecimiento cubre el encuadre incluso al descubrir losas laterales.
  vignette(ctx, .94);
  ctx.translate(ground.x, ground.y);
  softLight(ctx, 640, 555, 215, 54, "#c4400b", light * pulse * .6);
  for (let i = 0; i < inscription.length; i++) {
    const x = 640 + (i - 3) * 30;
    const heat = .66 + .13 * Math.sin(time * 6 + i * 1.8);
    softLight(ctx, x, 548, 42, 26, "#e4470e", light * heat * pulse * .83);
    softLight(ctx, x, 567, 35, 13, "#ff8424", light * heat * .75);
  }
  ctx.restore();
  layers.signal = display => {
    display.save();
    display.translate(ground.x, ground.y);
    signalDots(display, time, opacity * light, pulse);
    signalSparks(display, time, opacity * light);
    display.restore();
  };
}

export function readerBackdrop(ctx) {
  rect(ctx, "#101010", 0, 0, W, H);
  rect(ctx, "#090909", 0, 0, 333, H);
  rect(ctx, "#41382e", 332, 0, 1, H);
}
