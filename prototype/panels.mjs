import { setupMessages } from "./messages.mjs";
import { drawDarkSign } from "./dark-sign.mjs";
import { setupInventoryDots } from "./inventory-dots.mjs";

const notes = {
  intro: {
    path: "Artículos / Introducción",
    title: "Introducción",
    blocks: [
      ["p", "Los Grandes Archivos reúnen las notas del portfolio. Este cuaderno de muestra permite revisar el árbol, los títulos y la lectura dentro de la previsualización."],
      ["h3", "Qué se revisa aquí"],
      ["p", "La columna izquierda organiza las notas por tema. La zona de lectura conserva un ancho cómodo para texto continuo. Seleccionar otra nota cambia únicamente el documento abierto."],
      ["h3", "Viaje entre dos hogueras"],
      ["p", "Cada hoguera es la entrada a su propia zona. La primera conduce al Santuario y sus escenas. La segunda aparece entre estantes y da acceso a este lector. Los títulos de zona anuncian esos viajes y dejan libre la lectura cuando desaparecen."],
      ["h3", "Composición y contraste"],
      ["p", "El visor sitúa las interacciones sobre elementos del entorno. Aquí, la jerarquía cambia del encuadre cinematográfico a una columna legible para texto continuo. El árbol recibe menos luz visual que el título de la nota para dejar clara la diferencia entre navegar y leer."],
      ["h3", "Pruebas del lector"],
      ["ul", ["Abre una carpeta y elige una nota.", "Recorre un texto largo con la rueda o las teclas de desplazamiento.", "Abre el inventario y vuelve al mismo punto de lectura."]],
      ["p", "Para revisar esta escena, prueba el árbol abierto en una ventana estrecha y vuelve a la nota desde la primera hoguera. Comprueba que se distingue el foco y anota dónde se corta una línea o se pierde una referencia al navegar."],
    ],
  },
  composition: {
    path: "Artículos / Cuaderno de composición",
    title: "Cuaderno de composición",
    blocks: [
      ["p", "Nota de ejemplo sobre el encuadre. La hoguera da al primer plano un punto de luz. En el santuario, el eje de la escalinata organiza la arquitectura y sostiene el encuadre frontal."],
      ["h3", "Lectura del plano"],
      ["p", "Al revisar una escena, identifica primero el centro de atención. Después, comprueba cuándo se distinguen los personajes y cómo se lee su relación con el entorno."],
    ],
  },
  timing: {
    path: "Notas técnicas / Reloj y fotogramas",
    title: "Reloj y fotogramas",
    blocks: [
      ["p", "El visor toma cada fotograma del mismo reloj de escena. El modo Revisión permite volver al comienzo, recorrer un clip con el deslizador y comprobar fotogramas concretos."],
      ["h3", "Pausa del inventario"],
      ["p", "El inventario detiene el reloj mientras está abierto. Al cerrarlo, el fotograma y el estado anterior de reproducción se restauran."],
    ],
  },
};

export function setupReader(ui) {
  const tree = ui["reader-tree"];
  const toggle = ui["notes-toggle"];
  const article = ui["reader-content"];
  const noteButtons = [...tree.querySelectorAll("[data-note]")];

  function setExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
    tree.dataset.expanded = String(expanded);
  }

  function selectNote(id) {
    const note = notes[id];
    ui["note-path"].textContent = note.path;
    ui["note-title"].textContent = note.title;
    ui["note-body"].replaceChildren(...note.blocks.map(([tag, value]) => {
      const element = document.createElement(tag);
      if (tag === "ul") {
        for (const text of value) {
          const item = document.createElement("li");
          item.textContent = text;
          element.append(item);
        }
      } else {
        element.textContent = value;
      }
      return element;
    }));
    for (const button of noteButtons) button.setAttribute("aria-current", String(button.dataset.note === id));
    article.scrollTop = 0;
  }

  toggle.addEventListener("click", () => setExpanded(toggle.getAttribute("aria-expanded") !== "true"));
  for (const button of noteButtons) {
    button.addEventListener("click", () => {
      selectNote(button.dataset.note);
      if (toggle.getClientRects().length) {
        setExpanded(false);
        article.focus({ preventScroll: true });
      }
    });
  }
  selectNote("intro");
}

