<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { notes } from "../ui/notes.mjs";
const selected = ref<keyof typeof notes>("lordran");
const note = computed(() => notes[selected.value]);
const expanded = ref(false);
const article = useTemplateRef("article");
const toggle = useTemplateRef("toggle");
function select(id: keyof typeof notes) {
  selected.value = id;
  if (article.value) article.value.scrollTop = 0;
  if (toggle.value?.getClientRects().length) {
    expanded.value = false;
    article.value?.focus({ preventScroll: true });
  }
}
</script>
<template>
  <div class="reader" id="reader" hidden>
    <canvas id="reader-dots" aria-hidden="true" hidden></canvas>
    <div class="reader-shell">
      <aside class="reader-sidebar" aria-labelledby="reader-heading">
        <h2 id="reader-heading">Grandes Archivos</h2>
        <button
          type="button"
          id="notes-toggle"
          aria-controls="reader-tree"
          :aria-expanded="expanded"
          ref="toggle"
          @click="expanded = !expanded"
        >
          Notas
        </button>
        <nav
          :data-expanded="expanded"
          id="reader-tree"
          aria-label="Árbol de notas"
        >
          <details open>
            <summary>Crónicas del fuego</summary>
            <button
              v-for="(volume, id) in notes"
              :key="id"
              type="button"
              :data-note="id"
              :aria-current="selected === id"
              @click="select(id)"
            >
              {{ volume.game }}
            </button>
          </details>
        </nav>
        <button type="button" id="reader-return">
          <span aria-hidden="true">‹</span> Volver a Grandes Archivos
        </button>
      </aside>
      <p class="note-path" id="note-path">{{ note.path }}</p>
      <article
        ref="article"
        id="reader-content"
        class="reader-content"
        tabindex="0"
        aria-label="Lector de notas"
      >
        <h2 id="note-title">{{ note.title }}</h2>
        <div id="note-body">
          <template v-for="([tag, body], i) in note.blocks" :key="i">
            <ul v-if="Array.isArray(body)">
              <li v-for="text in body" :key="text">{{ text }}</li>
            </ul>
            <component v-else :is="tag">{{ body }}</component>
          </template>
        </div>
      </article>
    </div>
  </div>
</template>
