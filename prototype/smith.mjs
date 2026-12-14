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

function makePaths(size) {
  const parts = {};
  for (const [name, dots] of Object.entries(points)) {
    parts[name] = { path: stipple(dots, size), dots, size, mask: masks[name] && new Path2D(masks[name]) };
  }
  return parts;
}

function draw(ctx, part, colour = "#f7f7f7", path = part.path) {
  if (part.mask) {
    ctx.fillStyle = "#000";
    ctx.fill(part.mask);
  }
  ctx.fillStyle = colour;
  ctx.fill(path);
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
  const path = projection === 1 ? part.path : stipple(part.dots, part.size, angle, projection);
  draw(ctx, part, "#fff", path);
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

export function smith(ctx, lift, { opacity, introImpact, radius, displayWidth }, strike) {
  const size = displayWidth < 570 ? 1.16 : 1.04;
  if (!paths.has(size)) paths.set(size, makePaths(size));
  const parts = paths.get(size);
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
