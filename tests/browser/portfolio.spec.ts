import { expect, test, type Page } from "@playwright/test";
import { stat } from "node:fs/promises";

const errorsByPage = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page, baseURL }) => {
  const errors: string[] = [];
  errorsByPage.set(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400 || !r.url().startsWith(baseURL!))
      errors.push(r.status() + " " + r.url());
  });
  page.on("requestfailed", (r) => errors.push(r.url()));
  await page.goto("./");
  await expect(page.locator("#workspace")).toBeVisible();
});
test.afterEach(async ({ page }) => {
  expect(errorsByPage.get(page)).toEqual([]);
});

test("Relato, inventario, Santuario, trayectoria, Herrería y Contacto", async ({
  page,
}) => {
  await expect(page.locator("#workspace")).not.toHaveAttribute(
    "data-phone",
    "",
  );
  const el = (id: string) => page.locator("#" + id);
  const key = (key: string) => page.keyboard.press(key);
  await expect(el("music-audio")).toHaveAttribute("aria-pressed", "false");
  await expect(el("bonfire-audio")).toHaveAttribute("aria-pressed", "false");
  await el("hearth-knight").click();
  await expect(el("speech")).toBeVisible();
  await key("i");
  await expect(el("inventory")).toBeVisible();
  const tabs = page.locator("#inventory .inventory-tabs svg image");
  await expect(tabs).toHaveCount(5);
  await expect
    .poll(() =>
      tabs.evaluateAll((icons) =>
        icons.every((icon) =>
          icon.getAttribute("href")?.startsWith("data:image/png"),
        ),
      ),
    )
    .toBe(true);
  for (const id of [
    "objects",
    "experience",
    "achievements",
    "education",
    "stats",
  ]) {
    await el(id + "-tab").click();
    await expect(el("inventory-" + id)).toBeVisible();
    if (id === "objects") {
      await el("inventory-objects").locator(".inv-inspect").click();
      await expect(el("item-detail")).toBeVisible();
      await expect(
        page.locator("#item-detail .inv-plate image"),
      ).toHaveAttribute("href", /^data:image\/png/);
      await key("Escape");
      await expect(el("item-detail")).toBeHidden();
    }
  }
  await key("i");
  await expect(el("speech")).toBeVisible();
  await key("Escape");
  await key("ArrowDown");
  await expect(el("scene-title")).toContainText("→");
  await key("i");
  await expect(el("inventory")).toBeVisible();
  await expect(el("inventory-time")).toHaveCount(0);
  await expect(el("inventory")).not.toContainText("Reloj en pausa");
  const paused = await el("route-progress").getAttribute("value");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect(el("route-progress")).toHaveAttribute("value", paused!);
  await key("i");
  await expect(el("scene-title")).toHaveText("Santuario");
  const downloading = page.waitForEvent("download");
  await el("shrine-cv").click();
  const file = await downloading;
  expect(file.suggestedFilename()).toBe("cv.txt");
  expect((await stat(await file.path())).size).toBe(0);
  for (const id of ["shrine-knight", "shrine-keeper"]) {
    await el(id).click();
    await expect(el("speech")).toBeVisible();
    await key("Escape");
  }
  await el("about-hotspot").click();
  await expect(el("about-panel")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 568 });
  for (let i = 0; i < 3; i++) {
    await expect
      .poll(() =>
        el("about-panel").evaluate(
          (panel) =>
            panel.scrollWidth <= panel.clientWidth &&
            panel.scrollHeight <= panel.clientHeight,
        ),
      )
      .toBe(true);
    await el("about-next").click();
  }
  await el("about-close").click();
  await el("shrine-candles").click();
  await expect(page.locator(".shrine-light")).toHaveCount(7);
  await page.locator(".shrine-light").first().waitFor();
  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [1158, 901],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(async () => {
        const box = (await el("shrine-map").boundingBox())!;
        return Math.hypot(
          box.x + box.width / 2 - width / 2,
          box.y + box.height / 2 - height / 2,
        );
      })
      .toBeLessThan(2);
  }
  await page.locator(".shrine-light").first().click();
  await key("Escape");
  await expect(el("shrine-candles")).toBeVisible();
  await page.mouse.move(580, 450);
  await page.mouse.wheel(0, 150);
  await expect(el("status")).toHaveText("Fundido con rueda");
  await page.mouse.wheel(0, 450);
  await expect(el("scene-title")).toHaveText("Herrería");
  await expect(page.locator(".forge-label")).toHaveCount(6);
  await page.locator(".forge-label").first().click();
  await expect(el("forge-detail")).toBeVisible();
  await el("forge-next").click();
  await key("Escape");
  await key("ArrowDown");
  await expect(el("scene-title")).toHaveText("Contacto");
  await el("contact-hotspot").click();
  await expect(page.locator("#contact a")).toHaveCount(3);
  await key("Escape");
  await key("i");
  await el("dark-sign").click();
  await expect(el("scene-title")).toHaveText("Hoguera");
});

