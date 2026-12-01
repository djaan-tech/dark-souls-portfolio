import { createClock, createWheelGesture, scenes } from "./clock.mjs";

const byId = (id) => document.getElementById(id);
const ui = Object.fromEntries([...document.querySelectorAll("[id]")].map((element) => [element.id, element]));
const seconds = new Intl.NumberFormat("es", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const formatTime = (ms) => `${seconds.format(ms / 1000)} s`;
const directions = new Map([
  ["ArrowUp", -1], ["ArrowLeft", -1], ["PageUp", -1],
  ["ArrowDown", 1], ["ArrowRight", 1], ["PageDown", 1],
]);
const textInputTypes = new Set(["text", "search", "email", "number", "password", "tel", "url"]);

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.matches("textarea, [role='textbox']")
    || (target instanceof HTMLInputElement && textInputTypes.has(target.type));
}

async function setup() {
  const response = await fetch("../config/timeline.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`No se pudo cargar config/timeline.json (HTTP ${response.status}).`);
  const config = await response.json();
  const clock = createClock(config);
  const wheel = createWheelGesture(config);
  const { width, height } = config.viewport ?? {};
  if (![width, height].every((value) => Number.isFinite(value) && value > 0)) {
    throw new Error("viewport.width y viewport.height deben ser números mayores que cero.");
  }
  ui.stage.style.setProperty("--viewport-ratio", `${width} / ${height}`);

  const frames = new Map();
  const sceneButtons = new Map();
  let animationId = 0;
  let previousFocus;
  for (const scene of scenes) {
    const frame = new Image(width, height);
    frame.className = "frame";
    frame.alt = `Esquema de ${scene.name}.`;
    frame.src = `../secciones/${scene.folder}/wireframe.svg`;
    frame.hidden = true;
    ui.frames.append(frame);
    frames.set(scene.id, frame);

    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.scene = scene.id;
    button.textContent = scene.name;
    button.addEventListener("click", () => act("selectScene", scene.id));
    item.append(button);
    ui["scene-list"].append(item);
    sceneButtons.set(scene.id, button);
  }

  function render(state) {
    const { scene, transition, progress, frameProgress, elapsed, duration, playing, inventory } = state;
    const inReview = state.mode === "review";
    const title = transition ? `${scene.name} → ${transition.to.name}` : scene.name;
    for (const [id, frame] of frames) {
      const current = scene.id === id;
      const incoming = transition?.to.id === id;
      frame.hidden = !current && !incoming;
      if (frame.hidden) continue;
      frame.style.opacity = incoming ? frameProgress : 1;
      frame.style.zIndex = incoming ? "1" : "0";
      frame.style.setProperty("--zoom", inReview ? 1 + .02 * frameProgress : 1);
    }

    setText(ui["scene-title"], title);
    setText(ui["scene-description"], transition ? "Fundido de diagnóstico entre esquemas." : scene.description);
    let status = "En espera";
    if (inventory) status = "En pausa · Inventario";
    else if (transition) status = "En transición";
    else if (playing) status = "En reproducción";
    else if (inReview) status = "En pausa";
    setText(ui.status, status);
    ui.stage.style.setProperty("--progress", progress);

    ui["mode-review"].setAttribute("aria-pressed", String(inReview));
    ui["mode-route"].setAttribute("aria-pressed", String(!inReview));
    ui["review-controls"].hidden = !inReview;
    ui["route-controls"].hidden = inReview;
    for (const [id, button] of sceneButtons) {
      button.setAttribute("aria-current", String(id === scene.id));
      button.setAttribute("aria-disabled", String(!inReview));
      button.tabIndex = inReview ? 0 : -1;
    }
    setText(ui["mode-help"], inReview
      ? "Elige un esquema y mueve el deslizador para revisar un instante."
      : "Usa la rueda sobre el visor, las flechas, Re Pág y Av Pág o los botones.");

    if (inReview) {
      setText(ui["current-time"], formatTime(elapsed));
      setText(ui["total-time"], formatTime(duration));
      ui.scrubber.max = duration;
      ui.scrubber.valueAsNumber = elapsed;
      ui.scrubber.setAttribute("aria-valuetext", formatTime(elapsed));
      setText(ui["play-icon"], playing ? "Ⅱ" : "▶");
      setText(ui["play-label"], playing ? "Pausar" : "Reproducir");
    } else {
      ui.back.setAttribute("aria-disabled", String(!state.canGoBack));
      ui.next.setAttribute("aria-disabled", String(!state.canGoForward));
      ui["route-progress"].value = progress;
      setText(ui["route-time"], transition ? `${formatTime(elapsed)} / ${formatTime(duration)}` : "—");
    }
  }

  function update(state) {
    render(state);
    if (state.running && !animationId) animationId = requestAnimationFrame(animate);
    if (!state.running && animationId) {
      cancelAnimationFrame(animationId);
      animationId = 0;
    }
  }

  function animate() {
    animationId = 0;
    clock.tick(performance.now());
    update(clock.snapshot());
  }

  function act(type, value, now = performance.now()) {
    const state = clock.dispatch(type, now, value);
    update(state);
    return state;
  }

  function toggleInventory() {
    wheel.lock();
    if (ui.inventory.open) {
      ui.inventory.close();
      act("inventory", false);
      const restore = previousFocus instanceof HTMLElement && previousFocus.isConnected && previousFocus !== document.body
        ? previousFocus
        : ui["open-inventory"];
      restore.focus({ preventScroll: true });
      return;
    }
    previousFocus = document.activeElement;
    const state = act("inventory", true);
    setText(ui["inventory-scene"], ui["scene-title"].textContent);
    setText(ui["inventory-time"], formatTime(state.elapsed));
    ui.inventory.showModal();
  }

  function navigate(direction) {
    wheel.lock();
    act("navigate", direction);
  }

  ui["mode-review"].addEventListener("click", () => {
    wheel.lock();
    act("setMode", "review");
  });
  ui["mode-route"].addEventListener("click", () => {
    wheel.lock();
    act("setMode", "route");
  });
  ui.play.addEventListener("click", () => act("togglePlay"));
  ui.restart.addEventListener("click", () => act("restart"));
  ui.scrubber.addEventListener("input", () => act("seek", ui.scrubber.valueAsNumber));
  ui.back.addEventListener("click", () => navigate(-1));
  ui.next.addEventListener("click", () => navigate(1));
  ui["open-inventory"].addEventListener("click", toggleInventory);
  ui["close-inventory"].addEventListener("click", toggleInventory);
  ui.inventory.addEventListener("cancel", (event) => {
    event.preventDefault();
    toggleInventory();
  });
  ui.inventory.addEventListener("wheel", (event) => wheel.consume(event.deltaY, performance.now(), true));

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
    if (event.key.toLowerCase() === "i") {
      event.preventDefault();
      if (!event.repeat) toggleInventory();
      return;
    }

    const direction = directions.get(event.key);
    if (!direction || ui.inventory.open || clock.snapshot().mode !== "route"
      || (event.target instanceof HTMLElement && event.target.matches("input, select"))) return;
    event.preventDefault();
    if (!event.repeat) navigate(direction);
  });

  ui.stage.addEventListener("wheel", (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || clock.snapshot().mode !== "route") return;
    event.preventDefault();
    const now = performance.now();
    clock.tick(now);
    const state = clock.snapshot();
    const units = [1, 16, ui.stage.clientHeight];
    const direction = wheel.consume(event.deltaY * units[event.deltaMode], now, Boolean(state.transition || state.inventory));
    if (direction) act("navigate", direction, now);
    else update(state);
  }, { passive: false });

  render(clock.snapshot());
  ui.workspace.hidden = false;
  ui["load-status"].hidden = true;
  ui["mode-review"].disabled = false;
  ui["mode-route"].disabled = false;
  ui["open-inventory"].disabled = false;
}

setup().catch((error) => {
  byId("load-status").textContent = `${error.message} Abre el animatic desde el servidor local indicado en el README.`;
});
