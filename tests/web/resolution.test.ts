import { expect, test } from "vitest";
import { rasterSize } from "../../src/render/resolution.mjs";

test("conserva el tamaño de referencia en escritorio y limita la densidad móvil", () => {
  expect(rasterSize(1158, 652, 1)).toEqual({ width: 1158, height: 652 });
  expect(rasterSize(390, 219.375, 3)).toEqual({ width: 780, height: 439 });
  expect(rasterSize(1920, 1080, 2)).toEqual({ width: 1280, height: 720 });
});

test("el mapa y el lector preservan la proporción tras el giro", () => {
  for (const [w, h] of [
    [390, 844],
    [844, 390],
    [412, 915],
    [768, 1024],
  ]) {
    const { width, height } = rasterSize(w, h, 3);
    expect(width * height).toBeLessThan(924000);
    expect(Math.abs(width / height - w / h)).toBeLessThan(0.005);
  }
});
