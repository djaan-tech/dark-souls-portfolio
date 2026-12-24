"""Compara los fotogramas de la producción ASCII en el visor local."""
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8000/prototype/?revision"
CONFIG = json.loads((ROOT / "config/timeline.json").read_text(encoding="utf-8"))
TIMINGS = CONFIG["transitions"]


def verify_hearth_layers(page):
    """Compara el desplazamiento de puntos con el revelado circular de referencia."""
    page.goto("http://127.0.0.1:8000/prototype/")
    expect(page.locator("#bonfire-audio")).to_be_visible()
    hotspot = page.locator("#fire-hotspot")
    bounds = page.locator("#scene-canvas").bounding_box()
    def probe(x, y):
        page.mouse.move(bounds["x"] + x * bounds["width"], bounds["y"] + y * bounds["height"])

    # El muro queda fuera de las brasas permanentes, incluso con paralaje.
    wall = """active => {
        const c = document.querySelector('#scene-canvas');
        const pixels = c.getContext('2d').getImageData(.06*c.width, .3*c.height, .13*c.width, .23*c.height).data;
        let colored = 0;
        for (let i=0; i<pixels.length; i+=4) if (pixels[i]-pixels[i+2]>10) colored++;
        return active ? colored > 12 : colored === 0;
    }"""
    probe(.125, .42)
    page.wait_for_function(wall, arg=True, timeout=4000)
    expect(hotspot).to_be_visible()
    assert hotspot.evaluate("el => parseFloat(el.style.getPropertyValue('--x')) > 42")
    page.hover("#open-inventory")
    page.wait_for_function(wall, arg=False, timeout=4000)
    page.emulate_media(reduced_motion="reduce")
    probe(.125, .42)
    page.wait_for_function("document.querySelector('#fire-hotspot').style.getPropertyValue('--x') === '42%'")
    page.wait_for_function(wall, arg=False, timeout=4000)
    page.emulate_media(reduced_motion="no-preference")
    page.goto("http://127.0.0.1:8000/prototype/?sinParallax")
    canvas = page.locator("#scene-canvas")
    expect(page.locator("#open-inventory")).to_be_enabled()
    bounds = canvas.bounding_box()
    width, height = CONFIG["viewport"]["width"], CONFIG["viewport"]["height"]
    radius = CONFIG["hearthReveal"]["radius"]
    expect(canvas).to_be_visible()
    assert canvas.evaluate("""c => {
        const bounds = c.getBoundingClientRect();
        return Math.abs(c.width - bounds.width * devicePixelRatio) <= 1 &&
               Math.abs(c.height - bounds.height * devicePixelRatio) <= 1;
    }"""), "El lienzo se está reescalando"

    def check_color(x=0, y=0, samples=()):
        page.wait_for_function("""({x, y, radius, samples, width, height}) => {
            const c = document.querySelector('#scene-canvas');
            const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            const matches = samples.map(() => 0);
            let gaps = 0, outer = 0, sparks = 0;
            let visible = false;
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i], g = data[i+1], b = data[i+2];
                if (r > 100) visible = true;
                const grey = r === g && g === b;
                const px = ((i / 4) % c.width + .5) * width / c.width;
                const py = (Math.floor(i / 4 / c.width) + .5) * height / c.height;
                const d2 = (px - x) ** 2 + (py - y) ** 2;
                // Fuera del círculo solo quedan las motas ámbar sobre el fuego.
                if (!samples.length || d2 > (radius + 3) ** 2) {
                    if (!grey) {
                        if (r < g || g < b || Math.abs(px - 538) > 290 || py < 186 || py > 524) return false;
                        // Cuenta el núcleo, sin sumar el halo difuso de la chispa.
                        if (r - b > 55) sparks++;
                    }
                    continue;
                }
                if (!grey && px > 766 && d2 > (.82 * radius) ** 2) outer++;
                if (d2 > 65 ** 2) continue;
                if (grey && !r) gaps++;
                if (grey || !g || Math.max(r,g,b) < 90) continue;
                // Compara los tonos de frame1 con la luminosidad de la trama.
                samples.forEach(([red, green, blue], j) => {
                    if (Math.abs(r/g - red/green) < .025 &&
                        Math.abs(b/g - blue/green) < .025) matches[j]++;
                });
            }
            const area = c.width * c.height / (width * height);
            if (!visible) return false;
            if (!samples.length) return sparks > 0 && sparks < 1600 * area;
            // Debe alcanzar la periferia sin rellenar los huecos entre puntos.
            return outer > 20 && gaps > 4800 * area && matches.every(n => n >= Math.ceil(6 * area));
        }""", arg=dict(x=x, y=y, radius=radius, samples=samples, width=width, height=height), timeout=4000)

    # La misma máscara sigue al ratón en el lienzo 16:9 a cualquier escala.
    page.hover("#open-inventory")
    check_color()
    for x, y, samples in [
        (700, 368, [[118, 96, 75], [71, 60, 49], [35, 41, 37]]),
        (710, 451, [[42, 56, 53], [97, 71, 55]]),
    ]:
        page.mouse.move(bounds["x"] + x * bounds["width"] / width,
                        bounds["y"] + y * bounds["height"] / height)
        check_color(x, y, samples)
    page.hover("#open-inventory")
    check_color()
    page.keyboard.press("i")
    sign = page.locator("#dark-sign")
    expect(sign).to_be_disabled()
    sign.hover()
    expect(sign.locator(".sign-icon")).to_have_css("opacity", "1")
    assert sign.locator(".sign-icon").evaluate("c => getComputedStyle(c).filter.includes('drop-shadow')")
    expect(sign).to_be_disabled()
    page.keyboard.press("Escape")


