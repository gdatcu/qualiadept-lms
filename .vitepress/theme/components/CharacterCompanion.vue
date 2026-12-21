<template>
  <div v-if="isMounted" class="qa-companion-root">
    <!-- Subtle 2px Top Reading Progress Bar on Course / Article Pages -->
    <div v-if="!isHomePage" class="qa-reading-progress-track" aria-hidden="true">
      <div class="qa-reading-progress-fill" :style="{ width: `${scrollPercent}%` }"></div>
    </div>

    <!-- Elevated Studio Floating Trigger: QA Study Hub -->
    <button
      type="button"
      class="qa-hub-fab"
      :class="{ 'is-open': isOpen }"
      @click="toggleOpen"
      :aria-expanded="isOpen"
      :aria-label="isOpen ? (isEn ? 'Close Hub (QA Study Hub)' : 'Închide QA Study Hub') : (isEn ? 'QA Study Hub Alt+Q, open the panel' : 'QA Study Hub Alt+Q, deschide panoul')"
    >
      <span class="fab-icon" aria-hidden="true">
        <svg v-if="!isOpen" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <path d="M3 17.5h7M6.5 14v7" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </span>
      <span class="fab-label">{{ isOpen ? (isEn ? 'Close Hub' : 'Închide') : 'QA Study Hub' }}</span>
      <span v-if="!isOpen" class="fab-live-dot" aria-hidden="true"></span>
      <kbd v-if="!isOpen" class="fab-kbd">Alt+Q</kbd>
    </button>

    <!-- Studio-Grade 3-Tab QA Study Hub Drawer -->
    <transition name="qa-panel-fade">
      <aside
        v-if="isOpen"
        class="qa-hub-panel"
        role="dialog"
        aria-label="QA Study Hub"
      >
        <!-- Header -->
        <header class="hub-header">
          <div class="hub-brand">
            <span class="hub-badge-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </span>
            <div class="hub-brand-copy">
              <h3 class="hub-title">QA Study Hub</h3>
              <p class="hub-subtitle">
                {{ !isHomePage && contextData.courseLabel
                  ? contextData.courseLabel
                  : (isEn ? `${totalIndexedCount}+ concepts · ISTQB Engine` : `${totalIndexedCount}+ concepte · Motor ISTQB`)
                }}
              </p>
            </div>
          </div>

          <div class="hub-header-right">
            <span v-if="quizStats.total > 0" class="hub-score-pill" :title="isEn ? 'Mini-Quiz session score' : 'Scor sesiune Mini-Quiz'">
              ✓ {{ quizStats.correct }}/{{ quizStats.total }}
            </span>
            <button
              type="button"
              class="hub-close-btn"
              @click="isOpen = false"
              :aria-label="isEn ? 'Close QA Study Hub' : 'Închide QA Study Hub'"
            >
              ×
            </button>
          </div>
        </header>

        <!-- 3-Tab Navigation Bar -->
        <nav class="hub-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'search'"
            class="hub-tab"
            :class="{ 'is-active': activeTab === 'search' }"
            @click="switchTab('search')"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>{{ isEn ? 'Search' : 'Caută' }}</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'quiz'"
            class="hub-tab"
            :class="{ 'is-active': activeTab === 'quiz' }"
            @click="switchTab('quiz')"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>Mini-Quiz</span>
            <span class="tab-pill-new">ISTQB</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'notes'"
            class="hub-tab"
            :class="{ 'is-active': activeTab === 'notes' }"
            @click="switchTab('notes')"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span>{{ isEn ? 'Notes' : 'Rezumat' }}</span>
            <span v-if="savedBookmarks.length > 0" class="tab-count">{{ savedBookmarks.length }}</span>
          </button>
        </nav>

        <!-- ============================================================
             TAB 1: INSTANT QA KNOWLEDGE SEARCH
             ============================================================ -->
        <div v-if="activeTab === 'search'" class="hub-body">
          <div class="hub-search-box">
            <svg class="hub-search-icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              class="hub-search-input"
              :placeholder="isEn ? 'Search BVA, Playwright, SQL JOIN, HTTP 403...' : 'Caută: Valori Limită, Playwright, SQL JOIN, HTTP 403...'"
              @keydown.esc="handleEsc"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="hub-search-clear"
              @click="searchQuery = ''"
              :aria-label="isEn ? 'Clear search' : 'Șterge căutarea'"
            >
              ×
            </button>
          </div>

          <!-- Quick Prompts when empty -->
          <div v-if="!searchQuery.trim()" class="hub-empty-idle">
            <span class="idle-label">{{ isEn ? 'POPULAR QA LOOKUPS' : 'CĂUTĂRI RAPIDE QA' }}</span>
            <div class="quick-prompts">
              <button
                v-for="chip in contextualQuickPrompts"
                :key="chip"
                type="button"
                class="quick-chip"
                @click="searchQuery = chip"
              >
                {{ chip }}
              </button>
            </div>

            <div class="hub-spotlight-tip" v-if="featuredLessonTip">
              <div class="st-top">
                <span class="st-badge">{{ isEn ? 'HIGHLIGHT FROM THIS PAGE' : 'IDEI CHEIE DIN PAGINA CURENTĂ' }}</span>
                <button
                  type="button"
                  class="bm-icon-btn"
                  :class="{ 'is-saved': isBookmarked(featuredLessonTip) }"
                  @click="toggleBookmark(featuredLessonTip)"
                  :title="isEn ? 'Save bookmark' : 'Salvează la favorite'"
                >
                  {{ isBookmarked(featuredLessonTip) ? '★' : '☆' }}
                </button>
              </div>
              <h4 v-if="featuredLessonTip.tipTitle" class="st-title">{{ featuredLessonTip.tipTitle }}</h4>
              <p class="st-body">{{ truncate(featuredLessonTip.tipBody || featuredLessonTip.text, 220) }}</p>
              <button type="button" class="st-more-btn" @click="switchTab('notes')">
                {{ isEn ? 'View all lesson takeaways →' : 'Vezi tot rezumatul lecției →' }}
              </button>
            </div>
          </div>

          <!-- Active Search Results -->
          <div v-else class="hub-results">
            <div v-if="searchResult && searchResult.found" class="qa-answer-card">
              <div class="answer-meta">
                <span class="answer-badge">{{ isEn ? 'VERIFIED MATCH' : 'RĂSPUNS VERIFICAT' }}</span>
                <span v-if="searchResult.courseLabel" class="answer-course">{{ searchResult.courseLabel }}</span>
                <button
                  type="button"
                  class="bm-icon-btn ml-auto"
                  :class="{ 'is-saved': isBookmarked(searchResult) }"
                  @click="toggleBookmark(searchResult)"
                  :title="isEn ? 'Bookmark concept' : 'Salvează conceptul'"
                >
                  {{ isBookmarked(searchResult) ? '★' : '☆' }}
                </button>
              </div>
              <h4 class="answer-title">{{ searchResult.tipTitle }}</h4>
              <p class="answer-body">{{ searchResult.tipBody }}</p>
              <div class="answer-footer" v-if="searchResult.sourceUrl">
                <span class="answer-source">{{ searchResult.sourceTitle }}</span>
                <a :href="searchResult.sourceUrl" class="answer-link" @click="isOpen = false">
                  {{ isEn ? 'Open lesson' : 'Deschide lecția' }} →
                </a>
              </div>
            </div>

            <div v-else class="qa-empty-search">
              <p class="empty-title">{{ isEn ? 'No exact match found' : 'Nicio potrivire exactă' }}</p>
              <p class="empty-desc">
                {{ isEn
                  ? 'Try terms like "Boundary Value", "getByRole", "SQL JOIN", "Postman", "Static Testing", or "grep".'
                  : 'Încearcă termeni precum „Valori Limită”, „getByRole”, „SQL JOIN”, „Postman”, „Testare Statică” sau „grep”.'
                }}
              </p>
            </div>

            <div v-if="searchResult && searchResult.alternatives && searchResult.alternatives.length > 0" class="alt-matches">
              <span class="alt-heading">{{ isEn ? 'Related concepts' : 'Concepte conexe' }}</span>
              <div v-for="(alt, i) in searchResult.alternatives" :key="i" class="alt-item">
                <div class="alt-item-top">
                  <strong class="alt-title">{{ alt.tipTitle }}</strong>
                  <a v-if="alt.url" :href="alt.url" class="alt-link" @click="isOpen = false">→</a>
                </div>
                <p class="alt-body">{{ truncate(alt.tipBody || alt.text, 125) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ============================================================
             TAB 2: LIVE ISTQB MINI-QUIZ (POWERED BY ISTQB ENGINE)
             ============================================================ -->
        <div v-else-if="activeTab === 'quiz'" class="hub-body">
          <div v-if="miniQuestion" class="mini-quiz-shell">
            <div class="mq-meta">
              <span class="mq-pill mq-ch">Ch.{{ miniQuestion.chapter }}</span>
              <span class="mq-pill mq-lo">{{ miniQuestion.lo }}</span>
              <span class="mq-pill" :class="`mq-${miniQuestion.kLevel.toLowerCase()}`">{{ miniQuestion.kLevel }}</span>
              <span class="mq-counter">
                {{ isEn ? 'Score:' : 'Scor:' }} <strong>{{ quizStats.correct }}/{{ quizStats.total }}</strong>
              </span>
            </div>

            <p class="mq-prompt">{{ miniQuestion.prompt }}</p>
            <pre v-if="miniQuestion.code" class="mq-code"><code>{{ miniQuestion.code }}</code></pre>

            <div class="mq-options">
              <button
                v-for="(opt, idx) in miniQuestion.options"
                :key="idx"
                type="button"
                class="mq-opt"
                :class="{
                  'is-correct': miniSelected !== null && miniQuestion.correct.includes(idx),
                  'is-wrong': miniSelected === idx && !miniQuestion.correct.includes(idx)
                }"
                :disabled="miniSelected !== null"
                @click="answerMiniQuestion(idx)"
              >
                <span class="mq-key">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
                <span class="mq-text">{{ opt }}</span>
              </button>
            </div>

            <div v-if="miniSelected !== null" class="mq-feedback" :class="miniIsCorrect ? 'mq-fb-ok' : 'mq-fb-err'">
              <strong>
                {{ miniIsCorrect
                  ? (isEn ? '✓ Correct!' : '✓ Corect!')
                  : (isEn ? '✗ Not quite — explanation:' : '✗ Greșit — explicație:')
                }}
              </strong>
              <p>{{ miniQuestion.explanation }}</p>
            </div>

            <div class="mq-actions">
              <button type="button" class="mq-next-btn" @click="loadNextMiniQuestion">
                {{ isEn ? 'Next Question →' : 'Întrebare Nouă →' }}
              </button>
              <a :href="simulatorUrl" class="mq-full-link" @click="isOpen = false">
                {{ isEn ? 'Full 40-Q Simulator →' : 'Simulator 40 Q →' }}
              </a>
            </div>
          </div>
        </div>

        <!-- ============================================================
             TAB 3: SCANNABLE LESSON TAKEAWAYS & BOOKMARKS
             ============================================================ -->
        <div v-else class="hub-body">
          <div class="scope-bar">
            <button
              v-if="!isHomePage && contextData.counts.page > 0"
              type="button"
              class="scope-btn"
              :class="{ 'is-active': notesView === 'page' }"
              @click="setNotesView('page')"
            >
              {{ isEn ? 'This lesson' : 'Lecția curentă' }}
              <span>{{ contextData.counts.page }}</span>
            </button>
            <button
              v-if="!isHomePage && contextData.counts.course > 0"
              type="button"
              class="scope-btn"
              :class="{ 'is-active': notesView === 'course' }"
              @click="setNotesView('course')"
            >
              {{ isEn ? 'Course' : 'Curs' }}
              <span>{{ contextData.counts.course }}</span>
            </button>
            <button
              type="button"
              class="scope-btn"
              :class="{ 'is-active': notesView === 'all' }"
              @click="setNotesView('all')"
            >
              {{ isEn ? 'All' : 'Toate' }}
              <span>{{ contextData.counts.all }}</span>
            </button>
            <button
              type="button"
              class="scope-btn scope-saved"
              :class="{ 'is-active': notesView === 'saved' }"
              @click="setNotesView('saved')"
            >
              ★ {{ isEn ? 'Saved' : 'Salvate' }}
              <span>{{ savedBookmarks.length }}</span>
            </button>
          </div>

          <!-- Cloud Sync Banner inside Saved Bookmarks -->
          <div v-if="notesView === 'saved'" class="hub-cloud-note">
            <span v-if="syncState.isAuthenticated" class="hcn-synced">
              <span class="hcn-dot" aria-hidden="true"></span>
              {{ isEn ? 'Bookmarks synced to your account' : 'Favorite sincronizate în contul tău' }}
            </span>
            <button v-else type="button" class="hcn-cta" @click="triggerFreeAccountSync">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
              </svg>
              <span>{{ isEn ? 'Free account: sync bookmarks across devices →' : 'Cont gratuit: sincronizează favoritele între dispozitive →' }}</span>
            </button>
          </div>

          <!-- Empty Saved State -->
          <div v-if="notesView === 'saved' && savedBookmarks.length === 0" class="qa-empty-search">
            <p class="empty-title">{{ isEn ? 'No saved takeaways yet' : 'Niciun concept salvat încă' }}</p>
            <p class="empty-desc">
              {{ isEn
                ? 'Tap the ☆ star on any search result or lesson note to build your personal QA revision sheet.'
                : 'Apasă pe steluța ☆ pe orice rezultat sau idee din lecție pentru a-ți construi lista personală de recapitulare.'
              }}
            </p>
          </div>

          <!-- Scrollable List of Takeaways -->
          <div v-else class="notes-feed">
            <article v-for="(item, idx) in visibleNotesList" :key="itemKey(item) + '-' + idx" class="note-card">
              <div class="note-top">
                <span class="note-course">{{ item.courseLabel || 'QualiAdept' }}</span>
                <button
                  type="button"
                  class="bm-icon-btn"
                  :class="{ 'is-saved': isBookmarked(item) }"
                  @click="toggleBookmark(item)"
                  :title="isEn ? 'Toggle bookmark' : 'Salvează / Șterge din favorite'"
                >
                  {{ isBookmarked(item) ? '★' : '☆' }}
                </button>
              </div>
              <h4 v-if="item.tipTitle" class="note-title">{{ item.tipTitle }}</h4>
              <p class="note-body">{{ truncate(item.tipBody || item.text, 220) }}</p>
              <a
                v-if="item.url && !isCurrentRoute(item.url)"
                :href="item.url"
                class="note-link"
                @click="isOpen = false"
              >
                {{ isEn ? 'Open lesson →' : 'Deschide lecția →' }}
              </a>
            </article>

            <button
              v-if="notesList.length > notesLimit"
              type="button"
              class="load-more-btn"
              @click="notesLimit += 10"
            >
              {{ isEn
                ? `Show more (${notesList.length - notesLimit} remaining)`
                : `Încarcă mai multe (${notesList.length - notesLimit} rămase)`
              }}
            </button>
          </div>
        </div>

        <!-- Clean Sticky Footer Bar -->
        <footer class="hub-footer">
          <a :href="simulatorUrl" class="hf-link hf-sim" @click="isOpen = false">
            <span class="hf-dot" aria-hidden="true"></span>
            <span>{{ isEn ? 'ISTQB Simulator' : 'Simulator ISTQB' }}</span>
          </a>
          <a :href="BUY_ME_A_COFFEE_URL" target="_blank" rel="noopener noreferrer" class="hf-link hf-bmc">
            <span>{{ isEn ? 'Support & Shop ☕' : 'Susține & Shop ☕' }}</span>
          </a>
        </footer>
      </aside>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import { MENTOR_TIPS_VAULT } from '../mentorTipsVault.mjs'
import {
  isHomePageRoute,
  normalizeRouteUrl,
  extractTipsFromLiveDOM,
  getContextualTipsForRoute,
  queryMentorKnowledgeBase
} from '../lmsTipsExtractor.mjs'
import { generateExamSet } from '../istqb/istqbEngine.mjs'
import { BUY_ME_A_COFFEE_URL } from '../supportConfig.mjs'
import { getSyncState, scheduleCloudSync } from '../cloudProgressSync.mjs'

const BOOKMARKS_KEY = 'qualiadept_hub_bookmarks_v1'
const route = useRoute()
const router = useRouter()

const isMounted = ref(false)
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })
const isOpen = ref(false)
const activeTab = ref('search') // 'search' | 'quiz' | 'notes'
const scrollPercent = ref(0)
const searchQuery = ref('')
const notesView = ref('auto') // 'auto' | 'page' | 'course' | 'all' | 'saved'
const notesLimit = ref(10)
const liveDomTips = ref([])
const extractedLmsTips = ref([])
let tipsLoadPromise = null
const searchInputRef = ref(null)

