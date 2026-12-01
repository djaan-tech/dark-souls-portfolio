import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createClock, createWheelGesture, scenes } from "./clock.mjs";

const config = JSON.parse(readFileSync(new URL("../config/timeline.json", import.meta.url), "utf8"));
const reviewDuration = config.review.duration * 1000;
const transitionDuration = (id) => config.transitions[id].duration * 1000;

test("cada escena se revisa de forma independiente, con avance manual y reinicio", () => {
  const clock = createClock(config);
  assert.equal(scenes.length, 5);
  let now = 0;
  for (const scene of scenes) {
    let state = clock.dispatch("selectScene", now, scene.id);
    assert.equal(state.scene.id, scene.id);
    assert.equal(state.elapsed, 0);
    assert.equal(state.running, false);

    state = clock.dispatch("seek", now, reviewDuration / 2);
    assert.equal(state.elapsed, reviewDuration / 2);
    assert.equal(state.running, false);
    assert.equal(clock.dispatch("seek", now, -5).elapsed, 0);
    assert.equal(clock.dispatch("seek", now, reviewDuration + 5).elapsed, reviewDuration);

    assert.equal(clock.dispatch("togglePlay", now).elapsed, 0);
    clock.tick(now + reviewDuration);
    assert.equal(clock.snapshot().elapsed, reviewDuration);
    assert.equal(clock.snapshot().running, false);
    state = clock.dispatch("restart", now + reviewDuration);
    assert.equal(state.elapsed, 0);
    assert.equal(state.running, false);
    now += reviewDuration;
  }
});

test("el fotograma depende del tiempo, con independencia de la frecuencia de muestreo", () => {
  const dense = createClock(config);
  const sparse = createClock(config);
  for (const clock of [dense, sparse]) {
    clock.dispatch("seek", 50.37, 145.11);
    clock.dispatch("togglePlay", 53.42);
  }
  for (let time = 67.46; time < 800; time += 8.67) dense.tick(time);
  dense.tick(800);
  sparse.tick(800);
  assert.deepEqual(dense.snapshot(), sparse.snapshot());
});

test("el inventario congela el reloj de revisión y conserva reproducción o pausa", () => {
  const clock = createClock(config);
  clock.dispatch("togglePlay", 100);
  const frozen = clock.dispatch("inventory", 350, true);
  assert.equal(frozen.elapsed, 250);
  assert.equal(frozen.playing, true);
  assert.equal(frozen.running, false);
  clock.tick(7000);
  assert.deepEqual(clock.dispatch("seek", 7030, 0), frozen);
  const resumed = clock.dispatch("inventory", 7200, false);
  assert.equal(resumed.elapsed, frozen.elapsed);
  assert.equal(resumed.frameProgress, frozen.frameProgress);
  assert.equal(resumed.running, true);
  const paused = clock.dispatch("togglePlay", 7300);
  assert.equal(paused.elapsed, 350);
  assert.equal(paused.running, false);
  clock.dispatch("inventory", 7400, true);
  assert.deepEqual(clock.dispatch("inventory", 9000, false), paused);
});

test("el recorrido bloquea peticiones durante el fundido, termina en contacto y vuelve por reverse", () => {
  const clock = createClock(config);
  clock.dispatch("setMode", 0, "route");
  assert.equal(clock.snapshot().canGoBack, false);
  assert.equal(clock.dispatch("selectScene", 0, "archivos").scene.id, "hoguera");
  let now = 100;
  for (const [id, destination] of [["T01", "santuario"], ["T02", "herreria"], ["T03", "contacto"]]) {
    const duration = transitionDuration(id);
    const state = clock.dispatch("navigate", now, 1);
    assert.equal(state.transition.id, id);
    assert.equal(state.duration, duration);
    assert.equal(state.canGoForward, false);
    assert.equal(clock.dispatch("navigate", now + duration / 2, 1).transition.id, id);
    assert.equal(clock.dispatch("navigate", now + duration / 2, -1).transition.id, id);
    now += duration;
    clock.tick(now);
    assert.equal(clock.snapshot().scene.id, destination);
    assert.equal(clock.snapshot().transition, null);
    now += 500;
    clock.tick(now);
    assert.equal(clock.snapshot().scene.id, destination);
  }
  assert.equal(clock.snapshot().canGoForward, false);
  assert.equal(clock.dispatch("navigate", now, 1).transition, null);
  const returning = clock.dispatch("navigate", now, -1);
  assert.equal(returning.transition.id, "reverse");
  assert.equal(returning.transition.to.id, "herreria");
  clock.tick(now + transitionDuration("reverse"));
  assert.equal(clock.snapshot().scene.id, "herreria");
});

