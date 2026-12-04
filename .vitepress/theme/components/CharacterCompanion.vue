<template>
  <div v-if="isMounted" class="qa-companion-root">
    <!-- Subtle 2px Top Reading Progress Bar on Course / Article Pages -->
    <div v-if="!isHomePage" class="qa-reading-progress-track" aria-hidden="true">
      <div class="qa-reading-progress-fill" :style="{ width: `${scrollPercent}%` }"></div>
    </div>

    <!-- Discreet Floating QA Knowledge Assistant Trigger -->
    <button
      type="button"
      class="qa-assistant-fab"
      :class="{ 'is-open': isOpen }"
      @click="toggleOpen"
      :aria-expanded="isOpen"
      :aria-label="isEn ? 'Open QA Knowledge Assistant (Alt+Q)' : 'Deschide Asistentul QA (Alt+Q)'"
    >
      <span class="fab-icon" aria-hidden="true">
        <svg v-if="!isOpen" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3a7 7 0 0 0-4 12.75V18a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.25A7 7 0 0 0 12 3z" />
          <line x1="9" y1="22" x2="15" y2="22" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </span>
      <span class="fab-label">{{ isEn ? 'QA Tips' : 'Sfaturi QA' }}</span>
      <span v-if="!isOpen && contextBadgeCount > 0" class="fab-count">{{ contextBadgeCount }}</span>
      <kbd v-if="!isOpen" class="fab-kbd">Alt+Q</kbd>
    </button>

    <!-- Studio-Grade QA Knowledge Popover Panel -->
    <transition name="qa-panel-fade">
      <aside
        v-if="isOpen"
        class="qa-assistant-panel"
        role="dialog"
        :aria-label="isEn ? 'QA Knowledge Assistant' : 'Asistent Cunoștințe QA'"
      >
        <!-- Panel Header -->
        <header class="panel-header">
          <div class="panel-title-wrap">
            <span class="panel-status-dot" aria-hidden="true"></span>
            <div>
              <h3 class="panel-title">{{ isEn ? 'QA Knowledge Assistant' : 'Asistent Cunoștințe QA' }}</h3>
              <p class="panel-subtitle">
                {{ !isHomePage && contextData.courseLabel
                  ? contextData.courseLabel
                  : (isEn ? `${totalIndexedCount}+ indexed concepts` : `${totalIndexedCount}+ concepte indexate`)
                }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="panel-close-btn"
            @click="isOpen = false"
            :aria-label="isEn ? 'Close assistant' : 'Închide asistentul'"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <!-- Instant Q&A Search Input -->
        <div class="panel-search-wrap">
          <div class="panel-search-box">
            <svg class="panel-search-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              class="panel-search-input"
              :placeholder="isEn ? 'Ask about BVA, Playwright, SQL, HTTP, Linux...' : 'Caută: BVA, Playwright, SQL, HTTP, Linux...'"
              @keydown.esc="handleEsc"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="panel-search-clear"
              @click="searchQuery = ''"
              :aria-label="isEn ? 'Clear search' : 'Șterge căutarea'"
            >
              ×
            </button>
          </div>

          <!-- Quick Query Suggestions -->
          <div v-if="!searchQuery.trim()" class="quick-prompts">
            <button
              v-for="chip in quickPrompts"
              :key="chip"
              type="button"
              class="quick-chip"
              @click="searchQuery = chip"
            >
              {{ chip }}
            </button>
          </div>
        </div>

        <!-- Mode A: Search Results -->
        <div v-if="searchQuery.trim()" class="panel-body">
          <div v-if="searchResult && searchResult.found" class="qa-answer-card">
            <div class="answer-meta">
              <span class="answer-badge">{{ isEn ? 'VERIFIED MATCH' : 'RĂSPUNS VERIFICAT' }}</span>
              <span v-if="searchResult.courseLabel" class="answer-course">{{ searchResult.courseLabel }}</span>
            </div>
            <h4 class="answer-title">{{ searchResult.tipTitle }}</h4>
            <p class="answer-body">{{ searchResult.tipBody }}</p>
            <div class="answer-footer" v-if="searchResult.sourceUrl">
              <span class="answer-source">{{ searchResult.sourceTitle }}</span>
              <a :href="searchResult.sourceUrl" class="answer-link" @click="isOpen = false">
                {{ isEn ? 'Open lesson' : 'Vezi lecția' }} →
              </a>
            </div>
          </div>

          <div v-else class="qa-empty-search">
            <p class="empty-title">{{ isEn ? 'No exact match found' : 'Nicio potrivire exactă' }}</p>
            <p class="empty-desc">
              {{ isEn
                ? 'Try keywords like "Boundary Value", "getByRole", "SQL JOIN", "Postman", "Static Testing", or "grep".'
                : 'Încearcă termeni precum „Valori Limită”, „getByRole”, „SQL JOIN”, „Postman”, „Testare Statică” sau „grep”.'
              }}
            </p>
          </div>

          <!-- Related Alternative Matches -->
          <div v-if="searchResult && searchResult.alternatives && searchResult.alternatives.length > 0" class="alt-matches">
            <span class="alt-heading">{{ isEn ? 'Related concepts' : 'Concepte conexe' }}</span>
            <div
              v-for="(alt, i) in searchResult.alternatives"
              :key="i"
              class="alt-item"
            >
              <div class="alt-item-top">
                <strong class="alt-title">{{ alt.tipTitle }}</strong>
                <a v-if="alt.url" :href="alt.url" class="alt-link" @click="isOpen = false">→</a>
              </div>
              <p class="alt-body">{{ truncate(alt.tipBody || alt.text, 130) }}</p>
            </div>
          </div>
        </div>

        <!-- Mode B: Contextual Tips Browser -->
        <div v-else class="panel-body">
          <!-- Scope Switcher (only shown on lesson/article pages where page/course tips exist) -->
          <div v-if="!isHomePage && (contextData.counts.page > 0 || contextData.counts.course > 0)" class="scope-bar">
            <button
              v-if="contextData.counts.page > 0"
              type="button"
              class="scope-btn"
              :class="{ 'is-active': activeScope === 'page' }"
              @click="setScope('page')"
            >
              {{ isEn ? 'This lesson' : 'Această lecție' }}
              <span>{{ contextData.counts.page }}</span>
            </button>
            <button
              v-if="contextData.counts.course > 0"
              type="button"
              class="scope-btn"
              :class="{ 'is-active': activeScope === 'course' }"
              @click="setScope('course')"
            >
              {{ isEn ? 'Course' : 'Curs' }}
              <span>{{ contextData.counts.course }}</span>
            </button>
            <button
              type="button"
              class="scope-btn"
              :class="{ 'is-active': activeScope === 'all' }"
              @click="setScope('all')"
            >
              {{ isEn ? 'All LMS' : 'Toate' }}
              <span>{{ contextData.counts.all }}</span>
            </button>
          </div>

          <!-- Category Filter Row (shown when browsing All LMS) -->
          <div v-if="activeScope === 'all'" class="category-row">
            <button
              v-for="cat in cleanCategories"
              :key="cat.id"
              type="button"
              class="cat-chip"
              :class="{ 'is-active': selectedCategory === cat.id }"
              @click="selectCategory(cat.id)"
            >
              {{ isEn ? cat.labelEn : cat.labelRo }}
            </button>
          </div>

          <!-- Active Tip Card -->
          <div v-if="currentTip" class="tip-card">
            <div class="tip-card-meta">
              <span class="tip-source-pill">{{ currentTip.courseLabel || 'QualiAdept' }}</span>
              <span class="tip-counter">{{ currentTipIdx + 1 }} / {{ activeTips.length }}</span>
            </div>
            <h4 v-if="currentTip.tipTitle" class="tip-card-title">{{ currentTip.tipTitle }}</h4>
            <p class="tip-card-body">{{ currentTip.tipBody || currentTip.text }}</p>
            <div v-if="currentTip.url && !isCurrentRoute(currentTip.url)" class="tip-card-link-row">
              <a :href="currentTip.url" class="answer-link" @click="isOpen = false">
                {{ isEn ? 'Read full lesson' : 'Deschide lecția completă' }} →
              </a>
            </div>
          </div>

          <!-- Tip Navigation Footer -->
          <div class="panel-nav-footer">
            <div class="nav-group">
              <button type="button" class="nav-btn" @click="prevTip" :aria-label="isEn ? 'Previous tip' : 'Sfat anterior'">
                ← {{ isEn ? 'Prev' : 'Anterior' }}
              </button>
              <button type="button" class="nav-btn" @click="nextTip" :aria-label="isEn ? 'Next tip' : 'Sfat următor'">
                {{ isEn ? 'Next' : 'Următor' }} →
              </button>
            </div>
            <button type="button" class="nav-btn nav-btn-accent" @click="randomTip">
              {{ isEn ? 'Shuffle' : 'Aleatoriu' }}
            </button>
          </div>
        </div>
      </aside>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vitepress'
import { MENTOR_TIPS_VAULT, TIP_CATEGORIES } from '../mentorTipsVault.mjs'
import { data as extractedLmsTips } from '../lmsContentTips.data.mjs'
import {
  isHomePageRoute,
  normalizeRouteUrl,
  extractTipsFromLiveDOM,
  getContextualTipsForRoute,
  queryMentorKnowledgeBase
} from '../lmsTipsExtractor.mjs'

const route = useRoute()

const isMounted = ref(false)
const isOpen = ref(false)
const scrollPercent = ref(0)
const searchQuery = ref('')
const requestedScope = ref('auto')
const selectedCategory = ref('all')
const currentTipIdx = ref(0)
const liveDomTips = ref([])
const searchInputRef = ref(null)

const isEn = computed(() => {
  const path = route.path || (typeof window !== 'undefined' ? window.location.pathname : '/ro/')
  return path.startsWith('/en/')
})

const currentLang = computed(() => (isEn.value ? 'en' : 'ro'))

const isHomePage = computed(() => isHomePageRoute(route.path))

const cleanCategories = computed(() =>
  TIP_CATEGORIES.map((c) => ({
    id: c.id,
    labelRo: c.id === 'all' ? 'Toate' : c.labelRo,
    labelEn: c.id === 'all' ? 'All' : c.labelEn
  }))
)

const quickPrompts = computed(() =>
  isEn.value
    ? ['BVA', 'Playwright getByRole', 'SQL JOIN', 'ISTQB', 'Linux grep']
    : ['Valori Limită', 'Playwright getByRole', 'SQL JOIN', 'ISTQB', 'Linux grep']
)

const contextData = computed(() =>
  getContextualTipsForRoute({
    routePath: route.path,
    lang: currentLang.value,
    extractedTips: Array.isArray(extractedLmsTips) ? extractedLmsTips : [],
    liveDomTips: liveDomTips.value,
    baseVaultTips: MENTOR_TIPS_VAULT,
    requestedScope: requestedScope.value,
    categoryFilter: selectedCategory.value
  })
)

const activeScope = computed(() => contextData.value.activeScope)
const activeTips = computed(() => contextData.value.tips || [])

const currentTip = computed(() => {
  if (!activeTips.value.length) return null
  return activeTips.value[currentTipIdx.value % activeTips.value.length]
})

const totalIndexedCount = computed(() => contextData.value.counts?.all || MENTOR_TIPS_VAULT.length)

const contextBadgeCount = computed(() => {
  if (isHomePage.value) return 0
  return contextData.value.counts?.page || 0
})

const searchResult = computed(() => {
  const q = searchQuery.value.trim()
  if (!q) return null
  return queryMentorKnowledgeBase({
    query: q,
    mentor: 'wizard',
    lang: currentLang.value,
    extractedTips: Array.isArray(extractedLmsTips) ? extractedLmsTips : [],
    baseVaultTips: MENTOR_TIPS_VAULT,
    currentRoutePath: route.path
  })
})

function isCurrentRoute(url) {
  return normalizeRouteUrl(url) === normalizeRouteUrl(route.path)
}

function truncate(text = '', max = 130) {
  const clean = String(text || '').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).trimEnd() + '…'
}