function ensureTipsLoaded() {
  if (tipsLoadPromise) return tipsLoadPromise
  tipsLoadPromise = import('../lmsContentTips.data.mjs')
    .then((mod) => {
      if (Array.isArray(mod?.data)) {
        extractedLmsTips.value = mod.data
      }
    })
    .catch(() => {
      tipsLoadPromise = null
    })
  return tipsLoadPromise
}
const savedBookmarks = ref([])

// Mini-Quiz State
const miniQuestion = ref(null)
const miniSelected = ref(null)
const quizStats = ref({ correct: 0, total: 0 })
let quizSeedCounter = 1

const isEn = computed(() => {
  const path = route.path || (typeof window !== 'undefined' ? window.location.pathname : '/ro/')
  return path.startsWith('/en/')
})

const currentLang = computed(() => (isEn.value ? 'en' : 'ro'))
const isHomePage = computed(() => isHomePageRoute(route.path))
const simulatorUrl = computed(() =>
  isEn.value
    ? '/en/sessions/masterclass-qa-manual/istqb-simulator'
    : '/ro/sessions/masterclass-qa-manual/istqb-simulator'
)

const contextualQuickPrompts = computed(() => {
  const p = (route.path || '').toLowerCase()
  if (p.includes('playwright')) {
    return isEn.value
      ? ['getByRole', 'POM', 'Fixtures', 'API Mocking', 'Trace Viewer']
      : ['getByRole', 'POM', 'Fixtures', 'API Mocking', 'Trace Viewer']
  }
  if (p.includes('python')) {
    return ['pytest', 'OOP', 'requests', 'Selenium', 'List comprehension']
  }
  if (p.includes('linux')) {
    return ['grep', 'chmod', 'pipe', 'SSH', 'Bash']
  }
  return isEn.value
    ? ['Boundary Value', 'Playwright getByRole', 'SQL JOIN', 'ISTQB', 'HTTP 403']
    : ['Valori Limită', 'Playwright getByRole', 'SQL JOIN', 'ISTQB', 'Testare Statică']
})

