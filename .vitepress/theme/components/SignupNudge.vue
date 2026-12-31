<template>
  <!-- P2-8: free-account suggestion at the right moment, inline in the page (never a dialog) -->
  <div
    v-if="visible && copy"
    class="qa-signup-nudge"
    :class="{ 'qsn-lab': tone === 'lab', 'qsn-inset': inset }"
    role="status"
    :aria-label="labels.region"
    :data-moment="moment"
    :data-tone="tone"
    data-testid="signup-nudge"
  >
    <p class="qsn-title">{{ copy.title }}</p>
    <p class="qsn-text">{{ copy.text }}</p>
    <div class="qsn-actions">
      <a class="qsn-cta" :href="href" data-testid="signup-nudge-cta">{{ labels.cta }}</a>
      <button type="button" class="qsn-later" data-testid="signup-nudge-later" @click="close">{{ labels.later }}</button>
    </div>
    <p class="qsn-note">{{ labels.note }}</p>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'
import { claimSignupNudge, isSignedInNow, nudgeCopy, nudgeLabels, nudgeSignupHref } from '../signupNudge.mjs'

const props = defineProps({
  // lesson_done | istqb_result | challenge_passed | lab_passed
  moment: { type: String, required: true },
  // true at the moment itself (lesson just marked done, result just graded, challenge just solved)
  when: { type: Boolean, default: false },
  lang: { type: String, default: '' },
  // 'page' (site colours, light or dark with the site) | 'lab' (the always-dark Python, Java/Kotlin and Linux labs)
  tone: { type: String, default: 'page' },
  // true inside a lab card: keeps the card off the lab's edges
  inset: { type: Boolean, default: false }
})

const route = useRoute()
const visible = ref(false)
const isEn = computed(() => (props.lang ? props.lang === 'en' : String(route?.path || '').startsWith('/en/')))
const copy = computed(() => nudgeCopy(props.moment, isEn.value))
const labels = computed(() => nudgeLabels(isEn.value))
const href = computed(() => nudgeSignupHref(props.moment, isEn.value) || '#')

function tryShow() {
  if (visible.value || typeof window === 'undefined') return
  if (claimSignupNudge(props.moment)) visible.value = true
}

function close() {
  visible.value = false
}

function onSyncStatus(e) {
  if (visible.value && (e?.detail?.isAuthenticated || isSignedInNow())) visible.value = false
}

watch(() => props.when, (now) => {
  if (now) tryShow()
  else visible.value = false
})

// Shown once, on the page where the moment happened
watch(() => route?.path, () => {
  visible.value = false
})

onMounted(() => {
  window.addEventListener('qualiadept-sync-status', onSyncStatus)
  if (props.when) tryShow()
})

onUnmounted(() => {
  window.removeEventListener('qualiadept-sync-status', onSyncStatus)
})
</script>

<style scoped>
.qa-signup-nudge {
  margin: 18px 0 0;
  padding: 16px 18px;
  border: 1px solid var(--qa-line, #E3E8F0);
  border-left: 3px solid var(--qa-accent, #1262DC);
  border-radius: 14px;
  background: var(--qa-surface, #fff);
  font-family: var(--qa-font-body, 'Plus Jakarta Sans', sans-serif);
  text-align: left;
}
.qa-signup-nudge .qsn-title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--qa-ink, #14213D);
}
.qa-signup-nudge .qsn-text {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--qa-ink-2, #3B4A66);
}
.qsn-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.qa-signup-nudge .qsn-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: var(--qa-radius-md, 12px);
  background: var(--qa-button, var(--qa-accent, #1262DC));
  color: var(--qa-on-accent, #fff);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
}
.qa-signup-nudge .qsn-cta:hover {
  background: var(--qa-accent-hover, var(--qa-accent, #1262DC));
  color: var(--qa-on-accent, #fff);
  text-decoration: none;
}
.qsn-later {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--qa-line-strong, #CBD3DF);
  border-radius: var(--qa-radius-md, 12px);
  background: var(--qa-surface, #fff);
  color: var(--qa-ink, #14213D);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.qsn-later:hover {
  background: var(--qa-bg-soft, #F4F6FA);
}
.qa-signup-nudge .qsn-cta:focus-visible,
.qsn-later:focus-visible {
  outline: 3px solid var(--qa-accent, #1262DC);
  outline-offset: 2px;
}
.qa-signup-nudge .qsn-note {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--qa-ink-3, #5B6A85);
}
/* Inside a lab card */
.qa-signup-nudge.qsn-inset {
  margin: 12px 14px 14px;
}
/* Always-dark labs (Python / Java / Linux): the site's dark colours whatever the site theme */
.qa-signup-nudge.qsn-lab {
  border-color: rgba(238, 242, 247, 0.16);
  border-left-color: #6EA8FF;
  background: rgba(238, 242, 247, 0.05);
}
.qa-signup-nudge.qsn-lab .qsn-title {
  color: #EEF2F7;
}
.qa-signup-nudge.qsn-lab .qsn-text {
  color: #A9B4C4;
}
.qa-signup-nudge.qsn-lab .qsn-note {
  color: #8492A6;
}
.qa-signup-nudge.qsn-lab .qsn-cta {
  background: #2F6FE0;
  color: #FFFFFF;
}
.qa-signup-nudge.qsn-lab .qsn-cta:hover {
  background: #1262DC;
  color: #FFFFFF;
}
.qa-signup-nudge.qsn-lab .qsn-later {
  border-color: rgba(238, 242, 247, 0.28);
  background: transparent;
  color: #EEF2F7;
}
.qa-signup-nudge.qsn-lab .qsn-later:hover {
  background: rgba(238, 242, 247, 0.08);
}
.qa-signup-nudge.qsn-lab .qsn-cta:focus-visible,
.qa-signup-nudge.qsn-lab .qsn-later:focus-visible {
  outline-color: #6EA8FF;
}
/* Never for signed-in learners, also before Kinde answers (early class, P2-3) */
/* The whole selector stays inside :global(): ":global(x) .y" would compile to "x" alone and hide the page */
:global(html.qa-signed-in .qa-signup-nudge) {
  display: none !important;
}
@media (max-width: 640px) {
  .qa-signup-nudge .qsn-cta,
  .qsn-later {
    flex: 1 1 auto;
  }
}
@media print {
  .qa-signup-nudge {
    display: none;
  }
}
</style>
