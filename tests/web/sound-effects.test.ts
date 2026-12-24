import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test, vi } from "vitest";
import { createCueTracker, setupAudio } from "../../src/audio/bonfire-audio";
import type { ClipId } from "../../src/engine/clock";
import { hammerSamples, sampleRate } from "../../src/audio/sound-effects";
import { transitions } from "../../config/timeline.json";

const frame = (
  scene: string,
  elapsed: number,
  id?: ClipId,
  sourceElapsed = 0,
) => ({
  scene: { id: scene },
  elapsed,
  transition: id ? { id, sourceElapsed } : null,
});

test("los tres impactos de entrada suenan una vez incluso con fotogramas lentos", () => {
  for (const step of [16, 200]) {
    const cue = createCueTracker(transitions);
    const hits = [];
    for (let ms = 650; ms < transitions.T02.duration * 1000; ms += step) {
      const current = frame("santuario", ms, "T02");
      const event = cue(current);
      if (event) {
        assert.equal(event.sound, hits.length === 2 ? "reveal" : "hammer");
        hits.push(ms);
      }
      assert.equal(cue(current), undefined);
    }
    assert.equal(hits.length, 3);
    hits.forEach((ms, i) => {
      const target = transitions.T02.impactTimes[i] * 1000;
      assert.ok(ms >= target && ms < target + step);
    });
  }
});

test("solo el golpe que revela al herrero supera el volumen del bucle", () => {
  const cue = createCueTracker(transitions);
  const { impactTimes, reveal, loopImpact } = transitions.T02;
  const levels = impactTimes.map((at) => {
    const hit = cue(frame("santuario", at * 1000, "T02"));
    assert.ok(hit);
    return hit.level;
  });
  const hit = cue(frame("herreria", loopImpact * 1000));
  assert.ok(hit);
  const loop = hit.level;
  assert.equal(impactTimes[2], reveal[0]);
  assert.ok(levels[0] < levels[1] && levels[1] < loop && loop < levels[2]);
});

test("el bucle sigue el yunque al salir y no reproduce golpes ya apagados", () => {
  const cue = createCueTracker(transitions);
  const { loopImpact, loopPeriod } = transitions.T02;
  const first = loopImpact * 1000;
  assert.equal(cue(frame("herreria", first - 1)), undefined);
  assert.equal(cue(frame("herreria", first))?.sound, "hammer");
  assert.equal(cue(frame("herreria", 50, "T03", first)), undefined);
  assert.equal(
    cue(frame("herreria", first + 1000 * loopPeriod + 10))?.sound,
    "hammer",
  );
  assert.equal(cue(frame("herreria", 0)), undefined);
  assert.equal(
    cue(frame("herreria", 100, "reverse", first - 60))?.sound,
    "hammer",
  );
  assert.equal(cue(frame("herreria", 800, "T03", first - 60)), undefined);
  assert.equal(
    cue(frame("herreria", first + 2 * loopPeriod * 1000 + 620)),
    undefined,
  );
});

test("las dos subidas de la llama emiten una sola ráfaga y viajar no la repite", () => {
  const cue = createCueTracker(transitions);
  for (const [scene, id, travel] of [
    ["hoguera", "T01", "T05"],
    ["hoguera-archivos", "T07", "T06"],
  ] as const) {
    assert.equal(cue(frame(scene, 500)), undefined);
    assert.equal(cue(frame(scene, 0, travel)), undefined);
    assert.equal(cue(frame(scene, 0, id))?.sound, "flare");
    assert.equal(cue(frame(scene, 60, id)), undefined);
    assert.equal(cue(frame(scene, 1500, id)), undefined);
  }
});

test("cada rótulo de zona suena una sola vez, incluso si se abre el inventario", () => {
  const cue = createCueTracker(transitions);
  for (const [id, scene] of [
    ["T05", "hoguera-archivos"],
    ["T06", "hoguera"],
  ] as const) {
    const arrival = {
      ...frame(scene, 30),
      zoneTitle: transitions[id].zoneTitle,
    };
    assert.equal(cue(arrival)?.sound, "arrival");
    assert.equal(cue({ ...arrival, inventory: true }), undefined);
    assert.equal(cue(arrival), undefined);
    assert.equal(cue(frame(scene, 3000)), undefined);
    assert.equal(cue({ ...arrival, elapsed: 1600 }), undefined);
    assert.equal(cue(frame(scene, 500, "T04")), undefined);
  }
});