export function setupPanels(ui, { act, lockGesture, formatTime, hitos, samples }) {
  const dialogs = [...document.querySelectorAll("dialog")];
  const focusReturns = new WeakMap();
  const detail = ui["item-detail"];
  const inventory = ui.inventory;

  function open(dialog) {
    if (dialog.open) return;
    lockGesture();
    focusReturns.set(dialog, document.activeElement);
    dialog.showModal();
  }

  function close(dialog) {
    if (!dialog.open) return;
    lockGesture();
    dialog.close();
    const former = focusReturns.get(dialog);
    const focusTarget = former instanceof HTMLElement && former !== document.body && former.getClientRects().length
      ? former
      : ui.stage;
    focusTarget.focus({ preventScroll: true });
  }

  function toggleInventory() {
    if (inventory.open) {
      close(detail);
      close(inventory);
      act("inventory", false);
      return;
    }

    const state = act("inventory", true);
    ui["inventory-scene"].textContent = ui["scene-title"].textContent;
    ui["inventory-time"].textContent = formatTime(state.elapsed);
    open(inventory);
  }

  function closeTop(dialog) {
    if (dialog === inventory) toggleInventory();
    else close(dialog);
  }

  function openTravel(inArchives) {
    const shrine = "Santuario de Enlace del Fuego";
    const archives = "Grandes Archivos";
    ui["travel-origin"].textContent = inArchives ? archives : shrine;
    ui["travel-target"].textContent = inArchives ? shrine : archives;
    open(ui.travel);
  }

  for (const dialog of dialogs) {
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeTop(dialog);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeTop(dialog);
    });
  }

  for (const button of document.querySelectorAll("[data-open-inventory]")) button.addEventListener("click", toggleInventory);
  for (const button of document.querySelectorAll("[data-close-dialog]")) button.addEventListener("click", () => closeTop(ui[button.dataset.closeDialog]));
  ui["close-inventory"].addEventListener("click", toggleInventory);
  function returnToBonfire() {
    lockGesture();
    act("home");
    ui.stage.focus({ preventScroll: true });
  }
  ui["reader-return"].addEventListener("click", returnToBonfire);
  drawDarkSign(ui["dark-sign"].querySelector("canvas"));
  ui["dark-sign"].addEventListener("click", () => {
    toggleInventory();
    close(ui.contact);
    close(ui.travel);
    close(ui["forge-detail"]);
    returnToBonfire();
  });
  ui["travel-target"].addEventListener("click", () => {
    close(ui.travel);
    act("travel");
    ui.stage.focus({ preventScroll: true });
  });

  const tabs = [...inventory.querySelectorAll("[role='tab']")];
  const status = inventory.querySelector(".inv-status");
  const body = inventory.querySelector(".inv-body");
  const caption = inventory.querySelector(".inv-caption");
  function describeTab(tab) {
    caption.textContent = tab.querySelector("span").textContent;
    if (tab === activeTab() && tab.id !== "stats-tab") return;
    const label = document.createElement("small");
    label.textContent = tab.querySelector("small").textContent;
    caption.append(label);
  }

  function selectTab(selected) {
    body.scrollTop = 0;
    if (selected.getAttribute("aria-controls") === "inventory-stats") {
      ui["inventory-stats"].prepend(status);
    } else {
      body.append(status);
    }
    for (const tab of tabs) {
      const active = tab === selected;
      ui[tab.getAttribute("aria-controls")].hidden = !active;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
    }
    describeTab(selected);
  }

  const activeTab = () => tabs.find(tab => tab.getAttribute("aria-selected") === "true");
  function cycleTab(step) {
    const next = tabs[(tabs.indexOf(activeTab()) + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus({ preventScroll: true });
  }
  describeTab(activeTab());
  for (const button of inventory.querySelectorAll("[data-cycle]")) {
    button.addEventListener("click", () => cycleTab(Number(button.dataset.cycle)));
  }
  inventory.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
        event.target.closest("input, textarea, select, [contenteditable]")) return;
    const key = event.key.toLowerCase();
    if (key !== "q" && key !== "e") return;
    event.preventDefault();
    cycleTab(key === "q" ? -1 : 1);
  });

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener("pointerenter", () => describeTab(tab));
    tab.addEventListener("pointerleave", () => describeTab(activeTab()));
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && tab === activeTab()) {
        event.preventDefault();
        if (!event.repeat) ui[tab.getAttribute("aria-controls")].querySelector(".inv-inspect")?.click();
        return;
      }
      const target = {
        ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
        ArrowRight: tabs[(index + 1) % tabs.length],
        Home: tabs[0],
        End: tabs.at(-1),
      }[event.key];
      if (target instanceof HTMLElement) {
        event.preventDefault();
        selectTab(target);
        target.focus();
      }
    });
  }

  for (const hobby of samples.aficiones) {
    const entry = document.createElement("li");
    entry.textContent = hobby;
    ui["inventory-hobbies"].append(entry);
  }

  function renderMetadata(metadata, item, full) {
    metadata.replaceChildren();
    for (const [label, value, rune] of [
      ["Periodo", item.periodo, 1], ["Disciplina", item.disciplina, 4],
      ["Rol", full && item.rol, 0], ["Organización", item.organizacion, 3],
      ["Duración", item.duracion, 1],
      ["Estado", item.estado, 13], ["Herramientas", item.tecnologias.join(", "), 5],
    ]) {
      if (!value) continue;
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const definition = document.createElement("dd");
      term.style.setProperty("--rune", rune);
      term.textContent = label;
      definition.textContent = value;
      row.append(term, definition);
      metadata.append(row);
    }
  }

  const hitoIcons = { "01": "certificate", "03": "project", "04": "technical", "05": "dossier", "06": "film" };
  const inventoryCollections = {
    "inventory-objects": { category: "Proyectos", items: samples.proyectos, sample: true },
    "inventory-experience": { category: "Experiencia laboral", items: hitos.filter(hito => hito.categoria === "experiencia"), symbol: "key" },
    "inventory-achievements": { category: "Certificados", items: samples.certificados, sample: true },
    "inventory-education": { category: "Estudios y formación", items: hitos.filter(hito => hito.categoria === "formación"), symbol: "study" },
  };
  for (const [id, { category, items, symbol, sample }] of Object.entries(inventoryCollections)) {
    const panel = ui[id];
    const layout = ui["inventory-collection"].content.cloneNode(true);
    const collection = layout.querySelector(".inv-collection");
    const grid = collection.querySelector(".item-grid");
    const preview = layout.querySelector(".item-preview");
    const title = preview.querySelector("h3");
    const context = preview.querySelector(".inv-context");
    const summary = preview.querySelector(".inv-summary");
    const glyph = preview.querySelector("use");
    const inspect = preview.querySelector("button");
    collection.querySelector("h3").textContent = category;
    collection.querySelector(".inv-sample").hidden = !sample;
    collection.querySelector(".inv-count").textContent = String(items.length).padStart(2, "0");
    if (!items.length) {
      const message = document.createElement("p");
      message.className = "inv-empty-message";
      message.textContent = "No hay elementos en esta categoría.";
      grid.replaceWith(message);
      preview.remove();
      panel.append(layout);
      continue;
    }
    const iconPath = item => `./inventory-symbols.svg#${item.icono ?? hitoIcons[item.id] ?? symbol}`;
    let selectedItem;

    function select(item, selected) {
      if (item === selectedItem) return;
      selectedItem = item;
      glyph.setAttribute("href", iconPath(item));
      title.textContent = item.titulo;
      collection.querySelector(".inv-current").textContent = item.titulo;
      renderMetadata(context, item, false);
      summary.textContent = item.resumen ?? item.descripcion;
      for (const button of grid.querySelectorAll("button")) {
        button.setAttribute("aria-current", String(button === selected));
      }
    }

    function inspectItem() {
      ui["item-category"].textContent = sample ? `${category} · De muestra` : category;
      ui["item-title"].textContent = selectedItem.titulo;
      ui["item-description"].textContent = selectedItem.descripcion;
      ui["detail-glyph"].setAttribute("href", iconPath(selectedItem));
      renderMetadata(ui["item-metadata"], selectedItem, true);
      open(detail);
    }

    for (const [index, item] of items.entries()) {
      const button = document.createElement("button");
      const icon = preview.querySelector("svg").cloneNode(true);
      icon.querySelector("use").setAttribute("href", iconPath(item));
      button.type = "button";
      button.setAttribute("aria-label", item.titulo);
      button.setAttribute("aria-haspopup", "dialog");
      button.append(icon);
      button.addEventListener("focus", () => select(item, button));
      button.addEventListener("pointerenter", () => select(item, button));
      button.addEventListener("click", () => {
        select(item, button);
        inspectItem();
      });
      button.addEventListener("keydown", (event) => {
        const colCount = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -colCount, ArrowDown: colCount }[event.key];
        if (offset === undefined) return;
        event.preventDefault();
        grid.children[Math.max(0, Math.min(index + offset, items.length - 1))].focus();
      });
      grid.append(button);
    }
    // Las ranuras sin objeto son decorativas y quedan fuera de la navegación.
    for (let i = items.length; i < 25; i++) {
      const slot = document.createElement("span");
      slot.setAttribute("aria-hidden", "true");
      grid.append(slot);
    }
    inspect.addEventListener("click", inspectItem);
    select(items[0], grid.firstElementChild);
    panel.append(layout);
  }

  const showAbout = setupMessages(ui, open);
  setupInventoryDots(inventory, detail, ui["forge-detail"]);
  return { showAbout, toggleInventory, openTravel, openContact: () => open(ui.contact) };
}
