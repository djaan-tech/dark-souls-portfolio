import { gsap } from "gsap";

export type TimelineConfig = typeof import("../../config/timeline.json");
export type ClockAction =
  | "setMode"
  | "selectScene"
  | "previewClip"
  | "seek"
  | "restart"
  | "togglePlay"
  | "inventory"
  | "openShrine"
  | "closeShrine"
  | "navigate"
  | "wheelFade"
  | "travel"
  | "home";
type Mode = "route" | "review";

export const scenes = [
  {
    id: "hoguera",
    name: "Hoguera",
    description: "El fuego entre las ruinas.",
    exit: "T01",
  },
  {
    id: "santuario",
    name: "Santuario",
    description: "La Guardiana custodia el mensaje del suelo.",
    exit: "T02",
  },
  {
    id: "herreria",
    name: "Herrería",
    description: "Habilidades, herramientas y tecnologías.",
    exit: "T03",
  },
  {
    id: "contacto",
    name: "Contacto",
    description: "La señal de saponita abre el contacto.",
  },
  {
    id: "hoguera-archivos",
    name: "Hoguera de Grandes Archivos",
    description: "Entrada a las estanterías y punto de viaje.",
    exit: "T07",
  },
  {
    id: "archivos",
    name: "Grandes Archivos",
    description: "Árbol de notas y lector.",
  },
] as const;

export type SceneId = (typeof scenes)[number]["id"];
export type ClipId = keyof typeof clips;
export type Scene = {
  readonly id: SceneId;
  readonly name: string;
  readonly description: string;
  readonly exit?: ClipId;
};
type Transition = {
  id: ClipId;
  to: Scene;
  sourceElapsed: number;
  sourceHeading: number;
};
type Consultation = {
  progress: number;
  time: number;
  returning: boolean;
  home?: boolean;
};

const byId = new Map<string, Scene>(scenes.map((scene) => [scene.id, scene]));
function sceneById(id: SceneId): Scene {
  const found = byId.get(id);
  if (!found) throw new Error("Escena desconocida: " + id);
  return found;
}

export const clips = {
  T01: ["hoguera", "santuario"],
  T02: ["santuario", "herreria"],
  T03: ["herreria", "contacto"],
  T04: ["santuario", "hoguera"],
  T05: ["hoguera", "hoguera-archivos"],
  T06: ["hoguera-archivos", "hoguera"],
  T07: ["hoguera-archivos", "archivos"],
  reverse: ["herreria", "santuario"],
} as const satisfies Record<string, readonly [SceneId, SceneId]>;

function isClip(value: unknown): value is ClipId {
  return typeof value === "string" && Object.hasOwn(clips, value);
}

const previous: Partial<Record<SceneId, SceneId>> = {
  santuario: "hoguera",
  herreria: "santuario",
  contacto: "herreria",
  archivos: "hoguera-archivos",
};
const archiveArea = (id: SceneId) =>
  id === "archivos" || id === "hoguera-archivos";
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));
const easing = {
  linear: gsap.parseEase("none"),
  easeInOutSine: gsap.parseEase("sine.inOut"),
  easeOutCubic: gsap.parseEase("power2.out"),
};
function positive(value: number, name: string) {
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(name + " debe ser positivo.");
  return value;
}
function curve(key: "camera" | "fade", config: TimelineConfig) {
  const name = config.easing?.[key];
  if (!Object.hasOwn(easing, name))
    throw new Error("Curva desconocida en easing." + key);
  return easing[name as keyof typeof easing];
}