const effectiveScope = computed(() => {
  if (notesView.value === 'saved') return 'all'
  return notesView.value
})

const contextData = computed(() =>
  getContextualTipsForRoute({
    routePath: route.path,
    lang: currentLang.value,
    extractedTips: Array.isArray(extractedLmsTips.value) ? extractedLmsTips.value : [],
    liveDomTips: liveDomTips.value,
    baseVaultTips: MENTOR_TIPS_VAULT,
    requestedScope: effectiveScope.value,
    categoryFilter: 'all'
  })
)

const totalIndexedCount = computed(() => contextData.value.counts?.all || MENTOR_TIPS_VAULT.length)

const featuredLessonTip = computed(() => {
  if (isHomePage.value) return null
  const tips = contextData.value.tips || []
  return tips.length > 0 ? tips[0] : null
})

const notesList = computed(() => {
  if (notesView.value === 'saved') return savedBookmarks.value
  return contextData.value.tips || []
})

const visibleNotesList = computed(() => notesList.value.slice(0, notesLimit.value))

const searchResult = computed(() => {
  const q = searchQuery.value.trim()
  if (!q) return null
  return queryMentorKnowledgeBase({
    query: q,
    mentor: 'wizard',
    lang: currentLang.value,
    extractedTips: Array.isArray(extractedLmsTips.value) ? extractedLmsTips.value : [],
    baseVaultTips: MENTOR_TIPS_VAULT,
    currentRoutePath: route.path
  })
})

