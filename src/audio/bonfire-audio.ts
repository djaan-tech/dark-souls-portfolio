import { hammerSamples, sampleRate } from "./sound-effects";
import type { ClipId, TimelineConfig } from "../engine/clock";

type Timings = TimelineConfig["transitions"];
type Cue = { sound: "arrival" | "flare" | "hammer" | "reveal"; level: number };
type Voice = { source: AudioBufferSourceNode; gain: AudioParam };
type CueFrame = {
  scene: { id: string };
  transition: { id: ClipId; sourceElapsed?: number } | null;
  elapsed: number;
  zoneTitle?: string | null;
  inventory?: boolean;
};
type AudioFrame = CueFrame & { running: boolean; inventory: boolean };

const preferenceKey = "portfolio.bonfire-audio";
const isFire = (id: string) => id === "hoguera" || id === "hoguera-archivos";

function readPreference() {
  try {
    return window.localStorage.getItem(preferenceKey) === "on";
  } catch {
    return false;
  }
}

function savePreference(enabled: boolean) {
  try {
    window.localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {
    /* El botón sigue operativo en esta página. */
  }
}

// Usar el mismo instante que forgeImpact y forgeLoop, incluso durante la salida.
export function createCueTracker(timings: Timings) {
  const { impactTimes, loopImpact, loopPeriod } = timings.T02;
  let previous: string | undefined;
  return ({
    scene,
    transition,
    elapsed,
    zoneTitle,
  }: CueFrame): Cue | undefined => {
    const time = elapsed / 1000;
    // El reloj solo muestra el rótulo al llegar por viaje, nunca al cambiar de nota.
    if (zoneTitle) {
      const arriving =
        previous !== zoneTitle && time < timings.zoneTitle.fadeIn[1];
      previous = zoneTitle;
      if (arriving) return { sound: "arrival", level: 1 };
      return;
    }
    const id = transition?.id;
    const flare = id === "T01" || id === "T07";
    let sound: Cue["sound"] = flare ? "flare" : "hammer";
    let key: string | undefined;
    let age = 0,
      level = 1;
    if (id === "T02") {
      let index = impactTimes.length - 1;
      while (index >= 0 && impactTimes[index] > time) index--;
      if (index >= 0) {
        key = "intro" + index;
        age = time - impactTimes[index];
        // La mezcla con el yunque grabado solo suena al revelar al herrero.
        if (index === 2) sound = "reveal";
        level = [0.65, 0.825, 1.42][index];
      }
    } else if (
      scene.id === "herreria" &&
      (!id || time < timings[id].fadeOut[1])
    ) {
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

function createEffects(context: AudioContext, signal: AbortSignal) {
  async function load(file: URL) {
    try {
      const response = await fetch(file, { signal });
      if (!response.ok) throw new Error(response.statusText);
      return await context.decodeAudioData(await response.arrayBuffer());
    } catch (error) {
      if (!signal.aborted)
        console.warn("No se pudo cargar el sonido " + file, error);
      return null;
    }
  }

  const samples = hammerSamples();
  const hammer = context.createBuffer(1, samples.length, sampleRate);
  hammer.copyToChannel(samples, 0);
  const sounds = {
    hammer: Promise.resolve(hammer),
    reveal: load(
      new URL("../assets/audio/tercer-golpe.wav", import.meta.url),
    ).then((buffer) => buffer ?? hammer),
    flare: load(new URL("../assets/audio/llamarada.wav", import.meta.url)),
    arrival: load(new URL("../assets/audio/llegada.wav", import.meta.url)),
    embers: load(new URL("../assets/audio/brasas.wav", import.meta.url)),
  };
  const volumes = {
    hammer: 0.39,
    reveal: 0.39,
    flare: 0.33,
    arrival: 0.19,
    embers: 0.065,
  };
  const voices = new Set<Voice>();
  let fire: Voice | null = null;
  let lastLevel = 0;

  function play(sound: keyof typeof sounds, level = 1) {
    const source = context.createBufferSource();
    source.loop = sound === "embers";
    const gain = context.createGain();
    gain.gain.value = source.loop ? 0 : level * volumes[sound];
    if (sound === "hammer" || sound === "flare")
      source.playbackRate.value = 0.98 + Math.random() * 0.04;
    const voice = { source, gain: gain.gain };
    voices.add(voice);
    const requested = context.currentTime;
    sounds[sound].then((buffer) => {
      // Si se cierra la escena mientras se decodifica, descartar el sonido pendiente.
      if (!voices.has(voice)) return;
      if (!buffer || (!source.loop && context.currentTime - requested > 0.3)) {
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

  function stop(voice: Voice) {
    voices.delete(voice);
    if (!voice.source.buffer) return;
    voice.gain.setTargetAtTime(0, context.currentTime, 0.012);
    voice.source.stop(context.currentTime + 0.08);
  }

  function hearth(level: number) {
    if (level === lastLevel) return;
    lastLevel = level;
    if (level > 0) {
      fire ??= play("embers");
      fire.gain.setTargetAtTime(
        volumes.embers * level,
        context.currentTime,
        0.085,
      );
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

function audioControls(ui: Record<string, Element>) {
  const button = ui["bonfire-audio"];
  const music = ui["music-audio"];
  const track = ui["background-music"];
  if (
    !(button instanceof HTMLButtonElement) ||
    !(music instanceof HTMLButtonElement) ||
    !(track instanceof HTMLAudioElement)
  )
    throw new Error("Faltan los controles de audio.");
  return { button, music, track };
}

export function setupAudio(
  ui: Record<string, Element>,
  { transitions }: { transitions: Timings },
) {
  const { button, music, track } = audioControls(ui);
  const Context =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  const controller = new AbortController();
  const { signal } = controller;
  const cueAt = createCueTracker(transitions);
  let context: AudioContext | undefined;
  let effects: ReturnType<typeof createEffects> | undefined;
  let state: AudioFrame | undefined;
  let justReturned = false,
    wanted = readPreference(),
    playing = false,
    pageActive = true;
  track.src = new URL(
    "../assets/audio/firelink-shrine-16-bit-ambient.mp3",
    import.meta.url,
  ).href;
  track.volume = 0.27;
  button.disabled = !Context;

  function pageVisible() {
    return !signal.aborted && pageActive && !document.hidden;
  }

  function effectsActive() {
    return pageVisible() && !state?.inventory;
  }

  function showState() {
    if (signal.aborted) return;
    const enabled = wanted && context?.state === "running";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = !Context
      ? "Efectos no disponibles"
      : enabled
        ? "Silenciar efectos"
        : "Activar efectos";
    music.setAttribute("aria-pressed", String(playing));
    music.title = playing ? "Pausar música" : "Activar música";
  }

  function updateEffects(cue?: Cue) {
    if (
      !effects ||
      !wanted ||
      !effectsActive() ||
      context?.state !== "running" ||
      !state?.running
    )
      return;
    const { scene, transition, elapsed } = state;
    let level = isFire(scene.id) ? 1 : 0;
    if (level && transition && transition.id !== "T02") {
      const [start, end] = transitions[transition.id].fadeOut;
      level = Math.max(0, Math.min(1, (end - elapsed / 1000) / (end - start)));
    }
    effects.hearth(level);
    if (cue) effects.play(cue.sound, cue.level);
  }

  async function activate() {
    if (!Context || !wanted || !effectsActive()) return;
    try {
      if (!context) {
        context = new Context();
        context.addEventListener("statechange", showState, { signal });
        effects = createEffects(context, signal);
      }
      if (context.state !== "running") await context.resume();
      updateEffects();
    } catch {
      wanted = false;
    }
    showState();
  }

  button.addEventListener(
    "click",
    () => {
      wanted = !(wanted && context?.state === "running");
      savePreference(wanted);
      if (wanted) void activate();
      else effects?.silence();
      showState();
    },
    { signal },
  );

  // Una preferencia guardada necesita un gesto nuevo en cada carga.
  function unlock(event: Event) {
    if (
      event.isTrusted &&
      event.target instanceof Node &&
      wanted &&
      context?.state !== "running" &&
      !button.contains(event.target) &&
      !music.contains(event.target)
    )
      void activate();
  }
  document.addEventListener("click", unlock, { capture: true, signal });
  document.addEventListener("keydown", unlock, { capture: true, signal });
  ui["fire-hotspot"].addEventListener(
    "click",
    () => {
      if (wanted && effectsActive()) effects?.play("flare");
    },
    { signal },
  );

  function syncMusic() {
    if (playing && pageVisible()) {
      track.play().catch((error) => {
        if (signal.aborted || error.name === "AbortError") return;
        playing = false;
        showState();
        music.title = "No se pudo reproducir la música. Reintentar";
      });
    } else track.pause();
    showState();
  }
  music.addEventListener(
    "click",
    () => {
      playing = !playing;
      syncMusic();
    },
    { signal },
  );

  function synchronize() {
    syncMusic();
    if (!effectsActive()) effects?.silence();
    else updateEffects();
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      justReturned = !document.hidden;
      synchronize();
    },
    { signal },
  );
  window.addEventListener(
    "pageshow",
    () => {
      pageActive = true;
      synchronize();
    },
    { signal },
  );
  window.addEventListener(
    "pagehide",
    () => {
      pageActive = false;
      synchronize();
    },
    { signal },
  );
  showState();

  function update(snapshot: AudioFrame) {
    if (signal.aborted) return;
    const changed = state?.inventory !== snapshot.inventory;
    state = snapshot;
    const cue = cueAt(state);
    if (changed && snapshot.inventory) effects?.silence();
    else updateEffects(changed || justReturned ? undefined : cue);
    justReturned = false;
  }

  function dispose() {
    if (signal.aborted) return;
    controller.abort();
    effects?.silence();
    if (context && context.state !== "closed") void context.close();
    track.pause();
    track.removeAttribute("src");
    track.load();
  }

  return Object.assign(update, { dispose });
}
