"""Comprueba la copia servida y el recorrido real del Santuario con Playwright."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8000"


def observe_shrine_transition(page):
    # Muestrea cada fotograma presentado, incluida la pausa entre los dos planos.
    page.evaluate("""() => {
        const front = document.querySelector('#scene-canvas');
        const map = document.querySelector('#shrine-map canvas');
        const embers = document.querySelector('#shrine-embers');
        const phases = [];
        function sample() {
            const frontal = front.checkVisibility({visibilityProperty: true});
            const oblique = map.checkVisibility();
            const phase = frontal ? (oblique ? 'solapamiento' : 'frontal') : (oblique ? 'velas' : 'negro');
            if (phases.at(-1) !== phase) phases.push(phase);
            if (phase === 'negro' && !window.hasSparks && !embers.hidden) {
                const ctx = embers.getContext('2d');
                const pixels = ctx.getImageData(0, 0, embers.width, embers.height).data;
                if (pixels[3] === 255) {
                    for (let i = 0; i < pixels.length; i += 4) {
                        if (pixels[i] > 120 && pixels[i] > pixels[i + 2] + 30) {
                            window.hasSparks = true;
                            break;
                        }
                    }
                }
            }
            window.shrineFrame = requestAnimationFrame(sample);
        }
        window.hasSparks = false;
        window.shrinePhases = phases;
        sample();
    }""")


def verify_transition(page, phases):
    page.wait_for_function("phase => window.shrinePhases.at(-1) === phase", arg=phases[-1])
    actual, sparks = page.evaluate("""() => {
        cancelAnimationFrame(window.shrineFrame);
        return [window.shrinePhases, window.hasSparks];
    }""")
    assert actual == phases and sparks, (actual, sparks)


def verify(page, capture_dir):
    assets = [
        "prototype/index.html", "prototype/app.mjs", "prototype/clock.mjs",
        "src/styles/styles.css", "src/styles/shrine.css", "src/styles/shrine-hotspots.css",
        "src/ui/shrine-view.mjs", "src/render/shrine-dots.mjs",
        "src/ui/panels.mjs", "src/ui/dark-sign.mjs", "config/timeline.json",
        "config/trayectoria.json", "config/inventario-muestra.json",
        "src/assets/inventory-symbols.svg", "src/styles/inventory.css", "src/ui/inventory-dots.mjs",
        "src/assets/inventory-icons.svg", "src/assets/inventory-runes.svg",
        "src/assets/inventory-frame.svg", "src/assets/inventory-grain.svg", "public/cv.txt",
    ]
    for path in assets:
        response = page.request.get(f"{URL}/{path}")
        assert response.ok and response.body() == (ROOT / path).read_bytes(), f"Copia distinta: {path}"

    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{URL}/prototype/?revision")
    expect(page.locator("#inventory #dark-sign")).to_have_count(1)
    sign = page.locator("#inventory .inv-header #dark-sign")
    expect(sign).to_have_count(1)
    expect(page.locator("#open-inventory")).to_have_attribute("aria-keyshortcuts", "I")
    for selector in ("#open-inventory", "#travel [data-open-inventory]", "#contact [data-open-inventory]"):
        button = page.locator(selector)
        expect(button).to_have_text("Inventario I")
        expect(button.locator("kbd")).to_have_text("I")
        expect(button.locator("img")).to_have_count(0)
    page.get_by_role("button", name="Siguiente").click()
    expect(page.locator("#scene-title")).to_have_text("Santuario", timeout=12000)
    front = page.locator(".scene-visual")
    bounds = front.bounding_box()

    def point(x, y):
        return bounds["x"] + x * bounds["width"], bounds["y"] + y * bounds["height"]

    # Usa coordenadas del dibujo, para detectar blancos desplazados o solapados.
    throne = point(.50, .37)
    page.mouse.move(*throne)
    expect(page.locator("#shrine-cv span")).to_have_css("opacity", "1")
    if capture_dir:
        page.screenshot(path=capture_dir / "trono.png")
    with page.expect_download() as downloaded:
        page.mouse.click(*throne)
    assert downloaded.value.suggested_filename == "cv.txt"
    assert Path(downloaded.value.path()).read_bytes() == b""

    observe_shrine_transition(page)
    page.mouse.click(*point(.50, .758))
    lights = page.locator(".shrine-light")
    expect(lights.first).to_be_visible()
    verify_transition(page, ["frontal", "negro", "velas"])
    expect(page.locator("#shrine-embers")).to_be_hidden()
    records = json.loads((ROOT / "config/trayectoria.json").read_text(encoding="utf-8"))["hitos"]
    expect(lights).to_have_count(len(records))
    expect(page.locator("#stage #shrine-info")).to_be_visible()
    detail = page.locator("#milestone-detail")
    subtitle = page.locator("#milestone-info .shrine-meta")
    lights.first.hover()
    expect(detail).to_be_hidden()
    for light, record in zip(lights.all(), records):
        light.hover()
        heading = subtitle.bounding_box()
        light.click()
        expect(light).to_have_attribute("aria-expanded", "true")
        expect(detail).to_have_text(record["descripcion"])
        page.wait_for_function("document.querySelector('#milestone-detail').style.getPropertyValue('--cut') === '0%'")
        assert heading == subtitle.bounding_box(), "La cortina mueve el subtítulo"
        assert 0 <= detail.bounding_box()["y"] - heading["y"] - heading["height"] < 10
    if capture_dir:
        page.screenshot(path=capture_dir / "velas.png")
    lights.last.click()
    expect(detail).to_be_hidden()
    lights.first.focus()
    lights.last.hover()
    page.keyboard.press("Enter")
    expect(lights.first).to_have_attribute("aria-expanded", "true")
    expect(detail).to_have_text(records[0]["descripcion"])
    observe_shrine_transition(page)
    page.get_by_role("button", name="Volver al Santuario").click()
    expect(page.locator("#shrine-map")).to_be_hidden()
    verify_transition(page, ["velas", "negro", "frontal"])

    # La rueda del inventario conserva la consulta. La del mapa invierte el zoom
    # y el resto del mismo gesto no debe arrastrar la cortina de T02.
    page.click("#shrine-candles")
    expect(lights.first).to_be_visible()
    lights.first.click()
    page.click("#open-inventory")
    expect(page.locator("#inventory")).to_be_visible()
    page.mouse.wheel(0, 330)
    page.keyboard.press("Escape")
    expect(lights.first).to_have_attribute("aria-expanded", "true")
    page.mouse.move(*point(.50, .5))
    page.mouse.wheel(0, 360)
    expect(lights.first).to_be_hidden()
    page.mouse.wheel(0, 90)
    expect(page.locator("#shrine-map")).to_be_hidden()
    expect(page.locator("#scene-title")).to_have_text("Santuario")
    expect(page.locator("#shrine-candles")).to_be_focused()

    page.keyboard.press("i")
    tabs = page.locator("#inventory").get_by_role("tab")
    assert tabs.evaluate_all("(tabs) => tabs.map(t => t.id)") == [
        "stats-tab", "objects-tab", "experience-tab", "achievements-tab", "education-tab"
    ]
    expect(page.locator("#inventory-stats")).to_contain_text("Daniel Jan Lanero Nazar")
    samples = json.loads((ROOT / "config/inventario-muestra.json").read_text(encoding="utf-8"))
    expect(page.locator("#inventory-hobbies li")).to_have_text(samples["aficiones"])
    expect(page.locator("#inventory-stats .inv-sample")).to_be_visible()
    expect(sign).to_be_enabled()
    expect(sign).to_have_accessible_name("Marca Oscura, volver a la hoguera")
    icon = sign.locator("canvas")
    expect(icon).to_be_visible()
    assert icon.evaluate("""c => {
        const ctx = c.getContext('2d');
        const center = ctx.getImageData(c.width / 2, c.height / 2, 1, 1).data;
        function ivory(x, y, w, h) {
            const pixels = ctx.getImageData(x*c.width, y*c.height, w*c.width, h*c.height).data;
            return pixels.some((r, i) => i % 4 === 0 && r > 220 &&
                pixels[i+1] > 200 && pixels[i+2] > 170 && pixels[i+3] > 180);
        }
        return center[3] === 0 && ivory(.4, 0, .2, .2) && ivory(.4, .77, .2, .2) &&
            ivory(.1, .4, .14, .3) && ivory(.76, .4, .14, .3);
    }"""), "La Marca debe mostrar el centro vacío, ambos lados del aro y las puntas marfil"
    if capture_dir:
        page.locator("#inventory").screenshot(path=capture_dir / "inventario.png", animations="disabled")
    page.keyboard.press("e")
    expect(page.locator("#objects-tab")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("#item-title")).to_have_text(samples["proyectos"][0]["titulo"])
    page.keyboard.press("Escape")
    expect(page.locator("#objects-tab")).to_be_focused()
    projects = page.locator("#inventory-objects .item-grid button")
    projects.first.focus()
    page.keyboard.press("ArrowRight")
    expect(projects.nth(1)).to_be_focused()
    expect(projects.nth(1)).to_have_accessible_name(samples["proyectos"][1]["titulo"])
    projects.last.focus()
    page.keyboard.press("ArrowDown")
    expect(projects.last).to_be_focused()
    page.keyboard.press("q")
    expect(page.locator("#stats-tab")).to_be_focused()
    page.keyboard.press("ArrowLeft")
    expect(page.locator("#education-tab")).to_be_focused()
    for tab in tabs.all():
        tab.click()
        expect(sign).to_be_visible()
        assert tab.locator("use").evaluate("u => u.getBBox().width > 0")
        expect(tab.locator("image")).to_be_visible()
    for section, tab in [("proyectos", "objects"), ("certificados", "achievements")]:
        page.click(f"#{tab}-tab")
        panel = page.locator(f"#inventory-{tab}")
        expect(panel.locator(".inv-sample")).to_be_visible()
        items = panel.locator(".item-grid button")
        expect(items).to_have_count(len(samples[section]))
        previous_glyph, previous_print = None, None
        for item, record in zip(items.all(), samples[section]):
            item.focus()
            expect(panel.locator(".item-preview h3")).to_have_text(record["titulo"])
            expect(panel.locator(".inv-summary")).to_have_text(record["resumen"])
            glyph = f'{URL}/src/assets/inventory-symbols.svg#{record["icono"]}'
            expect(panel.locator(".item-preview use")).to_have_attribute("href", glyph)
            assert item.locator("use").evaluate("u => u.getBBox().width > 0")
            expect(item.locator("image")).to_be_visible()
            preview = panel.locator(".item-preview image")
            expect(preview).to_be_visible()
            current_print = preview.get_attribute("href")
            assert current_print.startswith("data:image/png")
            if glyph != previous_glyph:
                assert current_print != previous_print
            previous_glyph, previous_print = glyph, current_print
            item.press("Enter")
            expect(page.locator("#item-category")).to_contain_text("De muestra")
            expect(page.locator("#item-detail")).to_have_accessible_description(
                page.locator("#item-category").inner_text()
            )
            expect(page.locator("#item-title")).to_have_text(record["titulo"])
            expect(page.locator("#item-description")).to_have_text(record["descripcion"])
            expect(page.locator("#detail-glyph")).to_have_attribute("href", glyph)
            expect(page.locator("#item-detail image")).to_be_visible()
            for key in ("periodo", "disciplina", "rol", "organizacion", "duracion"):
                if key in record:
                    expect(page.locator("#item-metadata")).to_contain_text(record[key])
            page.keyboard.press("Escape")
            expect(item).to_be_focused()
    for category, tab in [("experiencia", "experience"), ("formación", "education")]:
        page.locator(f"#{tab}-tab").click()
        expect(page.locator(f"#inventory-{tab} .inv-sample")).to_be_hidden()
        items = page.locator(f"#inventory-{tab} .item-grid button")
        group = [record for record in records if record["categoria"] == category]
        expect(items).to_have_count(len(group))
        for item, record in zip(items.all(), group):
            item.click()
            expect(page.locator("#item-title")).to_have_text(record["titulo"])
            expect(page.locator("#item-description")).to_have_text(record["descripcion"])
            if record["estado"]:
                expect(page.locator("#item-metadata")).to_contain_text(record["estado"])
            expect(page.locator("#item-metadata")).to_contain_text(record["organizacion"])
            expect(page.locator("#item-metadata")).to_contain_text(record["periodo"])
            page.keyboard.press("Escape")
    page.keyboard.press("Escape")
    expect(page.locator("#inventory")).to_be_hidden()

    for source, destination in [("santuario", "Hoguera"), ("archivos", "Hoguera de Grandes Archivos")]:
        page.click("#mode-review")
        page.click(f'[data-scene="{source}"]')
        page.click("#mode-route")
        page.click("#open-inventory")
        page.keyboard.press("Shift+Tab")
        expect(sign).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#inventory")).to_be_hidden()
        expect(page.locator("#scene-title")).to_have_text(destination)
        page.keyboard.press("i")
        expect(page.locator("#dark-sign")).to_be_disabled()
        page.keyboard.press("Escape")
    assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", help="Ruta a Chromium, opcional")
    parser.add_argument("--captures", type=Path, help="Carpeta para capturas locales")
    args = parser.parse_args()
    if args.captures:
        args.captures.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.browser, headless=False)
        try:
            verify(browser.new_page(viewport={"width": 1258, "height": 893}), args.captures)
        finally:
            browser.close()
    print("OK: copia servida, recorrido, descarga, siete velas y cinco pestañas.")
