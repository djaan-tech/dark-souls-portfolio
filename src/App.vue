<script setup lang="ts">
import { onMounted, onBeforeUnmount } from "vue";
import SceneStage from "./components/SceneStage.vue";
import SceneDialogs from "./components/SceneDialogs.vue";
import InventoryDialog from "./components/InventoryDialog.vue";
import { startTour } from "./engine/tour";
import { scenes } from "./engine/clock";
import { usePresentation, formatTime } from "./engine/presentation";
const { view, present } = usePresentation();
let tour: ReturnType<typeof startTour> | undefined;
onMounted(() => {
  try {
    tour = startTour(present);
  } catch (error) {
    console.error(error);
    document.getElementById("load-status")!.textContent =
      "No se pudo iniciar el recorrido. Recarga la página para volver a intentarlo.";
  }
});
onBeforeUnmount(() => tour?.dispose());
</script>
<template>
  <header id="topbar" class="topbar">
    <div class="page-width topbar-inner">
      <div class="mode-switch" role="group" aria-label="Modo de reproducción">
        <button
          id="mode-route"
          @click="tour?.mode('route')"
          type="button"
          :aria-pressed="!view.review"
          disabled
        >
          Recorrido
        </button>
        <button
          id="mode-review"
          @click="tour?.mode('review')"
          type="button"
          :aria-pressed="view.review"
          disabled
        >
          Revisión
        </button>
      </div>
    </div>
  </header>

  <main class="page-width">
    <p id="load-status" role="status">Cargando la configuración local…</p>
    <div
      class="workspace"
      id="workspace"
      :data-mode="view.review ? 'review' : 'route'"
      hidden
    >
      <section class="viewer" aria-labelledby="scene-title">
        <SceneStage />
        <div class="scene-caption">
          <div class="scene-meta">
            <h1 id="scene-title">{{ view.title }}</h1>
            <p id="scene-description" class="scene-description">
              {{ view.description }}
            </p>
          </div>
          <p class="viewer-status" id="status" role="status">
            {{ view.status }}
          </p>
        </div>

        <div id="route-controls" :hidden="view.review" class="transport">
          <div
            class="playback"
            role="group"
            aria-label="Controles de recorrido"
          >
            <button
              type="button"
              id="back"
              :aria-disabled="!view.back"
              @click="tour?.navigate(-1)"
              aria-keyshortcuts="ArrowUp ArrowLeft PageUp"
            >
              <span aria-hidden="true">↑</span> Anterior
            </button>
            <button
              type="button"
              id="next"
              :aria-disabled="!view.next"
              @click="tour?.navigate(1)"
              class="primary-button"
              aria-keyshortcuts="ArrowDown ArrowRight PageDown"
            >
              <span aria-hidden="true">↓</span> Siguiente
            </button>
          </div>
          <div id="route-timeline" class="timeline" :hidden="!view.clip">
            <div class="timeline-heading">
              <label for="route-progress">Avance de transición</label>
              <span class="time" id="route-time"
                >{{ formatTime(view.elapsed) }} /
                {{ formatTime(view.duration) }}</span
              >
            </div>
            <progress
              id="route-progress"
              max="1"
              :value="view.progress"
            ></progress>
          </div>
        </div>

        <div id="review-controls" class="transport" :hidden="!view.review">
          <div class="playback" role="group" aria-label="Controles de revisión">
            <button
              type="button"
              id="play"
              @click="tour?.act('togglePlay')"
              class="primary-button"
            >
              <span id="play-icon" aria-hidden="true">{{
                view.playing ? "Ⅱ" : "▶"
              }}</span><span id="play-label">{{
                view.playing ? "Pausar" : "Reproducir"
              }}</span>
            </button>
            <button type="button" id="restart" @click="tour?.act('restart')">
              Reiniciar
            </button>
          </div>
          <div class="timeline">
            <div class="timeline-heading">
              <label for="scrubber">Posición en el clip</label>
              <span class="time"
                ><span id="current-time">{{ formatTime(view.elapsed) }}</span> /
                <span id="total-time">{{
                  formatTime(view.duration)
                }}</span></span
              >
            </div>
            <input
              id="scrubber"
              @input="
                tour?.act(
                  'seek',
                  ($event.target as HTMLInputElement).valueAsNumber,
                )
              "
              type="range"
              min="0"
              :max="view.duration"
              step="1"
              :value="view.elapsed"
              :aria-valuetext="formatTime(view.elapsed)"
            />
          </div>
        </div>
      </section>

      <aside
        class="scenes"
        id="review-library"
        aria-labelledby="scene-list-heading"
        :hidden="!view.review"
      >
        <h2 id="scene-list-heading">Escenas</h2>
        <ul id="scene-list">
          <li v-for="scene in scenes" :key="scene.id">
            <button
              type="button"
              :data-scene="scene.id"
              :aria-current="view.active === scene.id"
              @click="tour?.act('selectScene', scene.id)"
            >
              {{ scene.name }}
            </button>
          </li>
        </ul>
        <label class="clip-label" for="clip-select">Clips de transición</label>
        <select
          id="clip-select"
          :value="view.clip"
          @change="tour?.preview(($event.target as HTMLSelectElement).value)"
        >
          <option value="">Selecciona un clip</option>
          <option value="T01">T01 · Hoguera a Santuario</option>
          <option value="T02">T02 · Santuario a Herrería</option>
          <option value="T03">T03 · Herrería a Contacto</option>
          <option value="T04">T04 · Regreso por Marca Oscura</option>
          <option value="T05">T05 · Viaje a Grandes Archivos</option>
          <option value="T06">T06 · Viaje a la Hoguera inicial</option>
          <option value="T07">T07 · Hero de Archivos a lector</option>
          <option value="reverse">Retroceso · Fundido</option>
        </select>
      </aside>
    </div>
  </main>
  <SceneDialogs /><InventoryDialog />
</template>
