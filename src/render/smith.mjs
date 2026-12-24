import { TAU } from "./motion-primitives.mjs";
import * as points from "./smith-points.mjs";

// All joints and outlines use the coordinates of the raised pose. The grip
// includes the fingers, shaft and head, so the handle never slips in the hand.
const shoulder = [155, 174];
const elbow = [77, 163];
const wrist = [106, 90];
const brace = [260, 215];
const contact = [175, 366];
const face = [178, 80];

function rotate(point, pivot, centre, angle, projection = 1) {
  const x = point[0] - pivot[0], y = point[1] - pivot[1];
  const c = Math.cos(angle), s = Math.sin(angle);
  return [centre[0] + (x * c - y * s) * projection, centre[1] + x * s + y * c];
}

const angleOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Solve the down pose once, keeping both bones at their original lengths.
// The smith leans from the supported shoulder. The hammer finishes square
// to the work and meets the same point used for the burst of sparks.
function impactAngles() {
  const lean = -.29, tool = .41;
  const start = rotate(shoulder, brace, brace, lean);
  const end = rotate(wrist, face, contact, tool);
  const upper = distance(shoulder, elbow), lower = distance(elbow, wrist);
  const reach = distance(start, end);
  const bend = Math.acos((upper ** 2 + reach ** 2 - lower ** 2) / (2 * upper * reach));
  const arm = angleOf(start, end) + bend - angleOf(shoulder, elbow) - TAU;
  const joint = rotate(elbow, shoulder, start, arm);
  return { lean, arm, forearm: angleOf(joint, end) - angleOf(elbow, wrist), tool };
}
const down = impactAngles();

// Black silhouettes occlude the architecture and separate the moving pieces.
// No source bitmap is loaded or scaled at runtime.
const masks = {
  legs: "M118 383 L77 395 48 447 52 493 16 531 82 531 101 465 107 423 135 410Z M266 380 L314 382 341 451 331 481 359 530 299 530 270 431Z",
  waist: "M142 259 Q186 280 245 252 L275 318 303 373 110 373 145 320Z",
  chest: "M122 211 L136 160 Q159 122 209 117 L249 130 285 169 270 179 289 204 251 222 243 267 Q205 295 149 269Z",
  support: "M244 206 Q269 188 284 213 L300 289 255 355 254 378 214 379 214 353 246 322 260 283Z",
  arm: "M72 153 Q109 148 127 158 L141 162 141 182 121 201 95 197 66 171Z",
  forearm: "M60 171 L62 141 95 96 115 96 101 155 85 160 84 176Z",
  grip: "M50 92 L90 74 101 63 121 58 124 64 154 52 140 34 168 21 194 76 168 89 158 67 132 78 120 100 93 98 92 90 55 108Z",
  anvil: "M41 371 H214 V378 H256 V371 H310 L307 390 229 427 Q205 455 253 511 L256 544 219 544 Q182 470 132 544 L98 544 101 508 Q147 463 121 423 L51 389Z",
};

function stipple(dots, size, angle = 0, projection = 1) {
  const path = new Path2D();
  for (let i = 0; i < dots.length; i += 3) {
    const x = dots[i], y = dots[i + 1], r = dots[i + 2] * size;
    // Keep individual grains round when the arm swings towards the viewer.
    if (projection === 1) {
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    } else {
      const rx = r / Math.sqrt(projection);
      path.moveTo(x + rx * Math.cos(angle), y - rx * Math.sin(angle));
      path.ellipse(x, y, rx, r * Math.sqrt(projection), -angle, 0, TAU);
    }
  }
  return path;
}

// Coordenadas locales de cada articulación. La piel, las manoplas y el
// martillo conservan sus propios reflejos al inclinarse el herrero.
function forgeTones(ctx) {
  function shade(x, y, endX, endY, stops) {
    const gradient = ctx.createLinearGradient(x, y, endX, endY);
    for (const [stop, hex] of stops) gradient.addColorStop(stop, hex);
    return gradient;
  }
  return {
    chest: shade(150, 182, 267, 234, [[0, "#ffe4bc"], [.28, "#d88969"], [.68, "#b56652"], [1, "#f3af93"]]),
    hair: shade(143, 206, 243, 128, [[0, "#ebb992"], [.38, "#fff5db"], [.72, "#e1ded4"], [1, "#b1aaa1"]]),
    beard: shade(146, 205, 217, 242, [[0, "#ffdeaa"], [.46, "#e5e3d8"], [.78, "#bcb6af"], [1, "#e8d3bf"]]),
    arm: shade(77, 165, 139, 188, [[0, "#e7946a"], [.48, "#ffba8d"], [1, "#b96655"]]),
    forearm: shade(106, 98, 63, 168, [[0, "#8d5041"], [.38, "#c07a5f"], [.70, "#ecac85"], [1, "#ffcd96"]]),
    support: shade(266, 203, 260, 374, [
      [0, "#ffcfaf"], [.25, "#d28768"], [.50, "#ecaa85"], [.62, "#995346"], [.83, "#cd8666"], [1, "#ffce95"],
    ]),
    grip: shade(56, 96, 163, 54, [[0, "#eb9551"], [.65, "#b56839"], [1, "#e9ab6a"]]),
    glove: shade(91, 62, 126, 91, [[0, "#daac7b"], [.55, "#75412c"], [1, "#af7348"]]),
    hammer: shade(148, 42, 181, 73, [[0, "#c8c8c6"], [.32, "#767676"], [.74, "#f5f5f2"], [1, "#ffcf90"]]),
    waist: shade(186, 270, 195, 366, [[0, "#f5b088"], [.36, "#c47954"], [.47, "#81525a"], [.68, "#cc8b56"], [1, "#f0ac62"]]),
    legs: shade(186, 388, 191, 528, [[0, "#efb877"], [.43, "#bc886c"], [.54, "#725042"], [1, "#ad8868"]]),
    anvil: shade(183, 368, 183, 539, [
      [0, "#ffb54f"], [.08, "#ffd896"], [.18, "#c4c4c1"], [.42, "#808080"], [.75, "#dededb"], [1, "#ab7e68"],
    ]),
    work: shade(115, 370, 211, 370, [[0, "#ff531b"], [.55, "#fff4b1"], [1, "#ff7020"]]),
  };
}

