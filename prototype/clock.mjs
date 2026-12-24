export const scenes = [
  { id: "hoguera", name: "Hoguera", description: "El fuego entre las ruinas.", exit: "T01" },
  { id: "santuario", name: "Santuario", description: "La Guardiana custodia el mensaje del suelo.", exit: "T02" },
  { id: "herreria", name: "Herrería", description: "Habilidades, herramientas y tecnologías.", exit: "T03" },
  { id: "contacto", name: "Contacto", description: "La señal de saponita abre el contacto." },
  { id: "hoguera-archivos", name: "Hoguera de Grandes Archivos", description: "Entrada a las estanterías y punto de viaje.", exit: "T07" },
  { id: "archivos", name: "Grandes Archivos", description: "Árbol de notas y lector." },
];
const byId = new Map(scenes.map(scene => [scene.id, scene]));
export const clips = {
  T01: ["hoguera", "santuario"], T02: ["santuario", "herreria"], T03: ["herreria", "contacto"],
  T04: ["santuario", "hoguera"], T05: ["hoguera", "hoguera-archivos"],
  T06: ["hoguera-archivos", "hoguera"], T07: ["hoguera-archivos", "archivos"],
  reverse: ["herreria", "santuario"],
};
const previous = { santuario: "hoguera", herreria: "santuario", contacto: "herreria", archivos: "hoguera-archivos" };
const archiveArea = id => id === "archivos" || id === "hoguera-archivos";
const clamp = (value, max) => Math.max(0, Math.min(value, max));
const easing = {
  linear: x => x, easeInOutSine: x => (1 - Math.cos(Math.PI * x)) / 2, easeOutCubic: x => 1 - (1 - x) ** 3,
};
function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new Error(name + " debe ser positivo.");
  return value;
}
function curve(key, config) {
  const name = config.easing?.[key];
  if (!Object.hasOwn(easing, name)) throw new Error("Curva desconocida en easing." + key);
  return easing[name];
}

