<script setup lang="ts">
import { symbols } from "../ui/sheets.mjs";
</script>
<template>
  <dialog
    id="forge-detail"
    aria-labelledby="forge-title"
    aria-describedby="forge-copy"
  >
    <div class="forge-frame">
      <div aria-live="polite" aria-atomic="true">
        <header>
          <svg aria-hidden="true"><use :href="symbols + '#technical'" /></svg>
          <h2 id="forge-title"></h2>
          <span class="message-count" id="forge-count"></span>
        </header>
        <div id="forge-copy"></div>
      </div>
      <div class="message-actions">
        <button type="button" data-close-dialog="forge-detail" autofocus>
          <kbd>Esc</kbd> Cerrar
        </button>
        <button type="button" id="forge-prev"><kbd>←</kbd> Anterior</button>
        <button type="button" id="forge-next"><kbd>→</kbd> Siguiente</button>
        <button type="button" data-open-inventory>
          <kbd>I</kbd> Inventario
        </button>
      </div>
    </div>
  </dialog>

  <dialog id="travel" class="scene-dialog" aria-labelledby="travel-title">
    <div class="dialog-header">
      <h2 id="travel-title">Viajar</h2>
      <button type="button" data-close-dialog="travel" autofocus>Cerrar</button>
    </div>
    <p class="souls-line">Que las llamas te guíen.</p>
    <div class="travel-zones" role="group" aria-label="Zonas de viaje">
      <button
        type="button"
        id="travel-origin"
        aria-current="location"
        disabled
      ></button>
      <button type="button" class="primary-button" id="travel-target"></button>
    </div>
    <button
      type="button"
      class="inventory-button"
      aria-haspopup="dialog"
      aria-keyshortcuts="I"
      data-open-inventory
    >
      Inventario <kbd aria-hidden="true">I</kbd>
    </button>
  </dialog>

  <dialog id="contact" class="scene-dialog" aria-labelledby="contact-title">
    <div class="dialog-header">
      <h2 id="contact-title">Contacto</h2>
      <button type="button" data-close-dialog="contact" autofocus>
        Cerrar
      </button>
    </div>
    <p class="souls-line">¡Alabado sea el Sol!</p>
    <ul class="contact-links" aria-label="Correo y redes">
      <li>
        <a href="mailto:djaan.tech@gmail.com">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          <span class="contact-data"
            ><strong>Correo</strong><span>djaan.tech@gmail.com</span></span
          >
          <span aria-hidden="true">↗</span>
        </a>
      </li>
      <li>
        <a
          href="https://github.com/djaan-tech"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              d="M9 21v-3c-3 1-4-1-5-2m5 5v-2.5c0-1 .3-1.6.8-2.2-3.8-.5-6.3-2-6.3-6.3 0-1.4.5-2.6 1.5-3.6C4.5 5 4.7 3.8 5 3c1.4 0 2.8.6 4 1.4a14 14 0 0 1 6 0C16.2 3.6 17.6 3 19 3c.3.8.5 2 0 3.4 1 1 1.5 2.2 1.5 3.6 0 4.3-2.5 5.8-6.3 6.3.5.6.8 1.2.8 2.2V21"
            />
          </svg>
          <span class="contact-data"
            ><strong>GitHub</strong><span>@djaan-tech</span></span
          >
          <span aria-hidden="true">↗</span>
        </a>
      </li>
      <li>
        <a
          href="https://www.linkedin.com/in/djaan-tech"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="7.5" cy="8" r=".65" />
            <path d="M7.5 11v6m4-6v6m0-3.5a3 3 0 0 1 6 0V17" />
          </svg>
          <span class="contact-data"
            ><strong>LinkedIn</strong><span>in/djaan-tech</span></span
          >
          <span aria-hidden="true">↗</span>
        </a>
      </li>
    </ul>
    <button
      type="button"
      class="inventory-button"
      aria-haspopup="dialog"
      aria-keyshortcuts="I"
      data-open-inventory
    >
      Inventario <kbd aria-hidden="true">I</kbd>
    </button>
  </dialog>
</template>
