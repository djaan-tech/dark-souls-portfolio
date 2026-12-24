<script setup lang="ts">
import ArchiveReader from "./ArchiveReader.vue";
</script>
<template>
  <div
    id="stage"
    class="stage"
    role="group"
    aria-label="Recorrido del portfolio"
    aria-describedby="scene-description"
    tabindex="0"
  >
    <audio id="background-music" preload="none" loop></audio>
    <div class="stage-actions">
      <button
        id="music-audio"
        class="sound-toggle"
        type="button"
        aria-pressed="false"
        aria-label="Música de fondo"
        title="Activar música"
        hidden
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M8 17V6l12-3v11M8 10l12-3" />
          <g fill="currentColor">
            <ellipse cx="5" cy="18" rx="3" ry="2" />
            <ellipse cx="17" cy="15" rx="3" ry="2" />
          </g>
          <path
            class="audio-off"
            d="M3 3l18 18"
            stroke="var(--button-fill)"
            stroke-width="4"
          />
          <path class="audio-off" d="M3 3l18 18" />
        </svg>
      </button>
      <button
        id="bonfire-audio"
        class="sound-toggle"
        type="button"
        aria-pressed="false"
        aria-label="Efectos de sonido"
        title="Activar efectos"
        hidden
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          <path class="audio-off" d="m16 10 5 5m0-5-5 5" />
          <path class="audio-on" d="M16 8q4 4 0 8m3-11q7 7 0 14" />
        </svg>
      </button>
      <button
        id="open-inventory"
        type="button"
        class="inventory-button"
        aria-haspopup="dialog"
        aria-keyshortcuts="I"
        data-open-inventory
        disabled
      >
        Inventario <kbd aria-hidden="true">I</kbd>
      </button>
    </div>
    <div class="scene-visual">
      <canvas id="scene-canvas" role="img"></canvas>
      <button
        type="button"
        class="hotspot"
        id="fire-hotspot"
        aria-haspopup="dialog"
        hidden
      >
        <span>Viajar</span>
      </button>
      <button
        type="button"
        class="speaker"
        id="hearth-knight"
        aria-label="Hablar con el caballero de la hoguera"
        aria-controls="speech"
        aria-expanded="false"
        hidden
      >
        Hablar
      </button>
      <button
        type="button"
        class="speaker"
        id="shrine-knight"
        aria-label="Hablar con el caballero del Santuario"
        aria-controls="speech"
        aria-expanded="false"
        hidden
      >
        Hablar
      </button>
      <button
        type="button"
        class="speaker"
        id="shrine-keeper"
        aria-label="Hablar con la Guardiana del Fuego"
        aria-controls="speech"
        aria-expanded="false"
        hidden
      >
        Hablar
      </button>
      <section id="speech" aria-labelledby="speech-name" hidden>
        <h2 id="speech-name"></h2>
        <div
          id="speech-text"
          role="region"
          aria-labelledby="speech-name"
          tabindex="-1"
        ></div>
        <button
          type="button"
          id="speech-more"
          aria-controls="speech-text"
          hidden
        >
          Seguir leyendo <span aria-hidden="true">↓</span>
        </button>
        <button
          type="button"
          id="speech-close"
          aria-label="Cerrar diálogo"
          aria-keyshortcuts="Escape"
          title="Cerrar (Esc)"
        >
          ×
        </button>
      </section>
      <a
        class="hotspot shrine-target"
        id="shrine-cv"
        href="./cv.txt"
        download="cv.txt"
        hidden
        ><span>Descargar CV</span></a
      >
      <button
        type="button"
        class="hotspot shrine-target"
        id="shrine-candles"
        aria-controls="shrine-map"
        hidden
      >
        <span>Trayectoria académica y profesional</span>
      </button>
      <button
        type="button"
        class="hotspot"
        id="about-hotspot"
        aria-controls="about-panel"
        aria-expanded="false"
        hidden
      >
        <span>Leer marca</span>
      </button>
      <button
        type="button"
        class="hotspot"
        id="contact-hotspot"
        aria-haspopup="dialog"
        hidden
      >
        <span>Invocar contacto</span>
      </button>
      <div
        class="forge-labels"
        id="forge-labels"
        role="group"
        aria-label="Disciplinas de la herrería"
        hidden
      >
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Diseño
        </button>
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Ingeniería
        </button>
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Prototipado
        </button>
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Accesibilidad
        </button>
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Tecnologías
        </button>
        <button type="button" class="forge-label" aria-haspopup="dialog">
          Herramientas
        </button>
      </div>
      <section
        id="about-panel"
        class="inscription"
        aria-label="Sobre mí"
        hidden
      >
        <div class="inscription-body">
          <img src="../assets/boss-soul.svg" width="120" height="168" alt="" />
          <div aria-live="polite" aria-atomic="true">
            <article>
              <h2 id="about-title">Bienvenido a casa, ser de la ceniza.</h2>
              <p>
                Soy Daniel Jan Lanero Nazar, diseñador gráfico y estudiante de
                cuarto de Ingeniería Informática en Gimbernat. Aquí he
                convertido mi CV en un santuario que puedes recorrer.
              </p>
            </article>
            <article hidden>
              <h2>Del papel a la pantalla</h2>
              <p>
                En Sant Cugat estudié Gráfica Impresa y Gráfica Interactiva. En
                Barcelona hice prácticas de identidad corporativa en el Estudio
                Joan Bramona y de diseño web en el Estudio Núria Posa.
              </p>
            </article>
            <article hidden>
              <h2>Las huellas del camino</h2>
              <p>
                En este portfolio he unido diseño, animación y programación.
                Mueve el cursor sobre la piedra para descubrir su color. Las
                velas bajo el arco guardan los siete hitos de mi trayectoria.
              </p>
            </article>
            <span class="message-count" id="about-count"></span>
          </div>
        </div>
        <div class="message-actions">
          <button type="button" id="about-close"><kbd>Esc</kbd> Cerrar</button>
          <button type="button" id="about-prev"><kbd>←</kbd> Anterior</button>
          <button type="button" id="about-next"><kbd>→</kbd> Siguiente</button>
        </div>
      </section>
    </div>
    <ArchiveReader />
    <div id="shrine-map" hidden></div>
    <section
      id="shrine-info"
      aria-label="Consulta de trayectoria"
      hidden
    ></section>
    <div id="zone-title" class="zone-title" role="status" hidden>
      <span></span>
    </div>
  </div>
</template>
