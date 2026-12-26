import { W, H, TAU, clamp, mix, smooth, random, line, rect, backdrop, softLight, sparkDot } from "./motion-primitives.mjs";
import { fires, strike, hearth, hearthTitle, shrine, shop, sparks, contact, readerBackdrop } from "./motion-scenes.mjs";
import { drawAtmosphere } from "./atmosphere.mjs";
import { dotPainter } from "./ascii-dots.mjs";
import { revealLighting } from "./hearth-reveal.mjs";
import { applyDotFlow } from "./surface-flow.mjs";

const easing = {
  linear: (t) => t,
  easeInOutSine: (t) => (1 - Math.cos(Math.PI * t)) / 2,
  easeOutCubic: (t) => 1 - (1 - t) ** 3,
};

function progress(time, [start, end], curve = easing.linear) {
  return curve(clamp((time - start) / (end - start)));
}

function black(ctx, opacity = 1) {
  if (opacity > 0) rect(ctx, `rgba(0,0,0,${clamp(opacity)})`, 0, 0, W, H);
}

function revealTop(ctx, amount) {
  if (amount >= 1) return;
  const feather = 46;
  const edge = amount * (H + feather) - feather;
  const gradient = ctx.createLinearGradient(0, edge, 0, edge + feather);
  gradient.addColorStop(0, "transparent");
  gradient.addColorStop(1, "#000");
  rect(ctx, gradient, 0, Math.max(0, edge), W, H);
}

function coverBottom(ctx, edge, feather) {
  if (edge >= H) return;
  const gradient = ctx.createLinearGradient(0, edge, 0, edge + feather);
  gradient.addColorStop(0, "transparent");
  gradient.addColorStop(1, "#000");
  rect(ctx, gradient, 0, Math.max(0, edge), W, H);
}

function hammerLift(phase, impact, period) {
  if (phase <= impact) {
    const descent = clamp((phase - impact * .56) / (impact * .44));
    return 1 - descent ** 2;
  }
  return smooth(clamp((phase - impact) / ((period - impact) * .67)));
}

function forgeLoop(ctx, time, clip, layers, opacity = 1) {
  const phase = time % clip.loopPeriod;
  shop(ctx, time, hammerLift(phase, clip.loopImpact, clip.loopPeriod), layers, { opacity });
  const burst = (phase - clip.loopImpact) / clip.impactDecay;
  if (burst >= 0 && burst < 1) {
    layers.flash = (1 - burst) ** 3;
    const impact = layers.impact ?? strike;
    softLight(ctx, impact.x, impact.y, 98, 76, "#e29c5a", .66 * (1 - burst) ** 3);
    layers.fireSparks = display => sparks(display, burst, 32, 217, .88, 233, opacity, layers.referencePalette, impact);
  }
}

function sceneAt(ctx, scene, time, config, layers, opacity = 1) {
  switch (scene) {
    case "hoguera":
    case "hoguera-archivos":
      hearth(ctx, scene, time, 1, layers ? 0 : 1, layers, opacity);
      layers?.title(scene, opacity);
      break;
    case "santuario":
      shrine(ctx, time, { layers, visibility: () => opacity });
      break;
    case "herreria":
      forgeLoop(ctx, time, config.transitions.T02, layers, opacity);
      break;
    case "contacto":
      contact(ctx, time, 1, layers, opacity);
      break;
    case "archivos":
      readerBackdrop(ctx);
      break;
    default:
      break;
  }
}

function airborneEmbers(ctx, fire, time, clip, cameraY, alpha, dots = false, illuminate = false, particles = 1) {
  ctx.save();
  for (let i = 0; i < Math.round(110 * particles); i += 1) {
    const start = mix(clip.ignition[0], clip.burst[1], random(i + 8) ** .42);
    const age = time - start;
    if (age <= 0) continue;
    const velocity = 241 + random(i + 24) * 454;
    const drift = (random(i + 79) - .52) * (98 + age * 360);
    const x = fire.x + drift * Math.min(1, age * 3) + Math.sin(i + age * 5) * 17 * age;
    const y = fire.y - 36 - age * velocity + cameraY * .78 - (1 - Math.exp(-age * 6)) * 84;
    const length = (1 + random(i + 16) * 13) * (1 - .25 * age);
    ctx.globalAlpha = alpha * clamp(6 * age) * (.28 + random(i + .65) * .72) * clamp(length);
    const color = i % 4 === 1 ? "#ffe5b2" : "#e2944f";
    const width = .6 + random(i + .4) * 2.3;
    if (dots) {
      sparkDot(ctx, x, y, .9 + width * .62, color, illuminate, i % 4 === 1);
      if (length > 5) {
        ctx.fillStyle = color;
        ctx.globalAlpha *= .56;
        ctx.beginPath();
        ctx.arc(x + drift * .009, y + length * .53, .6 + width * .31, 0, TAU);
        ctx.fill();
      }
    } else {
      line(ctx, color, width, x, y, x + drift * .01, y + length);
    }
  }
  ctx.restore();
}