test("el inventario suspende una transición y restaura destino, fotograma y tiempo", () => {
  const clock = createClock(config);
  clock.dispatch("setMode", 0, "route");
  clock.dispatch("navigate", 40, 1);
  const frozen = clock.dispatch("inventory", 235, true);
  assert.equal(frozen.elapsed, 195);
  assert.equal(frozen.running, false);
  const reopenAt = 13000;
  assert.deepEqual(clock.dispatch("setMode", 12500, "review"), frozen);
  assert.deepEqual(clock.dispatch("navigate", 12700, 1), frozen);
  const resumed = clock.dispatch("inventory", reopenAt, false);
  assert.equal(resumed.elapsed, frozen.elapsed);
  assert.equal(resumed.frameProgress, frozen.frameProgress);
  assert.equal(resumed.transition.to, frozen.transition.to);
  assert.equal(resumed.running, true);
  const remaining = resumed.duration - resumed.elapsed;
  clock.tick(reopenAt + remaining - 1);
  assert.equal(clock.snapshot().scene.id, "hoguera");
  clock.tick(reopenAt + remaining);
  assert.equal(clock.snapshot().scene.id, "santuario");
  assert.equal(clock.snapshot().transition, null);
});

test("Grandes Archivos solo se selecciona en revisión, conservando el nodo principal anterior", () => {
  const clock = createClock(config);
  clock.dispatch("selectScene", 0, "santuario");
  assert.equal(clock.dispatch("selectScene", 0, "archivos").scene.id, "archivos");
  assert.equal(clock.dispatch("setMode", 0, "route").scene.id, "santuario");
  clock.dispatch("navigate", 100, 1);
  assert.equal(clock.dispatch("setMode", 200, "review").scene.id, "santuario");
  assert.equal(clock.snapshot().transition, null);
  assert.equal(clock.snapshot().elapsed, 0);
});

test("la rueda acumula desplazamiento y descarta la inercia hasta un gesto nuevo", () => {
  const wheel = createWheelGesture({ scroll: { thresholdPx: 60, rearmMs: 180 } });
  assert.equal(wheel.consume(30, 0, false), 0);
  assert.equal(wheel.consume(-50, 20, false), 0);
  assert.equal(wheel.consume(-10, 30, false), -1);
  assert.equal(wheel.consume(-900, 60, true), 0);
  assert.equal(wheel.consume(900, 250, true), 0);
  assert.equal(wheel.consume(900, 400, false), 0);
  assert.equal(wheel.consume(900, 579, false), 0);
  assert.equal(wheel.consume(60, 759, false), 1);
});

test("abrir una capa descarta desplazamiento de rueda parcial", () => {
  const wheel = createWheelGesture({ scroll: { thresholdPx: 60, rearmMs: 180 } });
  assert.equal(wheel.consume(40, 0, false), 0);
  wheel.lock();
  assert.equal(wheel.consume(40, 50, true), 0);
  assert.equal(wheel.consume(40, 100, false), 0);
  assert.equal(wheel.consume(40, 280, false), 0);
  assert.equal(wheel.consume(20, 330, false), 1);
});

test("la duración y las curvas se leen de la configuración editable", () => {
  const edited = structuredClone(config);
  edited.review.duration = 4;
  edited.transitions.T01.duration = 2;
  edited.easing.camera = "easeOutCubic";
  edited.easing.fade = "easeInOutSine";
  const clock = createClock(edited);
  const review = clock.dispatch("seek", 0, 1000);
  assert.equal(review.duration, 4000);
  assert.equal(review.frameProgress, 1 - 0.75 ** 3);
  clock.dispatch("setMode", 0, "route");
  assert.equal(clock.dispatch("navigate", 0, 1).duration, 2000);
  clock.tick(500);
  assert.equal(clock.snapshot().frameProgress, (1 - Math.cos(Math.PI / 4)) / 2);
});

test("la configuración inválida falla al iniciar con el nombre del ajuste", () => {
  const invalid = structuredClone(config);
  invalid.review.duration = 0;
  assert.throws(() => createClock(invalid), /review\.duration/);
  invalid.review.duration = config.review.duration;
  invalid.easing.camera = "desconocida";
  assert.throws(() => createClock(invalid), /easing\.camera/);
  invalid.scroll.rearmMs = -1;
  assert.throws(() => createWheelGesture(invalid), /scroll\.rearmMs/);
});
