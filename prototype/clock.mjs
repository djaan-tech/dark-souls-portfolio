export const scenes = [
  { id: "hoguera", name: "Hoguera", folder: "01-hoguera", description: "Caballero sentado, plano fijo y fuego central.", exit: "T01" },
  { id: "santuario", name: "Santuario", folder: "02-santuario", description: "Arcos sobre el caballero, la Guardiana y el espacio de biografía.", exit: "T02" },
  { id: "herreria", name: "Herrería", folder: "03-herreria", description: "Herrero y yunque en el centro, con carteles a ambos lados.", exit: "T03" },
  { id: "contacto", name: "Contacto", folder: "07-contacto", description: "Señal luminosa en el centro inferior del plano." },
  { id: "archivos", name: "Grandes Archivos", folder: "06-blog", description: "Árbol de notas a la izquierda y lector a la derecha." },
];

const route = scenes.slice(0, 4);
const sceneById = new Map(scenes.map((scene) => [scene.id, scene]));
const easing = {
  linear: (progress) => progress,
  easeInOutSine: (progress) => (1 - Math.cos(Math.PI * progress)) / 2,
  easeOutCubic: (progress) => 1 - (1 - progress) ** 3,
};

function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} debe ser un número mayor que cero.`);
  }
  return value;
}

function curve(name, key) {
  if (!Object.hasOwn(easing, name)) {
    throw new Error(`Curva de interpolación desconocida en easing.${key}.`);
  }
  return easing[name];
}

export function createClock(config) {
  const reviewDuration = positive(config.review?.duration, "review.duration") * 1000;
  const durations = {};
  for (const id of ["T01", "T02", "T03", "reverse"]) {
    durations[id] = positive(config.transitions?.[id]?.duration, `transitions.${id}.duration`) * 1000;
  }
  const reviewCurve = curve(config.easing?.camera, "camera");
  const fadeCurve = curve(config.easing?.fade, "fade");

  let mode = "review";
  let scene = scenes[0];
  let routeScene = route[0];
  let elapsed = 0;
  let baseElapsed = 0;
  let startedAt;
  let lastTime = 0;
  let playing = false;
  let inventory = false;
  let transition = null;

  function duration() {
    if (transition) return durations[transition.id];
    return mode === "review" ? reviewDuration : 0;
  }

  function tick(now) {
    if (!Number.isFinite(now) || now < lastTime) return;
    lastTime = now;
    if (startedAt === undefined) return;

    elapsed = Math.min(baseElapsed + (now - startedAt), duration());
    if (elapsed < duration()) return;
    startedAt = undefined;
    playing = false;
    if (transition) {
      scene = transition.to;
      routeScene = scene;
      transition = null;
      elapsed = 0;
    }
  }

  function setMode(nextMode) {
    if (mode === nextMode || !["review", "route"].includes(nextMode)) return;
    mode = nextMode;
    scene = mode === "route" ? routeScene : scene;
    transition = null;
    elapsed = 0;
    playing = false;
  }

  function selectScene(id) {
    if (mode !== "review" || !sceneById.has(id)) return;
    scene = sceneById.get(id);
    if (route.includes(scene)) routeScene = scene;
    elapsed = 0;
    playing = false;
  }

  function seek(time) {
    if (mode !== "review" || !Number.isFinite(time)) return;
    elapsed = Math.max(0, Math.min(time, reviewDuration));
    playing = false;
  }

  function togglePlay() {
    if (mode !== "review") return;
    if (elapsed === reviewDuration) elapsed = 0;
    playing = !playing;
  }

  function navigate(direction) {
    if (mode !== "route" || transition || (direction !== -1 && direction !== 1)) return;
    const to = route[route.indexOf(scene) + direction];
    if (!to) return;
    const id = direction === 1 ? scene.exit : "reverse";
    transition = { id, to };
    elapsed = 0;
  }

  const commands = { setMode, selectScene, seek, togglePlay, navigate, restart: () => seek(0) };

  function dispatch(type, now, value) {
    tick(now);
    if (type === "inventory") {
      inventory = Boolean(value);
    } else if (!inventory && Object.hasOwn(commands, type)) {
      commands[type](value);
    }
    if (inventory || (!playing && !transition)) {
      startedAt = undefined;
    } else if (startedAt === undefined) {
      startedAt = lastTime;
      baseElapsed = elapsed;
    }
    return snapshot();
  }

  function snapshot() {
    const total = duration();
    const progress = total ? elapsed / total : 0;
    const routeIndex = route.indexOf(scene);
    return {
      mode,
      scene,
      transition,
      elapsed,
      duration: total,
      progress,
      frameProgress: transition ? fadeCurve(progress) : reviewCurve(progress),
      playing,
      inventory,
      running: !inventory && Boolean(playing || transition),
      canGoBack: !inventory && !transition && routeIndex > 0,
      canGoForward: !inventory && !transition && routeIndex >= 0 && routeIndex < route.length - 1,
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
