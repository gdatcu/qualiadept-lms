<script setup>
// P2-4: a lesson video or slide deck that loads only after a click (see lessonEmbed.mjs).
import { computed, ref } from 'vue'
import { useRoute } from 'vitepress'
import { embedInfo } from '../lessonEmbed.mjs'

const props = defineProps({
  src: { type: String, required: true },
  title: { type: String, default: '' }
})

const route = useRoute()
const lang = computed(() => (String(route.path || '').startsWith('/en/') ? 'en' : 'ro'))
const info = computed(() => embedInfo(props.src, lang.value))
const frameTitle = computed(() => props.title || info.value?.label || '')
const open = ref(false)
</script>

<template>
  <div v-if="info" class="qa-embed" :class="`qa-embed--${info.kind}`" data-testid="lesson-embed">
    <iframe
      v-if="open"
      :src="info.playSrc"
      :title="frameTitle"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    ></iframe>
    <button v-else type="button" class="qa-embed-start" :aria-label="`${info.button}: ${frameTitle}`" @click="open = true">
      <span class="qa-embed-icon" aria-hidden="true">
        <svg v-if="info.kind === 'youtube'" viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
        <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>
      </span>
      <span class="qa-embed-label">{{ info.button }}</span>
      <span class="qa-embed-note">{{ info.note }}</span>
    </button>
  </div>
</template>

<style scoped>
.qa-embed {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin: 1.5rem 0;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
}

.qa-embed iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.qa-embed-start {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 16px;
  border: 0;
  background: transparent;
  color: var(--qa-ink);
  font: inherit;
  text-align: center;
  cursor: pointer;
}

.qa-embed-start:focus-visible {
  outline: 2px solid var(--qa-cobalt);
  outline-offset: -4px;
  border-radius: 8px;
}

.qa-embed-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #1262DC;
  color: #ffffff;
  transition: background-color 0.16s ease;
}

.qa-embed-start:hover .qa-embed-icon {
  background: #0F57C4;
}

.qa-embed-label {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}

.qa-embed-note {
  max-width: 34ch;
  font-size: 13px;
  line-height: 1.4;
  color: var(--qa-ink-2);
}
</style>
