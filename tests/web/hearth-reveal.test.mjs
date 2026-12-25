import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { clips, scenes } from "../../src/engine/clock.ts";
import { createHearthDepth, createHearthReveal } from "../../src/render/hearth-reveal.mjs";
import { createDotFlow } from "../../src/render/bonfire-flow.mjs";
import { createFireContact } from "../../src/render/fire-contact.mjs";
import { hearthDotColor, pixelGrid } from "../../src/render/ascii-dots.mjs";
import { random, groundProjection, H } from "../../src/render/motion-primitives.mjs";
import { fires, floorOffset, shrineFeetOffset } from "../../src/render/motion-scenes.mjs";
import { visibleScene } from "../../src/render/motion.mjs";

const { bonfire, hearthDepth, hearthReveal, transitions } = JSON.parse(readFileSync(new URL("../../config/timeline.json", import.meta.url), "utf8"));
const home = { mode: "route", scene: { id: "hoguera" }, elapsed: 0 };

test("el empuje conserva la interpolación de Tailor’d y el color se apaga al salir", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(10, 10);
  flow.move(640, 360);
  flow.frame(0);
  const a = { ...flow.sample(3, 730, 360) };
  const p = random(85) * 2 - 1;
  const delta = 52 * .25 * (.7 + .6 * Math.abs(p)) * .26;
  assert.ok(Math.abs(a.x - 730 - delta) < 1e-5);
  assert.ok(Math.abs(a.y - 360 - delta * p * .6) < 1e-5);
  flow.frame(16);
  assert.deepEqual(flow.sample(3, 730, 360), a);
  flow.leave();
  flow.frame(33);
  const b = flow.sample(3, 730, 360);
  assert.equal(b.x, a.x);
  assert.equal(b.y, a.y);
  assert.ok(b.color < a.color);
  flow.frame(66);
  assert.equal(flow.sample(3, 730, 360).x, a.x);
  flow.frame(99);
  assert.ok(flow.sample(3, 730, 360).x < a.x);
  for (let t = 132; t <= 990; t += 33) {
    flow.frame(t);
    flow.sample(3, 730, 360);
  }
  assert.equal(flow.sample(3, 730, 360), null);
});

test("la ceniza vuelve por trayectorias distintas y encaja sin rebotar", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(10, 10);
  const positions = () => Array.from({ length: 60 }, (_, i) => {
    const dot = flow.sample(i, 650, 360);
    return dot ? [dot.x - 650, dot.y - 360] : [0, 0];
  });
  flow.move(640, 360);
  let previous;
  for (let frame = 0; frame < 20; frame++) {
    flow.frame(frame * 33);
    previous = positions();
  }
  flow.move(1000, 360);
  for (let frame = 20; frame < 45; frame++) {
    flow.frame(frame * 33);
    const current = positions();
    const turns = new Set();
    current.forEach(([x, y], i) => {
      const [u, v] = previous[i];
      assert.ok(Math.hypot(x, y) <= Math.hypot(u, v));
      if (frame === 22) {
        assert.ok(Math.hypot(x, y) > .74 * Math.hypot(u, v));
        turns.add(Math.sign(u * y - v * x));
      }
    });
    if (frame === 22) assert.ok(turns.has(-1) && turns.has(1));
    previous = current;
  }
  assert.ok(previous.every(([x, y]) => x === 0 && y === 0));
});

test("cada punto responde a su distancia al cursor sin umbrales de velocidad", () => {
  function approach(start) {
    const flow = createDotFlow(bonfire);
    flow.grid(10, 10);
    flow.move(start, 360);
    flow.frame(0);
    flow.move(640, 360);
    flow.frame(33);
    return { ...flow.sample(3, 680, 360) };
  }
  assert.deepEqual(approach(635), approach(180));
  assert.deepEqual(approach(180), approach(1100));
});

test("el color aparece gradualmente al permanecer sobre la misma zona", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(10, 10);
  flow.move(640, 360);
  let previous = 0;
  for (let frame = 0; frame < 20; frame++) {
    flow.frame(frame * 33);
    const color = flow.sample(1, 675, 360).color;
    if (!frame) assert.ok(color < .1);
    assert.ok(color >= previous);
    previous = color;
  }
  assert.equal(previous, 1);
});

