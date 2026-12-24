import { createClock, createWheelGesture, scenes } from "./clock.mjs";
import { drawScene, visibleScene } from "../src/render/motion.mjs";
import { setupPanels, setupReader } from "../src/ui/panels.mjs";
import { setupSpeech } from "../src/ui/messages.mjs";
import { floorOffset, shrineFeetOffset } from "../src/render/motion-scenes.mjs";
import { createShrineView } from "../src/ui/shrine-view.mjs";
import { createHearthDepth, createHearthReveal } from "../src/render/hearth-reveal.mjs";
import { createDotFlow } from "../src/render/bonfire-flow.mjs";
import { createFireContact } from "../src/render/fire-contact.mjs";
import { setupAudio } from "./bonfire-audio.mjs";
import { drawReaderDepth } from "../src/render/reader-depth.mjs";

const ui = Object.fromEntries([...document.querySelectorAll("[id]")].map((element) => [element.id, element]));
const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const params = new URLSearchParams(location.search);
const internal = local && params.has("revision");
const compareOriginal = local && params.has("sinParallax");
document.documentElement.classList.toggle("internal", internal);
const seconds = new Intl.NumberFormat("es", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const formatTime = (ms) => `${seconds.format(ms / 1000)} s`;
const directions = new Map([
  ["ArrowUp", -1], ["ArrowLeft", -1], ["PageUp", -1],
  ["ArrowDown", 1], ["ArrowRight", 1], ["PageDown", 1],
]);
const textInputTypes = new Set(["text", "search", "email", "number", "password", "tel", "url"]);
const sceneHints = {
  hoguera: "Habla con el caballero, pulsa la hoguera para viajar o desplaza la rueda para iniciar la secuencia.",
  santuario: "Habla con el caballero o la Guardiana. Pulsa el trono para descargar el CV, las velas del arco central para explorar la trayectoria o la marca del suelo para leer Sobre mí.",
  herreria: "Selecciona una disciplina para leer su ficha. Continúa hacia la señal.",
  contacto: "Pulsa la señal de saponita para abrir el contacto.",
  "hoguera-archivos": "Pulsa la hoguera para viajar o avanza para abrir el lector.",
  archivos: "Elige una nota o pulsa «Volver a Grandes Archivos» para regresar a la hoguera.",
};
const canvasDescriptions = {
  hoguera: "Caballero sentado de espaldas frente a una hoguera, entre ruinas oscuras.",
  santuario: "Escalinata frontal bajo una sucesión de arcos, con la Guardiana a la derecha.",
  herreria: "Herrero y yunque entre un espadón vertical en la pared izquierda y un escudo con espadas cruzadas en la derecha.",
  contacto: "Señal luminosa de saponita sobre un suelo oscuro.",
  "hoguera-archivos": "Libros y estantes oscuros alrededor de una hoguera.",
  archivos: "Grandes Archivos.",
};

const clamp = (value) => Math.min(1, Math.max(0, value));
const interval = (time, [start, end]) => clamp((time - start) / (end - start));
const curves = {
  linear: (x) => x,
  easeInOutSine: (x) => (1 - Math.cos(Math.PI * x)) / 2,
  easeOutCubic: (x) => 1 - (1 - x) ** 3,
};

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function isTyping(target) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.matches("textarea, [role='textbox']")
    || (target instanceof HTMLInputElement && textInputTypes.has(target.type));
}

function position(element, x, y) {
  element.style.setProperty("--x", `${x * 100}%`);
  element.style.setProperty("--y", `${y * 100}%`);
}