function toggleOpen() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    nextTick(() => {
      searchInputRef.value?.focus()
    })
  }
}

function handleEsc() {
  if (searchQuery.value) {
    searchQuery.value = ''
  } else {
    isOpen.value = false
  }
}

function setScope(scope) {
  requestedScope.value = scope
  currentTipIdx.value = 0
}

function selectCategory(catId) {
  selectedCategory.value = catId
  currentTipIdx.value = 0
}

function nextTip() {
  if (!activeTips.value.length) return
  currentTipIdx.value = (currentTipIdx.value + 1) % activeTips.value.length
}

function prevTip() {
  if (!activeTips.value.length) return
  currentTipIdx.value = (currentTipIdx.value - 1 + activeTips.value.length) % activeTips.value.length
}

function randomTip() {
  if (activeTips.value.length <= 1) return
  let next = currentTipIdx.value
  while (next === currentTipIdx.value) {
    next = Math.floor(Math.random() * activeTips.value.length)
  }
  currentTipIdx.value = next
}

function refreshLiveDomTips() {
  if (typeof document === 'undefined') return
  if (isHomePage.value) {
    liveDomTips.value = []
    return
  }
  try {
    liveDomTips.value = extractTipsFromLiveDOM(document, route.path) || []
  } catch {
    liveDomTips.value = []
  }
}