test("Viajar, cambiar de nota, regresar a ambas hogueras", async ({ page }) => {
  const el = (id: string) => page.locator("#" + id);
  await el("fire-hotspot").click();
  await el("travel-target").click();
  await expect(el("scene-title")).toHaveText("Hoguera de Grandes Archivos");
  await expect(el("zone-title")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(el("scene-title")).toHaveText("Grandes Archivos");
  await expect(page.locator("#reader-tree [data-note]")).toHaveCount(3);
  await expect(el("note-title")).toHaveText("Lordran y el precio del amanecer");
  await expect(el("note-body")).toContainText("Artorias");
  await el("reader-content").evaluate((article) => {
    article.scrollTop = article.scrollHeight;
  });
  await page.locator("[data-note=drangleic]").click();
  await expect(el("note-title")).toHaveText("Drangleic y el rey sin memoria");
  await expect(el("reader-content")).toHaveJSProperty("scrollTop", 0);
  await expect(el("note-body")).toContainText("Nashandra");
  await page.locator("[data-note=lothric]").click();
  await expect(el("note-title")).toHaveText("Lothric y la última hoguera");
  await expect(el("note-body")).toContainText("Gael");
  await el("reader-return").click();
  await expect(el("scene-title")).toHaveText("Hoguera de Grandes Archivos");
  await el("fire-hotspot").click();
  await el("travel-target").click();
  await expect(el("scene-title")).toHaveText("Hoguera");
});

test.describe("Móvil", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  test("El color sigue el dedo hasta que se levanta", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const canvas = page.locator("#scene-canvas");
    const box = (await canvas.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [
                {
                  x: box.x + box.width * x,
                  y: box.y + box.height * 0.55,
                },
              ],
      });
    // Los dos extremos quedan fuera de las chispas de la hoguera.
    const color = (x: number) =>
      canvas.evaluate((el: HTMLCanvasElement, x) => {
        const w = Math.floor(el.width * 0.15);
        const { data } = el
          .getContext("2d")!
          .getImageData(Math.floor(el.width * x), 0, w, el.height);
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (Math.abs(data[i] - data[i + 2]) > 12) count++;
        }
        return count;
      }, x);
    await touch("touchStart", 0.18);
    await expect.poll(() => color(0.1)).toBeGreaterThan(100);
    for (let i = 1; i <= 8; i++) await touch("touchMove", 0.18 + i * 0.08);
    await expect.poll(() => color(0.75)).toBeGreaterThan(100);
    await expect.poll(() => color(0.1)).toBeLessThan(30);
    await touch("touchEnd");
    await expect.poll(() => color(0.75)).toBeLessThan(30);
    await session.detach();
  });
  test("Los rombos abren las fichas debajo de la fecha en ambas orientaciones", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const tapMark = async (target: ReturnType<Page["locator"]>) => {
      await target.waitFor();
      const position = await target.evaluate((button) => {
        const rect = button.getBoundingClientRect();
        const mark = getComputedStyle(button, "::after");
        return {
          x: rect.x + button.clientLeft + parseFloat(mark.left),
          y: rect.y + button.clientTop + parseFloat(mark.top),
        };
      });
      await page.touchscreen.tap(position.x, position.y);
    };
    const knight = page.locator("#hearth-knight");
    await tapMark(knight);
    await expect(page.locator("#speech")).toBeVisible();
    await page.locator("#speech-close").tap();
    await tapMark(page.locator("#fire-hotspot"));
    await page.locator('[data-close-dialog="travel"]').tap();
    await page.locator("#next").tap();
    await tapMark(page.locator("#shrine-candles"));
    const lights = page.locator(".shrine-light");
    const detail = page.locator("#milestone-detail");
    await lights.first().waitFor();
    for (const [width, height] of [
      [320, 480],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      for (const index of [0, 4, 6]) {
        const light = lights.nth(index);
        await tapMark(light);
        await expect(light).toHaveAttribute("aria-expanded", "true");
        await expect
          .poll(() =>
            detail.evaluate((el) => el.style.getPropertyValue("--cut")),
          )
          .toBe("0%");
        const date = (await page.locator(".shrine-meta").boundingBox())!;
        const box = (await detail.boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(date.y + date.height - 1);
        expect(box.y).toBeLessThan(date.y + date.height + 8);
        expect(box.y + box.height).toBeLessThan(height);
        for (const button of await lights.all()) {
          const candle = (await button.boundingBox())!;
          expect(
            box.y + box.height <= candle.y || box.x + box.width <= candle.x,
          ).toBe(true);
        }
      }
      await tapMark(lights.nth(6));
      await expect(detail).toBeHidden();
    }
  });

  test("Pantalla estrecha con movimiento reducido y entrada táctil", async ({
    page,
  }) => {
    await page.locator("#open-inventory").tap();
    await expect(page.locator("#inventory")).toBeVisible();
    await expect(page.locator("#inventory-time")).toHaveCount(0);
    await expect(page.locator("#inventory")).not.toContainText(
      "Reloj en pausa",
    );
    await expect(page.locator(".inv-footer")).toBeHidden();
    await page.locator("#close-inventory").tap();
    await page.locator("#fire-hotspot").tap();
    await expect(page.locator("#travel")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await page.locator('[data-close-dialog="travel"]').tap();
    await page.setViewportSize({ width: 844, height: 390 });
    const canvas = page.locator("#scene-canvas");
    await expect
      .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.width))
      .toBeGreaterThan(1000);
    expect(
      await canvas.evaluate((c: HTMLCanvasElement) => c.width * c.height),
    ).toBeLessThan(924000);
    await page.locator("#fire-hotspot").tap();
    await expect(page.locator("#travel")).toBeVisible();
  });
});

