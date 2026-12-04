<template>
  <section class="qa-showcase">
    <div class="qa-showcase-inner">
      <!-- Architectural Metrics Strip -->
      <div class="qa-metrics-grid">
        <div class="qa-metric">
          <span class="qa-metric-val">08</span>
          <span class="qa-metric-lbl">{{ isEn ? 'Structured Courses' : 'Cursuri Structurate' }}</span>
        </div>
        <div class="qa-metric">
          <span class="qa-metric-val">690+</span>
          <span class="qa-metric-lbl">{{ isEn ? 'PDF Courseware Pages' : 'Pagini Suport PDF' }}</span>
        </div>
        <div class="qa-metric">
          <span class="qa-metric-val">3 IDE</span>
          <span class="qa-metric-lbl">{{ isEn ? 'Python, Linux & JVM Labs' : 'Python, Linux & JVM Live' }}</span>
        </div>
        <div class="qa-metric">
          <span class="qa-metric-val">{{ allHomepageTips.length }}+</span>
          <span class="qa-metric-lbl">{{ isEn ? 'Indexed QA Concepts' : 'Concepte QA Indexate' }}</span>
        </div>
      </div>

      <!-- Compact Editorial QA Insight Ticker -->
      <div v-if="currentTip" class="qa-insight-strip">
        <div class="insight-left">
          <div class="insight-meta-row">
            <span class="insight-kicker">{{ isEn ? 'QA INSIGHT' : 'CONCEPT QA' }}</span>
            <span class="insight-sep">·</span>
            <span class="insight-source">{{ currentTip.sourceTitle || 'QualiAdept LMS' }}</span>
            <span class="insight-counter">{{ activeTipIdx + 1 }} / {{ allHomepageTips.length }}</span>
          </div>
          <p class="insight-text">
            <strong v-if="currentTip.tipTitle">{{ currentTip.tipTitle }}:</strong>
            {{ currentTip.tipBody || currentTip.text }}
          </p>
        </div>

        <div class="insight-actions">
          <a
            v-if="currentTip.url"
            :href="currentTip.url"
            class="insight-link"
          >
            {{ isEn ? 'Read lesson' : 'Vezi lecția' }} →
          </a>
          <div class="insight-nav-btns">
            <button type="button" class="insight-btn" @click="prevTip" :aria-label="isEn ? 'Previous insight' : 'Concept anterior'">
              ←
            </button>
            <button type="button" class="insight-btn" @click="nextTip" :aria-label="isEn ? 'Next insight' : 'Următorul concept'">
              →
            </button>
            <button type="button" class="insight-btn insight-btn-shuffle" @click="randomTip">
              {{ isEn ? 'Shuffle' : 'Aleatoriu' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Curriculum Header + Interactive Career Track Filter -->
      <div class="qa-catalog-header">
        <div class="catalog-title-group">
          <span class="catalog-kicker">{{ isEn ? 'CURRICULUM & LEARNING PATHS' : 'CATALOG CURRICULAR & TRASEE' }}</span>
          <h2 class="catalog-heading">
            {{ isEn ? 'Structured paths from zero to senior QA engineer' : 'Trasee structurate de la zero la inginer QA complet' }}
          </h2>
        </div>

        <div class="track-switcher" role="tablist" :aria-label="isEn ? 'Filter courses by track' : 'Filtrează cursurile după traseu'">
          <button
            type="button"
            role="tab"
            :aria-selected="selectedPath === 'all'"
            class="track-pill"
            :class="{ 'is-active': selectedPath === 'all' }"
            @click="applyFilter('all')"
          >
            {{ isEn ? 'All Courses' : 'Toate Cursurile' }}
            <span class="pill-count">8</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="selectedPath === 'wizard'"
            class="track-pill"
            :class="{ 'is-active': selectedPath === 'wizard' }"
            @click="applyFilter('wizard')"
          >
            {{ isEn ? 'QA Manual & ISTQB' : 'QA Manual & ISTQB' }}
            <span class="pill-count">2</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="selectedPath === 'nova'"
            class="track-pill"
            :class="{ 'is-active': selectedPath === 'nova' }"
            @click="applyFilter('nova')"
          >
            {{ isEn ? 'Automation, Code & AI' : 'Automation, Cod & AI' }}
            <span class="pill-count">6</span>
          </button>
        </div>
      </div>

      <!-- Active Track Roadmap Strip (Appears smoothly when a specific track is selected) -->
      <transition name="roadmap-slide">
        <div v-if="selectedPath !== 'all'" class="track-roadmap">
          <div class="roadmap-steps">
            <div v-for="(step, idx) in activeRoadmap.steps" :key="step.title" class="roadmap-step">
              <span class="step-index">0{{ idx + 1 }}</span>
              <div class="step-info">
                <span class="step-title">{{ step.title }}</span>
                <span class="step-sub">{{ step.sub }}</span>
              </div>
            </div>
          </div>
          <a :href="activeRoadmap.ctaLink" class="roadmap-cta">
            {{ activeRoadmap.ctaLabel }} →
          </a>
        </div>
      </transition>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'
import { MENTOR_TIPS_VAULT } from '../mentorTipsVault.mjs'
import { data as lmsExtractedTips } from '../lmsContentTips.data.mjs'
import { getContextualTipsForRoute } from '../lmsTipsExtractor.mjs'

const route = useRoute()
const isEn = computed(() => route.path.startsWith('/en/'))

const selectedPath = ref('all')
const activeTipIdx = ref(0)

const allHomepageTips = computed(() => {
  const res = getContextualTipsForRoute({
    routePath: isEn.value ? '/en/' : '/ro/',
    lang: isEn.value ? 'en' : 'ro',
    extractedTips: Array.isArray(lmsExtractedTips) ? lmsExtractedTips : [],
    baseVaultTips: MENTOR_TIPS_VAULT
  })
  return res.tips.length > 0 ? res.tips : MENTOR_TIPS_VAULT
})

const currentTip = computed(() => {
  const list = allHomepageTips.value
  if (!list.length) return null
  return list[activeTipIdx.value % list.length]
})

const activeRoadmap = computed(() => {
  const p = isEn.value ? '/en' : '/ro'
  if (selectedPath.value === 'wizard') {
    return {
      ctaLabel: isEn.value ? 'Start Manual QA Masterclass' : 'Începe Masterclass QA Manual',
      ctaLink: `${p}/sessions/masterclass-qa-manual/syllabus`,
      steps: isEn.value
        ? [
            { title: 'IT Foundations', sub: 'CPU, OS, Networks & Cloud' },
            { title: 'Test Design & Jira', sub: 'EP, BVA, State & Zephyr' },
            { title: 'API & SQL Labs', sub: 'Postman, Newman & MySQL 8' },
            { title: 'ISTQB CTFL v4.0', sub: '40-Q Mock + Final Project' }
          ]
        : [
            { title: 'Fundație IT', sub: 'CPU, OS, Rețele & Cloud' },
            { title: 'Test Design & Jira', sub: 'EP, BVA, Stări & Zephyr' },
            { title: 'API & SQL Practic', sub: 'Postman, Newman & MySQL 8' },
            { title: 'ISTQB CTFL v4.0', sub: 'Simulare 40Q + Proiect Final' }
          ]
    }
  }
  return {
    ctaLabel: isEn.value ? 'Explore Playwright E2E' : 'Deschide TypeScript & Playwright',
    ctaLink: `${p}/sessions/premium/typescript-playwright/syllabus`,
    steps: isEn.value
      ? [
          { title: 'Web & TypeScript', sub: 'DOM, CSS & Async TS' },
          { title: 'Playwright POM', sub: 'E2E Architecture & CI/CD' },
          { title: 'Python & JVM Labs', sub: 'Pytest, Selene, Java/Kotlin' },
          { title: 'Linux & AI RAG', sub: 'Bash, n8n & OpenAI Agents' }
        ]
      : [
          { title: 'Web & TypeScript', sub: 'DOM, CSS & TS Asincron' },
          { title: 'Playwright POM', sub: 'Arhitectură E2E & CI/CD' },
          { title: 'Python & JVM Labs', sub: 'Pytest, Selene, Java/Kotlin' },
          { title: 'Linux & AI RAG', sub: 'Bash, n8n & Agenți OpenAI' }
        ]
  }
})

function applyFilter(path) {
  selectedPath.value = path
  if (typeof document !== 'undefined') {
    const homeEl = document.querySelector('.VPHome')
    if (homeEl) {
      if (path === 'all') homeEl.removeAttribute('data-mentor-filter')
      else homeEl.setAttribute('data-mentor-filter', path)
    }
  }
}

function nextTip() {
  const len = allHomepageTips.value.length
  if (len) activeTipIdx.value = (activeTipIdx.value + 1) % len
}

function prevTip() {
  const len = allHomepageTips.value.length
  if (len) activeTipIdx.value = (activeTipIdx.value - 1 + len) % len
}

function randomTip() {
  const len = allHomepageTips.value.length
  if (len > 1) {
    let next = Math.floor(Math.random() * len)
    if (next === activeTipIdx.value) next = (next + 1) % len
    activeTipIdx.value = next
  }
}

onMounted(() => {
  applyFilter('all')
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    const homeEl = document.querySelector('.VPHome')
    if (homeEl) homeEl.removeAttribute('data-mentor-filter')
  }
})
</script>

<style scoped>
.qa-showcase {
  position: relative;
  z-index: 2;
  padding: 0 24px 28px;
}

@media (min-width: 640px) {
  .qa-showcase {
    padding: 0 48px 32px;
  }
}

@media (min-width: 960px) {
  .qa-showcase {
    padding: 0 64px 36px;
  }
}

.qa-showcase-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* 1. Architectural Metrics Grid */
.qa-metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-radius: 14px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-subtle);
  overflow: hidden;
}