export function createClock(config) {
  const reviewLength = positive(config.review?.duration, "review.duration") * 1000;
  const cameraCurve = curve("camera", config);
  const fadeCurve = curve("fade", config);
  const durations = Object.fromEntries(Object.keys(clips).map(id => [id, positive(config.transitions[id]?.duration, id + ".duration") * 1000]));
  const wipeEnd = config.transitions.T02.fade[1] * 1000;
  const wipeDistance = positive(config.scroll.forgeFadePx, "scroll.forgeFadePx");
  const approachMs = positive(config.shrine.zoom, "shrine.zoom") * 1000;
  const returnMs = positive(config.shrine.return, "shrine.return") * 1000;
  const banner = config.transitions.zoneTitle;
  const titleFadeMs = (banner.fadeIn[1] - banner.fadeIn[0]) * 1000;
  let consultation = null;
  let scene = scenes[0], mode = "review", transition = null, zone = null;
  let elapsed = 0, anchorTime = 0, anchorElapsed = 0, lastTime = 0;
  let inventory = false, playing = false, manual = false;
  function length() { return transition ? durations[transition.id] : reviewLength; }
  function runs() { return !inventory && (mode === "review" ? playing : !manual); }
  function anchor() { anchorTime = lastTime; anchorElapsed = elapsed; }
  function reset(nextScene) {
    scene = nextScene; transition = null; zone = null; elapsed = 0; playing = false; manual = false;
  }
  function headingOpacity() {
    if (transition) {
      const clip = config.transitions[transition.id];
      if (elapsed < clip.black[1] * 1000) return transition.sourceHeading;
      return mode === "route" && clip.zoneTitle ? 0 : 1;
    }
    if (!zone) return 1;
    return fadeCurve(clamp((elapsed - banner.duration * 1000) / titleFadeMs, 1));
  }
  function begin(id, target) {
    // Leaving early must not flash the upper heading over the outgoing scene.
    transition = { id, to: byId.get(target), sourceElapsed: elapsed, sourceHeading: headingOpacity() };
    zone = null; elapsed = 0; manual = false;
  }
  function tick(now) {
    if (!Number.isFinite(now) || now < lastTime) return;
    const delta = now - lastTime;
    lastTime = now;
    if (consultation) {
      if (inventory) return;
      consultation.time += delta;
      if (consultation.returning) {
        consultation.progress = Math.max(0, consultation.progress - delta / returnMs);
        if (consultation.progress === 0) {
          const home = consultation.home;
          consultation = null;
          if (home) {
            mode = "route";
            begin("T04", "hoguera");
          }
          anchor();
        }
      } else {
        consultation.progress = Math.min(1, consultation.progress + delta / approachMs);
      }
      return;
    }
    if (!runs()) return;
    elapsed = anchorElapsed + (now - anchorTime);
    if (mode === "review") {
      if (elapsed >= length()) { elapsed = length(); playing = false; }
    } else if (transition && elapsed >= length()) {
      const arrival = transition;
      const remainder = elapsed - length();
      reset(arrival.to);
      if (arrival.id === "T05" || arrival.id === "T06") zone = config.transitions[arrival.id].zoneTitle;
      elapsed = remainder;
      anchor();
    }
  }
  function navigate(dir) {
    if (mode !== "route" || (dir !== -1 && dir !== 1)) return;
    if (transition) {
      if (manual && dir === 1) manual = false;
      return;
    }
    if (dir === 1 && scene.exit) begin(scene.exit, clips[scene.exit][1]);
    else if (dir === -1 && previous[scene.id]) begin("reverse", previous[scene.id]);
  }
  function wheelFade(px) {
    if (mode !== "route" || scene.id !== "santuario" || (transition && !manual) || !Number.isFinite(px)) return;
    if (!transition) {
      if (px <= 0) return;
      begin("T02", "herreria"); manual = true;
    }
    elapsed = clamp(elapsed + px / wipeDistance * wipeEnd, wipeEnd);
    if (elapsed >= wipeEnd) manual = false;
    else if (elapsed === 0) {
      elapsed = transition.sourceElapsed;
      transition = null;
      manual = false;
    }
  }
  function dispatch(type, now, value) {
    tick(now);
    if (type === "inventory") inventory = Boolean(value);
    else if (consultation) {
      if (!inventory && (type === "closeShrine" || type === "home")) {
        consultation.returning = true;
        if (type === "home") consultation.home = true;
      }
    } else if (!inventory) {
      switch (type) {
        case "openShrine":
          if (scene.id === "santuario" && !transition) consultation = { progress: 0, time: 0, returning: false };
          break;
        case "setMode":
          if ((value === "route" || value === "review") && mode !== value) {
            mode = value;
            reset(scene);
            // Starting the route from the archive preview skips the travel clip.
            if (mode === "route" && scene.id === "hoguera-archivos") zone = config.transitions.T05.zoneTitle;
          }
          break;
        case "selectScene":
          if (mode === "review" && byId.has(value)) reset(byId.get(value));
          break;
        case "previewClip":
          if (mode === "review" && Object.hasOwn(clips, value)) { reset(byId.get(clips[value][0])); begin(value, clips[value][1]); }
          break;
        case "seek": case "restart":
          if (mode === "review" && (type === "restart" || Number.isFinite(value))) {
            playing = false; elapsed = type === "restart" ? 0 : clamp(value, length());
          }
          break;
        case "togglePlay":
          if (mode === "review") { if (elapsed >= length()) elapsed = 0; playing = !playing; }
          break;
        case "navigate": navigate(value); break;
        case "wheelFade": wheelFade(value); break;
        case "travel":
          if (!transition && (scene.id === "hoguera" || scene.id === "hoguera-archivos")) {
            mode = "route";
            const id = scene.id === "hoguera" ? "T05" : "T06";
            begin(id, clips[id][1]);
          }
          break;
        case "home": {
          if (transition?.id === "T04") break;
          const destination = archiveArea(scene.id) ? "hoguera-archivos" : "hoguera";
          if (scene.id === destination && !transition) break;
          mode = "route"; begin("T04", destination);
          break;
        }
      }
    }
    anchor();
    return snapshot();
  }
  function snapshot() {
    const duration = length(), progress = Math.min(1, elapsed / duration);
    const zoneTitle = zone && elapsed < banner.duration * 1000 ? zone : null;
    return {
      scene, mode, transition, elapsed, duration, progress, zoneTitle, manual, playing, inventory,
      headingOpacity: headingOpacity(),
      consultation: consultation && { ...consultation },
      frameProgress: (transition ? fadeCurve : cameraCurve)(progress), running: consultation ? !inventory : runs(),
      canGoBack: !inventory && !consultation && !transition && Boolean(previous[scene.id]),
      canGoForward: !inventory && !consultation && (manual || (!transition && Boolean(scene.exit))),
    };
  }
  return { dispatch, snapshot, tick };
}

export function createWheelGesture(config) {
  const threshold = positive(config.scroll?.thresholdPx, "scroll.thresholdPx");
  const rearm = positive(config.scroll?.rearmMs, "scroll.rearmMs");
  let lastWheel = -Infinity;
  let consumed = false;
  let distance = 0;

  function lock() {
    consumed = true;
    distance = 0;
  }

  function consume(delta, now, blocked) {
    if (!Number.isFinite(delta) || delta === 0) return 0;
    if (now - lastWheel >= rearm) {
      consumed = false;
      distance = 0;
    }
    lastWheel = now;
    if (blocked) lock();
    if (consumed) return 0;

    if (Math.sign(distance) !== Math.sign(delta)) distance = 0;
    distance += delta;
    if (Math.abs(distance) < threshold) return 0;

    const direction = Math.sign(distance);
    lock();
    return direction;
  }

  return { consume, lock };
}
