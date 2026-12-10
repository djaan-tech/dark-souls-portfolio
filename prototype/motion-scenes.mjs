import { W, H, TAU, random, mix, clamp, poly, line, rect, backdrop, softLight, vignette, background, arch, column, steps, floor, stone } from "./motion-primitives.mjs";
import { seatedKnight, standingKnight, guardian, smith } from "./motion-figures.mjs";

export const fires = {
  hoguera: { x: 538, y: 497, scale: 1.22 },
  "hoguera-archivos": { x: 614, y: 504, scale: 1.05 },
};
export const strike = { x: 640, y: 432 };

function ruins(ctx) {
  backdrop(ctx, "#111317", "#302821");
  arch(ctx, 675, 225, 546, 320, 455, "#121517", "#252626", "#343235");
  arch(ctx, 628, 274, 302, 197, 445, "#101113", "#29282a", "#323132");
  arch(ctx, 1019, 241, 349, 240, 450, "#101113", "#232324", "#2f2c2d");
  poly(ctx, "#141719", 877, 459, 1000, 372, 1128, 366, 1280, 264, 1280, 485);
  steps(ctx, 1003, 384, 248, 6, 12, "#1e1e1d", "#332d27");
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
  floor(ctx, 405, "#332b25", "#222123", "#171719", 53);
  for (let i = 0; i < 44; i += 1) {
    const side = i % 2;
    const x = side ? 780 + 505 * random(i + 73) : 348 * random(i + 23) - 25;
    const y = 405 + 79 * random(i + 97);
    stone(ctx, x, y, 35 + 88 * random(i + 5), 14 + 31 * random(i + 17), i + 41);
  }
  for (const [x, y, width, height, seed] of [[-36, 628, 184, 82, 9], [104, 669, 144, 62, 16], [6, 734, 265, 108, 11], [210, 727, 103, 56, 27], [1154, 622, 108, 41, 5], [1196, 692, 210, 72, 22]]) {
    stone(ctx, x, y, width, height, seed);
  }
}

function shelves(ctx) {
  backdrop(ctx, "#141318", "#252023");
  arch(ctx, 640, 274, 335, 276, 464, "#161519", "#403638", "#615153");
  arch(ctx, 640, 294, 224, 172, 504, "#0e1114", "#262529", "#41393b");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(W / 2, 0);
    ctx.scale(side, 1);
    for (let bay = 0; bay < 3; bay += 1) {
      const x = 170 + bay * 163;
      const y = 66 - bay * 34;
      rect(ctx, "#231a19", x, y, 164, 408 + bay * 36);
      for (let tier = 0; tier < 4; tier += 1) {
        const yy = y + 70 + tier * (72 + bay * 7);
        const spines = ["#524235", "#403637", "#61493c", "#343b41", "#73604e", "#35333c"];
        for (let book = 0; book < 14; book += 1) {
          const seed = bay * 53 + tier * 197 + book + side * 199;
          const xBook = x + 12 + book * 10;
          const height = 14 + 26 * random(seed + .4);
          if (random(seed) > .12) {
            const spine = spines[Math.floor(random(seed + .5) * spines.length)];
            rect(ctx, spine, xBook, yy - height, 7 + random(seed + .2) * 2, height);
            line(ctx, "#9a7951", 1, xBook + 1, yy - height + 5, xBook + 6, yy - height + 5);
            if (height > 27) line(ctx, "#725b49", 1, xBook + 1, yy - 8, xBook + 6, yy - 8);
          }
        }
        rect(ctx, "#4e382b", x, yy, 162, 8);
        line(ctx, "#77553a", 1.5, x, yy, x + 162, yy);
      }
      column(ctx, x, y, 465, 18, "#5d4434", "#382823");
      line(ctx, "#4c392e", 13, x, y + 2, x + 164, y + 2);
    }
    ctx.restore();
  }
  steps(ctx, 640, 394, 158, 8, 10, "#292526", "#444046");
  floor(ctx, 470, "#40342d", "#221e24", "#1c181b", 78);
  for (const [x, y, width, height, seed] of [[112, 476, 122, 18, 19], [125, 468, 88, 14, 17], [1012, 560, 159, 24, 21], [1004, 542, 114, 22, 39], [1026, 524, 98, 21, 22], [326, 489, 72, 18, 31]]) {
    poly(ctx, "#34272b", x, y, x + width, y + 5, x + width - 18, y + height + 4, x - 5, y + height);
    line(ctx, "#846d58", 2, x + 4, y + 4, x + width - 8, y + 9);
    line(ctx, "#4d3e37", 4, x, y + height, x + width - 20, y + height + 5);
    line(ctx, "#5f4430", 3, x, y, x + width, y + 5);
  }
}

