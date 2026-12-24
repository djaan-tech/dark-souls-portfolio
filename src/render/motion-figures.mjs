import { W, H, clamp, smooth, line, poly, rect, softLight } from "./motion-primitives.mjs";

function helmet(ctx) {
  poly(ctx, "#171616", -34, -128, -36, -164, -24, -182, -9, -190, 9, -189, 29, -179, 36, -160, 31, -126, 16, -114, -16, -115);
  poly(ctx, "#76604b", -34, -128, -36, -164, -24, -182, -9, -190, -17, -165, -16, -122);
  poly(ctx, "#322b25", -16, -122, -17, -165, -9, -190, 9, -189, 16, -165, 16, -120);
  poly(ctx, "#473c31", 16, -120, 16, -165, 9, -189, 29, -179, 36, -160, 31, -126);
  line(ctx, "#ac8962", 2, -33, -134, -34, -162, -23, -180, -10, -186);
  line(ctx, "#95775a", 1.8, -9, -189, -14, -165, -12, -126);
  line(ctx, "#ac8962", 1.8, 2, -190, 1, -166, 2, -127);
  line(ctx, "#6a5947", 1.5, 15, -186, 14, -164, 16, -126, 29, -133);
}

function knightBelts(ctx, referencePalette) {
  // En la primera Hoguera las dos tramas comparten el cuero de frame1.
  if (referencePalette) {
    line(ctx, "#614737", 10, 54, -119, 31, -92, 0, -68, -36, -51);
    line(ctx, "#8e674b", 1.5, 55, -123, 32, -96, 1, -72, -37, -55);
    line(ctx, "#412a1f", 12, -55, -43, -14, -38, 42, -42, 60, -52);
    line(ctx, "#6e4c34", 1.6, -55, -46, -14, -41, 42, -45, 60, -55);
    return;
  }
  // The hearth grazes the left edge of the leather. The far shoulder is in shade.
  const leather = ctx.createLinearGradient(-55, -46, 52, -78);
  leather.addColorStop(0, "#64442d");
  leather.addColorStop(.42, "#46362e");
  leather.addColorStop(1, "#302a26");
  const rim = ctx.createLinearGradient(-53, -45, 46, -88);
  rim.addColorStop(0, "#cb914e");
  rim.addColorStop(.34, "#a77144");
  rim.addColorStop(.73, "#80705b");
  rim.addColorStop(1, "#544b42");
  line(ctx, "#151617", 14, 54, -119, 31, -92, 0, -68, -36, -51);
  line(ctx, leather, 10, 54, -119, 31, -92, 0, -68, -36, -51);
  line(ctx, rim, 2.6, 55, -123, 32, -96, 1, -72, -37, -55);
  line(ctx, leather, 12, -55, -43, -14, -38, 42, -42, 60, -52);
  line(ctx, rim, 2, -55, -46, -14, -41, 42, -45, 60, -55);
  line(ctx, "#a07449", 2.5, -31, -47, -33, -36, -24, -35);
}