def verify_parallax(page):
    """Comprueba los planos de cámara y los márgenes que descubre el ratón."""
    assert page.evaluate("""async ({hearthDepth, viewport}) => {
        const {shop, shrine, strike, contact} = await import("../src/render/motion-scenes.mjs");
        const {depthShelves} = await import("../src/render/archive-hall.mjs");
        const {createHearthDepth} = await import("../src/render/hearth-reveal.mjs");
        const depth = createHearthDepth(hearthDepth);
        const state = {scene: {id: "herreria"}};
        const canvas = document.createElement("canvas");
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        const {width, height} = viewport;
        const corners = [[0, 0], [width, height]];
        function frame(x, y, plane = "ground") {
            depth.move(x, y, state);
            const pose = depth.frame(state, state.scene.id, false);
            let camera = pose?.[plane] ?? {x: 0, y: 0};
            if (pose && plane === "feet") {
                const t = (578 - 605) / (height - 605);
                camera = {x: pose.ground.x + t * (pose.rocks.x - pose.ground.x),
                          y: pose.ground.y + t * (pose.rocks.y - pose.ground.y)};
            }
            const layers = {pose, displayWidth: innerWidth, referencePalette: true};
            ctx.resetTransform();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(canvas.width / viewport.width, canvas.height / viewport.height);
            ctx.translate(-camera.x, -camera.y);
            if (state.scene.id === "herreria") {
                shop(ctx, 1, 0, layers);
                if (layers.impact.x !== strike.x + camera.x || layers.impact.y !== strike.y + camera.y)
                    throw new Error("El golpe se separa del yunque");
            } else if (state.scene.id === "santuario") {
                shrine(ctx, 1, {layers});
                layers.figures(ctx);
            } else if (state.scene.id === "hoguera-archivos") {
                depthShelves(ctx, pose);
            } else {
                contact(ctx, 1, 1, layers);
            }
            return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        }
        const center = frame(width / 2, height / 2);
        for (const [x, y] of corners) {
            const edge = frame(x, y);
            let changed = 0;
            for (let i = 0; i < edge.length; i += 4) {
                if (edge[i+1] === center[i+1]) continue;
                const u = (i / 4 % canvas.width) * width / canvas.width;
                const v = Math.floor(i / 4 / canvas.width) * height / canvas.height;
                if (u < 360 || u > 920 || v > 510) throw new Error("Se desplaza el muro del taller");
                if (v < 250) changed++;
            }
            if (changed < 100) throw new Error("Arcos inmóviles en Herrería");
        }

        // Al descontar la cámara de cada plano deben coincidir sus detalles.
        state.scene.id = "santuario";
        const front = frame(width / 2, height / 2);
        const sx = canvas.width / width, sy = canvas.height / height;
        for (const [x, y] of corners) {
            for (const [plane, regions] of [
                ["arches", [[450, 55, 380, 100], [200, 206, 80, 135]]],
                ["columns", [[95, 486, 140, 32], [600, 530, 90, 32]]],
                ["feet", [[314, 548, 97, 30], [851, 548, 97, 30]]],
            ]) {
                const edge = frame(x, y, plane);
                for (const [u, v, w, h] of regions) {
                    let delta = 0;
                    for (let j = Math.floor(v*sy); j < (v+h)*sy; j++) {
                        for (let i = Math.floor(u*sx); i < (u+w)*sx; i++) {
                            const k = 4 * (j * canvas.width + i) + 1;
                            delta += Math.abs(front[k] - edge[k]);
                        }
                    }
                    if (delta > 4*w*h*sx*sy) throw new Error("Desajuste en " + [plane, u, v, delta]);
                }
            }
        }
        // Aislamos los escalones de la llama y descontamos el movimiento de los estantes.
        state.scene.id = "hoguera-archivos";
        const stairs = frame(width / 2, height / 2);
        for (const [x, y] of corners) {
            const edge = frame(x, y, "columns");
            let delta = 0, samples = 0;
            for (let j = Math.ceil(396*sy); j < 460*sy; j++) {
                for (let i = Math.ceil(575*sx); i < 705*sx; i++) {
                    const k = 4 * (j * canvas.width + i) + 1;
                    delta += Math.abs(stairs[k] - edge[k]);
                    samples++;
                }
            }
            if (delta > 4*samples) throw new Error("Escaleras desalineadas en Grandes Archivos");
        }
        state.scene.id = "contacto";
        for (const [x, y] of corners) {
            frame(x, y, null);
            for (const u of [0, width - 58]) {
                const pixels = ctx.getImageData(u*sx, 540*sy, 58*sx, 180*sy).data;
                for (let i = 1; i < pixels.length; i += 4) {
                    if (pixels[i] > 26) throw new Error("Lateral iluminado en Contacto");
                }
            }
        }
        return true;
    }""", CONFIG)


