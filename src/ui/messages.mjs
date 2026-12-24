import { symbols } from "./sheets.mjs";
// Cada ficha describe una decisión que se puede comprobar en este recorrido.
const disciplines = [
  {
    icon: "technical",
    text: [
      "Un compás de latón. Sus dos puntas miden el espacio que queda entre las cosas.",
      "En gráfica impresa aprendí a ordenar una página con márgenes, tipos y contrastes. Aquí uso la misma idea para separar la figura del fondo.",
      "Fíjate en el herrero. Los puntos más claros dibujan las manos y la cabeza del martillo.",
    ],
  },
  {
    icon: "project",
    text: [
      "Un cuaderno de tapas gastadas. En sus páginas, tres golpes de martillo marcan el paso del tiempo.",
      "Estudio Ingeniería Informática en Gimbernat. En este recorrido, un solo reloj coordina las escenas, los golpes del martillo y las chispas.",
      "Abre el inventario a mitad de un golpe. Al cerrarlo, el martillo seguirá justo donde lo dejaste.",
    ],
  },
  {
    icon: "cube",
    text: [
      "Un bloque de piedra con las marcas del primer cincel. Aún se adivina la forma que tendrá.",
      "Para probar una transición, empiezo por el movimiento. En el Santuario, la distancia que recorres con la rueda determina cuánto se cierra la cortina.",
      "Si retrocedes antes de que todo quede a oscuras, volverás a ver los arcos.",
    ],
  },
  {
    icon: "key",
    text: [
      "Una llave de bronce. Hay más de una forma de abrir la misma puerta.",
      "Puedes recorrer esta herrería sin ratón. El foco señala cada disciplina y, al cerrar su ficha, regresa al cartel que elegiste.",
      "Prueba Tab para elegir, Intro para leer y Esc para volver. La tecla I abre el inventario.",
    ],
  },
  {
    icon: "study",
    text: [
      "Un libro abierto por una página cubierta de puntos. A cierta distancia aparece una bóveda.",
      "Canvas dibuja las escenas. HTML y CSS dan forma a los mensajes que lees. JavaScript coordina las acciones y Web Audio mezcla el fuego y el metal.",
      "El eco del tercer golpe une un martillo sintetizado con la grabación de un yunque.",
    ],
  },
  {
    icon: "dossier",
    text: [
      "«Te lo ruego, ten cuidado. No quiero que mi trabajo se eche a perder».",
      "Durante mis prácticas en el Estudio Núria Posa usé WordPress y Elementor para diseñar páginas web y preparar apartados de contacto para más de 64 empresas.",
      "Para este portfolio elegí dibujar cada escena en el navegador, punto a punto.",
    ],
  },
];

export function setupMessages(ui, open) {
  function pager(id, count, render) {
    const panel = ui[id === "about" ? "about-panel" : "forge-detail"];
    let page = 0;
    function show(index) {
      page = (index + count) % count;
      render(page);
      ui[id + "-count"].textContent = (id === "about" ? "Mensaje " : "Disciplina ") + (page + 1) + " / " + count;
      panel.scrollTop = 0;
    }
    ui[id + "-prev"].addEventListener("click", () => show(page - 1));
    ui[id + "-next"].addEventListener("click", () => show(page + 1));
    panel.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      show(page + (event.key === "ArrowLeft" ? -1 : 1));
    });
    return show;
  }

  const pages = ui["about-panel"].querySelectorAll("article");
  const showAbout = pager("about", pages.length, selected => {
    pages.forEach((page, index) => { page.hidden = index !== selected; });
  });
  const labels = [...ui["forge-labels"].children];
  const detail = ui["forge-detail"];
  const showDiscipline = pager("forge", labels.length, index => {
    const { icon, text } = disciplines[index];
    ui["forge-title"].textContent = labels[index].textContent;
    detail.querySelector("use").setAttribute("href", symbols + "#" + icon);
    ui["forge-copy"].replaceChildren(...text.map(line => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }));
  });
  labels.forEach((button, index) => button.addEventListener("click", () => {
    showDiscipline(index);
    open(detail);
  }));
  return showAbout;
}