export function seatedKnight(ctx, x, y, scale = 1, inhale = 0, referencePalette = false) {
  softLight(ctx, x, y + 6, 175 * scale, 35 * scale, "#030303", .85);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Sword set beside the seated figure.
  poly(ctx, "#544941", 112, -46, 125, -42, 105, 80, 90, 94, 90, 75);
  line(ctx, "#807060", 2, 119, -40, 100, 79, 91, 93);
  line(ctx, "#46372a", 8, 123, -73, 118, -45);
  line(ctx, "#8c6c47", 5, 104, -48, 136, -42);

  // Bent legs beneath fabric and belt. The front is turned fully away.
  poly(ctx, "#211917", -62, -53, -100, -58, -127, -35, -130, -17, -106, 8, -59, 9, -35, -3);
  poly(ctx, "#483021", -105, -52, -125, -35, -123, -15, -98, 1, -77, -35);
  line(ctx, "#694625", 2, -108, -49, -123, -31, -119, -15, -103, -6);
  poly(ctx, "#211917", 48, -45, 80, -57, 110, -48, 129, -29, 119, -9, 94, 6, 47, 5);
  poly(ctx, "#38291f", 83, -47, 107, -44, 125, -28, 112, -12, 97, -22);
  poly(ctx, "#16191a", -64, -57, -55, -29, -67, -3, -96, 17, -50, 23, -15, 22, 10, 15, 32, 24, 91, 18, 60, -18, 57, -57);
  poly(ctx, "#243031", -52, -33, -32, -40, -36, 0, -49, 18, -78, 17, -59, 1);
  poly(ctx, "#211f1d", 14, -44, 49, -41, 47, -3, 73, 16, 44, 21, 21, 16);
  line(ctx, "#7b6143", 2, -95, 17, -51, 22, -13, 21, 10, 14, 33, 23, 90, 18);

  helmet(ctx);
  poly(ctx, "#232925", -36, -137, -29, -152, -14, -152, 15, -152, 37, -132, 67, -118, 80, -94, 63, -51, 43, -30, -50, -30, -73, -64, -72, -103);
  poly(ctx, "#2a3835", -29, -134, -53, -114, -52, -78, -34, -41, 20, -44, 21, -103);
  poly(ctx, "#191f22", 23, -108, 48, -121, 71, -106, 62, -58, 45, -41, 22, -44);
  line(ctx, "#49514a", 2, -33, -130, -23, -138, 13, -138, 38, -124, 54, -120);
  knightBelts(ctx, referencePalette);

  // A warm rim marks armor facing the hearth, with dark facets across the back.
  poly(ctx, "#211b18", -49, -127, -84, -118, -102, -100, -105, -76, -87, -55, -72, -45, -45, -68, -38, -105);
  poly(ctx, "#574432", -50, -125, -84, -116, -101, -99, -99, -80, -84, -69, -61, -77, -50, -95);
  poly(ctx, "#382a22", -80, -117, -97, -102, -97, -86, -85, -75, -74, -80);
  line(ctx, "#c29964", 2.2, -101, -100, -84, -116, -53, -124);
  for (let ridge = 0; ridge < 4; ridge += 1) {
    line(ctx, "#8a6c4a", 1.8, -93 + ridge * 10, -108 - ridge * 4, -93 + ridge * 10, -93, -82 + ridge * 6, -76);
  }
  poly(ctx, "#483b32", -94, -75, -108, -55, -105, -38, -90, -30, -77, -43, -72, -57);
  poly(ctx, "#342b26", 65, -111, 87, -95, 96, -68, 87, -54, 72, -65, 51, -84);
  line(ctx, "#705b47", 2, 67, -108, 85, -94, 93, -72, 81, -63);
  poly(ctx, "#43352b", 88, -62, 99, -53, 117, -42, 118, -34, 107, -29, 81, -43);
  line(ctx, "#714f32", 2, 99, -51, 116, -42, 117, -38, 108, -36);
  const origin = inhale && ctx.getTransform();
  ctx.restore();

  // Lift the existing dots after sampling so small breaths don't switch grid cells.
  // Track the camera during the ascent and taper to zero at the belt.
  if (!inhale) return;
  const center = origin.e * W / ctx.canvas.width;
  const seat = origin.f * H / ctx.canvas.height;
  return (px, py) => {
    const height = (seat - py) / scale;
    if (height <= 48 || height > 192) return 0;
    const side = (px - center) / scale;
    const halfHelmet = 36 - 25 * clamp((height - 167) / 23);
    const left = halfHelmet + 65 * clamp((137 - height) / 34);
    const right = halfHelmet + 59 * clamp((132 - height) / 40);
    if (side < -left || side > right) return 0;
    return inhale * 3.7 * smooth(clamp((height - 48) / 77));
  };
}