test("el fuego, el tercer golpe y la llegada son PCM de 16 bits con margen para la mezcla", () => {
  for (const name of ["brasas", "llamarada", "tercer-golpe", "llegada"]) {
    const wav = readFileSync(
      new URL("../../src/assets/audio/" + name + ".wav", import.meta.url),
    );
    assert.equal(wav.toString("ascii", 0, 4), "RIFF");
    assert.equal(wav.toString("ascii", 8, 12), "WAVE");
    assert.equal(wav.readUInt16LE(20), 1);
    assert.equal(wav.readUInt16LE(34), 16);
    assert.equal(wav.readUInt32LE(40), wav.length - 44);
    const data = new Int16Array(
      wav.buffer,
      wav.byteOffset + 44,
      (wav.length - 44) / 2,
    );
    const peak = data.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    assert.ok(peak > 1000 && peak < 32767);
    if (name === "tercer-golpe") {
      const rate = wav.readUInt32LE(24);
      assert.ok(data.findIndex((v) => Math.abs(v) > peak / 2) < rate * 0.01);
      const { duration, impactTimes, loopImpact } = transitions.T02;
      assert.ok(data.length / rate < duration - impactTimes[2] + loopImpact);
    }
    if (name === "brasas") {
      assert.ok(Math.abs(data[data.length - 1] - data[0]) < peak * 0.1);
    } else {
      assert.equal(data[0], 0);
      assert.ok(Math.abs(data[data.length - 1]) < 2);
    }
  }
});

test("el golpe del martillo se apaga sin saturar", () => {
  let seed = 42;
  const hammer = hammerSamples(
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  );
  const energy = (start: number) => {
    const samples = hammer.subarray(
      start * sampleRate,
      (start + 0.2) * sampleRate,
    );
    return samples.reduce((sum, v) => sum + v * v, 0);
  };
  assert.ok(hammer[0] === 0 && hammer.at(-1) === 0);
  assert.ok(hammer.every((value) => Math.abs(value) < 1));
  assert.ok(energy(0) > 10 * energy(0.6));
});

test("la música continúa en el inventario y se pausa al ocultar la página", ({
  onTestFinished,
}) => {
  class Button extends EventTarget {
    setAttribute = vi.fn();
  }
  class Track {
    play = vi.fn(async () => {});
    pause = vi.fn();
    removeAttribute = vi.fn();
    load = vi.fn();
  }
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", new EventTarget());
  vi.stubGlobal("HTMLButtonElement", Button);
  vi.stubGlobal("HTMLAudioElement", Track);
  const music = new Button();
  const track = new Track();
  const ui = {
    "music-audio": music,
    "background-music": track,
    "bonfire-audio": new Button(),
    "fire-hotspot": new Button(),
  };
  const update = setupAudio(ui as unknown as Record<string, Element>, {
    transitions,
  });
  const snapshot = { ...frame("hoguera", 0), running: true, inventory: false };
  update(snapshot);
  assert.equal(track.play.mock.calls.length, 0);
  music.dispatchEvent(new Event("click"));
  assert.equal(track.play.mock.calls.length, 1);
  track.pause.mockClear();
  update({ ...snapshot, inventory: true });
  assert.equal(track.pause.mock.calls.length, 0);
  assert.equal(track.play.mock.calls.length, 1);
  window.dispatchEvent(new Event("pagehide"));
  assert.equal(track.pause.mock.calls.length, 1);
  window.dispatchEvent(new Event("pageshow"));
  assert.equal(track.play.mock.calls.length, 2);
  update(snapshot);
  assert.equal(track.play.mock.calls.length, 2);
  update.dispose();
  update.dispose();
  music.dispatchEvent(new Event("click"));
  music.dispatchEvent(new Event("click"));
  assert.equal(track.play.mock.calls.length, 2);
  assert.deepEqual(track.removeAttribute.mock.calls, [["src"]]);
  assert.equal(track.load.mock.calls.length, 1);
});