const miniIsCorrect = computed(() => {
  if (!miniQuestion.value || miniSelected.value === null) return false
  return miniQuestion.value.correct.includes(miniSelected.value)
})

function itemKey(item) {
  if (!item) return ''
  const title = (item.tipTitle || '').trim().toLowerCase()
  const body = (item.tipBody || item.text || '').trim().slice(0, 60).toLowerCase()
  return `${title}|${body}`
}

function isBookmarked(item) {
  const key = itemKey(item)
  if (!key) return false
  return savedBookmarks.value.some((b) => itemKey(b) === key)
}

function toggleBookmark(item) {
  const key = itemKey(item)
  if (!key) return
  const exists = savedBookmarks.value.some((b) => itemKey(b) === key)
  if (exists) {
    savedBookmarks.value = savedBookmarks.value.filter((b) => itemKey(b) !== key)
  } else {
    savedBookmarks.value = [
      {
        tipTitle: item.tipTitle || '',
        tipBody: item.tipBody || item.text || '',
        courseLabel: item.courseLabel || 'QualiAdept',
        url: item.url || item.sourceUrl || route.path
      },
      ...savedBookmarks.value
    ].slice(0, 40)
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(savedBookmarks.value))
    } catch {
      // ignore storage errors
    }
  }
  scheduleCloudSync()
}

