import { expect, test } from "vitest";
import { mobileFrames } from "../../src/engine/mobile";

test("El reposo se limita a 30 fps sin frenar gestos ni transiciones", () => {
  for (const hz of [60, 90, 120]) {
    const frames = mobileFrames();
    let idle = 0;
    for (let i = 0; i < hz; i++)
      if (frames.ready((i * 1000) / hz, false)) idle++;
    expect(idle).toBe(30);
    for (let i = 0; i < hz; i++)
      expect(frames.ready(1000 + (i * 1000) / hz, true)).toBe(true);
  }
});

test("Las partículas se adaptan gradualmente al coste sostenido", () => {
  const frames = mobileFrames();
  frames.record(120);
  expect(frames.density).toBe(0.75);
  for (let i = 0; i < 120; i++) frames.record(24);
  expect(frames.density).toBe(0.5);
  for (let i = 0; i < 150; i++) frames.record(6);
  expect(frames.density).toBe(0.75);
});
