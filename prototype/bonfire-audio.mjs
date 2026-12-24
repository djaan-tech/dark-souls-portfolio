import { hammerSamples, sampleRate } from "./sound-effects.mjs";

const preferenceKey = "portfolio.bonfire-audio";
const isFire = id => id === "hoguera" || id === "hoguera-archivos";

function readPreference() {
  try { return window.localStorage.getItem(preferenceKey) === "on"; }
  catch { return false; }
}

function savePreference(enabled) {
  try { window.localStorage.setItem(preferenceKey, enabled ? "on" : "off"); }
  catch { /* El botón sigue operativo en esta página. */ }
}

// Usar el mismo instante que forgeImpact y forgeLoop, incluso durante la salida.
export function createCueTracker(timings) {
  const { impactTimes, loopImpact, loopPeriod } = timings.T02;
  let previous;
  return ({ scene, transition, elapsed, zoneTitle }) => {
    const time = elapsed / 1000;
    // El reloj solo muestra el rótulo al llegar por viaje, nunca al cambiar de nota.
    if (zoneTitle) {
      const arriving = previous !== zoneTitle && time < timings.zoneTitle.fadeIn[1];
      previous = zoneTitle;
      if (arriving) return { sound: "arrival", level: 1 };
      return;
    }
    const id = transition?.id;
    const flare = id === "T01" || id === "T07";
    let sound = flare ? "flare" : "hammer";
    let key, age, level = 1;
    if (id === "T02") {
      const index = impactTimes.findLastIndex(at => at <= time);
      if (index >= 0) {
        key = "intro" + index;
        age = time - impactTimes[index];
        // La mezcla con el yunque grabado solo suena al revelar al herrero.
        if (index === 2) sound = "reveal";
        level = [.65, .825, 1.42][index];
      }
    } else if (scene.id === "herreria" && (!id || time < timings[id].fadeOut[1])) {
      const since = time + (transition?.sourceElapsed ?? 0) / 1000 - loopImpact;
      const index = Math.floor(since / loopPeriod);
      if (index >= 0) {
        key = "loop" + index;
        age = since - index * loopPeriod;
        if (id) level = 1 - time / timings[id].fadeOut[1];
      }
    } else if (flare) {
      age = time - timings[id].ignition[0];
      if (age >= 0) key = id;
    }
    // Un fotograma lento aún puede mostrar las chispas. No recuperar golpes ya apagados.
    const lifetime = flare ? timings[id].burst[1] : timings.T02.impactDecay;
    const fresh = key && previous !== key && age < lifetime;
    previous = key;
    if (fresh) return { sound, level };
  };
}

function createEffects(context) {
  async function load(file) {
    try {
      const response = await fetch(new URL("../src/assets/audio/" + file, import.meta.url));
      if (!response.ok) throw new Error(response.statusText);
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      console.warn("No se pudo cargar el sonido " + file, error);
      return null;
    }
  }

  const samples = hammerSamples();
  const hammer = context.createBuffer(1, samples.length, sampleRate);
  hammer.copyToChannel(samples, 0);
  const sounds = {
    hammer: Promise.resolve(hammer),
    reveal: load("tercer-golpe.wav").then(buffer => buffer ?? hammer),
    flare: load("llamarada.wav?v=sonidos-4"),
    arrival: load("llegada.wav"),
    embers: load("brasas.wav"),
  };
  const volumes = { hammer: .39, reveal: .39, flare: .33, arrival: .19, embers: .065 };
  const voices = new Set();
  let fire, lastLevel = 0;

  function play(sound, level = 1) {
    const source = context.createBufferSource();
    source.loop = sound === "embers";
    const gain = context.createGain();
    gain.gain.value = source.loop ? 0 : level * volumes[sound];
    if (sound === "hammer" || sound === "flare") source.playbackRate.value = .98 + Math.random() * .04;
    const voice = { source, gain: gain.gain };
    voices.add(voice);
    const requested = context.currentTime;
    sounds[sound].then(buffer => {
      // Si se cierra la escena mientras se decodifica, descartar el sonido pendiente.
      if (!voices.has(voice)) return;
      if (!buffer || (!source.loop && context.currentTime - requested > .3)) {
        voices.delete(voice);
        return;
      }
      source.buffer = buffer;
      source.connect(gain).connect(context.destination);
      source.onended = () => voices.delete(voice);
      source.start();
    });
    return voice;
  }

  function stop(voice) {
    voices.delete(voice);
    if (!voice.source.buffer) return;
    voice.gain.setTargetAtTime(0, context.currentTime, .012);
    voice.source.stop(context.currentTime + .08);
  }

  function hearth(level) {
    if (level === lastLevel) return;
    lastLevel = level;
    if (level > 0) {
      fire ??= play("embers");
      fire.gain.setTargetAtTime(volumes.embers * level, context.currentTime, .085);
    } else if (fire) {
      stop(fire);
      fire = null;
    }
  }

  function silence() {
    hearth(0);
    for (const voice of voices) stop(voice);
  }
  return { play, hearth, silence };
}