@media (min-width: 768px) {
  .qa-metrics-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.qa-metric {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-bottom: 1px solid var(--qa-border-subtle);
  border-right: 1px solid var(--qa-border-subtle);
}

.qa-metric:nth-child(2n) {
  border-right: none;
}

@media (min-width: 768px) {
  .qa-metric {
    border-bottom: none;
    border-right: 1px solid var(--qa-border-subtle);
  }
  .qa-metric:nth-child(2n) {
    border-right: 1px solid var(--qa-border-subtle);
  }
  .qa-metric:last-child {
    border-right: none;
  }
}

.qa-metric-val {
  font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
  font-size: clamp(1.5rem, 2.6vw, 2.05rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: var(--vp-c-text-1);
}

.qa-metric:nth-child(2) .qa-metric-val {
  color: var(--qa-emerald);
}

.qa-metric:nth-child(3) .qa-metric-val {
  color: var(--qa-cobalt);
}

.qa-metric-lbl {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

/* 2. Compact Editorial QA Insight Strip */
.qa-insight-strip {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 20px;
  border-radius: 14px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-subtle);
  border-left: 3px solid var(--qa-cobalt);
}

@media (min-width: 840px) {
  .qa-insight-strip {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
}

.insight-left {
  flex: 1;
  min-width: 0;
}

.insight-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 5px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
}

.insight-kicker {
  font-weight: 700;
  color: var(--qa-cobalt);
  letter-spacing: 0.06em;
}

.insight-sep {
  color: var(--vp-c-text-3);
}

.insight-source {
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.insight-counter {
  margin-left: auto;
  color: var(--vp-c-text-3);
}

@media (min-width: 840px) {
  .insight-counter {
    margin-left: 6px;
  }
}

.insight-text {
  margin: 0;
  font-size: 0.87rem;
  line-height: 1.55;
  color: var(--vp-c-text-1);
}

.insight-text strong {
  color: var(--vp-c-text-1);
  font-weight: 700;
}

.insight-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.insight-link {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--qa-emerald) !important;
  text-decoration: none !important;
  white-space: nowrap;
}

.insight-link:hover {
  text-decoration: underline !important;
}

.insight-nav-btns {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.insight-btn {
  height: 30px;
  min-width: 30px;
  padding: 0 9px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}

.insight-btn:hover {
  border-color: var(--qa-cobalt);
  color: var(--qa-cobalt);
}

.insight-btn-shuffle {
  padding: 0 11px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
}

/* 3. Curriculum Header & Track Switcher */
.qa-catalog-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 12px;
}

@media (min-width: 860px) {
  .qa-catalog-header {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
  }
}

.catalog-title-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.catalog-kicker {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--qa-emerald);
}

.catalog-heading {
  font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif !important;
  font-size: clamp(1.55rem, 3vw, 2.2rem) !important;
  font-weight: 800 !important;
  letter-spacing: -0.03em !important;
  line-height: 1.12 !important;
  color: var(--vp-c-text-1) !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
}

.track-switcher {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  padding: 4px;
  border-radius: 11px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
  align-self: flex-start;
  flex-shrink: 0;
}

@media (min-width: 860px) {
  .track-switcher {
    align-self: flex-end;
    flex-wrap: nowrap;
    white-space: nowrap;
  }
}

.track-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.track-pill:hover {
  color: var(--vp-c-text-1);
}

.track-pill.is-active {
  background: var(--qa-surface-card);
  border-color: var(--qa-border-strong);
  color: var(--vp-c-text-1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pill-count {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

/* 4. Track Roadmap Strip */
.track-roadmap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px 20px;
  border-radius: 14px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-strong);
}

@media (min-width: 960px) {
  .track-roadmap {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.roadmap-steps {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 12px;
  flex: 1;
}

@media (min-width: 560px) {
  .roadmap-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .roadmap-steps {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.roadmap-step {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.step-index {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 7px;
  border-radius: 6px;
  background: var(--qa-emerald-soft);
  color: var(--qa-emerald);
  flex-shrink: 0;
}

.step-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.step-title {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.step-sub {
  font-size: 0.74rem;
  color: var(--vp-c-text-2);
}

.roadmap-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 9px;
  background: var(--qa-cobalt);
  color: #ffffff !important;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none !important;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.16s ease, transform 0.14s ease;
}

.roadmap-cta:hover {
  background: var(--qa-cobalt-hover);
  transform: translateY(-1px);
}

.roadmap-slide-enter-active,
.roadmap-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.roadmap-slide-enter-from,
.roadmap-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
