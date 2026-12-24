import assert from "node:assert/strict";
import config from "../../config/timeline.json";
import { test } from "vitest";
import {
  createClock,
  createWheelGesture,
  scenes,
} from "../../src/engine/clock";

const reviewDuration = config.review.duration * 1000;
const transitionDuration = (id: keyof typeof config.transitions) =>
  config.transitions[id].duration * 1000;

test("volver de otra pestaña conserva el instante del clip y la pausa del inventario", () => {
  const clock = createClock(config);
  clock.dispatch("setMode", 0, "route");
  clock.dispatch("navigate", 20, 1);
  clock.tick(820);
  clock.resumeAt(60000);
  clock.tick(60016);
  assert.equal(clock.snapshot().elapsed, 816);
  assert.equal(clock.snapshot().transition?.id, "T01");
  clock.dispatch("inventory", 60016, true);
  clock.resumeAt(90000);
  clock.tick(91000);
  assert.equal(clock.snapshot().elapsed, 816);
  clock.dispatch("inventory", 91000, false);
  clock.tick(91100);
  assert.equal(clock.snapshot().elapsed, 916);
  clock.dispose();
});

test("cada escena se revisa de forma independiente, con avance manual y reinicio", () => {
  const clock = createClock(config);
  assert.equal(scenes.length, 6);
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
    assert.equal(
      clock.dispatch("seek", now, reviewDuration + 5).elapsed,
      reviewDuration,
    );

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
  assert.equal(
    clock.dispatch("selectScene", 0, "archivos").scene.id,
    "hoguera",
  );
  let now = 100;
  for (const [id, destination] of [
    ["T01", "santuario"],
    ["T02", "herreria"],
    ["T03", "contacto"],
  ] as const) {
    const duration = transitionDuration(id);
    const state = clock.dispatch("navigate", now, 1);
    assert.equal(state.transition?.id, id);
    assert.equal(state.duration, duration);
    assert.equal(state.canGoForward, false);
    assert.equal(
      clock.dispatch("navigate", now + duration / 2, 1).transition?.id,
      id,
    );
    assert.equal(
      clock.dispatch("navigate", now + duration / 2, -1).transition?.id,
      id,
    );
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
  assert.equal(returning.transition?.id, "reverse");
  assert.equal(returning.transition?.to.id, "herreria");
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
  assert.equal(resumed.transition?.to, frozen.transition?.to);
  assert.equal(resumed.running, true);
  const remaining = resumed.duration - resumed.elapsed;
  clock.tick(reopenAt + remaining - 1);
  assert.equal(clock.snapshot().scene.id, "hoguera");
  clock.tick(reopenAt + remaining);
  assert.equal(clock.snapshot().scene.id, "santuario");
  assert.equal(clock.snapshot().transition, null);
});

test("al pasar a recorrido desde el lector se conserva la zona hasta usar la Marca", () => {
  const clock = createClock(config);
  clock.dispatch("selectScene", 0, "santuario");
  assert.equal(
    clock.dispatch("selectScene", 0, "archivos").scene.id,
    "archivos",
  );
  assert.equal(clock.dispatch("setMode", 0, "route").scene.id, "archivos");
  assert.equal(
    clock.dispatch("home", 100).transition?.to.id,
    "hoguera-archivos",
  );
  assert.equal(clock.dispatch("setMode", 200, "review").scene.id, "archivos");
  assert.equal(clock.snapshot().transition, null);
  assert.equal(clock.snapshot().elapsed, 0);
});

test("la cortina de T02 sigue la rueda, se pausa, retrocede y entrega el control a los tres impactos", () => {
  const c = createClock(config),
    px = config.scroll.forgeFadePx;
  const end = config.transitions.T02.fade[1] * 1000;
  c.dispatch("selectScene", 0, "santuario");
  c.dispatch("setMode", 0, "route");
  assert.equal(c.dispatch("wheelFade", 50, px / 2).elapsed, end / 2);
  c.tick(5000);
  assert.equal(c.snapshot().elapsed, end / 2);
  c.dispatch("inventory", 5001, true);
  assert.equal(c.dispatch("wheelFade", 6000, px).elapsed, end / 2);
  c.dispatch("inventory", 7000, false);
  const restored = c.dispatch("wheelFade", 7100, -px);
  assert.equal(restored.transition, null);
  assert.equal(
    restored.elapsed,
    50,
    "Al invertir la cortina se recupera la postura de salida",
  );
  const auto = c.dispatch("wheelFade", 8000, px);
  assert.equal(auto.manual, false);
  assert.equal(auto.elapsed, end);
  c.tick(8000 + transitionDuration("T02") - end);
  assert.equal(c.snapshot().scene.id, "herreria");
});

test("cada viaje presenta su título una vez; el retorno llega al hero y espera un gesto nuevo", () => {
  const c = createClock(config);
  let now = 0;
  for (const [command, value, id, destination] of [
    ["travel", null, "T05", "hoguera-archivos"],
    ["navigate", 1, "T07", "archivos"],
    ["home", null, "T04", "hoguera-archivos"],
    ["travel", null, "T06", "hoguera"],
    ["navigate", 1, "T01", "santuario"],
  ] as const) {
    assert.equal(c.dispatch(command, now, value).transition?.id, id);
    now += transitionDuration(id);
    c.tick(now);
    assert.equal(c.snapshot().scene.id, destination);
    if (id === "T05" || id === "T06") {
      assert.equal(c.snapshot().zoneTitle, config.transitions[id].zoneTitle);
      const frozen = c.dispatch("inventory", now + 83, true);
      now += 9000;
      assert.deepEqual(
        c.dispatch("inventory", now, false).elapsed,
        frozen.elapsed,
      );
      now += config.transitions.zoneTitle.duration * 1000;
      c.tick(now);
    }
    assert.equal(c.snapshot().zoneTitle, null);
    assert.equal(c.snapshot().transition, null);
  }
});

test("al viajar el cartel central precede a la cabecera y el inventario pausa ambos", () => {
  const clock = createClock(config);
  const banner = config.transitions.zoneTitle;
  const fadeMs = (banner.fadeIn[1] - banner.fadeIn[0]) * 1000;
  let now = 0;
  for (const id of ["T05", "T06"] as const) {
    const departure = clock.dispatch("travel", now);
    assert.equal(departure.headingOpacity, 1);
    now += transitionDuration(id);
    clock.tick(now - 1);
    assert.equal(clock.snapshot().headingOpacity, 0);
    clock.tick(now);
    assert.equal(clock.snapshot().zoneTitle, config.transitions[id].zoneTitle);
    now += banner.duration * 1000;
    clock.tick(now - 1);
    assert.equal(clock.snapshot().headingOpacity, 0);
    clock.tick(now);
    assert.equal(clock.snapshot().zoneTitle, null);
    assert.equal(clock.snapshot().headingOpacity, 0);
    now += fadeMs / 2;
    const halfway = clock.dispatch("inventory", now, true).headingOpacity;
    assert.ok(halfway > 0 && halfway < 1);
    now += 3000;
    assert.equal(
      clock.dispatch("inventory", now, false).headingOpacity,
      halfway,
    );
    now += fadeMs / 2;
    clock.tick(now);
    assert.equal(clock.snapshot().headingOpacity, 1);
  }
});

test("iniciar Recorrido desde la vista de Archivos también presenta el título antes de la cabecera", () => {
  const clock = createClock(config);
  const preview = clock.dispatch("selectScene", 0, "hoguera-archivos");
  assert.equal(preview.zoneTitle, null);
  assert.equal(preview.headingOpacity, 1);
  const arrival = clock.dispatch("setMode", 0, "route");
  assert.equal(arrival.zoneTitle, config.transitions.T05.zoneTitle);
  assert.equal(arrival.headingOpacity, 0);
  clock.tick(transitionDuration("zoneTitle"));
  assert.equal(clock.snapshot().zoneTitle, null);
  assert.equal(clock.snapshot().headingOpacity, 0);
  clock.tick(
    transitionDuration("zoneTitle") +
      config.transitions.zoneTitle.fadeIn[1] * 1000,
  );
  assert.equal(clock.snapshot().headingOpacity, 1);
});

test("salir durante el cartel de zona cancela el aviso sin destellar la cabecera", () => {
  const clock = createClock(config);
  clock.dispatch("travel", 0);
  const exit = clock.dispatch("navigate", transitionDuration("T05") + 500, 1);
  assert.equal(exit.transition?.id, "T07");
  assert.equal(exit.zoneTitle, null);
  assert.equal(exit.headingOpacity, 0);
});

test("cada clip admite búsqueda, pausa global y repetición sin efectos de llegada", () => {
  const c = createClock(config);
  for (const id of [
    "T01",
    "T02",
    "T03",
    "T04",
    "T05",
    "T06",
    "T07",
    "reverse",
  ] as const) {
    const clip = c.dispatch("previewClip", 10, id);
    assert.equal(clip.transition?.id, id);
    assert.equal(clip.duration, transitionDuration(id));
    const pos = clip.duration * 0.7;
    c.dispatch("seek", 10, pos);
    c.dispatch("inventory", 10, true);
    c.tick(9000);
    assert.equal(c.dispatch("inventory", 9000, false).elapsed, pos);
    assert.equal(c.dispatch("restart", 9000).elapsed, 0);
    assert.equal(c.snapshot().zoneTitle, null);
  }
});

test("la rueda acumula desplazamiento y descarta la inercia hasta un gesto nuevo", () => {
  const wheel = createWheelGesture({
    scroll: { thresholdPx: 60, rearmMs: 180 },
  });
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
  const wheel = createWheelGesture({
    scroll: { thresholdPx: 60, rearmMs: 180 },
  });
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

test("la Marca desde las luces termina el retorno antes de T04 y permite pausar ambos tramos", () => {
  const c = createClock(config);
  c.dispatch("selectScene", 0, "santuario");
  c.dispatch("setMode", 0, "route");
  c.dispatch("openShrine", 500);
  let now = 500 + config.shrine.zoom * 1000;
  assert.equal(c.dispatch("inventory", now, true).consultation?.progress, 1);
  c.dispatch("inventory", now + 800, false);
  now += 800;
  const leaving = c.dispatch("home", now);
  assert.ok(leaving.consultation?.returning);
  assert.equal(leaving.transition, null);
  now += config.shrine.return * 500;
  const paused = c.dispatch("inventory", now, true);
  now += 1200;
  assert.deepEqual(
    c.dispatch("inventory", now, false).consultation,
    paused.consultation,
  );
  now += config.shrine.return * 500;
  c.tick(now);
  assert.equal(c.snapshot().consultation, null);
  assert.equal(c.snapshot().transition?.id, "T04");
  assert.equal(c.snapshot().transition?.sourceElapsed, 500);
  c.dispatch("inventory", now + 250, true);
  now += 780;
  assert.equal(c.dispatch("inventory", now + 250, false).elapsed, 250);
  c.tick(now + transitionDuration("T04"));
  assert.equal(c.snapshot().scene.id, "hoguera");
});

test("la consulta de las velas conserva el fotograma y permite invertir un zoom interrumpido", () => {
  const c = createClock(config);
  assert.equal(c.dispatch("openShrine", 0).consultation, null);
  c.dispatch("selectScene", 0, "santuario");
  c.dispatch("setMode", 0, "route");
  const opening = c.dispatch("openShrine", 1200);
  const halfway = 1200 + config.shrine.zoom * 500;
  const frozen = c.dispatch("inventory", halfway, true);
  assert.equal(frozen.consultation?.progress, 0.5);
  assert.equal(frozen.elapsed, opening.elapsed);
  assert.equal(frozen.running, false);
  assert.deepEqual(c.dispatch("navigate", halfway + 100, 1), frozen);
  c.dispatch("inventory", halfway + 200, false);
  c.dispatch("wheelFade", halfway + 200, 200);
  c.dispatch("closeShrine", halfway + 200);
  c.tick(halfway + 200 + config.shrine.return * 500);
  assert.equal(c.snapshot().consultation, null);
  assert.equal(c.snapshot().elapsed, opening.elapsed);
  assert.equal(c.snapshot().transition, null);
  assert.equal(c.dispatch("navigate", halfway + 2000, 1).transition?.id, "T02");
});

test("la secuencia de llegada vuelve a cero en ambos viajes y conserva el fundido al pausar", () => {
  const clock = createClock(config);
  const { fadeIn, fadeOut, duration } = config.transitions.zoneTitle;
  let now = 0;
  for (const id of ["T05", "T06"] as const) {
    clock.dispatch("travel", now);
    now += transitionDuration(id);
    clock.tick(now);
    assert.equal(clock.snapshot().zoneOpacity, 0);
    const during = now + (fadeIn[0] + fadeIn[1]) * 500;
    const frozen = clock.dispatch("inventory", during, true);
    assert.equal(frozen.zoneOpacity, 0.5);
    assert.deepEqual(
      clock.dispatch("inventory", during + 1500, false).zoneOpacity,
      frozen.zoneOpacity,
    );
    now += 1500;
    clock.tick(now + fadeIn[1] * 1000);
    assert.equal(clock.snapshot().zoneOpacity, 1);
    clock.tick(now + (fadeOut[0] + fadeOut[1]) * 500);
    assert.equal(clock.snapshot().zoneOpacity, 0.5);
    now += (duration + fadeIn[1]) * 1000;
    clock.tick(now);
    assert.equal(clock.snapshot().zoneOpacity, 0);
    assert.equal(clock.snapshot().headingOpacity, 1);
  }
  clock.dispose();
});