test("el fuego responde al cruce y al toque, sin repetir en reposo ni pasar a otra escena", () => {
  const fire = createFireContact();
  let dots;
  const ctx = { save() {}, restore() {}, beginPath() {}, arc() { dots++; }, fill() {} };
  function draw(time, scene = "santuario") {
    dots = 0;
    fire.begin(scene, time);
    fire.flame(100, 200, 7, 9);
    fire.draw(ctx);
    return dots;
  }
  draw(0);
  fire.move(40, 200);
  fire.move(160, 200);
  assert.equal(draw(50), 7);
  assert.equal(draw(800), 0);
  fire.move(100, 200);
  assert.equal(draw(830), 7);
  draw(1500);
  fire.move(101, 200);
  assert.equal(draw(1510), 0);
  fire.move(101, 200, true);
  assert.equal(draw(1520), 7);
  assert.equal(draw(1530, "herreria"), 0);
});

test("el radio escala con el ancho y el centro conserva la trama de color", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(100, 60);
  flow.move(640, 360);
  for (let frame = 0; frame < 20; frame++) {
    flow.frame(frame * 33, false, 640);
    flow.sample(1, 640, 360);
    flow.sample(2, 720, 360);
  }
  assert.equal(flow.sample(1, 640, 360).color, 1);
  assert.ok(flow.sample(2, 720, 360).color > 0);
  assert.equal(flow.sample(3, 820, 360), null);
});

test("el círculo táctil conserva proporción y forma en ambas orientaciones", () => {
  for (const [w, h] of [[320, 180], [390, 844], [844, 390], [1280, 720], [1920, 1080]]) {
    const flow = createDotFlow(bonfire);
    flow.grid(4, 1);
    flow.move(640, 360, true);
    flow.frame(0, false, w, h);
    const r = bonfire.radius * w / 1280;
    for (const [i, factor] of [0.98, 1.02].entries()) {
      const x = factor * r * 1280 / w;
      const y = factor * r * 720 / h;
      assert.equal(Boolean(flow.sample(2 * i, 640 + x, 360)), factor < 1);
      assert.equal(Boolean(flow.sample(2 * i + 1, 640, 360 + y)), factor < 1);
    }
  }
});

test("un gesto rápido no pinta las celdas que se saltó el puntero", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(100, 60);
  flow.move(100, 360);
  flow.frame(0);
  flow.move(1100, 360);
  flow.frame(33);
  assert.equal(flow.sample(42, 600, 360), null);
  assert.ok(flow.sample(43, 1070, 360).x < 1070);
});

test("solo una pequeña fracción de los puntos se enciende y el destello se apaga en reposo", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(100, 60);
  flow.move(640, 360);
  const count = () => {
    let n = 0;
    for (let i = 0; i < 6000; i++) if (flow.sample(i, 650, 360).spark > 0) n++;
    return n;
  };
  flow.frame(0);
  const lit = count();
  assert.ok(lit > 0 && lit < 6000 * .025);
  flow.frame(500);
  assert.equal(count(), 0);
});

test("un toque breve revela el color y T01 recoge los puntos sin extender la apertura", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(200, 100);
  flow.move(640, 360, true);
  flow.leave();
  flow.frame(4200);
  const before = { ...flow.sample(15, 675, 360) };
  assert.ok(before.color > 0);
  flow.frame(0, true);
  assert.deepEqual(flow.sample(15, 675, 360), before);
  assert.equal(flow.sample(16, 538, 497), null);
  for (let t = 33; t <= 990; t += 33) {
    flow.frame(t, true);
    flow.sample(15, 675, 360);
  }
  assert.equal(flow.sample(15, 675, 360), null);
  flow.reset();
  assert.equal(flow.sample(15, 675, 360), null);
});

test("la perspectiva usa el último evento, sin inercia, y conserva el encuadre central", () => {
  const depth = createHearthDepth(hearthDepth);
  const frame = () => depth.frame(home, "hoguera", false);
  assert.equal(frame(), null);
  depth.move(0, 0, home);
  const left = frame();
  assert.deepEqual(left, hearthDepth);
  assert.ok(left.arches.x < left.columns.x && left.columns.x < left.ground.x && left.ground.x < left.rocks.x);
  depth.move(1280, 720, home);
  const right = frame();
  for (const [plane, { x, y }] of Object.entries(left)) {
    assert.deepEqual(right[plane], { x: -x, y: -y });
  }
  assert.equal(frame(), right);
  depth.move(640, 360, home);
  assert.equal(frame(), null);
});

test("el suelo une las columnas, la llama y el asiento sin deslizar sus apoyos", () => {
  const depth = createHearthDepth(hearthDepth);
  assert.deepEqual(floorOffset(null, 587), { x: 0, y: 0 });
  for (const x of [0, 320, 960, 1280]) {
    for (const y of [0, 720]) {
      depth.move(x, y, home);
      const pose = depth.frame(home, "hoguera", false);
      assert.deepEqual(floorOffset(pose, 405), pose.columns);
      assert.deepEqual(floorOffset(pose, fires.hoguera.y), pose.ground);
      const seat = floorOffset(pose, 587);
      const front = floorOffset(pose, 720);
      for (const axis of ["x", "y"]) {
        assert.ok(pose.arches[axis] * pose.columns[axis] < 0);
        const offsets = [pose.columns, pose.ground, seat, front, pose.rocks].map(p => Math.abs(p[axis]));
        assert.ok(offsets.slice(1).every((value, i) => value > offsets[i]));
      }
    }
  }
});