export function setupAudio(ui, { transitions }) {
  const button = ui["bonfire-audio"];
  const music = ui["music-audio"];
  const track = ui["background-music"];
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  const cueAt = createCueTracker(transitions);
  let context, effects, state;
  let justReturned = false, wanted = readPreference(), playing = false, pageActive = true;
  track.volume = .27;
  button.disabled = !AudioContext;

  function visible() {
    return pageActive && !document.hidden && !state?.inventory;
  }

  function showState() {
    const enabled = wanted && context?.state === "running";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = !AudioContext ? "Efectos no disponibles" : enabled ? "Silenciar efectos" : "Activar efectos";
    music.setAttribute("aria-pressed", String(playing));
    music.title = playing ? "Pausar música" : "Activar música";
  }

  function updateEffects(cue) {
    if (!effects || !wanted || !visible() || context.state !== "running" || !state?.running) return;
    const { scene, transition, elapsed } = state;
    let level = isFire(scene.id) ? 1 : 0;
    if (level && transition) {
      const [start, end] = transitions[transition.id].fadeOut;
      level = Math.max(0, Math.min(1, (end - elapsed / 1000) / (end - start)));
    }
    effects.hearth(level);
    if (cue) effects.play(cue.sound, cue.level);
  }

  async function activate() {
    if (!AudioContext || !wanted || !visible()) return;
    try {
      if (!context) {
        context = new AudioContext();
        context.addEventListener("statechange", showState);
        effects = createEffects(context);
      }
      if (context.state !== "running") await context.resume();
      updateEffects();
    } catch {
      wanted = false;
    }
    showState();
  }

  button.addEventListener("click", () => {
    wanted = !(wanted && context?.state === "running");
    savePreference(wanted);
    if (wanted) void activate();
    else effects?.silence();
    showState();
  });

  // Una preferencia guardada necesita un gesto nuevo en cada carga.
  function unlock(event) {
    if (event.isTrusted && wanted && context?.state !== "running" &&
        !button.contains(event.target) && !music.contains(event.target)) void activate();
  }
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  ui["fire-hotspot"].addEventListener("click", () => {
    if (wanted && visible()) effects?.play("flare");
  });

  function syncMusic() {
    if (playing && visible()) {
      track.play().catch(error => {
        if (error.name === "AbortError") return;
        playing = false;
        showState();
        music.title = "No se pudo reproducir la música. Reintentar";
      });
    } else track.pause();
    showState();
  }
  music.addEventListener("click", () => {
    playing = !playing;
    syncMusic();
  });

  function synchronize() {
    syncMusic();
    if (!visible()) effects?.silence();
    else updateEffects();
  }
  document.addEventListener("visibilitychange", () => {
    justReturned = !document.hidden;
    synchronize();
  });
  window.addEventListener("pageshow", () => { pageActive = true; synchronize(); });
  window.addEventListener("pagehide", () => { pageActive = false; synchronize(); });
  showState();

  return snapshot => {
    const changed = state?.inventory !== snapshot.inventory;
    state = snapshot;
    const cue = cueAt(state);
    if (changed) synchronize();
    else updateEffects(justReturned ? undefined : cue);
    justReturned = false;
  };
}
