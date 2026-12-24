import { TAU, clamp, line, mix, poly, random, rect, softLight } from "./motion-primitives.mjs";

// Values are sampled by the same dot grid as the masonry. Keep unlit metal
// below its threshold and reserve the brightest rims for the smith.
const dark = "#090909";

function outline(ctx, shape, colour, width, fill) {
  const path = new Path2D(shape);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

function greatsword(ctx, colored) {
  ctx.save();
  softLight(ctx, 219, 217, 134, 244, "#000", .9);
  // The wall bracket sits behind the vertical silhouette.
  ctx.translate(219, 423);
  line(ctx, "#484848", 6, -48, -262, 48, -262);
  for (const x of [-45, 45]) rect(ctx, "#656565", x - 4, -269, 8, 15);
  ctx.rotate(-Math.PI / 2);
  // The wide dark inset and the two bevels follow the supplied silhouette.
  outline(ctx, "M0 0 L40 -32 H276 V32 H40 Z", "#0b0b0b", 13, "#202020");
  const steel = ctx.createLinearGradient(36, 0, 266, 0);
  for (const [stop, tone] of [[0, "#363636"], [.23, "#252525"], [.48, "#494949"], [.66, "#222"], [1, "#414141"]]) {
    steel.addColorStop(stop, tone);
  }
  poly(ctx, steel, 0, 0, 40, -32, 276, -32, 276, -21, 44, -21, 18, 0);
  poly(ctx, "#2c2c2c", 0, 0, 40, 32, 276, 32, 276, 21, 44, 21, 18, 0);
  line(ctx, "#686868", 4, 276, -32, 40, -32, 0, 0, 40, 32, 276, 32);
  line(ctx, "#414141", 4, 244, -21, 44, -21, 18, 0, 44, 21, 246, 21);
  for (const [x, length] of [[61, 8], [112, 12], [143, 26], [157, 17], [203, 7], [241, 19]]) {
    line(ctx, "#383838", 3, x, -18, x - .8 * length, length - 18);
  }
  line(ctx, "#313131", 3, 43, 13, 229, 13, 243, 4);
  line(ctx, "#888", 5, 147, -31, 189, -31);
  // Crescent collar, hanging ring and wrapped grip.
  outline(ctx, "M276 -27 C240 -29 240 29 276 27 Z", colored ? "#997123" : "#666", 4, "#2c2c2c");
  outline(ctx, "M270 -32 C233 -32 233 32 270 32", colored ? "#82581b" : "#525252", 3);
  line(ctx, dark, 14, 262, 0, 280, 0);
  line(ctx, "#757575", 3, 279, -6, 262, -6, 262, 6, 279, 6);
  rect(ctx, dark, 280, -7, 68, 14);
  for (let x = 284; x < 348; x += 10) line(ctx, colored ? "#823b2c" : "#494949", 4, x, -6, x + 5, 6);
  line(ctx, colored ? "#9c5641" : "#6b6b6b", 4, 280, -8, 345, -8);
  line(ctx, colored ? "#723127" : "#464646", 4, 280, 8, 345, 8);
  outline(ctx, "M346 -7 L365 -12 372 -7 V8 L365 12 346 7 Z", colored ? "#93661e" : "#646464", 4, "#252525");
  ctx.restore();
}

export function wallCrest(ctx, displayWidth, colored) {
  // Fit the space between the arch and the inventory as the viewer narrows.
  const room = clamp((displayWidth - 535) / 490);
  const scale = mix(.68, 1, room);
  ctx.save();
  ctx.translate(mix(913, 1040, room), mix(77, 110, room));
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  softLight(ctx, 0, 0, 119, 147, "#000");
  // Keep the outside edges legible on the coarser mobile grid.
  const rim = 4 / scale;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(.58 * side);
    outline(ctx, "M-9 -55 H9 L7 79 0 107 -7 79 Z", "#626262", rim, dark);
    line(ctx, "#3e3e3e", 4, 0, -49, 0, 89);
    line(ctx, colored ? "#8b4134" : "#585858", 2 * rim, 0, -66, 0, -101);
    line(ctx, colored ? "#996c24" : "#686868", 1.5 * rim, -23, -75, -12, -67, 12, -67, 23, -75);
    line(ctx, "#6a6a6a", 3 * rim, 0, -100, 0, -108);
    ctx.restore();
  }
  outline(ctx, "M0 -64 Q23 -48 54 -51 Q55 29 0 73 Q-55 29 -54 -51 Q-23 -48 0 -64 Z",
    colored ? "#a77a31" : "#727272", rim, colored ? "#4b1529" : dark);
  outline(ctx, "M0 -53 Q23 -40 44 -42 Q43 22 0 60 Q-43 22 -44 -42 Q-23 -40 0 -53 Z", colored ? "#902740" : "#3b3b3b", 4);
  for (const side of [-1, 1]) {
    for (const [x, y] of [[33, -29], [29, 1], [16, 29]]) {
      rect(ctx, colored ? "#be8d31" : "#747474", side * x - 3, y - 3, 6, 6);
    }
  }
  // A silver star with a pierced centre.
  poly(ctx, "#535353", 0, -43, 8, -11, 31, -5, 8, 2, 0, 43, -8, 2, -31, -5, -8, -11);
  poly(ctx, dark, 0, -13, 6, -5, 0, 5, -6, -5);
  ctx.restore();
}

