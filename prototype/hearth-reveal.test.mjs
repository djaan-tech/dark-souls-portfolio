import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { clips, scenes } from "./clock.mjs";
import { createHearthReveal } from "./hearth-reveal.mjs";
import { visibleScene } from "./motion.mjs";

const { hearthReveal, transitions } = JSON.parse(readFileSync(new URL("../config/timeline.json", import.meta.url), "utf8"));
const home = { mode: "route", scene: { id: "hoguera" }, elapsed: 0 };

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

test("el color queda aislado y no reaparece hasta recibir un nuevo movimiento", () => {
  const reveal = createHearthReveal(hearthReveal);
  for (const override of [
    { inventory: true }, { transition: { id: "T01" } }, { consultation: {} },
    { zoneTitle: "SANTUARIO" }, { mode: "review" },
    ...scenes.filter(scene => scene.id !== "hoguera").map(scene => ({ scene })),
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