def verify_atmosphere(page):
    """La atmósfera sigue el reloj y desaparece con la cortina manual."""
    result = page.evaluate("""async config => {
        const {drawScene} = await import("../src/render/motion.mjs");
        const canvas = document.createElement("canvas");
        canvas.width = innerWidth;
        canvas.height = Math.round(innerWidth * config.viewport.height / config.viewport.width);
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        const state = {scene: {id: "santuario"}, elapsed: 280, nativeGrid: true,
            monochrome: true, ambience: true};
        function frame() {
            drawScene(canvas, state, config, canvas.width);
            return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        }
        const first = frame();
        state.elapsed += 200;
        const moved = frame();
        state.elapsed -= 200;
        const replay = frame();
        state.ambience = false;
        const plain = frame();
        state.ambience = true;
        state.transition = {id: "T02", to: {id: "herreria"}, sourceElapsed: 500};
        const wipe = frame();
        const lower = 4 * canvas.width * Math.floor(.76 * canvas.height);
        return {
            visible: first.some((n, i) => n !== plain[i]),
            moving: first.some((n, i) => n !== moved[i]),
            repeatable: first.every((n, i) => n === replay[i]),
            blackout: wipe.subarray(lower).every((n, i) => i % 4 === 3 || n === 0),
        };
    }""", CONFIG)
    assert all(result.values()), result


def verify_shelf_light(page):
    """Sigue los mismos lomos durante un barrido de cámara a tiempo fijo."""
    levels = page.evaluate("""async config => {
        const {drawScene} = await import("../src/render/motion.mjs");
        const {createHearthDepth} = await import("../src/render/hearth-reveal.mjs");
        const depth = createHearthDepth(config.hearthDepth);
        const {width, height} = config.viewport;
        const canvas = document.createElement("canvas");
        canvas.width = innerWidth;
        canvas.height = Math.round(innerWidth * height / width);
        const ctx = canvas.getContext("2d", {willReadFrequently: true});
        const scale = canvas.width / width;
        const state = {scene: {id: "hoguera-archivos"}, elapsed: 840, nativeGrid: true,
            monochrome: true, flow: {grid() {}, sample() { return null; }}};
        return Array.from({length: 17}, (_, i) => {
            depth.move(width * i / 16, height * i / 16, state);
            state.pose = depth.frame(state, state.scene.id, false);
            drawScene(canvas, state, config, canvas.width);
            const {x, y} = state.pose?.columns ?? {x: 0, y: 0};
            const pixels = ctx.getImageData(Math.round((185 + x) * scale),
                Math.round((270 + y) * scale), 140 * scale, 45 * scale).data;
            let sum = 0;
            for (let j = 1; j < pixels.length; j += 4) sum += pixels[j];
            return 4 * sum / pixels.length;
        });
    }""", CONFIG)
    assert min(levels) > 0 and max(levels) < min(levels) * 1.25, levels