function followEmbers(ctx, scene, sourceTime, time, clip, curves, layers) {
  if (time >= clip.black[0]) return;
  const { ignition, burst, rise, fadeOut } = clip;
  const ascent = progress(time, rise, curves.camera);
  const cameraY = H * 1.1 * ascent;
  const flicker = progress(time, ignition);
  const eruption = time >= burst[0] && time < rise[0]
    ? Math.sin(Math.PI * progress(time, burst) ** .62)
    : 0;
  const opacity = 1 - progress(time, fadeOut, curves.fade);
  backdrop(ctx, "#070708", "#121011");
  if (cameraY < H) {
    const shake = (flicker + eruption * .8) * (1 - ascent) ** 3;
    ctx.save();
    const x = shake * Math.sin(time * 48) * 2.3;
    const y = cameraY + shake * Math.cos(time * 40) * 1.5;
    const titleOpacity = 1 - progress(time, [ignition[0], burst[1]], curves.camera);
    ctx.translate(x, y);
    hearth(ctx, scene, sourceTime + time, 1 + .26 * flicker + 1.7 * eruption, layers ? 0 : titleOpacity, layers, opacity);
    if (layers) layers.fireOffset = { x, y };
    if (titleOpacity > 0) layers?.title(scene, titleOpacity * opacity, x, y);
    ctx.restore();
  }
  if (layers) layers.embers = { scene, clip, cameraY, opacity };
  else airborneEmbers(ctx, fires[scene], time, clip, cameraY, opacity);
  black(ctx, 1 - opacity);
}

function bonfireToShrine(ctx, sourceTime, time, clip, curves, layers) {
  if (time < clip.black[1]) {
    followEmbers(ctx, "hoguera", sourceTime, time, clip, curves, layers);
    return;
  }
  const down = progress(time, clip.descend, curves.camera);
  const skyHeight = H * (1 - down);
  const slide = progress(time, clip.knightSlide, curves.camera);
  const opacity = progress(time, clip.arrivalFade, curves.fade);
  ctx.save();
  ctx.translate(0, skyHeight);
  shrine(ctx, time - clip.duration, {
    layers, skyHeight, visibility: () => opacity,
    knightX: mix(-87, 363, slide),
    message: progress(time, clip.messageReveal, curves.fade),
  });
  if (skyHeight > 0) {
    // Blend the upper edge of the vault into the sky as it enters the frame.
    backdrop(ctx, "#000", "rgba(0,0,0,0)", 0, Math.min(H * .14, skyHeight));
  }
  ctx.restore();
  black(ctx, 1 - opacity);
}

function forgeImpact(ctx, time, event, index, clip, curve, layers) {
  const age = (time - event) / clip.impactDecay;
  if (age < 0 || age >= 1) return;
  const flash = 1 - curve(age);
  layers.flash = flash;
  softLight(ctx, strike.x, strike.y, 73 + index * 75, 58 + index * 55, "#e69c56", flash * (.53 + index * .21));
  softLight(ctx, strike.x, strike.y - 2, 23 + index * 8, 15 + index * 7, "#ffebaa", flash);
  layers.fireSparks = display => sparks(display, age, 17 + 27 * index, 165 + 125 * index, .8 + .17 * index, 323 + 300 * index, 1, layers.referencePalette);
}

