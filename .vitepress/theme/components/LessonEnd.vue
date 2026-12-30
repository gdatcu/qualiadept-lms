<template>
  <!-- P1-6: end of a lesson. part="finish" sits before the prev/next pager, part="extras" after it. -->
  <section v-if="show && part === 'finish'" class="lesson-end" data-testid="lesson-end">
    <h2 class="le-title">{{ isEn ? 'Finished this lesson?' : 'Ai terminat lecția?' }}</h2>
    <p class="le-text">
      {{ isEn ? 'Mark it as done to see your progress in the course.' : 'Marchează lecția ca finalizată ca să-ți vezi progresul în curs.' }}
      <template v-if="!isAuthenticated">
        {{ isEn ? 'With a' : 'Cu un' }}
        <button type="button" class="le-link-btn" @click="openSignup">{{ isEn ? 'free account' : 'cont gratuit' }}</button>
        {{ isEn ? 'your progress is saved on your phone and laptop.' : 'progresul se salvează pe telefon și pe laptop.' }}
      </template>
    </p>
    <button
      type="button"
      class="le-done-btn"
      :class="{ 'is-done': isDone }"
      :aria-pressed="isDone ? 'true' : 'false'"
      data-testid="lesson-end-done"
      @click="toggleDone"
    >
      {{ isDone ? (isEn ? '✓ Lesson completed' : '✓ Lecție finalizată') : (isEn ? 'Mark lesson as completed' : 'Marchează lecția ca finalizată') }}
    </button>
    <SignupNudge moment="lesson_done" :when="justDone" :lang="isEn ? 'en' : 'ro'" />
  </section>

  <div v-else-if="show && part === 'extras'" class="lesson-extras" data-testid="lesson-extras">
    <p v-if="!isPremium" class="qa-play-hide">
      {{ isEn ? 'QualiAdept is free and ad-free. If this lesson helped you,' : 'QualiAdept e gratuit și fără reclame. Dacă lecția te-a ajutat,' }}
      <a :href="coffeeUrl" target="_blank" rel="noopener noreferrer">{{ isEn ? 'you can buy a coffee' : 'poți oferi o cafea' }}</a>.
    </p>
    <p v-if="!isNativeApp">
      {{ isEn ? 'Lessons on your phone too:' : 'Lecțiile și pe telefon:' }}
      <a :href="isEn ? '/en/android-app' : '/ro/android-app'">{{ isEn ? 'the QualiAdept Android app' : 'aplicația QualiAdept pentru Android' }} →</a>
    </p>
    <p v-if="!isNativeApp" data-testid="lesson-linkedin">
      {{ isEn ? 'ISTQB questions and interview scenarios on LinkedIn:' : 'Întrebări ISTQB și scenarii de interviu pe LinkedIn:' }}
      <a :href="linkedinUrl" target="_blank" rel="noopener">{{ isEn ? 'follow QualiAdept' : 'urmărește QualiAdept' }} →</a>
    </p>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'
import { findCourseByRoute } from '../coursesCatalog.mjs'
import { getSyncState } from '../cloudProgressSync.mjs'
import { BUY_ME_A_COFFEE_URL, LINKEDIN_PAGE_URL } from '../supportConfig.mjs'
import SignupNudge from './SignupNudge.vue'

const props = defineProps({
  part: { type: String, default: 'finish' }
})

const STORAGE_KEY = 'qualiadept_completed_lessons_v1'
const route = useRoute()
const isDone = ref(false)
// P2-8: true right after this lesson was marked done on this page (not when a finished lesson loads)
const justDone = ref(false)
const isAuthenticated = ref(false)
const isNativeApp = ref(false)
const coffeeUrl = BUY_ME_A_COFFEE_URL
const linkedinUrl = LINKEDIN_PAGE_URL

