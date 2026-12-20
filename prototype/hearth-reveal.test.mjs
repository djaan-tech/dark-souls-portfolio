import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { clips, scenes } from "./clock.mjs";
import { createHearthReveal } from "./hearth-reveal.mjs";
import { hearthDotColor, pixelGrid } from "./ascii-dots.mjs";
import { visibleScene } from "./motion.mjs";

const { hearthReveal, transitions } = JSON.parse(readFileSync(new URL("../config/timeline.json", import.meta.url), "utf8"));
const home = { mode: "route", scene: { id: "hoguera" }, elapsed: 0 };

test("la trama pública mantiene un paso entero y centrado a distintas escalas", () => {
  for (const [w, h, desired] of [[1158, 651, 224], [1448, 814, 224], [1920, 1080, 256], [780, 439, 112]]) {
    const { pitch, columns, rows, x, y } = pixelGrid(w, h, desired);
    assert.ok(Number.isInteger(pitch) && pitch > 0);
    for (const [start, count, size] of [[x, columns, w], [y, rows, h]]) {
      assert.equal(start % 1, .5);
      assert.ok(Math.abs(start * 2 + (count - 1) * pitch - size) <= 1);
      assert.ok(Math.abs(size - pitch * count) <= pitch / 2);
    }
  }
});

test("la subcapa refuerza el color de frame1 sin cambiar el matiz ni la luz del punto", () => {
  const rgb = (level, ...sample) => hearthDotColor(level, ...sample).match(/\d+/g).map(Number);
  // Piedra izquierda, grafito derecho, tela, cuero y suelo.
  for (const sample of [[51, 43, 34], [31, 31, 32], [42, 56, 53], [64, 41, 31], [37, 34, 32]]) {
    const [r, g, b] = rgb(2, ...sample);
    const gain = (r - b) / (sample[0] - sample[2]);
    assert.ok(gain > 1 && gain <= 3);
    assert.ok(Math.abs(r - g - gain * (sample[0] - sample[1])) <= 1);
    assert.ok(Math.abs(.3 * r + .59 * g + .11 * b - 129.16) <= .51);
  }
  const [r, g, b] = rgb(9, 230, 146, 77);
  assert.ok(r > g && g > b && r - b > 60 && r - b < 170);
});

test("la Hoguera cambia de paleta bajo el negro al volver por la Marca o viajar", () => {
  for (const id of ["T04", "T05", "T06", "reverse"]) {
    const [from, to] = id === "reverse" ? ["santuario", "hoguera"] : clips[id];
    const scene = { id: from }, transition = { id, to: { id: to } };
    const at = seconds => visibleScene({ scene, transition, elapsed: seconds * 1000 }, transitions);
    const { fadeOut, fadeIn } = transitions[id];
    assert.equal(at(fadeOut[1] / 2), from);
    assert.equal(at((fadeIn[0] + fadeIn[1]) / 2), to);
  }
});

test("la máscara sigue el puntero y se apaga al salir del dibujo con el reloj de escena", () => {
  const reveal = createHearthReveal(hearthReveal);
  const follow = hearthReveal.follow * 1000;
  const fade = hearthReveal.fade * 1000;
  const at = elapsed => reveal.frame({ ...home, elapsed });
  assert.equal(at(0), null);
  reveal.move(220, 340);
  assert.equal(at(follow / 2).strength, .5);
  assert.equal(at(follow).strength, 1);
  reveal.move(720, 340);
  assert.equal(at(follow).x, 720);
  const point = at(2 * follow);
  assert.equal(point.x, 720);
  assert.equal(point.y, 340);
  reveal.leave();
  assert.equal(at(2 * follow + fade / 2).strength, .5);
  assert.equal(at(2 * follow + fade), null);
});

test("el ratón puede revelar y retirar el color con T02 detenido por la rueda", () => {
  const reveal = createHearthReveal(hearthReveal);
  const state = { ...home, scene: { id: "santuario" }, manual: true, elapsed: 80 };
  const at = now => reveal.frame(state, false, "santuario", now);
  at(0);
  reveal.move(280, 400);
  at(1000);
  assert.ok(reveal.fading());
  assert.equal(at(1000 + hearthReveal.follow * 1000).strength, 1);
  assert.ok(!reveal.fading());
  reveal.leave();
  assert.equal(at(3000).strength, 1);
  assert.equal(at(3000 + hearthReveal.fade * 1000), null);
  assert.ok(!reveal.fading());
});

test("el radio se mantiene al cruzar el plano, frenar y detener el ratón", () => {
  const reveal = createHearthReveal(hearthReveal);
  reveal.frame(home);
  for (const [elapsed, x, y] of [[16, 110, 340], [160, 115, 340], [176, 1000, 420], [280, 1002, 420], [900, 1002, 420]]) {
    reveal.move(x, y);
    const point = reveal.frame({ ...home, elapsed });
    assert.equal(point.radius, hearthReveal.radius);
    assert.equal(point.x, x);
    assert.equal(point.y, y);
  }
  reveal.leave();
  assert.equal(reveal.frame({ ...home, elapsed: 950 }).radius, hearthReveal.radius);
});

test("el área de color es un 140 % mayor que el máximo de la quinta prueba", () => {
  const areaRatio = (hearthReveal.radius / 210) ** 2;
  assert.ok(Math.abs(areaRatio - 2.4) < .001);
});

test("el mismo radio acompaña el recorrido, los clips y el reloj de las velas", () => {
  for (const scene of scenes.filter(s => s.id !== "archivos")) {
    const reveal = createHearthReveal(hearthReveal);
    reveal.frame({ ...home, scene });
    reveal.move(500, 300);
    const point = reveal.frame({ ...home, scene, elapsed: 200 });
    assert.equal(point.radius, hearthReveal.radius);
    assert.equal(point.strength, 1);
    if (scene.exit) {
      const transition = { id: scene.exit };
      assert.equal(reveal.frame({ ...home, scene, transition }).x, 500);
    }
  }
  const reveal = createHearthReveal(hearthReveal);
  const map = time => ({ ...home, scene: { id: "santuario" }, consultation: { progress: 1, time } });
  reveal.frame(map(1000));
  reveal.move(310, 260);
  assert.equal(reveal.frame(map(1200)).strength, 1);
  assert.equal(reveal.frame(map(1300), false, "archivos"), null);
});

test("el color queda aislado y no reaparece hasta recibir un nuevo movimiento", () => {
  const reveal = createHearthReveal(hearthReveal);
  for (const override of [
    { inventory: true }, { consultation: { progress: .5 } }, { consultation: { progress: 1, returning: true } },
    { zoneTitle: "SANTUARIO" }, { mode: "review" },
    { scene: { id: "archivos" } },
    { blocked: true }, // Diálogo de viaje o preferencia de movimiento reducido.
  ]) {
    reveal.frame(home);
    reveal.move(700, 350);
    assert.ok(reveal.frame({ ...home, elapsed: 250 }));
    assert.equal(reveal.frame({ ...home, ...override }, override.blocked), null);
    assert.equal(reveal.enabled, false);
    assert.equal(reveal.frame(home), null);
    assert.equal(reveal.frame({ ...home, elapsed: 500 }), null);
  }
});