function updateScrollProgress() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const docEl = document.documentElement
  const scrollTop = window.scrollY || docEl.scrollTop || 0
  const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight)
  scrollPercent.value = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)))
}

function handleGlobalKeydown(e) {
  if (e.altKey && (e.key === 'q' || e.key === 'Q')) {
    e.preventDefault()
    toggleOpen()
  } else if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

watch(
  () => route.path,
  () => {
    requestedScope.value = 'auto'
    currentTipIdx.value = 0
    searchQuery.value = ''
    scrollPercent.value = 0
    nextTick(() => {
      setTimeout(refreshLiveDomTips, 150)
    })
  }
)

onMounted(() => {
  isMounted.value = true
  updateScrollProgress()
  refreshLiveDomTips()
  window.addEventListener('scroll', updateScrollProgress, { passive: true })
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateScrollProgress)
    window.removeEventListener('keydown', handleGlobalKeydown)
  }
})
</script>

<style scoped>
.qa-companion-root {
  position: relative;
  z-index: 60;
}

/* 2px Architectural Reading Progress Bar */
.qa-reading-progress-track {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: transparent;
  z-index: 120;
  pointer-events: none;
}

.qa-reading-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--qa-cobalt, #0B6BB8) 0%, var(--qa-emerald, #10B981) 100%);
  transition: width 0.12s linear;
}

