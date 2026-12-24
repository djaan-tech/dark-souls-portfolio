<script setup lang="ts">
import { icons, symbols } from "../ui/sheets.mjs";
</script>
<template>
  <dialog
    id="inventory"
    class="inventory-dialog"
    aria-labelledby="inventory-title"
  >
    <header class="dialog-header inv-header">
      <div class="inv-heading">
        <svg class="inv-emblem" aria-hidden="true">
          <use :href="icons + '#bag'" />
        </svg>
        <h2 id="inventory-title">Inventario</h2>
        <button
          id="dark-sign"
          class="dark-sign"
          type="button"
          aria-label="Marca Oscura, volver a la hoguera"
          disabled
        >
          <canvas
            class="sign-icon"
            width="148"
            height="148"
            aria-hidden="true"
          ></canvas>
          <span>Marca Oscura</span>
        </button>
      </div>
      <p id="inventory-scene"></p>
      <button
        type="button"
        id="close-inventory"
        aria-keyshortcuts="I Escape"
        autofocus
      >
        <kbd aria-hidden="true">Esc</kbd> Cerrar
      </button>
    </header>
    <div class="inv-body">
      <div class="inv-navigation">
        <div class="inv-caption" aria-hidden="true"></div>
        <div class="inv-switch">
          <button
            type="button"
            aria-label="Categoría anterior"
            aria-keyshortcuts="Q"
            data-cycle="-1"
          >
            ‹
          </button>
          <div
            class="inventory-tabs"
            role="tablist"
            aria-label="Categorías de inventario"
          >
            <button
              type="button"
              id="stats-tab"
              role="tab"
              aria-controls="inventory-stats"
              aria-selected="true"
            >
              <svg aria-hidden="true"><use :href="icons + '#helm'" /></svg
              ><span>Estadísticas</span><small>Perfil</small>
            </button>
            <button
              type="button"
              id="objects-tab"
              role="tab"
              aria-controls="inventory-objects"
              aria-selected="false"
              tabindex="-1"
            >
              <svg aria-hidden="true"><use :href="icons + '#flask'" /></svg
              ><span>Objetos</span><small>Proyectos</small>
            </button>
            <button
              type="button"
              id="experience-tab"
              role="tab"
              aria-controls="inventory-experience"
              aria-selected="false"
              tabindex="-1"
            >
              <svg aria-hidden="true"><use :href="icons + '#key'" /></svg
              ><span>Objetos clave</span><small>Experiencia laboral</small>
            </button>
            <button
              type="button"
              id="achievements-tab"
              role="tab"
              aria-controls="inventory-achievements"
              aria-selected="false"
              tabindex="-1"
            >
              <svg aria-hidden="true"><use :href="icons + '#medal'" /></svg
              ><span>Logros</span><small>Certificados</small>
            </button>
            <button
              type="button"
              id="education-tab"
              role="tab"
              aria-controls="inventory-education"
              aria-selected="false"
              tabindex="-1"
            >
              <svg aria-hidden="true"><use :href="icons + '#tome'" /></svg
              ><span>Hechizos</span><small>Formación</small>
            </button>
          </div>
          <button
            type="button"
            aria-label="Categoría siguiente"
            aria-keyshortcuts="E"
            data-cycle="1"
          >
            ›
          </button>
        </div>
      </div>
      <section
        id="inventory-stats"
        class="inventory-panel inv-stats"
        role="tabpanel"
        aria-labelledby="stats-tab"
        tabindex="0"
      >
        <div class="inv-status" aria-label="Estado del personaje" role="group">
          <h3 class="inv-state-title">Estado del personaje</h3>
          <div class="inv-identity">
            <h3 class="inv-name">
              <svg aria-hidden="true"><use :href="symbols + '#profile'" /></svg
              >Daniel Jan Lanero Nazar
            </h3>
            <p class="inv-profession">
              Diseñador gráfico y estudiante de Ingeniería Informática
            </p>
            <dl class="inv-rows">
              <div>
                <dt>Clase</dt>
                <dd>Hechicero creativo</dd>
              </div>
              <div>
                <dt>Nivel</dt>
                <dd>24</dd>
              </div>
              <div>
                <dt>Género</dt>
                <dd>Masculino</dd>
              </div>
              <div>
                <dt>Origen</dt>
                <dd>Sant Cugat</dd>
              </div>
            </dl>
          </div>
          <section class="inv-skills">
            <h3>Habilidades</h3>
            <ul class="inv-list">
              <li>Capacidad para trabajar en equipo</li>
              <li>Creativo</li>
              <li>Detallista</li>
            </ul>
          </section>
        </div>
        <div class="inv-stat-column">
          <section>
            <h3>Herramientas</h3>
            <dl class="inv-rows">
              <div>
                <dt>Diseño</dt>
                <dd>Adobe, Blender, Figma</dd>
              </div>
              <div>
                <dt>Desarrollo</dt>
                <dd>Java, JavaScript, HTML, CSS, SQL, React</dd>
              </div>
              <div>
                <dt>Versionado</dt>
                <dd>Git</dd>
              </div>
              <div>
                <dt>Creación web</dt>
                <dd>WordPress, Elementor</dd>
              </div>
            </dl>
          </section>
          <section>
            <h3>Aficiones <small class="inv-sample">De muestra</small></h3>
            <ul id="inventory-hobbies" class="inv-list"></ul>
          </section>
        </div>
        <div class="inv-stat-column">
          <section>
            <h3>Idiomas</h3>
            <dl class="inv-rows">
              <div>
                <dt>Castellano</dt>
                <dd>Lengua materna</dd>
              </div>
              <div>
                <dt>Catalán</dt>
                <dd>C1</dd>
              </div>
              <div>
                <dt>Inglés</dt>
                <dd>B1</dd>
              </div>
            </dl>
          </section>
          <section>
            <h3>Sistemas operativos</h3>
            <ul class="inv-list">
              <li>Windows</li>
              <li>Linux</li>
              <li>Mac</li>
            </ul>
          </section>
        </div>
      </section>
      <section
        id="inventory-objects"
        class="inventory-panel"
        role="tabpanel"
        aria-labelledby="objects-tab"
        hidden
      ></section>
      <section
        id="inventory-experience"
        class="inventory-panel"
        role="tabpanel"
        aria-labelledby="experience-tab"
        hidden
      ></section>
      <section
        id="inventory-achievements"
        class="inventory-panel"
        role="tabpanel"
        aria-labelledby="achievements-tab"
        hidden
      ></section>
      <section
        id="inventory-education"
        class="inventory-panel"
        role="tabpanel"
        aria-labelledby="education-tab"
        hidden
      ></section>
    </div>
    <footer class="inventory-clock">
      <div class="inv-controls" aria-hidden="true">
        <span><kbd>Q</kbd> <kbd>E</kbd> Categoría</span>
        <span><kbd>Tab</kbd> Navegar</span>
        <span class="inv-arrows"
          ><kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd> Seleccionar</span
        >
        <span><kbd>I</kbd> Cerrar</span>
      </div>
      <span class="pause-label">Reloj en pausa</span
      ><span id="inventory-time"></span>
    </footer>
  </dialog>
  <dialog
    id="item-detail"
    class="scene-dialog item-detail"
    aria-labelledby="item-title"
    aria-describedby="item-category"
  >
    <div class="dialog-header">
      <div>
        <p class="inv-type" id="item-category"></p>
        <h2 id="item-title"></h2>
      </div>
      <button type="button" data-close-dialog="item-detail" autofocus>
        Volver <kbd aria-hidden="true">Esc</kbd>
      </button>
    </div>
    <div class="inv-detail-body">
      <div class="inv-plate">
        <svg aria-hidden="true"><use id="detail-glyph" /></svg>
      </div>
      <div>
        <p id="item-description"></p>
        <dl id="item-metadata" class="inv-rows"></dl>
      </div>
    </div>
  </dialog>
</template>