// Fixed pose throughout T01. The brighter edges face the candles on the right.
// Spaces are dark fabric or armour. Periods leave the scenery visible.
const knightRows = [
  [0, "66"],
  [-1, "66 65"],
  [-2, "653 566"],
  [-3, "6542 566"],
  [-3, "6542 31"],
  [-3, "5522 356"],
  [-2.5, "53 2 455"],
  [-2, "11  12"],
  [-5, "65 32  344 65"],
  [-6, "553 23334 55665"],
  [-7, "654 1222  355665"],
  [-7.5, "442     5  455666"],
  [-7.5, "323 445456 234565"],
  [-7.5, "32  445456   11"],
  [-7.5, "32  344455 2 3144"],
  [-7.5, "32  334445 2 3135"],
  [-7.5, "32  233344 1 21 5"],
  [-7.5, "32           35345"],
  [-8, "32  555546 2222 235"],
  [-8.5, "32        1  33  23"],
  [-8.5, "32  55555   34  14"],
  [-8.5, "32  44445 2234  34.6"],
  [-8.5, "32  3444 33334  2.55"],
  [-9, "32  3444 34444  2..45"],
  [-9.3, "332    1    12......66"],
  [-8.9, "332         33......65"],
  [-9.2, "33   1  1  234.......66"],
  [-9.5, "32   1  2  1 33.......66"],
  [-9.8, "32   2 2    1 33.......65"],
  [-10.1, "32   2      1 33........66"],
  [-10.4, "333..34555...3344........65"],
  [-10.7, "33....33 3....2133........66"],
  [-5.2, "323.....2133..........6"],
  [-5, "332......233"],
  [-5, "331......123"],
  [-6, "5333......23556"],
];

// The hood faces left. Each line starts at a horizontal offset from that
// axis, in dot pitches. Spaces keep the fabric black between the lit folds.
const guardianRows = [
  [-0.5, "65"],
  [-1.5, "66433"],
  [-2.5, "665433"],
  [-3, "6   333"],
  [-3, "6 454 33"],
  [-3, "6 5665 3"],
  [-3.5, "6  66  34"],
  [-3.6, "6      3 4"],
  [-3.9, "65     4  4"],
  [-4.6, "655 34 4  4"],
  [-4.8, "66 4   3 2 4"],
  [-5.5, "6 3334333  23"],
  [-4.6, "6  3332  3 3"],
  [-4.7, "6  432   2 3"],
  [-4.7, "6  32   3  3"],
  // Sleeves taper into two bright hands, with a dark gap below the cuffs.
  [-4.8, "654    54  3"],
  [-4.6, "556    6323"],
  [-3.8, "5566 66 43"],
  [-3.8, "5 66 66 33"],
  [-3.3, "5  66   3"],
  [-4, "4  3     3"],
  // Light from the left catches the outer seam and the fan at the hem.
  [-4.2, "5 3      3"],
  [-4.3, "52 432   3"],
  [-4.5, "53 433   3"],
  [-4.7, "62 433 2  3"],
  [-4.7, "62 533 2  3"],
  [-4.7, "63 433 2  3"],
  [-4.8, "6 3433  2 3"],
  [-5.2, "5544333 2   3"],
  [-5.5, "5344333  2  3"],
  [-5.8, "5344433  2   3"],
  [-6, "6 44433  2   3"],
  [-6.4, "6  433321  2  3"],
  [-6.9, "5 43333 2  1    3"],
  [-7.8, "66664333 33   33333"],
  [-6.8, "5 666655544444433"],
];
const figureLight = ["", "#585858", "#919191", "#aaa", "#ccc", "#eee", "#fff"];
const figureRadii = [0, 1.15, 1.39, 1.53, 1.61, 1.73, 1.92];