function shrineToForge(ctx, sourceTime, time, clip, curves, layers) {
  if (time < clip.fade[1]) {
    const feather = 90;
    const edge = H - progress(time, clip.fade, curves.fade) * (H + feather);
    shrine(ctx, sourceTime + time, {
      layers, visibility: y => clamp((edge + feather - y) / feather),
    });
    if (layers) layers.air.wipe = { edge, feather };
    coverBottom(ctx, edge, feather);
    return;
  }
  if (time < clip.black[1]) return;
  const thirdImpact = clip.impactTimes[2];
  if (time >= clip.reveal[0]) {
    const radius = progress(time, clip.reveal, curves.impact) * 900;
    ctx.save();
    ctx.beginPath();
    ctx.arc(strike.x, strike.y, radius, 0, Math.PI * 2);
    ctx.clip();
    shop(ctx, time - clip.duration, smooth(clamp((time - thirdImpact) / clip.impactDecay)), layers, { radius });
    ctx.restore();
  } else {
    for (let index = 0; index < clip.impactTimes.length; index += 1) {
      const age = (time - clip.impactTimes[index]) / clip.impactDecay;
      if (age < 0 || age >= 1) continue;
      const opacity = (1 - curves.impact(age)) * (.4 + index * .28);
      shop(ctx, time, smooth(age), layers, { introImpact: index + 1, opacity });
    }
  }
  for (const [index, event] of clip.impactTimes.entries()) {
    forgeImpact(ctx, time, event, index, clip, curves.impact, layers);
  }
}

function forgeToContact(ctx, sourceTime, time, clip, curves, config, layers) {
  if (time < clip.fadeOut[1]) {
    const fade = progress(time, clip.fadeOut, curves.fade);
    forgeLoop(ctx, sourceTime + time, config.transitions.T02, layers, 1 - fade);
    black(ctx, fade);
  } else if (time >= clip.black[1]) {
    contact(ctx, time - clip.duration, progress(time, clip.signal, curves.camera), layers);
  }
}

function ash(ctx, amount) {
  if (amount <= 0 || amount >= 1) return;
  const cells = 36;
  const rows = 21;
  // An uneven breakup in screen space, followed by the rising fragments.
  for (let column = 0; column < cells; column += 1) {
    for (let row = 0; row < rows; row += 1) {
      const seed = row * cells + column + 824;
      const speed = (.8 - random(seed) * .68) * (.65 + row / rows * .5);
      const alpha = clamp((amount - speed) * 4);
      if (alpha <= 0) continue;
      const x = column * W / cells;
      const y = row * H / rows;
      rect(ctx, `rgba(0,0,0,${alpha * .69})`, x, y, W / cells + 1, H / rows + 1);
    }
  }
  ctx.save();
  for (let i = 0; i < 137; i += 1) {
    const seed = i + 331;
    const born = random(seed + .6) * .62;
    const age = amount - born;
    if (age <= 0) continue;
    const x = W * random(seed) + age * (51 + Math.sin(i) * 42);
    const y = H * random(seed + .4) - age * (40 + 180 * random(seed + .5));
    ctx.globalAlpha = (1 - amount) * clamp(age * 11) * .74;
    line(ctx, i % 3 === 0 ? "#a77a57" : "#9c9189", .8 + random(seed + 11) * 1.7, x, y, x - 1.5, y + 3);
  }
  ctx.restore();
}

function throughBlack(ctx, id, from, to, sourceTime, time, clip, curves, config, layers) {
  if (time < clip.fadeOut[1]) {
    const opacity = progress(time, clip.fadeOut, curves.fade);
    sceneAt(ctx, from, sourceTime + time, config, layers, 1 - opacity);
    black(ctx, opacity);
    if (id === "T04") ash(ctx, opacity);
  } else if (time >= clip.black[1]) {
    const opacity = progress(time, clip.fadeIn, curves.fade);
    sceneAt(ctx, to, Math.max(0, time - clip.duration), config, layers, opacity);
    black(ctx, 1 - opacity);
  }
}

function bonfireToReader(ctx, sourceTime, time, clip, curves, layers) {
  if (time < clip.black[1]) {
    followEmbers(ctx, "hoguera-archivos", sourceTime, time, clip, curves, layers);
    return;
  }
  readerBackdrop(ctx);
  revealTop(ctx, progress(time, clip.reveal, curves.fade));
}

// La trama y la paleta cambian de escena durante el negro del fundido.
export function visibleScene({ scene, transition, elapsed }, clips) {
  const arrived = transition && elapsed / 1000 >= clips[transition.id].black[1];
  return arrived ? transition.to.id : scene.id;
}