function loadBookmarks() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    savedBookmarks.value = Array.isArray(parsed) ? parsed : []
  } catch {
    savedBookmarks.value = []
  }
}

function loadNextMiniQuestion() {
  miniSelected.value = null
  const seed = Date.now() + quizSeedCounter * 7919
  quizSeedCounter += 1
  try {
    const batch = generateExamSet({
      mode: 'practice',
      lang: currentLang.value,
      chapters: [1, 2, 3, 4, 5, 6],
      count: 10,
      seed
    })
    // Pick a crisp single-choice (1-of-4) question so the mini-quiz stays instant & 1-click
    const picked = batch.find((q) => !q.multi && q.options.length === 4) || batch[0]
    miniQuestion.value = picked || null
  } catch {
    miniQuestion.value = null
  }
}

function answerMiniQuestion(idx) {
  if (miniSelected.value !== null || !miniQuestion.value) return
  miniSelected.value = idx
  quizStats.value.total += 1
  if (miniQuestion.value.correct.includes(idx)) {
    quizStats.value.correct += 1
  }
}

function switchTab(tab) {
  activeTab.value = tab
  if (tab === 'search') {
    nextTick(() => searchInputRef.value?.focus())
  } else if (tab === 'quiz' && !miniQuestion.value) {
    loadNextMiniQuestion()
  } else if (tab === 'notes') {
    if (notesView.value === 'auto') {
      notesView.value = !isHomePage.value && contextData.value.counts.page > 0 ? 'page' : 'all'
    }
  }
}

