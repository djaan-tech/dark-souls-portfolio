import { W, H, arch, column, line, poly, random, rect, softLight, steps } from "./motion-primitives.mjs";

function bookcase(ctx, bay, side) {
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
      const ink = shades[Math.floor(random(seed + .5) * shades.length)];
      poly(ctx, ink, left, shelf, left + lean, top, left + lean + 8, top, left + 8, shelf);
      if (height > 28) rect(ctx, "#aaa", left + lean, top + 5, 8, 3);
    }
    rect(ctx, "#353535", x, shelf, 163, 8);
    rect(ctx, "#888", x, shelf, 163, 3);
  }
  // Recessed braces under the last shelf leave the fire in silhouette.
  const base = y + 78 + 3 * (72 + bay * 7);
  line(ctx, "#292929", 8, x + 8, base, x + 82, 458, x + 155, base);
  rect(ctx, "#606060", x, y, 163, 8);
  column(ctx, x, y, 462, 26, "#999", "#242424");
  rect(ctx, "#505050", x - 17, 460, 34, 8);
}

function paving(ctx) {
  rect(ctx, "#080808", 0, 470, W, H - 470);
  for (let i = -10; i <= 10; i++) {
    line(ctx, "#474747", 3, 640 + i * 65, 470, 640 + i * 164, H);
  }
  for (const y of [470, 483, 501, 527, 563, 611, 675]) {
    line(ctx, "#5c5c5c", 3, 0, y, W, y);
  }
  softLight(ctx, 640, 553, 225, 58, "#383838", .72);
  for (const [x, y, w, h] of [
    [112, 476, 122, 18], [125, 468, 88, 14], [326, 489, 72, 18],
    [1012, 560, 159, 24], [1004, 542, 114, 22], [1026, 524, 98, 21],
  ]) {
    poly(ctx, "#101010", x, y, x + w, y + 5, x + w - 18, y + h + 4, x - 5, y + h);
    line(ctx, "#666", 4, x + w, y + 5, x, y, x - 5, y + h, x + w - 18, y + h + 4);
    line(ctx, "#383838", 4, x + 4, y + 8, x + w - 12, y + 13);
  }
}

export function shelves(ctx) {
  rect(ctx, "#030303", 0, 0, W, H);
  arch(ctx, 640, 274, 320, 262, 464, "#080808", "#303030", "#aaa");
  arch(ctx, 640, 274, 298, 246, 464, "#080808", "#141414", "#888");
  arch(ctx, 640, 294, 224, 172, 470, "#030303", "#343434", "#bbb");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(W / 2, 0);
    ctx.scale(side, 1);
    for (let bay = 0; bay < 3; bay++) bookcase(ctx, bay, side);
    ctx.restore();
  }
  steps(ctx, 640, 394, 158, 8, 10, "#101010", "#757575");
  softLight(ctx, 614, 437, 85, 140, "#000", .91);
  paving(ctx);
}