function title(ctx, main, subtitle, opacity) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  softLight(ctx, W / 2, 115, 460, 110, "#090a0d", .9);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "59px Georgia, serif";
  ctx.fillStyle = "#ebddbf";
  ctx.letterSpacing = "7px";
  ctx.fillText(main, W / 2, 125);
  line(ctx, "#837158", 1, 410, 146, 584, 146);
  line(ctx, "#837158", 1, 696, 146, 870, 146);
  poly(ctx, "#a38a65", 640, 141, 646, 146, 640, 151, 634, 146);
  ctx.fillStyle = "#d5bda0";
  ctx.font = "18px Georgia, serif";
  ctx.letterSpacing = "1px";
  ctx.fillText(subtitle, W / 2, 182);
  ctx.restore();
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

export function motes(ctx, time, count, seed, color, x, y, width, height, intensity = 1) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const life = 3.5 + 6 * random(seed + i + 55);
    const phase = ((time / life + random(seed + i * 7)) % 1 + 1) % 1;
    const offset = (random(i + seed + .3) - .5) * width;
    const yy = y - phase * height;
    const sway = Math.sin(phase * 5 + i) * (8 + 14 * phase);
    const xx = x + offset * (.3 + .7 * phase) + sway;
    const size = .35 + 1.6 * random(seed + i + .7);
    ctx.globalAlpha = clamp(Math.sin(Math.PI * phase) * (.2 + .75 * random(seed + i)) * intensity);
    line(ctx, color, size, xx, yy, xx + .7 + phase * 1.2, yy - size * 2);
  }
  ctx.restore();
}

export function hearth(ctx, scene, time, heat = 1, titleOpacity = 1) {
  const library = scene === "hoguera-archivos";
  const { x, y, scale } = fires[scene];
  background(ctx, library ? shelves : ruins);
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
  motes(ctx, time, 76, 134, "#f5a85d", x, y + 17, 510, 458, .56 + (heat - 1) * .22);
  if (!library) seatedKnight(ctx, 720, 587, 1.48);
  else {
    softLight(ctx, 282, 421, 111, 121, "#964c26", .22);
    softLight(ctx, 1019, 427, 120, 115, "#964c26", .24);
  }
  motes(ctx, time, 25, 371, "#e29c5c", x + 71, y + 185, 1130, 355, .47);
  vignette(ctx, .91);
  title(ctx, library ? "Grandes Archivos" : "Portfolio",
    library ? "Artículos y notas técnicas" : "Diseño / Ingeniería informática", titleOpacity);
}

