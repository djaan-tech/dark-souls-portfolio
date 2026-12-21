const preferenceKey = "portfolio.bonfire-audio";
const clamp = (value) => Math.max(0, Math.min(1, value));
const progress = (time, [start, end]) => clamp((time - start) / Math.max(end - start, 0.001));

function readPreference() {
  try { return window.localStorage.getItem(preferenceKey) === "on"; }
  catch { return false; }
}

function savePreference(enabled) {
  try { window.localStorage.setItem(preferenceKey, enabled ? "on" : "off"); }
  catch { /* The toggle still works for this page. */ }
}

function createNoise(context) {
  const length = context.sampleRate * 6;
  const buffer = context.createBuffer(2, length, context.sampleRate);
  const wind = buffer.getChannelData(0);
  const fire = buffer.getChannelData(1);
  let ember = 0;
  const emberDecay = Math.exp(-1 / (context.sampleRate * 0.003));
  for (let i = 0; i < length; i++) {
    const phase = i / length * 2 * Math.PI;
    const gust = 0.63 + 0.24 * Math.sin(phase * 2) + 0.13 * Math.sin(phase * 5 + 0.8);
    wind[i] = (Math.random() * 2 - 1) * gust;
    if (Math.random() < 23 / context.sampleRate) ember = 0.24 + Math.random() * 0.64;
    fire[i] = (Math.random() * 2 - 1) * (0.18 + ember);
    ember *= emberDecay;
  }
  return buffer;
}

function createGraph(context, buffer) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const split = context.createChannelSplitter(2);
  source.connect(split);
  const branches = [[0, 315, 0.42, 0.38], [1, 1500, 0.66, 0.56], [0, 720, 0.55, 0]];
  const gains = branches.map(([channel, frequency, q, volume]) => {
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.value = volume;
    split.connect(filter, channel);
    filter.connect(gain).connect(master);
    return gain.gain;
  });
  source.start();
  const [wind, fire, flare] = gains;
  return {
    master: master.gain, wind, fire, flare,
    stop() {
      source.stop();
      source.disconnect();
      split.disconnect();
      master.disconnect();
    },
  };
}

function setLevel(parameter, value, now, smoothing) {
  parameter.cancelScheduledValues(now);
  parameter.setTargetAtTime(value, now, smoothing);
}

export function setupBonfireAudio(button, config) {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!button) return () => {};
  button.setAttribute("aria-label", "Audio ambiental");
  if (!AudioContext) {
    button.disabled = true;
    button.setAttribute("aria-pressed", "false");
    button.title = "Audio ambiental no disponible";
    return () => {};
  }

  let wanted = readPreference(), authorized = false, pageActive = true;
  let activationAttempt = 0;
  let context, buffer, graph, releaseTimer;
  let state;
  const timing = config.transitions.T01;
  const flarePeak = (timing.burst[0] + timing.burst[1]) / 2;

  function showState() {
    const enabled = authorized && wanted && context?.state === "running";
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? "Silenciar audio ambiental" : "Activar audio ambiental";
  }

  function stopGraph() {
    window.clearTimeout(releaseTimer);
    releaseTimer = undefined;
    graph?.stop();
    graph = undefined;
  }

  function releaseGraph() {
    if (!graph || releaseTimer !== undefined) return;
    setLevel(graph.master, 0, context.currentTime, 0.035);
    releaseTimer = window.setTimeout(stopGraph, 240);
  }

  function updateGraph() {
    if (!pageActive || document.hidden) {
      stopGraph();
      return;
    }
    const route = state?.mode === "route" && state.running && !state.inventory;
    const hearth = route && !state.transition && state.scene.id === "hoguera";
    const entering = route && state.transition?.id === "T01";
    const time = entering ? state.elapsed / 1000 : 0;
    const leaving = entering && time < timing.fadeOut[1];
    if (!authorized || !wanted || context?.state !== "running" || (!hearth && !leaving)) {
      releaseGraph();
      return;
    }

    if (!graph) {
      try {
        buffer ??= createNoise(context);
        graph = createGraph(context, buffer);
      } catch {
        authorized = false;
        showState();
        return;
      }
    }
    window.clearTimeout(releaseTimer);
    releaseTimer = undefined;
    const now = context.currentTime;
    const fade = leaving ? 1 - progress(time, timing.fadeOut) : 1;
    const lift = leaving ? progress(time, [timing.ignition[0], flarePeak]) *
      (1 - progress(time, [flarePeak, timing.rise[1]])) : 0;
    setLevel(graph.master, 0.68, now, 0.055);
    setLevel(graph.wind, fade * (0.36 + lift * 0.19), now, 0.025);
    setLevel(graph.fire, fade * (0.49 - lift * 0.20), now, 0.025);
    setLevel(graph.flare, fade * lift * 0.70, now, 0.017);
  }

  function synchronize() {
    showState();
    updateGraph();
  }

  async function activate() {
    const attempt = ++activationAttempt;
    try {
      if (!context) {
        context = new AudioContext();
        context.addEventListener("statechange", synchronize);
      }
      if (context.state !== "running") await context.resume();
      if (attempt === activationAttempt) authorized = context.state === "running";
    } catch {
      if (attempt === activationAttempt) authorized = false;
    } finally {
      synchronize();
    }
  }

  button.addEventListener("click", (event) => {
    if (!event.isTrusted) return;
    if (wanted && authorized) {
      wanted = false;
      savePreference(false);
      synchronize();
    } else {
      wanted = true;
      savePreference(true);
      void activate();
    }
  });
  function resumeWithGesture(event) {
    if (!event.isTrusted || !wanted || context?.state === "running" || button.contains(event.target)) return;
    void activate();
  }
  document.addEventListener("click", resumeWithGesture);
  document.addEventListener("keydown", resumeWithGesture);
  document.addEventListener("visibilitychange", synchronize);
  window.addEventListener("pageshow", () => {
    pageActive = true;
    synchronize();
  });
  window.addEventListener("pagehide", () => {
    pageActive = false;
    stopGraph();
  });
  showState();

  return snapshot => {
    state = snapshot;
    updateGraph();
  };
}