function setNotesView(view) {
  notesView.value = view
  notesLimit.value = 10
}

function isCurrentRoute(url) {
  return normalizeRouteUrl(url) === normalizeRouteUrl(route.path)
}

function truncate(text = '', max = 140) {
  const clean = String(text || '').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).trimEnd() + '…'
}

function toggleOpen() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    ensureTipsLoaded()
    if (activeTab.value === 'search') {
      nextTick(() => searchInputRef.value?.focus())
    } else if (activeTab.value === 'quiz' && !miniQuestion.value) {
      loadNextMiniQuestion()
    }
  }
}

function handleEsc() {
  if (searchQuery.value) {
    searchQuery.value = ''
  } else {
    isOpen.value = false
  }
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
    notesView.value = 'auto'
    notesLimit.value = 10
    searchQuery.value = ''
    scrollPercent.value = 0
    miniQuestion.value = null
    miniSelected.value = null
    nextTick(() => {
      setTimeout(refreshLiveDomTips, 150)
    })
  }
)

function refreshSyncState() {
  syncState.value = getSyncState()
}

function triggerFreeAccountSync() {
  isOpen.value = false
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'study_hub' } }))
  }
}

function handleCloudSynced() {
  loadBookmarks()
  refreshSyncState()
}

onMounted(() => {
  isMounted.value = true
  loadBookmarks()
  refreshSyncState()
  updateScrollProgress()
  refreshLiveDomTips()
  window.addEventListener('scroll', updateScrollProgress, { passive: true })
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('qualiadept-cloud-synced', handleCloudSynced)
  window.addEventListener('qualiadept-sync-status', refreshSyncState)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', updateScrollProgress)
    window.removeEventListener('keydown', handleGlobalKeydown)
    window.removeEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.removeEventListener('qualiadept-sync-status', refreshSyncState)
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
  background: linear-gradient(90deg, #146EF5 0%, #10B981 100%);
  transition: width 0.12s linear;
}

/* ============================================================
   ELEVATED FLOATING TRIGGER PILL (QA STUDY HUB)
   ============================================================ */
.qa-hub-fab {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(56, 189, 248, 0.35);
  background: linear-gradient(135deg, #0B1D34 0%, #113B73 60%, #146EF5 100%);
  color: #FFFFFF;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  cursor: pointer;
  box-shadow: 0 14px 34px -8px rgba(10, 37, 64, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08) inset;
  transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
}

.qa-hub-fab:hover {
  transform: translateY(-2px);
  filter: brightness(1.06);
  box-shadow: 0 18px 40px -8px rgba(20, 110, 245, 0.55);
}

.qa-hub-fab.is-open {
  background: var(--qa-surface-card, #0F172A);
  color: var(--vp-c-text-1);
  border-color: var(--qa-border-strong);
  box-shadow: 0 10px 24px -10px rgba(0, 0, 0, 0.3);
}

.fab-icon {
  display: inline-flex;
  align-items: center;
  color: #6EE7B7;
}

.qa-hub-fab.is-open .fab-icon {
  color: var(--vp-c-text-2);
}

.fab-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34D399;
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.28);
}

.fab-kbd {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

/* ============================================================
   3-TAB STUDIO PANEL
   ============================================================ */
.qa-hub-panel {
  position: fixed;
  right: 22px;
  bottom: 76px;
  z-index: 82;
  width: min(430px, calc(100vw - 28px));
  max-height: min(640px, calc(100vh - 108px));
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-1);
  box-shadow: 0 28px 64px -18px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  overflow: hidden;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.hub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #09192D 0%, #0E2B52 100%);
  color: #FFFFFF;
}

.hub-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.hub-badge-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(20, 110, 245, 0.28);
  border: 1px solid rgba(56, 189, 248, 0.4);
  color: #6EE7B7;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hub-brand-copy { min-width: 0; }

.hub-title {
  margin: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 15.5px !important;
  font-weight: 800 !important;
  line-height: 1.15 !important;
  color: #FFFFFF !important;
}

.hub-subtitle {
  margin: 2px 0 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  color: rgba(203, 213, 225, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hub-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.hub-score-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.22);
  border: 1px solid rgba(52, 211, 153, 0.45);
  color: #6EE7B7;
}

.hub-close-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #E2E8F0;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.hub-close-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  color: #FFFFFF;
}

/* 3-Tab Navigation Bar */
.hub-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 10px 12px;
  background: var(--qa-surface-recessed);
  border-bottom: 1px solid var(--qa-border-subtle);
}