export function drawScene(canvas, state, config, displayWidth) {
  // La superficie interactiva vuelve a leer los puntos alrededor del puntero.
  const display = canvas.getContext("2d", state.nativeGrid ? { willReadFrequently: true } : undefined);
  if (!display) return;
  const { scene, transition, elapsed } = state;
  const time = elapsed / 1000;
  const artwork = visibleScene(state, config.transitions);
  const painter = artwork === "archivos" ? null : dotPainter(canvas);
  const tracking = state.nativeGrid && artwork === "hoguera-archivos"
    ? { shift: state.pose?.columns, limit: config.hearthDepth.columns } : null;
  const ctx = painter ? painter.begin(displayWidth, artwork, state.nativeGrid, tracking, elapsed) : display;
  const layers = painter ? { displayWidth, breathing: state.reducedMotion ? null : config.breathing } : null;
  if (layers) {
    layers.particles = state.particles ?? 1;
    layers.referencePalette = state.monochrome;
    layers.pose = state.pose;
    layers.trails = state.ambience && !state.reducedMotion;
    layers.fire = state.fire;
    layers.atmosphere = state.atmosphere;
    layers.title = (id, opacity, x = 0, y = 0) => {
      const alpha = opacity * (state.headingOpacity ?? 1);
      if (alpha > 0) layers.titleFrame = { id, opacity: alpha, x, y };
    };
  }
  ctx.save();
  if (!painter) ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  black(ctx);
  if (!transition) {
    sceneAt(ctx, scene.id, time, config, layers);
  } else {
    const { id, to, sourceElapsed = 0 } = transition;
    const clip = config.transitions[id];
    const sourceTime = sourceElapsed / 1000;
    const curves = {
      camera: easing[config.easing.camera],
      impact: easing[config.easing.impact],
      fade: easing[config.easing.fade],
    };
    switch (id) {
      case "T01":
        bonfireToShrine(ctx, sourceTime, time, clip, curves, layers);
        break;
      case "T02":
        shrineToForge(ctx, sourceTime, time, clip, curves, layers);
        break;
      case "T03":
        forgeToContact(ctx, sourceTime, time, clip, curves, config, layers);
        break;
      case "T07":
        bonfireToReader(ctx, sourceTime, time, clip, curves, layers);
        break;
      case "T04":
      case "T05":
      case "T06":
      case "reverse":
        throughBlack(ctx, id, scene.id, to.id, sourceTime, time, clip, curves, config, layers);
        break;
      default:
        sceneAt(ctx, scene.id, time, config, layers);
    }
  }
  ctx.restore();
  if (painter) {
    display.save();
    display.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    const lit = state.monochrome && (artwork === "santuario" || artwork === "herreria");
    const flow = state.flow;
    const surface = Boolean(flow && (lit || artwork === "contacto"));
    painter.paint(display, artwork, layers.liftAt, state.reveal, lit, layers.fireOffset, surface ? null : flow, state.pose, surface);
    if (state.ambience) drawAtmosphere(display, artwork, layers, state.reducedMotion);
    layers.figures?.(display);
    layers.signal?.(display);
    const title = layers.titleFrame;
    if (title) {
      display.save();
      display.translate(title.x, title.y);
      hearthTitle(display, title.id, title.opacity, Boolean(flow));
      display.restore();
    }
    if (lit) layers.reflections?.(display);
    if (surface) applyDotFlow(display, flow, layers.particles < 1);
    else if (state.monochrome && !flow) revealLighting(display, state.reveal);
    // Solo las chispas de las hogueras y los golpes cruzan la capa gris.
    if (layers.fireSparks) {
      display.save();
      if (layers.fireOffset) display.translate(layers.fireOffset.x, layers.fireOffset.y);
      layers.fireSparks(display);
      display.restore();
    }
    layers.fire?.draw(display);
    if (layers.embers) {
      const { scene: source, clip, cameraY, opacity } = layers.embers;
      const fire = fires[source];
      const shift = layers.pose?.ground;
      const origin = shift ? { x: fire.x + shift.x, y: fire.y + shift.y } : fire;
      airborneEmbers(display, origin, time, clip, cameraY, opacity, true, state.monochrome, layers.particles);
    }
    display.restore();
  } else if (state.monochrome) {
    revealLighting(display, null);
  }
}