const lines = {
  "hearth-knight": [
    "Caballero de la hoguera",
    "Acércate. ¿Ves cómo se consume ese leño? Así ardió Gwyn, el Señor de la Luz Solar. Y todo para que el mundo conociera un amanecer más.",
    "Antes de la Primera Llama, la niebla cubría la tierra. Entre árboles de piedra vivían los dragones eternos. Dicen que entonces ni siquiera había un ayer.",
    "El fuego trajo el frío de la noche y el calor de estas brasas. Y en sus entrañas, Gwyn, Nito y la Bruja de Izalith hallaron las almas que les darían poder.",
    "Hubo un cuarto. Un pigmeo tan discreto que casi nadie recuerda su nombre. A él le tocó el Alma Oscura. La humanidad lleva consigo su legado.",
    "Gwyn arrancó con rayos las escamas de los dragones. Las brujas incendiaron sus bosques y Nito extendió la muerte. Seath, el dragón sin escamas, traicionó a los suyos. Así comenzó la Edad del Fuego.",
    "Pero hasta la Primera Llama empezó a menguar. Gwyn bajó al Horno y la alimentó con su propia alma. Los que vinieron después siguieron sus pasos, una y otra vez.",
    "Mucho después, en Lothric, dobló una campana. De sus tumbas se alzaron los Vigilantes del Abismo, Aldrich y Yhorm el Gigante. Los esperaban sus tronos en el Santuario. Quedaron vacíos.",
    "Y entonces despertamos nosotros. Ceniza de quienes ya habíamos intentado enlazar el fuego y fracasamos.",
    "Dime, viajero… Si te quedara una sola brasa, ¿la entregarías al fuego o esperarías a ver qué nace en la oscuridad?",
  ],
  "shrine-knight": [
    "Caballero del Santuario",
    "Quería que descubrieras mi trabajo como se descubre un secreto en Dark Souls. Por eso uní diseño y código, y escondí mi historia entre las velas de este santuario.",
  ],
  "shrine-keeper": [
    "Guardiana del Fuego",
    "Quizá olvides el nombre de quien encendió esta hoguera. Pero si su luz te ayuda a dar un paso más, algo de esa persona seguirá caminando contigo.",
  ],
};

export function setupSpeech(ui, onSpeak) {
  const panel = ui.speech;
  const story = ui["speech-text"];
  const more = ui["speech-more"];
  let speaker;

  const atEnd = () => story.scrollHeight - story.clientHeight - story.scrollTop <= 2;
  function updateHint() {
    const end = atEnd();
    more.hidden = story.scrollHeight <= story.clientHeight;
    const label = end ? "Volver al inicio " : "Seguir leyendo ";
    if (more.firstChild.nodeValue !== label) {
      more.firstChild.nodeValue = label;
      more.querySelector("span").textContent = end ? "↑" : "↓";
    }
  }
  story.addEventListener("scroll", updateHint);
  const resize = new ResizeObserver(updateHint);
  resize.observe(story);
  more.addEventListener("click", () => {
    if (atEnd()) story.scrollTop = 0;
    else story.scrollTop += story.clientHeight * .85;
    story.focus({ preventScroll: true });
  });

  function close(restoreFocus = false) {
    if (!speaker) return;
    panel.hidden = true;
    speaker.setAttribute("aria-expanded", "false");
    if (restoreFocus) speaker.focus({ preventScroll: true });
    speaker = null;
  }

  function update() {
    if (!speaker) return;
    if (speaker.hidden) return close();
    for (const axis of ["--x", "--y"]) {
      panel.style.setProperty(axis, speaker.style.getPropertyValue(axis));
    }
  }

  for (const [id, [name, ...paragraphs]] of Object.entries(lines)) {
    const button = ui[id];
    button.addEventListener("click", () => {
      if (speaker === button) return close(true);
      close();
      onSpeak();
      speaker = button;
      speaker.setAttribute("aria-expanded", "true");
      panel.dataset.speaker = id;
      ui["speech-name"].textContent = name;
      story.replaceChildren(...paragraphs.map(text => {
        const p = document.createElement("p");
        p.textContent = text;
        return p;
      }));
      update();
      panel.hidden = false;
      story.scrollTop = 0;
      updateHint();
      story.focus({ preventScroll: true });
    });
  }
  ui["speech-close"].addEventListener("click", () => close(true));
  ui.stage.addEventListener("click", event => {
    if (!event.target.closest(".speaker, #speech, .stage-actions")) close();
  });
  return { close, update, dispose: () => resize.disconnect() };
}