.hub-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 34px;
  padding: 0 6px;
  white-space: nowrap;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.hub-tab:hover {
  color: var(--vp-c-text-1);
  background: var(--qa-surface-card);
}

.hub-tab.is-active {
  background: var(--qa-surface-card);
  border-color: var(--qa-border-strong);
  color: var(--qa-cobalt);
  box-shadow: 0 2px 8px -4px rgba(0, 0, 0, 0.18);
}

.tab-pill-new {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 800;
  padding: 1.5px 5px;
  border-radius: 4px;
  background: rgba(16, 185, 129, 0.16);
  color: #10B981;
}

.tab-count {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 999px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

/* Body Container */
.hub-body {
  padding: 14px;
  overflow-y: auto;
  flex: 1;
  min-height: 220px;
}

/* Search Box */
.hub-search-box {
  position: relative;
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.hub-search-icon {
  position: absolute;
  left: 11px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.hub-search-input {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 34px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s ease;
}

.hub-search-input:focus {
  border-color: #146EF5;
}

.hub-search-clear {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: var(--qa-border-subtle);
  color: var(--vp-c-text-2);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.idle-label {
  display: block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
  margin-bottom: 8px;
}

.quick-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.quick-chip {
  padding: 5px 10px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.14s ease, color 0.14s ease;
}

.quick-chip:hover {
  border-color: #146EF5;
  color: var(--qa-cobalt);
}

.hub-spotlight-tip {
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
}

.st-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.st-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--qa-cobalt);
}

.st-title {
  margin: 0 0 5px !important;
  font-size: 13.5px !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.st-body {
  margin: 0 0 10px;
  font-size: 12.6px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.st-more-btn {
  border: none;
  background: transparent;
  padding: 0;
  color: var(--qa-cobalt);
  font-size: 12.2px;
  font-weight: 700;
  cursor: pointer;
}

/* Bookmark Star Button */
.bm-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-3);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.bm-icon-btn.is-saved {
  color: #F59E0B;
  border-color: rgba(245, 158, 11, 0.45);
  background: rgba(245, 158, 11, 0.12);
}

.ml-auto { margin-left: auto; }

/* Answer & Related Cards */
.qa-answer-card {
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid rgba(20, 110, 245, 0.35);
  background: var(--qa-surface-recessed);
}

.answer-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
}

.answer-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 5px;
  background: rgba(16, 185, 129, 0.16);
  color: #10B981;
}

.answer-course {
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.answer-title {
  margin: 0 0 6px !important;
  font-size: 14px !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.answer-body {
  margin: 0;
  font-size: 12.8px;
  line-height: 1.54;
  color: var(--vp-c-text-2);
}

.answer-footer {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid var(--qa-border-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.answer-source {
  font-size: 11px;
  color: var(--vp-c-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.answer-link {
  font-size: 12px;
  font-weight: 700;
  color: var(--qa-cobalt) !important;
  text-decoration: none !important;
  white-space: nowrap;
}

.alt-matches { margin-top: 12px; }
.alt-heading {
  display: block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
  margin-bottom: 7px;
}

.alt-item {
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  margin-bottom: 6px;
}

.alt-item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.alt-title { font-size: 12.5px; color: var(--vp-c-text-1); }
.alt-link { font-weight: 800; color: var(--qa-cobalt) !important; text-decoration: none !important; }
.alt-body { margin: 3px 0 0; font-size: 11.8px; color: var(--vp-c-text-2); line-height: 1.45; }

.qa-empty-search {
  text-align: center;
  padding: 20px 12px;
  border-radius: 12px;
  border: 1px dashed var(--qa-border-strong);
}

.empty-title { margin: 0 0 4px; font-weight: 700; font-size: 13.5px; color: var(--vp-c-text-1); }
.empty-desc { margin: 0; font-size: 12.2px; color: var(--vp-c-text-2); line-height: 1.5; }

/* ============================================================
   TAB 2: MINI-QUIZ
   ============================================================ */
.mq-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
}

.mq-pill {
  padding: 2px 7px;
  border-radius: 5px;
  font-weight: 800;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
  color: var(--vp-c-text-2);
}

.mq-k1 { color: #10B981; border-color: rgba(16, 185, 129, 0.35); }
.mq-k2 { color: #146EF5; border-color: rgba(20, 110, 245, 0.35); }
.mq-k3 { color: #D97706; border-color: rgba(217, 119, 6, 0.35); }

.mq-counter { margin-left: auto; color: var(--vp-c-text-2); }

.mq-prompt {
  margin: 0 0 10px;
  font-size: 13.4px;
  font-weight: 700;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  white-space: pre-line;
}

.mq-code {
  margin: 0 0 10px;
  padding: 9px 11px;
  border-radius: 8px;
  background: var(--vp-code-block-bg, #101720);
  border: 1px solid var(--qa-border-subtle);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  overflow-x: auto;
  white-space: pre-wrap;
}

.mq-options {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.mq-opt {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  text-align: left;
  padding: 7px 10px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 12.3px;
  line-height: 1.38;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease;
}

.mq-opt:hover:not(:disabled) {
  border-color: #146EF5;
}

.mq-opt.is-correct {
  border-color: #10B981;
  background: rgba(16, 185, 129, 0.14);
}

.mq-opt.is-wrong {
  border-color: #EF4444;
  background: rgba(239, 68, 68, 0.12);
}

.mq-key {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 800;
  font-size: 10.5px;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-subtle);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mq-feedback {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 9px;
  font-size: 11.8px;
  line-height: 1.44;
}

.mq-fb-ok {
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.35);
}

.mq-fb-err {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.35);
}

.mq-feedback p { margin: 3px 0 0; color: var(--vp-c-text-2); }

.mq-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 9px;
}

.mq-next-btn {
  height: 36px;
  padding: 0 14px;
  border-radius: 9px;
  border: none;
  background: #146EF5;
  color: #FFFFFF;
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
}

.mq-next-btn:hover { background: #0F5CD1; }

.mq-full-link {
  font-size: 12px;
  font-weight: 700;
  color: #10B981 !important;
  text-decoration: none !important;
}

/* ============================================================
   TAB 3: SCANNABLE NOTES & BOOKMARKS
   ============================================================ */
.scope-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.scope-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.scope-btn.is-active {
  border-color: #146EF5;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.scope-btn span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  opacity: 0.85;
}

.hub-cloud-note {
  margin-bottom: 10px;
  padding: 7px 10px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  font-size: 11.5px;
}

.hcn-synced {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  color: #10B981;
}

.hcn-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10B981;
}

.hcn-cta {
  width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-align: left;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--qa-cobalt);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.hcn-cta:hover {
  text-decoration: underline;
}

.notes-feed {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.note-card {
  padding: 11px 12px;
  border-radius: 11px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
}

.note-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.note-course {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  color: var(--qa-cobalt);
}

.note-title {
  margin: 0 0 4px !important;
  font-size: 13px !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.note-body {
  margin: 0;
  font-size: 12.2px;
  line-height: 1.48;
  color: var(--vp-c-text-2);
}

.note-link {
  display: inline-block;
  margin-top: 6px;
  font-size: 11.8px;
  font-weight: 700;
  color: var(--qa-cobalt) !important;
  text-decoration: none !important;
}

.load-more-btn {
  width: 100%;
  height: 36px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-1);
  font-size: 12.2px;
  font-weight: 700;
  cursor: pointer;
}

/* ============================================================
   STICKY FOOTER BAR
   ============================================================ */
.hub-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: var(--qa-surface-recessed);
  border-top: 1px solid var(--qa-border-subtle);
}

.hf-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none !important;
}

.hf-sim { color: #10B981 !important; }
.hf-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10B981;
}

.hf-bmc { color: #D97706 !important; }
.dark .hf-bmc { color: #FBBF24 !important; }

/* Transitions & Responsive */
.qa-panel-fade-enter-active,
.qa-panel-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.18s ease;
}

.qa-panel-fade-enter-from,
.qa-panel-fade-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

@media (max-width: 640px) {
  /* P1-4: icon-only round button on phones so it does not cover page text (name stays in aria-label) */
  .qa-hub-fab {
    right: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    width: 44px;
    height: 44px;
    padding: 0;
    justify-content: center;
  }
  .fab-kbd,
  .fab-label,
  .fab-live-dot { display: none; }
  .qa-hub-panel {
    right: 12px;
    bottom: calc(62px + env(safe-area-inset-bottom, 0px));
    width: calc(100vw - 24px);
    max-height: calc(100vh - 88px);
  }
  .hub-tabs {
    gap: 4px;
    padding: 8px 8px;
  }
  .hub-tab {
    font-size: 11.5px;
    gap: 4px;
    padding: 0 4px;
  }
  .tab-pill-new {
    display: none;
  }
}
</style>