async function setup() {
  async function loadConfig(name) {
    const response = await fetch(`../config/${name}.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudo cargar ${name}.json (HTTP ${response.status}).`);
    return response.json();
  }
  const [config, { hitos }, samples] = await Promise.all([
    loadConfig("timeline"), loadConfig("trayectoria"), loadConfig("inventario-muestra"),
  ]);
  const clock = createClock(config);
  const wheel = createWheelGesture(config);
  const { width, height } = config.viewport ?? {};
  if (![width, height].every((value) => Number.isInteger(value) && value > 0)) throw new Error("El viewport requiere dos dimensiones positivas.");

  const timings = config.transitions;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = ui["scene-canvas"];
  canvas.width = width;
  canvas.height = height;
  const reveal = internal ? null : createHearthReveal(config.hearthReveal);
  const depth = !internal && !compareOriginal && config.hearthDepth ? createHearthDepth(config.hearthDepth) : null;
  const flow = depth && config.bonfire ? createDotFlow(config.bonfire) : null;
  const mapDepth = depth && createHearthDepth(config.hearthDepth);
  let flowOwner;
  const fire = flow ? createFireContact() : null;
  const sceneDialogOpen = () => ui.travel.open || ui.contact.open || ui["forge-detail"].open;
  const hideAudio = internal || compareOriginal;
  ui["bonfire-audio"].hidden = ui["music-audio"].hidden = hideAudio;
  const updateAudio = hideAudio ? null : setupAudio(ui, config);
  if (reveal) {
    // Los controles HTML y las velas comparten el puntero con el dibujo.
    const visual = ui.stage;
    function point(event) {
      const state = clock.snapshot();
      const reading = state.scene.id === "archivos" && !state.transition && flow;
      if (!reveal.enabled && !(reading && !state.inventory)) return;
      const touch = event.pointerType !== "mouse" && flow && event.isPrimary;
      if ((!touch && event.pointerType !== "mouse") || reducedMotion.matches) {
        reveal.reset();
        return;
      }
      const target = reading ? ui.reader : visual.hasAttribute("data-shrine") ? ui["shrine-map"] : canvas;
      const bounds = target.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom || event.target.closest(".stage-actions, #about-panel, #speech")) {
        reveal.leave();
        flow?.leave();
        fire?.leave();
        return;
      }
      const x = (event.clientX - bounds.left) * width / bounds.width;
      const y = (event.clientY - bounds.top) * height / bounds.height;
      fire?.move(x, y, event.type === "pointerdown");
      if (flow) {
        if ((state.transition && !state.manual) || state.inventory || state.zoneTitle || sceneDialogOpen()) return;
        flow.move(x, y, touch);
        if (!touch) (state.consultation ? mapDepth : depth).move(x, y, state);
      } else if (!touch) reveal.move(x, y);
    }
    visual.addEventListener("pointermove", point);
    visual.addEventListener("pointerdown", point);
    visual.addEventListener("pointerup", event => {
      if (event.pointerType !== "mouse") endGesture();
    });
    function endGesture() {
      flow?.leave();
      fire?.leave();
    }
    for (const type of ["pointerleave", "pointercancel"]) visual.addEventListener(type, endGesture);
    for (const type of ["blur", "resize"]) window.addEventListener(type, endGesture);
    visual.addEventListener("pointerleave", reveal.leave);
    visual.addEventListener("pointercancel", reveal.reset);
    window.addEventListener("blur", reveal.leave);
    window.addEventListener("resize", reveal.reset);
    // La rueda puede detener T02 en cualquier fotograma. Repintar la máscara
    // al mover o retirar el ratón sin hacer avanzar el fundido de la escena.
    function refreshPointer() {
      if (!animationId && reveal.enabled && clock.snapshot().manual) {
        animationId = requestAnimationFrame(animate);
      }
    }
    for (const type of ["pointermove", "pointerleave", "pointercancel"]) visual.addEventListener(type, refreshPointer);
    window.addEventListener("blur", refreshPointer);
    window.addEventListener("resize", refreshPointer);
  }
  let displayWidth = 0;
  function pixelSize(cssSize, measured) {
    const expected = Math.round(cssSize * window.devicePixelRatio);
    // Algunas vistas emuladas informan el tamaño CSS incluso en pantallas HiDPI.
    return Math.abs(measured - expected) <= 1 ? measured : expected;
  }
  const resize = new ResizeObserver(([entry]) => {
    const box = entry.contentRect;
    if (!box.width || !box.height) return;
    // El visor de revisión conserva la resolución de referencia para comparar clips.
    const pixels = entry.devicePixelContentBoxSize?.[0];
    const w = internal ? width : pixelSize(box.width, pixels?.inlineSize);
    const h = internal ? height : pixelSize(box.height, pixels?.blockSize);
    if (displayWidth === box.width && canvas.width === w && canvas.height === h) return;
    displayWidth = box.width;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const state = clock.snapshot();
    render(state, true);
  });
  const nativePixels = "devicePixelContentBoxSize" in ResizeObserverEntry.prototype;
  resize.observe(canvas, { box: nativePixels && !internal ? "device-pixel-content-box" : "content-box" });
  ui.stage.style.setProperty("--viewport-ratio", `${width} / ${height}`);
  ui.workspace.style.setProperty("--frame-width", `${100 * width / height}dvh`);
  ui.inventory.style.setProperty("--dialog-duration", `${timings.inventory.duration}s`);
  ui["forge-detail"].style.setProperty("--dialog-duration", `${timings.detail.duration}s`);
  ui.contact.style.setProperty("--dialog-duration", `${timings.contact.duration}s`);
  ui["item-detail"].style.setProperty("--dialog-duration", `${timings.detail.duration}s`);
  ui.stage.style.setProperty("--shrine-hover", `${config.shrine.hover}s`);
  ui.stage.style.setProperty("--shrine-sparks", `${config.shrine.sparks}s`);
  for (const [index, label] of [...ui["forge-labels"].children].entries()) {
    position(label, index < 3 ? .18 : .82, [.34, .50, .66][index % 3]);
  }

  const sceneButtons = new Map();
  for (const scene of scenes) {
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

  let animationId = 0;
  let previousScene;
  let aboutOpen = false;
  const speech = setupSpeech(ui, () => {
    if (aboutOpen) {
      aboutOpen = false;
      render(clock.snapshot());
    }
  });
  let wheelConsumed = false;
  let lastWheel = -Infinity;
  const fade = (time, range) => curves[config.easing.fade](interval(time, range));
  const panels = setupPanels(ui, { act, lockGesture, formatTime, hitos, samples });
  const shrine = createShrineView({
    layer: ui["shrine-map"], info: ui["shrine-info"], canvas, hitos,
    onReturn: returnFromLights,
  });
  let wasConsulting = false;
  let focusLightsOnEntry = false;
  setupReader(ui);

  function renderLayers(state, pose) {
    const { scene, transition, elapsed, zoneTitle } = state;
    const source = scene.id;
    const destination = transition?.to.id;
    const id = transition?.id;
    const time = elapsed / 1000;
    const leavingReader = source === "archivos" && transition;
    const enteringReader = destination === "archivos" && id === "T07";
    const readerVisible = source === "archivos" || (enteringReader && time >= timings.T07.reveal[0]);

    // Resize the mobile reader under black, once the fire and embers are gone.
    const reading = leavingReader ? time < timings[id].black[0] :
      source === "archivos" || (enteringReader && time >= timings.T07.black[0]);
    ui.stage.dataset.reading = String(reading);
    ui.reader.hidden = !readerVisible;
    ui.reader.inert = Boolean(transition);
    if (readerVisible) {
      const reveal = enteringReader ? fade(time, timings.T07.reveal) : 1;
      const opacity = leavingReader ? 1 - fade(time, timings[id].fadeOut) : 1;
      ui.reader.style.setProperty("--reader-cut", `${(1 - reveal) * 100}%`);
      ui.reader.style.setProperty("--reader-alpha", opacity);
    }
    canvas.setAttribute("aria-label", canvasDescriptions[source]);
    canvas.setAttribute("aria-hidden", String(Boolean(state.consultation) || (source === "archivos" && !transition)));

    if (source !== previousScene) {
      aboutOpen = false;
      previousScene = source;
    }
    const outgoingFade = id === "T02" ? timings.T02.fade : timings[id]?.fadeOut;
    const opacity = outgoingFade ? 1 - fade(time, outgoingFade) : Number(!transition);
    ui["about-panel"].hidden = !aboutOpen || opacity === 0 || Boolean(state.consultation);
    ui["about-panel"].style.opacity = opacity;
    ui["about-panel"].inert = Boolean(transition);
    const frontal = source === "santuario" && !transition && !state.consultation;
    function anchor(id, x, y, plane) {
      position(ui[id], x + (plane?.x ?? 0) / width, y + (plane?.y ?? 0) / height);
    }
    const atFire = source === "hoguera" && !transition && !zoneTitle;
    ui["hearth-knight"].hidden = !atFire;
    ui["shrine-knight"].hidden = ui["shrine-keeper"].hidden = !frontal;
    if (atFire) anchor("hearth-knight", 720 / width, 460 / height, floorOffset(pose, 587));
    if (frontal) {
      const offset = shrineFeetOffset(pose);
      anchor("shrine-knight", 363 / width, 496 / height, offset);
      anchor("shrine-keeper", 900 / width, 496 / height, offset);
      anchor("shrine-cv", .50, .37, pose?.columns);
      anchor("shrine-candles", .50, .758, pose?.columns);
      anchor("about-hotspot", .50, .84, pose?.ground);
    }
    speech.update();
    for (const id of ["shrine-cv", "shrine-candles", "about-hotspot"]) ui[id].hidden = !frontal;
    ui["about-hotspot"].setAttribute("aria-expanded", String(aboutOpen));
    ui["contact-hotspot"].hidden = source !== "contacto" || Boolean(transition);
    if (!ui["contact-hotspot"].hidden) anchor("contact-hotspot", .50, .76, pose?.ground);
    ui["fire-hotspot"].hidden = !["hoguera", "hoguera-archivos"].includes(source) || Boolean(transition);
    if (!ui["fire-hotspot"].hidden) {
      const inArchives = source === "hoguera-archivos";
      anchor("fire-hotspot", inArchives ? .48 : .42, inArchives ? .70 : .69, pose?.ground);
    }

    const forgeLabels = ui["forge-labels"];
    const forgeReveal = id === "T02" ? curves[config.easing.impact](interval(time, timings.T02.reveal)) : 0;
    const returningToForge = id === "reverse" && destination === "herreria";
    forgeLabels.hidden = source !== "herreria" && !returningToForge && forgeReveal === 0;
    forgeLabels.inert = Boolean(transition);
    forgeLabels.style.opacity = returningToForge ? fade(time, timings.reverse.fadeIn)
      : source === "herreria" ? opacity : 1;
    forgeLabels.style.clipPath = id === "T02"
      ? `ellipse(${forgeReveal * 900 / 1280 * 100}% ${forgeReveal * 900 / 720 * 100}% at 50% 60%)`
      : "";

    const zone = ui["zone-title"];
    zone.hidden = !zoneTitle;
    if (zoneTitle) {
      const { fadeIn, fadeOut } = timings.zoneTitle;
      const alpha = Math.min(fade(time, fadeIn), 1 - fade(time, fadeOut));
      setText(zone.firstElementChild, zoneTitle);
      zone.style.setProperty("--zone-opacity", alpha);
    }
  }

  function render(state, resized = false) {
    const { scene, transition, progress, elapsed, duration, playing, inventory } = state;
    const review = state.mode === "review";
    const title = transition ? `${scene.name} → ${transition.to.name}` : scene.name;
    const artwork = visibleScene(state, timings);
    const monochrome = !internal && (artwork !== "archivos" || Boolean(transition));
    ui.workspace.toggleAttribute("data-monochrome", monochrome);
    ui.inventory.toggleAttribute("data-hearth", !internal && scene.id === "hoguera" && !transition);
    const color = reveal?.frame(state, reducedMotion.matches || sceneDialogOpen(), artwork, performance.now());
    const pose = depth?.frame(state, artwork, reducedMotion.matches);
    const map = state.consultation;
    const enhanced = flow && !reducedMotion.matches;
    const onMap = map && map.progress === 1 && !map.returning;
    const owner = onMap ? "velas" : artwork;
    const interactive = enhanced && artwork === scene.id && !state.zoneTitle && !sceneDialogOpen()
      && (!map || onMap) && (!transition || (artwork !== "archivos" && elapsed < timings[transition.id].black[0] * 1000));
    const changedScene = owner !== flowOwner;
    if (!interactive || changedScene) flow?.reset();
    flowOwner = owner;
    const currentFlow = interactive ? flow : null;
    const mapPose = mapDepth?.frame(state, map ? scene.id : null, reducedMotion.matches);
    if (currentFlow && !inventory) {
      const target = onMap ? ui["shrine-map"] : artwork === "archivos" ? ui.reader : null;
      const clockTime = map?.time ?? (artwork === "santuario" ? performance.now() : elapsed);
      currentFlow.frame(clockTime, Boolean(transition && !state.manual), target?.clientWidth || displayWidth, target?.clientHeight);
    }
    const canTouch = !transition && !inventory && !state.zoneTitle && !reducedMotion.matches
      && !sceneDialogOpen() && (!map || (map.progress === 1 && !map.returning));
    const contact = fire?.begin(canTouch ? (map ? "velas" : scene.id) : null, map?.time ?? elapsed);
    if ((resized || !state.consultation || !wasConsulting) && (scene.id !== "archivos" || transition)) {
      drawScene(canvas, { ...state, reducedMotion: reducedMotion.matches, nativeGrid: !internal, monochrome, ambience: Boolean(depth),
        reveal: enhanced ? null : color, pose, flow: map ? null : currentFlow,
        fire: map ? null : contact, atmosphere: enhanced && artwork === "hoguera" ? config.bonfire : null }, config, displayWidth);
    }
    updateAudio?.(state);
    renderLayers(state, pose);
    const reading = currentFlow && artwork === "archivos";
    ui["reader-dots"].hidden = !reading;
    if (reading && !inventory) drawReaderDepth(ui["reader-dots"], pose, currentFlow, resized || changedScene, config.hearthDepth.columns);
    if (state.consultation) {
      shrine.render(map.progress, map.time, config.shrine, reducedMotion.matches, monochrome, color, contact, mapPose, currentFlow);
      if (focusLightsOnEntry && state.consultation.progress === 1 && !inventory) {
        focusLightsOnEntry = false;
        if (document.activeElement === ui.stage) ui["shrine-map"].querySelector("button")?.focus({ preventScroll: true });
      }
    } else if (wasConsulting) {
      focusLightsOnEntry = false;
      shrine.reset();
      lockGesture();
      if (!transition) ui["shrine-candles"].focus({ preventScroll: true });
    }
    if (wasConsulting !== Boolean(state.consultation)) {
      wasConsulting = Boolean(state.consultation);
      for (const id of ["mode-route", "mode-review", "route-controls", "review-controls", "review-library"]) ui[id].inert = wasConsulting;
    }

    setText(ui["scene-title"], title);
    const hint = state.manual
      ? "Continúa con la rueda para completar el fundido, o invierte el gesto para volver."
      : "La transición completa su curso con el reloj.";
    const description = review && scene.id !== "santuario" ? scene.description : sceneHints[scene.id];
    setText(ui["scene-description"], state.consultation ? "Selecciona una luz para ver su ficha. Desplázate para volver al Santuario." : transition ? (review ? `Clip ${transition.id === "reverse" ? "de retroceso" : transition.id}` : hint) : description);
    let status = "En recorrido";
    if (inventory) status = "En pausa · Inventario";
    else if (state.consultation) status = "Trayectoria";
    else if (review) status = playing ? "En reproducción" : "En pausa";
    else if (state.manual) status = "Fundido con rueda";
    else if (transition) status = "En transición";
    setText(ui.status, status);

    if (ui.workspace.dataset.mode !== state.mode) {
      ui.workspace.dataset.mode = state.mode;
      ui["mode-review"].setAttribute("aria-pressed", String(review));
      ui["mode-route"].setAttribute("aria-pressed", String(!review));
      ui["review-controls"].hidden = !review;
      ui["route-controls"].hidden = review;
      ui["review-library"].hidden = !review;
    }
    const atHome = !transition && ["hoguera", "hoguera-archivos"].includes(scene.id);
    if (inventory) {
      ui["dark-sign"].disabled = atHome || transition?.id === "T04" || Boolean(state.consultation?.home);
      ui["dark-sign"].title = atHome ? "Ya estás en la hoguera de esta zona" : "Volver a la hoguera";
    }

    if (review) {
      for (const [id, button] of sceneButtons) button.setAttribute("aria-current", String(!transition && id === scene.id));
      ui["clip-select"].value = transition?.id ?? "";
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
      ui["route-timeline"].hidden = !transition;
      if (transition) {
        ui["route-progress"].value = progress;
        setText(ui["route-time"], `${formatTime(elapsed)} / ${formatTime(duration)}`);
      }
    }
  }

  function update(state) {
    render(state);
    const animateFrame = state.running || (state.manual && !state.inventory && (flow?.settling() || reveal?.fading()));
    if (animateFrame && !animationId) animationId = requestAnimationFrame(animate);
    if (!animateFrame && animationId) {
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
    // Los controles de revisión y de recorrido pueden quedar debajo del visor.
    if (["selectScene", "previewClip", "setMode", "navigate", "home", "travel"].includes(type)
      && !ui.workspace.hidden && ui.stage.getBoundingClientRect().top < ui.topbar.getBoundingClientRect().bottom) {
      ui.stage.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return state;
  }

  function lockGesture() {
    wheel.lock();
    wheelConsumed = true;
  }

  function navigate(direction) {
    lockGesture();
    act("navigate", direction);
  }

  for (const mode of ["review", "route"]) {
    if (!internal) continue;
    ui[`mode-${mode}`].addEventListener("click", () => {
      lockGesture();
      act("setMode", mode);
    });
  }
  ui.play.addEventListener("click", () => act("togglePlay"));
  ui.restart.addEventListener("click", () => act("restart"));
  ui.scrubber.addEventListener("input", () => act("seek", ui.scrubber.valueAsNumber));
  ui["clip-select"].addEventListener("change", (event) => {
    if (event.target.value) act("previewClip", event.target.value);
    else act("selectScene", clock.snapshot().scene.id);
  });
  ui.back.addEventListener("click", () => navigate(-1));
  ui.next.addEventListener("click", () => navigate(1));
  function returnFromLights() {
    lockGesture();
    act("closeShrine");
  }
  ui["fire-hotspot"].addEventListener("click", () => panels.openTravel(clock.snapshot().scene.id === "hoguera-archivos"));
  ui["contact-hotspot"].addEventListener("click", panels.openContact);
  ui["shrine-candles"].addEventListener("click", (event) => {
    lockGesture();
    focusLightsOnEntry = event.detail === 0;
    if (focusLightsOnEntry) ui.stage.focus({ preventScroll: true });
    act("openShrine");
  });
  function toggleAbout() {
    speech.close();
    aboutOpen = !aboutOpen;
    if (aboutOpen) panels.showAbout(0);
    render(clock.snapshot());
    ui[aboutOpen ? "about-close" : "about-hotspot"].focus({ preventScroll: true });
  }
  ui["about-hotspot"].addEventListener("click", toggleAbout);
  ui["about-close"].addEventListener("click", toggleAbout);

  function readingMessage(target) {
    const panel = target.closest?.("#speech") ? ui["speech-text"] : target.closest?.("#about-panel");
    return panel && panel.scrollHeight > panel.clientHeight;
  }

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
    if (event.key.toLowerCase() === "i") {
      event.preventDefault();
      if (!event.repeat) panels.toggleInventory();
      return;
    }

    if (event.key === "Escape" && !ui.speech.hidden && !document.querySelector("dialog[open]")) {
      event.preventDefault();
      speech.close(true);
      return;
    }
    const direction = directions.get(event.key);
    if (direction && readingMessage(event.target)) return;
    const state = clock.snapshot();
    if (event.key === "Escape" && aboutOpen && !ui["about-panel"].hidden && !document.querySelector("dialog[open]")) {
      event.preventDefault();
      toggleAbout();
      return;
    }
    if (state.consultation && !document.querySelector("dialog[open]")) {
      if (["Escape", "PageUp", "PageDown"].includes(event.key)) { event.preventDefault(); returnFromLights(); }
      if (direction && ui.stage.contains(event.target)) event.preventDefault();
      return;
    }
    if (!direction || state.mode !== "route" || state.scene.id === "archivos"
      || document.querySelector("dialog[open]")
      || event.target instanceof Element && event.target.closest("input, select, #reader")) return;
    event.preventDefault();
    if (!event.repeat) navigate(direction);
  });

  let touchStart;
  ui.stage.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 && clock.snapshot().consultation ? event.touches[0] : null;
  }, { passive: true });
  ui.stage.addEventListener("touchmove", (event) => {
    if (!touchStart || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - touchStart.clientX;
    const dy = event.touches[0].clientY - touchStart.clientY;
    if (Math.abs(dy) > Math.max(28, Math.abs(dx))) {
      touchStart = null;
      returnFromLights();
    }
  }, { passive: true });

  document.addEventListener("wheel", (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const now = performance.now();
    const modal = document.querySelector("dialog[open]");
    if (modal) {
      lastWheel = now;
      wheel.consume(event.deltaY, now, true);
      lockGesture();
      return;
    }
    // Tras pulsar al caballero, la rueda también lee el relato sin mover el ratón.
    const story = ui["speech-text"];
    if (!ui.speech.hidden && story.scrollHeight > story.clientHeight &&
        (ui.speech.contains(event.target) || event.target.closest?.(".speaker[aria-expanded=true]"))) {
      if (!story.contains(event.target)) {
        event.preventDefault();
        story.scrollTop += event.deltaY * [1, 16, story.clientHeight][event.deltaMode];
      }
      return;
    }
    if (readingMessage(event.target)) return;
    const current = clock.snapshot();
    if (current.consultation && event.deltaY) {
      event.preventDefault();
      lastWheel = now;
      if (!current.consultation.returning) returnFromLights();
      return;
    }
    if (current.mode !== "route" || current.scene.id === "archivos") return;
    const overStage = event.target instanceof Node && ui.stage.contains(event.target);
    if (!overStage && document.documentElement.scrollHeight > innerHeight + 1) return;
    event.preventDefault();

    if (now - lastWheel >= config.scroll.rearmMs) wheelConsumed = false;
    lastWheel = now;
    clock.tick(now);
    const state = clock.snapshot();
    const units = [1, 16, ui.stage.clientHeight];
    const delta = event.deltaY * units[event.deltaMode];
    if (state.transition && !state.manual) lockGesture();
    if (!wheelConsumed && (state.manual || (!state.transition && state.scene.id === "santuario" && delta > 0))) {
      wheel.consume(delta, now, true);
      const nextState = act("wheelFade", delta, now);
      if (!nextState.manual) lockGesture();
      return;
    }
    const direction = wheel.consume(delta, now, wheelConsumed);
    if (direction) {
      lockGesture();
      act("navigate", direction, now);
    } else {
      update(state);
    }
  }, { passive: false });

  act("setMode", "route");
  ui.workspace.hidden = false;
  ui["load-status"].hidden = true;
  ui["open-inventory"].disabled = false;
  if (internal) ui["mode-route"].disabled = ui["mode-review"].disabled = false;
}

setup().catch((error) => {
  ui["load-status"].textContent = `${error.message} Abre el animatic desde el servidor local indicado en el README.`;
});