export function createClock(config: TimelineConfig) {
  const reviewLength =
    positive(config.review?.duration, "review.duration") * 1000;
  const cameraCurve = curve("camera", config);
  const fadeCurve = curve("fade", config);
  const durations = new Map<ClipId, number>();
  for (const id of Object.keys(clips).filter(isClip)) {
    durations.set(
      id,
      positive(config.transitions[id]?.duration, id + ".duration") * 1000,
    );
  }
  const wipeEnd = config.transitions.T02.fade[1] * 1000;
  const wipeDistance = positive(
    config.scroll.forgeFadePx,
    "scroll.forgeFadePx",
  );
  const approachMs = positive(config.shrine.zoom, "shrine.zoom") * 1000;
  const returnMs = positive(config.shrine.return, "shrine.return") * 1000;
  const banner = config.transitions.zoneTitle;
  // Scrub the title and heading from elapsed time. The GSAP ticker never advances
  // this sequence, so inventory pauses and seeking share one time source.
  const opacity = { zone: 0, heading: 0 };
  const fadeIn = banner.fadeIn[1] - banner.fadeIn[0];
  const fadeOut = banner.fadeOut[1] - banner.fadeOut[0];
  const titleSequence = gsap
    .timeline({ paused: true, defaults: { ease: fadeCurve } })
    .to(opacity, { zone: 1, duration: fadeIn }, banner.fadeIn[0])
    .to(opacity, { zone: 0, duration: fadeOut }, banner.fadeOut[0])
    .to(opacity, { heading: 1, duration: fadeIn }, banner.duration);
  let consultation: Consultation | null = null;
  let scene: Scene = scenes[0];
  let mode: Mode = "review";
  let transition: Transition | null = null;
  let zone: string | null = null;
  let elapsed = 0,
    anchorTime = 0,
    anchorElapsed = 0,
    lastTime = 0;
  let inventory = false,
    playing = false,
    manual = false;
  function length() {
    return transition ? durations.get(transition.id)! : reviewLength;
  }
  function runs() {
    return !inventory && (mode === "review" ? playing : !manual);
  }
  function anchor() {
    anchorTime = lastTime;
    anchorElapsed = elapsed;
  }
  function reset(nextScene: Scene) {
    scene = nextScene;
    transition = null;
    zone = null;
    elapsed = 0;
    playing = false;
    manual = false;
  }
  function headingOpacity() {
    if (transition) {
      const clip = config.transitions[transition.id];
      if (elapsed < clip.black[1] * 1000) return transition.sourceHeading;
      return mode === "route" && "zoneTitle" in clip ? 0 : 1;
    }
    if (!zone) return 1;
    titleSequence.time(elapsed / 1000, true);
    return opacity.heading;
  }
  function begin(id: ClipId, target: SceneId) {
    // Leaving early must not flash the upper heading over the outgoing scene.
    transition = {
      id,
      to: sceneById(target),
      sourceElapsed: elapsed,
      sourceHeading: headingOpacity(),
    };
    zone = null;
    elapsed = 0;
    manual = false;
  }
  function tick(now: number) {
    if (!Number.isFinite(now) || now < lastTime) return;
    const delta = now - lastTime;
    lastTime = now;
    if (consultation) {
      if (inventory) return;
      consultation.time += delta;
      if (consultation.returning) {
        consultation.progress = Math.max(
          0,
          consultation.progress - delta / returnMs,
        );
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
        consultation.progress = Math.min(
          1,
          consultation.progress + delta / approachMs,
        );
      }
      return;
    }
    if (!runs()) return;
    elapsed = anchorElapsed + (now - anchorTime);
    if (mode === "review") {
      if (elapsed >= length()) {
        elapsed = length();
        playing = false;
      }
    } else if (transition && elapsed >= length()) {
      const arrival = transition;
      const remainder = elapsed - length();
      reset(arrival.to);
      if (arrival.id === "T05" || arrival.id === "T06")
        zone = config.transitions[arrival.id].zoneTitle;
      elapsed = remainder;
      anchor();
    }
  }
  function navigate(dir: number) {
    if (mode !== "route" || (dir !== -1 && dir !== 1)) return;
    if (transition) {
      if (manual && dir === 1) manual = false;
      return;
    }
    const back = previous[scene.id];
    if (dir === 1 && scene.exit) begin(scene.exit, clips[scene.exit][1]);
    else if (dir === -1 && back) begin("reverse", back);
  }
  function wheelFade(px: number) {
    if (
      mode !== "route" ||
      scene.id !== "santuario" ||
      (transition && !manual) ||
      !Number.isFinite(px)
    )
      return;
    if (!transition) {
      if (px <= 0) return;
      begin("T02", "herreria");
      manual = true;
    }
    elapsed = clamp(elapsed + (px / wipeDistance) * wipeEnd, wipeEnd);
    if (elapsed >= wipeEnd) manual = false;
    else if (elapsed === 0 && transition) {
      elapsed = transition.sourceElapsed;
      transition = null;
      manual = false;
    }
  }
  function dispatch(
    type: ClockAction,
    now: number,
    value?: number | string | boolean | null,
  ) {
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
          if (scene.id === "santuario" && !transition)
            consultation = { progress: 0, time: 0, returning: false };
          break;
        case "setMode":
          if ((value === "route" || value === "review") && mode !== value) {
            mode = value;
            reset(scene);
            // Starting the route from the archive preview skips the travel clip.
            if (mode === "route" && scene.id === "hoguera-archivos")
              zone = config.transitions.T05.zoneTitle;
          }
          break;
        case "selectScene":
          if (mode === "review" && typeof value === "string") {
            const selected = byId.get(value);
            if (selected) reset(selected);
          }
          break;
        case "previewClip":
          if (mode === "review" && isClip(value)) {
            reset(sceneById(clips[value][0]));
            begin(value, clips[value][1]);
          }
          break;
        case "seek":
        case "restart":
          if (mode !== "review") break;
          if (type === "restart") elapsed = 0;
          else if (typeof value === "number" && Number.isFinite(value))
            elapsed = clamp(value, length());
          else break;
          playing = false;
          break;
        case "togglePlay":
          if (mode === "review") {
            if (elapsed >= length()) elapsed = 0;
            playing = !playing;
          }
          break;
        case "navigate":
          if (typeof value === "number") navigate(value);
          break;
        case "wheelFade":
          if (typeof value === "number") wheelFade(value);
          break;
        case "travel":
          if (
            !transition &&
            (scene.id === "hoguera" || scene.id === "hoguera-archivos")
          ) {
            mode = "route";
            const id = scene.id === "hoguera" ? "T05" : "T06";
            begin(id, clips[id][1]);
          }
          break;
        case "home": {
          if (transition?.id === "T04") break;
          const destination = archiveArea(scene.id)
            ? "hoguera-archivos"
            : "hoguera";
          if (scene.id === destination && !transition) break;
          mode = "route";
          begin("T04", destination);
          break;
        }
      }
    }
    anchor();
    return snapshot();
  }
  function snapshot() {
    const duration = length(),
      progress = Math.min(1, elapsed / duration);
    const zoneTitle = zone && elapsed < banner.duration * 1000 ? zone : null;
    const headingAlpha = headingOpacity();
    return {
      scene,
      mode,
      transition,
      elapsed,
      duration,
      progress,
      zoneTitle,
      manual,
      playing,
      inventory,
      headingOpacity: headingAlpha,
      zoneOpacity: zoneTitle ? opacity.zone : 0,
      consultation: consultation && { ...consultation },
      frameProgress: (transition ? fadeCurve : cameraCurve)(progress),
      running: consultation ? !inventory : runs(),
      canGoBack:
        !inventory &&
        !consultation &&
        !transition &&
        Boolean(previous[scene.id]),
      canGoForward:
        !inventory &&
        !consultation &&
        (manual || (!transition && Boolean(scene.exit))),
    };
  }
  function dispose() {
    titleSequence.kill();
  }
  function resumeAt(now: number) {
    // El tiempo con la pestaña oculta no forma parte del clip ni de las velas.
    if (!Number.isFinite(now) || now < lastTime) return;
    lastTime = now;
    anchor();
  }
  return { dispatch, snapshot, tick, dispose, resumeAt };
}

export type Clock = ReturnType<typeof createClock>;
export type ClockState = ReturnType<Clock["snapshot"]>;

export function createWheelGesture(config: {
  scroll: Pick<TimelineConfig["scroll"], "thresholdPx" | "rearmMs">;
}) {
  const threshold = positive(config.scroll?.thresholdPx, "scroll.thresholdPx");
  const rearm = positive(config.scroll?.rearmMs, "scroll.rearmMs");
  let lastWheel = -Infinity;
  let consumed = false;
  let distance = 0;

  function lock() {
    consumed = true;
    distance = 0;
  }

  function consume(delta: number, now: number, blocked: boolean) {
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
