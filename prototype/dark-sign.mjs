import { clamp, random, TAU } from "./motion-primitives.mjs";

// Trama fija de brasas. La marca no necesita un reloj durante la pausa.
export function drawDarkSign(canvas) {
  const ctx = canvas.getContext("2d");
  const size = 37;
  ctx.save();
  ctx.scale(canvas.width / size, canvas.height / size);
  ctx.translate(size / 2, size / 2 + 1);
  const colors = ["#9f2d13", "#df4212", "#fc741d", "#ffae3f", "#ffe4a0"];
  for (let y = -19; y <= 17; y++) {
    for (let x = -18; x <= 18; x++) {
      const angle = Math.atan2(y, x);
      const grain = random(y * size + x);
      const rim = 11.6 + .35 * Math.sin(5 * angle) + .25 * Math.sin(9 * angle);
      const distance = Math.hypot(x, y) - rim;
      const flame = Math.max(0, Math.sin(7 * angle) + .6 * Math.cos(13 * angle));
      const spread = 2.2 + flame * (1.7 - Math.sin(angle));
      const heat = clamp(1 - Math.abs(distance) / (distance < 0 ? 1.6 : spread) + .6 * (grain - .5));
      if (distance > 0 && !heat) continue;

      ctx.fillStyle = heat ? colors[Math.floor(heat * (colors.length - 1))] : "#060505";
      ctx.beginPath();
      ctx.arc(x, y, heat ? .22 + .3 * Math.sqrt(heat) : .59, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