function dotFigure(rows, pitch, materialAt) {
  function shadow(ctx, x, y) {
    for (const [row, [offset, cells]] of rows.entries()) {
      for (const span of cells.matchAll(/[^.]+/g)) {
        rect(ctx, "#000", x + (offset + span.index - 1) * pitch,
          y + (row - rows.length) * pitch, span[0].length * pitch, pitch + 1);
      }
    }
  }

  // Sampling the dots through the room grid would merge details as the
  // knight moves. Draw them at canvas resolution after the shadow pass.
  function dots(ctx, x, y, visibility, inhale, colored) {
    ctx.save();
    for (const [row, [offset, cells]] of rows.entries()) {
      const lift = inhale * smooth(clamp((20 - row) / 11));
      const expansion = lift * smooth(clamp((row - 5) / 5));
      const cy = y + (row - rows.length + .5) * pitch - lift * 2.6;
      ctx.globalAlpha = visibility(cy);
      for (let i = 0; i < cells.length; i += 1) {
        const light = Number(cells[i]);
        if (!light) continue;
        const cx = x + (offset + i - .5) * pitch * (1 + expansion * .025);
        const tones = colored ? materialAt(row, offset + i - .5) : figureLight;
        ctx.fillStyle = tones[light];
        ctx.beginPath();
        ctx.arc(cx, cy, figureRadii[light], 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  return { shadow, dots };
}

// Las coordenadas pertenecen a la pose, antes de respirar o deslizarse.
const plate = ["", "#475574", "#576f9a", "#7093bf", "#94b6da", "#bed9ed", "#edf5ff"];
const brass = ["", "#76522d", "#a16d39", "#c1894c", "#d9a865", "#f0c27e", "#ffe7ad"];
const hide = ["", "#663d2e", "#945133", "#ae6a45", "#ca8250", "#ea9e62", "#ffd497"];
const skin = ["", "#914d47", "#b56355", "#c97f68", "#e29c7b", "#f8b799", "#ffdac0"];
const robe = ["", "#532d4a", "#803957", "#a94e71", "#c6667c", "#e88893", "#ffc2aa"];

export const standingKnight = dotFigure(knightRows, 4.5, (row, x) => {
  if (row < 7) return brass;                         // Casco
  if (row > 20 && x > 8) return plate;               // Espada
  if (x < -5 || row === 18 || row > 33) return hide;
  if (row === 7 || row === 20 || (row < 13 && x > 4)) return brass;
  return plate;
});

export const guardian = dotFigure(guardianRows, 4.7, (row, x) => {
  if (row === 4 && Math.abs(x) < 2) return plate;    // Venda
  if ((row === 5 || row === 6) && Math.abs(x) < 2) return skin;
  if (row >= 17 && row <= 19 && Math.abs(x) < 3) return skin;
  if (row === 11 || row === 35) return brass;
  return robe;
});

const shrineSprites = new WeakMap();
const figureOrigin = { x: 68, y: 180 };

export function drawShrineFigure(ctx, figure, x, y) {
  const document = ctx.canvas.ownerDocument;
  if (!shrineSprites.has(document)) shrineSprites.set(document, new Map());
  const sprites = shrineSprites.get(document);
  if (!sprites.has(figure)) {
    const body = document.createElement("canvas");
    body.width = 148;
    body.height = 195;
    figure(body.getContext("2d"), figureOrigin.x, figureOrigin.y);
    const sprite = body.cloneNode();
    const ink = sprite.getContext("2d");
    // Dilate the painted silhouette a few pixels. The two bands leave the
    // curtains, sword and legs readable without an oval cast across the room.
    for (const [radius, opacity] of [[8, .45], [4, 1]]) {
      const mask = body.cloneNode();
      const shadow = mask.getContext("2d");
      for (let i = 0; i < 8; i += 1) {
        const angle = i * Math.PI / 4;
        shadow.drawImage(body, Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      shadow.globalCompositeOperation = "source-in";
      shadow.fillRect(0, 0, mask.width, mask.height);
      ink.globalAlpha = opacity;
      ink.drawImage(mask, 0, 0);
    }
    ink.globalAlpha = 1;
    ink.drawImage(body, 0, 0);
    sprites.set(figure, sprite);
  }
  ctx.drawImage(sprites.get(figure), x - figureOrigin.x, y - figureOrigin.y);
}