function axe(ctx, colored) {
  ctx.save();
  ctx.translate(144, 535);
  ctx.rotate(.22);
  line(ctx, dark, 19, 0, -131, 0, 43);
  line(ctx, colored ? "#844522" : "#505050", 9, 0, -131, 0, 43);
  line(ctx, "#777", 6, -9, -132, 9, -132);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    outline(ctx, "M6 -9 Q39 -5 34 -35 Q67 0 33 36 Q36 9 6 10 Z", "#4d4d4d", 4, "#242424");
    outline(ctx, "M36 -28 Q51 1 35 29", "#777", 6);
    line(ctx, "#474747", 4, 11, -4, 31, -8);
    ctx.restore();
  }
  ctx.restore();
}

function barrel(ctx, colored) {
  ctx.save();
  ctx.translate(1125, 535);
  outline(ctx, "M-45 0 Q-58 52 -44 102 Q0 120 44 102 Q58 52 45 0 Z", colored ? "#874525" : "#545454", 4, dark);
  for (let i = -3; i <= 3; i++) {
    const x = i * 12;
    const y = 9 - .65 * i * i;
    const stave = colored ? (i < 1 ? "#954d28" : "#68301b") : (i < 1 ? "#4c4c4c" : "#393939");
    line(ctx, stave, 4, x, y, x * 1.17, y + 51, x, y + 99);
  }
  for (const y of [16, 77, 95]) {
    const w = y === 95 ? 45 : 49;
    outline(ctx, `M${-w} ${y} Q0 ${y + 19} ${w} ${y}`, dark, 12);
    outline(ctx, `M${-w} ${y} Q0 ${y + 19} ${w} ${y}`, "#626262", 5);
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 45, 10, 0, 0, TAU);
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.strokeStyle = "#717171";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

function buckler(ctx, colored) {
  ctx.save();
  ctx.translate(1000, 535);
  ctx.transform(.92, .13, 0, 1, 0, 0);
  for (const [radius, colour] of [[55, "#646464"], [42, colored ? "#752c2e" : "#424242"], [16, colored ? "#a07428" : "#606060"]]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    ctx.rotate(TAU / 16);
    rect(ctx, colored ? "#ab772d" : "#6a6a6a", -3, -51, 6, 5);
    if (i % 2 === 0) line(ctx, "#464646", 4, 0, -19, 0, -35, 9, -23);
  }
  outline(ctx, "M-9 0 Q-8 -10 3 -8", "#747474", 4);
  ctx.restore();
}

function ingot(ctx, x, y, w, copper) {
  poly(ctx, dark, x, y, x + 8, y - 17, x + w - 6, y - 17, x + w, y);
  line(ctx, copper ? "#a55b39" : "#676767", 4, x, y, x + 8, y - 17, x + w - 6, y - 17, x + w, y, x, y);
  line(ctx, "#464646", 4, x + 5, y - 11, x + w - 18, y - 11, x + w - 14, y);
}

function stoneChips(ctx) {
  // Broken highlights across the lip of the paving beneath the anvil.
  for (const [x, y, length] of [
    [91, 578, 137], [260, 591, 135], [383, 573, 143], [493, 592, 231],
    [703, 584, 175], [886, 590, 161], [1065, 647, 155],
  ]) {
    for (let i = 0; i < length; i += 9) {
      const seed = i * 19 + x;
      if (random(seed) < .32) continue;
      const h = random(seed + .8) * 11;
      rect(ctx, h > 8 ? "#555" : "#383838", x + i, y + h, 5 + random(seed + .3) * 7, 4);
    }
  }
  for (const x of [357, 380, 418, 461, 492]) {
    rect(ctx, "#94512f", x, 528 + random(x) * 11, 6, 4);
  }
}

export function forgeDecor(ctx, colored) {
  ctx.save();
  ctx.lineJoin = "round";
  greatsword(ctx, colored);
  softLight(ctx, 210, 582, 221, 37, "#000");
  softLight(ctx, 1000, 586, 114, 35, "#000");
  stoneChips(ctx);
  axe(ctx, colored);
  ingot(ctx, 208, 576, 97);
  ingot(ctx, 311, 578, 90);
  ingot(ctx, 244, 555, 105, colored);
  // Heavy tongs and a mallet lean against the right pier.
  line(ctx, "#535353", 7, 812, 571, 855, 468, 851, 434, 865, 425);
  line(ctx, "#777", 6, 840, 575, 855, 468, 877, 441, 871, 428);
  line(ctx, "#8b8b8b", 12, 855, 465, 855, 473);
  line(ctx, colored ? "#884424" : "#545454", 9, 863, 582, 900, 482);
  line(ctx, "#686868", 19, 880, 476, 918, 491);
  buckler(ctx, colored);
  barrel(ctx, colored);
  ctx.restore();
}