def verify(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL)
    page.click("#mode-review")
    verify_parallax(page)
    verify_shelf_light(page)
    verify_atmosphere(page)
    canvas = page.locator("#scene-canvas")
    # Al abrir Revisión cambia la anchura del lienzo. Espera al ResizeObserver
    # que ajusta la trama antes de comparar el primer clip con su destino.
    canvas.evaluate("""c => new Promise(resolve => {
        const observer = new ResizeObserver(([entry]) => {
            if (!entry.contentRect.width) return;
            observer.disconnect();
            requestAnimationFrame(() => resolve());
        });
        observer.observe(c);
    })""")
    scrubber = page.locator("#scrubber")

    def seek(seconds):
        scrubber.evaluate("""(e, ms) => {
            e.value = ms;
            e.dispatchEvent(new Event('input'));
        }""", round(seconds * 1000))

    def frame():
        return canvas.evaluate("c => c.toDataURL()")

    def dark(x=0, y=0, width=1280, height=720):
        return canvas.evaluate("""(c, region) =>
            c.getContext('2d').getImageData(...region).data.every(
                (value, i) => value === (i % 4 === 3 ? 255 : 0)
            )""", [x, y, width, height])

    def scene(name):
        page.click(f'[data-scene="{name}"]')

    # Aísla los adornos del martillo y las chispas. El umbral descarta
    # las juntas tenues del muro y admite las distintas tramas del visor.
    decor = {
        "espadón superior": [194, 49, 50, 145], "espadón inferior": [178, 196, 82, 215],
        "escudo de pared": [862, 8, 247, 162], "hacha": [92, 482, 103, 103],
        "lingotes": [208, 530, 192, 55], "broquel": [946, 476, 107, 118],
        "barril": [1068, 518, 115, 132],
    }

    def check_decor():
        for name, box in decor.items():
            assert canvas.evaluate("""(c, box) => {
                const pixels = c.getContext('2d').getImageData(...box).data;
                let lit = 0;
                for (let i = 0; i < pixels.length; i += 4) {
                    if (pixels[i + 1] > 96) lit++;
                }
                return lit > box[2] * box[3] * .02;
            }""", box), f"Falta luz en el decorado de Herrería: {name}"

    def check_inventory_corner():
        button = page.locator("#stage #open-inventory")
        expect(button).to_have_accessible_name("Inventario")
        assert button.evaluate("""button => {
            const rect = button.getBoundingClientRect();
            const stage = button.closest("#stage").getBoundingClientRect();
            const top = rect.top - stage.top;
            const right = stage.right - rect.right;
            const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
            return top > 0 && top < 20 && right > 0 && right < 20 && button.contains(hit);
        }"""), "El inventario queda fuera de la esquina o tapado por otra capa"

    # El lector es HTML. La última imagen del resto de clips debe coincidir
    # con el primer fotograma de la escena, sin cambiar de trama ni de pose.
    destinations = {
        "T01": "santuario", "T02": "herreria", "T03": "contacto",
        "T04": "hoguera", "T05": "hoguera-archivos", "T06": "hoguera",
        "T07": "archivos", "reverse": "santuario",
    }
    for clip, destination in destinations.items():
        timing = TIMINGS[clip]
        page.select_option("#clip-select", clip)
        seek(sum(timing["black"]) / 2)
        assert dark(), f"{clip} deja luz durante la pausa negra"
        if clip == "T02":
            first, second, third = timing["impactTimes"]
            seek(first)
            assert dark(0, 0, 1280, 340) and not dark(), "Primer golpe"
            seek(second)
            assert not dark(550, 240, 180, 95), "Segundo golpe sin herrero"
            assert all(dark(*box) for box in decor.values()), "El decorado aparece antes de la apertura"
            seek(third)
            assert not dark() and dark(0, 0, 200, 720), "Apertura prematura"
        seek(timing["duration"])
        if destination != "archivos":
            end = frame()
            scene(destination)
            assert not dark() and end == frame(), f"Salto en la llegada de {clip}"

    # Mismo instante y misma luz, con y sin respiración. Los apoyos no se mueven.
    for location, figure, head, base in [
        ("hoguera", "seated", [680, 285, 82, 70], [620, 524, 170, 95]),
        ("santuario", "standing", [344, 404, 40, 45], [335, 536, 62, 40]),
        ("santuario", "guardian", [878, 402, 44, 44], [860, 537, 82, 40]),
    ]:
        scene(location)
        inhale = CONFIG["breathing"][figure] / 2

        def pose(preference):
            page.emulate_media(reduced_motion=preference)
            seek(inhale)
            return canvas.evaluate("""(c, boxes) => boxes.map(box =>
                Array.from(c.getContext('2d').getImageData(...box).data)
            )""", [head, base])

        still, fixed = pose("reduce")
        moving, support = pose("no-preference")
        assert moving != still, f"Falta la respiración de {figure}"
        assert support == fixed, f"Se mueve el apoyo de {figure}"

    # La llama y el polvo tienen su propio ritmo. Compara solo el martillo.
    scene("herreria")
    forge = TIMINGS["T02"]

    def hammer(seconds):
        seek(seconds)
        return canvas.evaluate("""c =>
            Array.from(c.getContext('2d').getImageData(614, 156, 42, 54).data)""")

    raised = hammer(0)
    check_decor()
    assert dark(768, 217, 104, 161), "El escudo sigue en el arco junto al herrero"
    labels = page.locator(".forge-label")
    expect(labels).to_have_count(6)
    page.mouse.move(0, 0)
    page.locator("#open-inventory").focus()
    positions = [label.bounding_box() for label in labels.all()]
    for label, position in zip(labels.all(), positions):
        page.keyboard.press("Tab")
        expect(label).to_be_focused()
        expect(label).to_have_css("color", "rgb(255, 248, 145)")
        assert label.bounding_box() == position, "El foco desplaza o amplía el cartel"
        assert label.evaluate("el => getComputedStyle(el, '::before').backdropFilter.includes('blur(')")
    assert not dark(614, 156, 42, 54), "No se ve el martillo en alto"
    for cycle in range(3):
        start = cycle * forge["loopPeriod"]
        assert hammer(start + forge["loopImpact"]) != raised, "Falta el golpe"
        assert dark(614, 156, 42, 54), "El martillo sigue en alto durante el golpe"
        assert hammer(start + forge["loopPeriod"]) == raised, "El martillo no regresa"
    page.select_option("#clip-select", "T03")
    seek(0)
    check_decor()

    scene("contacto")
    hot_pixels = canvas.evaluate("""c => {
        const pixels = c.getContext('2d').getImageData(538, 534, 204, 26).data;
        let count = 0;
        for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i] > 170 && pixels[i] - pixels[i+2] > 70) count++;
        }
        return count;
    }""")
    assert hot_pixels > 100, "La inscripción de Contacto ha perdido su luz cálida"
    stage = page.locator("#stage").bounding_box()
    label = page.locator("#contact-hotspot span").bounding_box()
    assert label["y"] + label["height"] <= stage["y"] + stage["height"], "Rótulo recortado"
    page.click("#contact-hotspot")
    panel = page.locator("#contact")
    expect(panel).to_be_visible()
    expect(panel.locator('form, input, textarea, a[href^="tel:"]')).to_have_count(0)
    email = panel.locator('a[href^="mailto:"]')
    assert email.get_attribute("href")[7:] in email.inner_text()
    for url in ("https://github.com/djaan-tech", "https://www.linkedin.com/in/djaan-tech"):
        profile = panel.locator(f'a[href="{url}"]')
        expect(profile).to_be_visible()
        expect(profile).to_have_attribute("target", "_blank")
        expect(profile).to_have_attribute("rel", "noopener noreferrer")
    assert panel.evaluate("el => el.scrollWidth <= el.clientWidth"), "Desborda Contacto"
    links = panel.get_by_role("link")
    expect(links).to_have_count(3)
    page.mouse.move(0, 0)
    page.keyboard.press("Tab")
    expect(email).to_be_focused()
    highlight = email.evaluate("a => getComputedStyle(a).backgroundColor")
    for link in links.all()[1:]:
        page.keyboard.press("Tab")
        expect(link).to_be_focused()
        expect(link).to_have_css("background-color", highlight)
    page.keyboard.press("Tab")
    for index in range(links.count()):
        links.nth(index).hover()
        expect(links.nth(index)).to_have_css("background-color", highlight)
        expect(links.nth(index - 1)).not_to_have_css("background-color", highlight)
    inventory = panel.locator("[data-open-inventory]")
    inventory.click()
    expect(page.locator("#inventory")).to_be_visible()
    title = page.locator("#inventory-title").bounding_box()
    sign = page.locator("#inventory .inv-header #dark-sign").bounding_box()
    close = page.locator("#close-inventory").bounding_box()
    assert title["x"] + title["width"] < sign["x"] < sign["x"] + sign["width"] < close["x"]
    assert sign["y"] < title["y"] + title["height"] / 2 < sign["y"] + sign["height"]
    assert page.locator("#inventory").evaluate("e => e.scrollWidth <= e.clientWidth")
    page.keyboard.press("Escape")
    expect(inventory).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.locator("#contact-hotspot")).to_be_focused()

    scene("archivos")
    check_inventory_corner()
    back = page.get_by_role("button", name="Volver a Grandes Archivos")
    expect(back).to_be_visible()
    if page.is_visible("#notes-toggle"):
        page.click("#notes-toggle")
    page.click('[data-note="composition"]')
    article = page.locator("#reader-content")
    scroll = article.evaluate("a => { a.scrollTop = 90; return a.scrollTop; }")
    page.click("#open-inventory")
    expect(page.locator("#inventory")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#open-inventory")).to_be_focused()
    assert article.evaluate("a => a.scrollTop") == scroll
    back.press("Enter")
    expect(page.locator("#scene-title")).to_have_text("Hoguera de Grandes Archivos")
    expect(page.locator("#stage")).to_be_focused()
    expect(page.locator("#zone-title")).to_be_hidden()
    check_inventory_corner()
    page.click("#mode-review")

    # En Recorrido, el aviso es HTML y la cabecera se dibuja en el lienzo.
    # Distingue las letras marfil de los puntos grises de los arcos.
    heading_visible = """() => {
        const ctx = document.querySelector('#scene-canvas').getContext('2d');
        const pixels = ctx.getImageData(320, 55, 640, 140).data;
        let letters = 0;
        for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i] >= 200 && pixels[i+1] > 175 && pixels[i] - pixels[i+2] >= 25) letters++;
        }
        return letters > 500;
    }"""
    scene("hoguera")
    page.click("#mode-route")
    banner = page.locator("#zone-title")
    for clip in ["T05", "T06"]:
        page.click("#fire-hotspot")
        page.hover("#travel-target")
        expect(page.locator("#travel-target")).to_have_css("background-color", highlight)
        page.click("#travel-target")
        expect(banner).to_have_text(TIMINGS[clip]["zoneTitle"])
        expect(banner).to_have_css("opacity", "1")
        stage = page.locator("#stage").bounding_box()
        box = banner.locator("span").bounding_box()
        center = (box["y"] + box["height"] / 2 - stage["y"]) / stage["height"]
        assert .40 < center < .46, f"Altura incorrecta del rótulo en {clip}"
        assert not page.evaluate(heading_visible), f"Cabecera duplicada en {clip}"
        expect(banner).to_be_hidden()
        page.wait_for_function(heading_visible)
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        # Evita que las lecturas repetidas cambien el rasterizador a mitad de
        # la comparación y varíen el antialias de un mismo punto.
        browser = playwright.chromium.launch(headless=False, args=["--disable-accelerated-2d-canvas"])
        for width, height in [(1366, 900), (390, 844), (320, 700)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            verify_hearth_layers(page)
            verify(page)
            page.close()
            print(f"OK {width} x {height}")
        for width, height, scale in [(1158, 901, 1), (1158, 901, 1.25), (1920, 1080, 1)]:
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=scale)
            verify_hearth_layers(page)
            page.close()
            print(f"OK Hoguera {width} x {height} a {scale}x")
        browser.close()