test("Revisión local, seis escenas y ocho clips con pausa y búsqueda", async ({
  page,
}) => {
  await page.goto("./?revision");
  await page.locator("#mode-review").click();
  const scenes = page.locator("[data-scene]");
  await expect(scenes).toHaveCount(6);
  for (const button of await scenes.all()) {
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "true");
    await expect(page.locator("#scene-title")).toHaveText(
      (await button.textContent())!.trim(),
    );
  }
  const scrubber = page.locator("#scrubber");
  for (const id of [
    "T01",
    "T02",
    "T03",
    "T04",
    "T05",
    "T06",
    "T07",
    "reverse",
  ]) {
    await page.selectOption("#clip-select", id);
    await expect(page.locator("#scene-title")).toContainText("→");
    await scrubber.focus();
    await scrubber.press("End");
    await expect(scrubber).toHaveValue((await scrubber.getAttribute("max"))!);
    await page.locator("#restart").click();
    await expect(scrubber).toHaveValue("0");
  }
  await page.locator("#play").click();
  await expect(scrubber).not.toHaveValue("0");
  await page.locator("#play").click();
  await expect(page.locator("#play-label")).toHaveText("Reproducir");
});

test("El inventario conserva la música activada", async ({ page }) => {
  const track = page.locator("#background-music");
  await track.evaluate((audio: HTMLAudioElement) => {
    audio.play = async () => {
      audio.dataset.calls += "play ";
    };
    audio.pause = () => {
      audio.dataset.calls += "pause ";
    };
    audio.dataset.calls = "";
  });
  await page.locator("#music-audio").click();
  await page.locator("#open-inventory").click();
  await expect(page.locator("#inventory")).toBeVisible();
  await page.locator("#close-inventory").click();
  await expect(page.locator("#inventory")).toBeHidden();
  await expect(track).toHaveAttribute("data-calls", "play ");
  await page.locator("#music-audio").click();
  await expect(track).toHaveAttribute("data-calls", "play pause ");
});