const path = computed(() => (route.path || '').toLowerCase())
const isEn = computed(() => path.value.startsWith('/en/'))
const isPremium = computed(() => path.value.includes('/sessions/premium/'))
const show = computed(() => {
  const p = path.value
  if (!p.includes('/sessions/')) return false
  if (p.includes('/syllabus') || p.includes('/istqb-simulator') || p.includes('/certification')) return false
  return Boolean(findCourseByRoute(route.path))
})
const lessonKey = computed(() =>
  (route.path || '').replace(/^\/(ro|en)\//, '/').replace(/\.html$/i, '').replace(/\/$/, '')
)

function refresh() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    isDone.value = Boolean(map && map[lessonKey.value])
  } catch {
    isDone.value = false
  }
  try {
    isAuthenticated.value = Boolean(getSyncState()?.isAuthenticated)
  } catch {
    isAuthenticated.value = false
  }
}

function onProgress(e) {
  if (e?.detail && e.detail.key === lessonKey.value) {
    const done = Boolean(e.detail.done)
    justDone.value = done && !isDone.value
    isDone.value = done
  } else refresh()
}

function toggleDone() {
  // The lesson bar at the top owns progress (storage, cloud sync, first_lesson_completed); it answers with qualiadept-lesson-progress
  window.dispatchEvent(new CustomEvent('qualiadept-toggle-lesson-done'))
}

function openSignup() {
  window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'lesson_end' } }))
}

onMounted(() => {
  isNativeApp.value = Boolean(window.Capacitor?.isNativePlatform?.())
  refresh()
  window.addEventListener('qualiadept-lesson-progress', onProgress)
  window.addEventListener('qualiadept-sync-status', refresh)
  window.addEventListener('qualiadept-cloud-synced', refresh)
})

onUnmounted(() => {
  window.removeEventListener('qualiadept-lesson-progress', onProgress)
  window.removeEventListener('qualiadept-sync-status', refresh)
  window.removeEventListener('qualiadept-cloud-synced', refresh)
})

watch(() => route.path, () => {
  justDone.value = false
  refresh()
})
</script>

<style scoped>
.lesson-end {
  margin: 56px 0 8px;
  padding: 24px 26px;
  border: 1px solid var(--qa-line);
  border-radius: 18px;
  background: var(--qa-surface);
  font-family: var(--qa-font-body);
}
.le-title {
  font-family: var(--qa-font-display);
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--qa-ink);
  margin: 0 0 6px;
  border: 0;
  padding: 0;
}
.le-text {
  margin: 0 0 18px;
  color: var(--qa-ink-2);
  font-size: 15px;
  line-height: 1.6;
}
.le-link-btn {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-weight: 600;
  color: var(--qa-accent);
  cursor: pointer;
}
.le-link-btn:hover {
  text-decoration: underline;
}
.le-done-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: var(--qa-radius-md, 12px);
  border: 1px solid transparent;
  background: var(--qa-button, var(--qa-accent));
  color: var(--qa-on-accent, #fff);
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.le-done-btn:hover {
  background: var(--qa-accent-hover);
}
.le-done-btn.is-done {
  background: var(--qa-success-tint);
  color: var(--qa-success);
}
.le-done-btn:focus-visible,
.le-link-btn:focus-visible,
.lesson-extras a:focus-visible {
  outline: 3px solid var(--qa-accent);
  outline-offset: 2px;
}
.lesson-extras {
  margin: 28px 0 0;
  padding-top: 18px;
  border-top: 1px solid var(--qa-line);
  font-family: var(--qa-font-body);
  font-size: 14px;
  color: var(--qa-ink-3);
  text-align: center;
}
.lesson-extras p {
  margin: 0 0 6px;
}
.lesson-extras a {
  color: var(--qa-accent);
  font-weight: 600;
  text-decoration: none;
}
.lesson-extras a:hover {
  text-decoration: underline;
}
@media (max-width: 640px) {
  .le-done-btn {
    width: 100%;
  }
}
</style>