function shrineArchitecture(ctx) {
  backdrop(ctx, "#252932", "#22262c");
  softLight(ctx, 640, 81, 762, 397, "#464d55", .58);
  poly(ctx, "#20252d", 0, 0, 341, 69, 410, 172, 287, 448, 0, 526);
  poly(ctx, "#20242b", 1280, 0, 939, 69, 870, 172, 993, 448, 1280, 526);
  arch(ctx, 640, 208, 538, 231, 455, "#181d24", "#343943", "#565d62");
  arch(ctx, 640, 274, 389, 227, 473, "#14181f", "#2c3139", "#3f454e");
  arch(ctx, 640, 301, 320, 178, 473, "#171b22", "#242a34", "#333a43");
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
  arch(ctx, 640, 484, 156, 80, 597, "#11161b", "#393b3e", "#575557");
  arch(ctx, 640, 483, 98, 66, 595, "#17171c", "#292c30", "#4b4547");
  // The main throne and the two ranks of stepped platforms below it.
  poly(ctx, "#24252a", 608, 334, 595, 266, 602, 242, 623, 225, 646, 211, 673, 224, 686, 246, 678, 334);
  poly(ctx, "#4a4547", 613, 322, 601, 267, 609, 243, 642, 215, 645, 253, 637, 298, 657, 321);
  poly(ctx, "#41332e", 633, 234, 643, 218, 665, 230, 674, 250, 667, 287, 654, 309, 639, 292);
  line(ctx, "#74625c", 2, 602, 267, 610, 245, 642, 215, 674, 232, 684, 249);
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
      poly(ctx, "#473636", x - 22, y - 20, x - 37, y - 67, x - 28, y - 90, x - 13, y - 97, x + 5, y - 72, x - 9, y - 46);
      line(ctx, "#6e5445", 2, x - 32, y - 69, x - 27, y - 90, x - 12, y - 97, x + 14, y - 86);
      steps(ctx, x + 88, y + 7, 27, 7, 8, "#3c393a", "#625448");
    }
    ctx.restore();
  }
  floor(ctx, 576, "#343840", "#22252e", "#22252b", 182);
  steps(ctx, 640, 556, 122, 7, 11, "#272a31", "#4c4a4a");
  softLight(ctx, 640, 534, 442, 159, "#9b775e", .095);
  vignette(ctx, .68);
}

const shrineCandles = [
  [607, 354, 10, 78], [711, 358, 7, 53], [521, 396, 12, 118], [693, 396, 11, 104],
  [391, 422, 10, 90], [797, 422, 9, 90], [252, 454, 13, 135], [926, 454, 12, 119],
  [65, 504, 24, 201], [1018, 504, 23, 220], [607, 553, 13, 73], [355, 493, 6, 38], [887, 493, 6, 38],
];

function candles(ctx, time, rows) {
  for (const [x, y, count, span] of rows) {
    softLight(ctx, x + span / 2, y - 4, 38 + span * .58, 61, "#b78652", .17);
    for (let i = 0; i < count; i += 1) {
      const seed = x * 51 + i + y;
      const xx = x + span * ((i + random(seed)) / count);
      const yy = y + random(seed + .5) * 6;
      const height = 3 + random(seed + .2) * 7;
      const alpha = .77 + .22 * Math.sin(time * (3 + random(seed)) + seed);
      rect(ctx, "#a98e6b", xx, yy - height, 2 + i % 3, height);
      softLight(ctx, xx + 1, yy - height - 2, 9, 12, "#e2a264", alpha * .5);
      poly(ctx, "#ffe6b4", xx, yy - height, xx + .8, yy - height - 5 - alpha * 2, xx + 2.5, yy - height - 1);
    }
  }
}

function groundMark(ctx, x, y, opacity, time, contact) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= opacity;
  const pulse = .85 + Math.sin(time * 2.55) * .12 + Math.sin(time * 4.1) * .03;
  const color = contact ? "#f8eab9" : "#ffc08a";
  softLight(ctx, 0, 0, contact ? 207 : 122, contact ? 77 : 31, contact ? "#ccab68" : "#b76439", pulse * .32);
  softLight(ctx, 0, 0, contact ? 124 : 87, contact ? 27 : 17, color, pulse * .24);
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

export function shrine(ctx, time, { knightX = 363, guardianOpacity = 1, message = 1 } = {}) {
  background(ctx, shrineArchitecture);
  candles(ctx, time, shrineCandles);
  softLight(ctx, 902, 462, 106, 175, "#be7959", .19 * guardianOpacity);
  ctx.save();
  ctx.globalAlpha *= guardianOpacity;
  guardian(ctx, 900, 575);
  ctx.restore();
  standingKnight(ctx, knightX, 572);
  groundMark(ctx, 640, 605, message, time, false);
  motes(ctx, time, 46, 167, "#d5b890", 640, 669, 1320, 660, .27);
}