test("Inventario y las salidas congelan el plano de origen hasta el cambio de escena", () => {
  const depth = createHearthDepth(hearthDepth);
  depth.move(320, 180, home);
  const pose = depth.frame(home, "hoguera", false);
  for (const state of [{ ...home, inventory: true }, ...["T01", "T05"].map(id => ({ ...home, transition: { id } }))]) {
    depth.move(900, 600, home);
    depth.move(1100, 700, state);
    assert.equal(depth.frame(state, "hoguera", false), pose);
  }
  assert.equal(depth.frame(home, "santuario", false), null);
  assert.equal(depth.frame(home, "hoguera", false), null);
});

test("el movimiento reducido, los rótulos y el cambio de escena no heredan desplazamiento", () => {
  const depth = createHearthDepth(hearthDepth);
  depth.move(0, 0, home);
  assert.equal(depth.frame(home, "hoguera", true), null);
  depth.move(0, 0, { ...home, zoneTitle: "Santuario" });
  depth.move(0, 0, { ...home, scene: { id: "hoguera-archivos" } });
  assert.equal(depth.frame(home, "hoguera", false), null);
});

test("cada escena tiene perspectiva propia y el inventario conserva su encuadre", () => {
  const depth = createHearthDepth(hearthDepth);
  for (const scene of scenes) {
    const state = { ...home, scene };
    assert.equal(depth.frame(state, scene.id, false), null);
    depth.move(0, 0, state);
    const pose = depth.frame(state, scene.id, false);
    assert.deepEqual(pose, hearthDepth);
    depth.move(960, 600, state);
    assert.equal(depth.frame({ ...state, inventory: true }, scene.id, false), pose);
    assert.equal(depth.frame(state, scene.id, false), pose);
  }
});

test("los diálogos del Santuario siguen los pies de ambas figuras con y sin cámara", () => {
  assert.deepEqual(shrineFeetOffset(null), { x: 0, y: 0 });
  const pose = { ground: { x: 14, y: 6 }, rocks: { x: 70, y: 30 } };
  const plane = groundProjection(pose, 605);
  const position = shrineFeetOffset(pose);
  assert.deepEqual(position, shrineFeetOffset(pose, plane));
  assert.equal(position.x, plane.x + 578 * plane.dx);
  assert.equal(position.y, plane.y + 578 * plane.dy);
});

test("las losas siguen el punto de apoyo de cada escena y alcanzan el primer plano", () => {
  const depth = createHearthDepth(hearthDepth);
  for (const [x, y] of [[0, 0], [1280, 720], [320, 540]]) {
    depth.move(x, y, home);
    const pose = depth.frame(home, home.scene.id, false);
    for (const anchor of [605, 560, 547, fires["hoguera-archivos"].y]) {
      const projection = groundProjection(pose, anchor);
      for (const [row, plane] of [[anchor, pose.ground], [H, pose.rocks]]) {
        assert.ok(Math.abs(projection.x + projection.dx * row - plane.x) < 1e-8);
        assert.ok(Math.abs(projection.y + projection.dy * row - plane.y) < 1e-8);
      }
      const bottom = (H - projection.y) / (1 + projection.dy);
      assert.ok(bottom < H + 192);
      assert.ok(Math.abs(projection.x + projection.dx * bottom) < 192);
    }
  }
});

test("el radio se mide en píxeles de pantalla también en el mapa y el lector", () => {
  const flow = createDotFlow(bonfire);
  flow.grid(2, 1);
  flow.move(640, 360);
  flow.frame(10, false, 1158, 901);
  const horizontal = flow.sample(0, 640 + 90 * 1280 / 1158, 360).color;
  const vertical = flow.sample(1, 640, 360 + 90 * 720 / 901).color;
  assert.ok(horizontal > 0);
  assert.equal(vertical, horizontal);
  flow.reset();
  assert.equal(flow.sample(1, 640, 360), null);
});

test("un gesto nuevo reactiva la ceniza aunque la rueda lleve tiempo detenida", () => {
  const flow = createDotFlow(bonfire);
  flow.frame(10);
  flow.move(640, 360);
  flow.frame(5000);
  assert.ok(flow.settling());
  flow.frame(6400);
  assert.ok(!flow.settling());
  flow.leave();
  flow.frame(9000);
  assert.ok(flow.settling());
});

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