/* Discreet Floating Trigger */
.qa-assistant-fab {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--qa-border-strong, rgba(148, 163, 184, 0.25));
  background: var(--qa-surface-card, #ffffff);
  color: var(--vp-c-text-1);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
  box-shadow: 0 10px 28px -8px rgba(0, 0, 0, 0.22), 0 2px 6px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.qa-assistant-fab:hover {
  transform: translateY(-2px);
  border-color: var(--qa-cobalt, #0B6BB8);
  box-shadow: 0 14px 32px -10px rgba(11, 107, 184, 0.28), 0 2px 8px rgba(0, 0, 0, 0.12);
}

.qa-assistant-fab.is-open {
  background: var(--qa-cobalt, #0B6BB8);
  border-color: var(--qa-cobalt, #0B6BB8);
  color: #ffffff;
}

.fab-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--qa-cobalt, #0B6BB8);
}

.qa-assistant-fab.is-open .fab-icon {
  color: #ffffff;
}

.fab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--qa-emerald-soft, rgba(16, 185, 129, 0.14));
  color: var(--qa-emerald, #10B981);
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
}

.fab-kbd {
  padding: 2px 5px;
  border-radius: 5px;
  border: 1px solid var(--qa-border-subtle, rgba(148, 163, 184, 0.2));
  background: var(--qa-surface-recessed, rgba(148, 163, 184, 0.1));
  color: var(--vp-c-text-3);
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
}

/* Popover Knowledge Panel */
.qa-assistant-panel {
  position: fixed;
  right: 22px;
  bottom: 74px;
  z-index: 85;
  width: 400px;
  max-width: calc(100vw - 28px);
  max-height: min(560px, calc(100vh - 110px));
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  border: 1px solid var(--qa-border-strong, rgba(148, 163, 184, 0.25));
  background: var(--qa-surface-card, #ffffff);
  box-shadow: 0 24px 60px -16px rgba(0, 0, 0, 0.35), 0 4px 16px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--qa-border-subtle, rgba(148, 163, 184, 0.18));
  background: var(--qa-surface-recessed, rgba(148, 163, 184, 0.06));
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.panel-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: var(--qa-emerald, #10B981);
  flex-shrink: 0;
}

.panel-title {
  margin: 0;
  font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
  font-size: 14.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.2;
}

.panel-subtitle {
  margin: 2px 0 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.panel-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.panel-close-btn:hover {
  background: var(--qa-surface-card);
  border-color: var(--qa-border-subtle);
  color: var(--vp-c-text-1);
}

/* Search Section */
.panel-search-wrap {
  padding: 12px 16px;
  border-bottom: 1px solid var(--qa-border-subtle, rgba(148, 163, 184, 0.16));
}

.panel-search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.panel-search-icon {
  position: absolute;
  left: 11px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.panel-search-input {
  width: 100%;
  height: 36px;
  padding: 0 30px 0 34px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong, rgba(148, 163, 184, 0.25));
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 13px;
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.panel-search-input:focus {
  outline: none;
  border-color: var(--qa-cobalt, #0B6BB8);
  box-shadow: 0 0 0 3px var(--qa-cobalt-soft, rgba(11, 107, 184, 0.15));
}

.panel-search-clear {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  border-radius: 4px;
}

.panel-search-clear:hover {
  color: var(--vp-c-text-1);
}

.quick-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
}

.quick-chip {
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--qa-border-subtle);
  background: transparent;
  color: var(--vp-c-text-2);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.quick-chip:hover {
  border-color: var(--qa-cobalt);
  color: var(--qa-cobalt);
  background: var(--qa-cobalt-soft);
}

/* Body Content */
.panel-body {
  padding: 14px 16px 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Scope Bar */
.scope-bar {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 6px;
  padding: 3px;
  border-radius: 9px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
}

.scope-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.scope-btn span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  opacity: 0.75;
}

.scope-btn.is-active {
  background: var(--qa-surface-card);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

/* Category Row */
.category-row {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.category-row::-webkit-scrollbar {
  display: none;
}

.cat-chip {
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--qa-border-subtle);
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cat-chip:hover {
  border-color: var(--qa-cobalt);
  color: var(--vp-c-text-1);
}

.cat-chip.is-active {
  background: var(--qa-cobalt);
  border-color: var(--qa-cobalt);
  color: #ffffff;
}

/* Tip Card & Search Answer Card */
.tip-card,
.qa-answer-card {
  padding: 14px 15px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-subtle);
  border-left: 3px solid var(--qa-cobalt, #0B6BB8);
  background: var(--qa-surface-recessed);
}

.qa-answer-card {
  border-left-color: var(--qa-emerald, #10B981);
}

.tip-card-meta,
.answer-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.tip-source-pill,
.answer-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--qa-cobalt, #0B6BB8);
}

.answer-badge {
  color: var(--qa-emerald, #10B981);
}

.answer-course,
.tip-counter {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.tip-card-title,
.answer-title {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.tip-card-body,
.answer-body {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.tip-card-link-row,
.answer-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 11px;
  padding-top: 9px;
  border-top: 1px solid var(--qa-border-subtle);
}

.answer-source {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.answer-link {
  font-size: 12px;
  font-weight: 700;
  color: var(--qa-cobalt, #0B6BB8);
  text-decoration: none;
  white-space: nowrap;
}

.answer-link:hover {
  text-decoration: underline;
}

/* Alternative Matches */
.alt-matches {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.alt-heading {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--vp-c-text-3);
}

.alt-item {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-subtle);
  background: transparent;
}

.alt-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 3px;
}

.alt-title {
  font-size: 12.5px;
  color: var(--vp-c-text-1);
}

.alt-link {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--qa-cobalt);
  text-decoration: none;
}

.alt-body {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}

/* Empty Search */
.qa-empty-search {
  padding: 18px 14px;
  text-align: center;
  border-radius: 10px;
  border: 1px dashed var(--qa-border-strong);
}

.empty-title {
  margin: 0 0 4px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.empty-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

/* Footer Controls */
.panel-nav-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.nav-group {
  display: flex;
  gap: 6px;
}

.nav-btn {
  padding: 6px 11px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-strong);
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.nav-btn:hover {
  border-color: var(--qa-cobalt);
  color: var(--qa-cobalt);
  background: var(--qa-cobalt-soft);
}

.nav-btn-accent {
  border-color: transparent;
  background: var(--qa-emerald-soft, rgba(16, 185, 129, 0.14));
  color: var(--qa-emerald, #10B981);
}

.nav-btn-accent:hover {
  background: var(--qa-emerald, #10B981);
  color: #ffffff;
  border-color: var(--qa-emerald, #10B981);
}

/* Transition */
.qa-panel-fade-enter-active,
.qa-panel-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}
.qa-panel-fade-enter-from,
.qa-panel-fade-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

@media (max-width: 640px) {
  .qa-assistant-fab {
    right: 14px;
    bottom: 14px;
    height: 38px;
    padding: 0 12px;
  }
  .fab-kbd {
    display: none;
  }
  .qa-assistant-panel {
    right: 14px;
    left: 14px;
    width: auto;
    bottom: 62px;
  }
}
</style>