function shopArchitecture(ctx) {
  backdrop(ctx, "#21191a", "#3b2521");
  arch(ctx, 643, 269, 548, 286, 479, "#241b1b", "#3a2a27", "#60443b");
  arch(ctx, 480, 312, 257, 173, 510, "#181518", "#41302e", "#6f4a36");
  arch(ctx, 808, 300, 228, 163, 499, "#1e1717", "#3b2b26", "#634335");
  for (let row = 0; row < 8; row += 1) {
    for (let brick = -1; brick < 5; brick += 1) {
      for (const side of [0, 1]) {
        const x = side * 942 + brick * 78 + (row % 2) * 39;
        const y = row * 57 + 20;
        const shade = random(row * 37 + brick + side * 431);
        rect(ctx, shade > .53 ? "#302222" : "#2b2020", x, y, 75, 53);
        line(ctx, "#44312d", 1, x + 2, y + 1, x + 73, y + 2);
      }
    }
  }
  for (const x of [193, 366, 915, 1087]) column(ctx, x, 143, 502, 32, "#5d3d31", "#352720");
  arch(ctx, 454, 385, 175, 129, 477, "#171416", "#4b322a", "#71503c");
  poly(ctx, "#613d2b", 375, 468, 408, 431, 492, 436, 542, 467, 507, 489, 401, 490);
  steps(ctx, 453, 471, 182, 3, 13, "#2c2324", "#5d453d");
  floor(ctx, 508, "#44302a", "#21191b", "#241a1a", 29);
  for (const [x, y] of [[62, 529], [103, 580], [1140, 522], [1098, 569]]) {
    poly(ctx, "#2f2120", x - 33, y - 49, x - 16, y - 57, x + 17, y - 55, x + 32, y - 45, x + 34, y + 8, x + 19, y + 16, x - 24, y + 14, x - 37, y + 3);
    line(ctx, "#593b2b", 2, x - 12, y - 51, x - 17, y - 23, x - 16, y + 12);
    line(ctx, "#69462d", 4, x - 33, y - 36, x + 29, y - 35);
    line(ctx, "#63432e", 4, x - 35, y - 6, x + 31, y - 8);
  }
  vignette(ctx, .72);
}

export function sparks(ctx, t, count, speed, spread, seed = 233) {
  if (t < 0 || t >= 1) return;
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI * (.10 + random(seed + i) * .83);
    const distance = speed * (.22 + random(seed + i * 3) * .78);
    const x = strike.x + Math.cos(angle) * distance * t * spread;
    const y = strike.y + Math.sin(angle) * distance * t + 168 * t ** 2;
    const size = .8 + 1.6 * random(seed + i + .4);
    ctx.globalAlpha = (1 - t) ** 2 * (.42 + .58 * random(seed + i + .7));
    line(ctx, i % 4 === 1 ? "#ffe4ad" : "#ed9852", size, x, y,
      x - Math.cos(angle) * size * 7, y - Math.sin(angle) * size * 7);
  }
  ctx.restore();
}

export function shop(ctx, time, lift, environment = true) {
  if (environment) {
    background(ctx, shopArchitecture);
    softLight(ctx, 452, 463, 213, 147, "#a6502a", .32);
    flame(ctx, 453, 464, time + 1, .32, .87);
    softLight(ctx, strike.x, strike.y, 324, 196, "#936b45", .30);
    softLight(ctx, strike.x, strike.y + 105, 290, 65, "#ab6b39", .23);
    motes(ctx, time, 43, 62, "#dd7b3d", 499, 554, 509, 403, .42);
  }
  smith(ctx, lift);
}

function contactGround(ctx) {
  backdrop(ctx, "#05070a", "#0c0d0e");
  floor(ctx, 471, "#0d1013", "#101014", "#101114", 72);
  vignette(ctx, .96);
}

export function contact(ctx, time, reveal = 1) {
  if (reveal <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(reveal * 2.4);
  background(ctx, contactGround);
  groundMark(ctx, 640, 547, clamp((reveal - .17) / .83), time, true);
  motes(ctx, time, 38, 131, "#dfbc74", 640, 570, 510, 209, .77 * reveal);
  ctx.restore();
}

export function readerBackdrop(ctx) {
  rect(ctx, "#141418", 0, 0, W, H);
  rect(ctx, "#1b1a20", 0, 0, 333, H);
  rect(ctx, "#25232c", 332, 0, 1, H);
}
