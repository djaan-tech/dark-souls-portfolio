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
        "prototype/styles.css", "prototype/shrine.css", "prototype/shrine-hotspots.css",
        "prototype/shrine-view.mjs", "prototype/panels.mjs", "config/timeline.json",
        "config/trayectoria.json", "prototype/cv.pdf",
    ]
    for path in assets:
        response = page.request.get(f"{URL}/{path}")
        assert response.ok and response.body() == (ROOT / path).read_bytes(), f"Copia distinta: {path}"

    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{URL}/prototype/")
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
    assert Path(downloaded.value.path()).read_bytes() == (ROOT / "prototype/cv.pdf").read_bytes()

    observe_shrine_transition(page)
    page.mouse.click(*point(.50, .758))
    lights = page.locator(".shrine-light")
    expect(lights.first).to_be_visible()
    verify_transition(page, ["frontal", "negro", "velas"])
    expect(page.locator("#shrine-embers")).to_be_hidden()
    records = json.loads((ROOT / "config/trayectoria.json").read_text(encoding="utf-8"))["hitos"]
    expect(lights).to_have_count(len(records))
    for light, record in zip(lights.all(), records):
        light.click()
        expect(page.locator("#milestone-info")).to_contain_text(record["descripcion"])
    if capture_dir:
        page.screenshot(path=capture_dir / "velas.png")
    observe_shrine_transition(page)
    page.get_by_role("button", name="Volver al Santuario").click()
    expect(page.locator("#shrine-map")).to_be_hidden()
    verify_transition(page, ["velas", "negro", "frontal"])

    page.keyboard.press("i")
    tabs = page.locator("#inventory").get_by_role("tab")
    assert tabs.evaluate_all("(tabs) => tabs.map(t => t.id)") == [
        "stats-tab", "objects-tab", "experience-tab", "achievements-tab", "education-tab"
    ]
    expect(page.locator("#inventory-stats")).to_contain_text("Daniel Jan Lanero Nazar")
    if capture_dir:
        page.locator("#inventory").screenshot(path=capture_dir / "inventario.png", animations="disabled")
    for category, tab in [("experiencia", "experience"), ("formación", "education")]:
        page.locator(f"#{tab}-tab").click()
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
    assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", help="Ruta a Chromium, opcional")
    parser.add_argument("--captures", type=Path, help="Carpeta para capturas locales")
    args = parser.parse_args()
    if args.captures:
        args.captures.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.browser)
        try:
            verify(browser.new_page(viewport={"width": 1258, "height": 893}), args.captures)
        finally:
            browser.close()
    print("OK: copia servida, recorrido, descarga, siete velas y cinco pestañas.")