function materialAt(name, x, y) {
  if (name === "grip") {
    if (x >= 143 && y < 28 + (x - 142) * 2.8) return "hammer";
    if (x >= 92 && x <= 125 && y >= 59) return "glove";
  }
  if (name === "chest") {
    if (y < 151 || (x > 212 && y < 204) || (x < 158 && y < 191)) return "hair";
    if (y >= 188 && Math.abs(x - 189) < 54 - (y - 188) * .32) return "beard";
  }
  return name;
}

function makePaths(size, tones) {
  const parts = {};
  for (const [name, dots] of Object.entries(points)) {
    const groups = new Map();
    for (let i = 0; i < dots.length; i += 3) {
      const tone = tones?.[materialAt(name, dots[i], dots[i + 1])];
      if (!groups.has(tone)) groups.set(tone, []);
      groups.get(tone).push(dots[i], dots[i + 1], dots[i + 2]);
    }
    const grains = Array.from(groups, ([tone, points]) => ({ tone, points, path: stipple(points, size) }));
    parts[name] = { grains, size, mask: masks[name] && new Path2D(masks[name]) };
  }
  return parts;
}

function draw(ctx, part, colour = "#f7f7f7", angle = 0, projection = 1) {
  if (part.mask) {
    ctx.fillStyle = "#000";
    ctx.fill(part.mask);
  }
  for (const { tone, points, path } of part.grains) {
    ctx.fillStyle = tone ?? colour;
    ctx.fill(projection === 1 ? path : stipple(points, part.size, angle, projection));
  }
}

function joint(ctx, part, pivot, centre, angle, projection = 1, clearance = 0) {
  ctx.save();
  ctx.translate(...centre);
  ctx.scale(projection, 1);
  ctx.rotate(angle);
  ctx.translate(-pivot[0], -pivot[1]);
  // The head of the hammer crosses the silver hair halfway through the
  // swing. Clear the dots behind its rim only while it is in front.
  if (clearance > .1) {
    ctx.strokeStyle = "#000";
    ctx.lineJoin = "round";
    ctx.lineWidth = clearance / projection;
    ctx.stroke(part.mask);
  }
  draw(ctx, part, "#fff", angle, projection);
  ctx.restore();
}

function figure(ctx, parts, t) {
  const lean = down.lean * t;
  const arm = down.arm * t;
  const forearm = down.forearm * t;
  const swing = Math.sin(Math.PI * t);
  const tool = down.tool * t - .32 * swing;
  const depth = Math.cos(1.09 * swing);
  const s = rotate(shoulder, brace, brace, lean);
  const e = rotate(elbow, shoulder, s, arm);
  const w = rotate(wrist, elbow, e, forearm, depth);

  draw(ctx, parts.legs);
  draw(ctx, parts.waist);
  joint(ctx, parts.chest, brace, brace, lean);
  draw(ctx, parts.support);
  joint(ctx, parts.arm, shoulder, s, arm);
  joint(ctx, parts.forearm, elbow, e, forearm, depth);
  joint(ctx, parts.grip, wrist, w, tool, Math.cos(.88 * swing), 13 * swing ** 2);
}

const paths = new Map();

export function smith(ctx, lift, { opacity, introImpact, radius, displayWidth, colored }, strike) {
  const size = displayWidth < 570 ? 1.16 : 1.04;
  const key = `${size}-${colored ? "forge" : "grey"}`;
  if (!paths.has(key)) paths.set(key, makePaths(size, colored ? forgeTones(ctx) : null));
  const parts = paths.get(key);
  ctx.save();
  if (radius !== undefined) {
    ctx.beginPath();
    ctx.arc(strike.x, strike.y, radius, 0, TAU);
    ctx.clip();
  }
  ctx.translate(strike.x, strike.y);
  ctx.scale(.8, .8);
  ctx.translate(-contact[0], -contact[1]);
  ctx.globalAlpha = opacity;
  if (introImpact !== 1) figure(ctx, parts, 1 - lift);
  draw(ctx, parts.anvil);
  draw(ctx, parts.work, "#ffc677");
  ctx.restore();
}
