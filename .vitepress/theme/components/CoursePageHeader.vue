<template>
  <div v-if="course && !isSimulatorPage" class="course-lms-header">
    <!-- MODE A: SYLLABUS / COURSE LANDING BANNER -->
    <div v-if="isSyllabusPage" class="syllabus-banner" :style="{ background: course.accentBg }">
      <div class="banner-grid-bg" aria-hidden="true"></div>
      <div class="banner-inner">
        <div class="banner-left">
          <nav class="banner-crumbs" aria-label="Breadcrumb">
            <a :href="isEn ? '/en/' : '/ro/'">{{ isEn ? 'Academy' : 'Academie' }}</a>
            <span>/</span>
            <a :href="isEn ? '/en/#catalog' : '/ro/#catalog'">{{ isEn ? 'Courses' : 'Cursuri' }}</a>
            <span>/</span>
            <span class="crumb-current">{{ isEn ? course.titleEn : course.titleRo }}</span>
          </nav>

          <div class="banner-badges">
            <span class="b-pill" :class="course.isPro ? 'b-pill-premium' : 'b-pill-free'">
              {{ course.isPro ? 'PREMIUM' : (isEn ? 'FREE' : 'GRATUIT') }}
            </span>
            <span class="b-pill b-pill-solid">{{ isEn ? course.badgeEn : course.badgeRo }}</span>
            <span class="b-pill b-pill-ghost">{{ isEn ? course.formatEn : course.formatRo }}</span>
            <span class="b-pill b-pill-ghost">{{ isEn ? course.levelEn : course.levelRo }}</span>
          </div>

          <p class="banner-subtitle">{{ isEn ? course.subtitleEn : course.subtitleRo }}</p>

          <!-- Student Progress Bar -->
          <div class="banner-progress">
            <div class="prog-meta">
              <span>{{ isEn ? 'Your course progress' : 'Progresul tău în acest curs' }}</span>
              <strong>{{ completedCount }} / {{ course.sessionsCount }} {{ isEn ? 'lessons' : 'lecții' }} ({{ progressPercent }}%)</strong>
            </div>
            <div class="prog-track">
              <div class="prog-fill" :style="{ width: `${progressPercent}%` }"></div>
            </div>
            <div class="prog-sync-row">
              <span v-if="syncState.isAuthenticated" class="sync-badge-banner">
                <span class="sync-dot" :class="`dot-${syncState.status}`" aria-hidden="true"></span>
                {{ syncLabel }}
              </span>
              <button
                v-else
                type="button"
                class="sync-cta-banner"
                @click="triggerFreeAccountSync"
              >
                <svg class="sync-svg-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
                </svg>
                <span>{{ isEn ? 'Free account: sync progress across phone & laptop →' : 'Cont gratuit: sincronizează progresul pe telefon & laptop →' }}</span>
              </button>
            </div>
          </div>

          <div class="banner-actions">
            <a
              v-if="course.isPro && course.shopUrl"
              :href="course.shopUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="b-cta-primary"
            >
              🛒 {{ isEn ? 'Get Lifetime PRO Access (+ Starter Kit) →' : 'Obține Acces PRO pe Viață (+ Starter Kit) →' }}
            </a>
            <a :href="isEn ? course.firstLessonEn : course.firstLessonRo" :class="course.isPro && course.shopUrl ? 'b-cta-sim' : 'b-cta-primary'">
              {{ completedCount > 0
                ? (isEn ? 'Continue Learning →' : 'Continuă cursul →')
                : (isEn ? 'Start Session 1 →' : 'Începe Sesiunea 1 →')
              }}
            </a>
            <a
              v-if="course.slug === 'masterclass-qa-manual'"
              :href="isEn ? '/en/sessions/masterclass-qa-manual/istqb-simulator' : '/ro/sessions/masterclass-qa-manual/istqb-simulator'"
              class="b-cta-sim"
            >
              {{ isEn ? 'ISTQB Exam Simulator (3,800+ Q) →' : 'Simulator Examen ISTQB (3.800+ Q) →' }}
            </a>
          </div>
        </div>

        <div class="banner-art">
          <CourseCoverArt :art="course.art" compact />
        </div>
      </div>
    </div>

    <!-- MODE B: LESSON / SESSION CONTEXT BAR -->
    <div v-else class="lesson-context-bar">
      <div class="lesson-bar-left">
        <a :href="isEn ? course.syllabusEn : course.syllabusRo" class="lesson-back-link">
          ← {{ isEn ? course.titleEn : course.titleRo }}
        </a>
        <span class="lesson-sep">·</span>
        <span class="lesson-badge">
          {{ isEn ? course.badgeEn : course.badgeRo }}
        </span>
      </div>

      <div class="lesson-bar-right">
        <span class="lesson-progress-pill">
          {{ completedCount }}/{{ course.sessionsCount }} {{ isEn ? 'completed' : 'finalizate' }}
        </span>
        <span
          v-if="syncState.isAuthenticated"
          class="lesson-sync-pill"
          :class="`status-${syncState.status}`"
          :title="syncState.user?.email || ''"
        >
          <span class="sync-dot" :class="`dot-${syncState.status}`" aria-hidden="true"></span>
          {{ syncLabelShort }}
        </span>
        <button
          v-else
          type="button"
          class="lesson-sync-btn"
          @click="triggerFreeAccountSync"
          :title="isEn ? 'Create a free account to sync progress across devices' : 'Creează un cont gratuit pentru a salva progresul între dispozitive'"
        >
          <svg class="sync-svg-ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
          </svg>
          <span>{{ isEn ? 'Cloud Sync (Free)' : 'Salvează în cloud (Gratuit)' }}</span>
        </button>
        <button
          type="button"
          class="lesson-complete-btn"
          :class="{ 'is-done': isCurrentLessonDone }"
          @click="toggleLessonDone"
        >
          <span class="btn-icon">{{ isCurrentLessonDone ? '✓' : '○' }}</span>
          <span>
            {{ isCurrentLessonDone
              ? (isEn ? 'Completed' : 'Lecție finalizată')
              : (isEn ? 'Mark complete' : 'Marchează finalizată')
            }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import { findCourseByRoute } from '../coursesCatalog.mjs'
import { getSyncState, scheduleCloudSync } from '../cloudProgressSync.mjs'
import CourseCoverArt from './CourseCoverArt.vue'
import { trackEvent } from '../analytics.mjs'

const STORAGE_KEY = 'qualiadept_completed_lessons_v1'
const route = useRoute()
const router = useRouter()

const completedMap = ref({})
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })

const isEn = computed(() => (route.path || '').startsWith('/en/'))
const course = computed(() => findCourseByRoute(route.path))
const isSimulatorPage = computed(() => (route.path || '').toLowerCase().includes('/istqb-simulator'))

const syncLabel = computed(() => {
  if (syncState.value.status === 'syncing') return isEn.value ? 'Signed in · Syncing progress to cloud...' : 'Autentificat · Se sincronizează progresul...'
  if (syncState.value.status === 'offline') return isEn.value ? 'Signed in · Progress tracked locally (offline)' : 'Autentificat · Progres salvat local (offline)'
  return isEn.value ? 'Signed in · Your progress is tracked & synced' : 'Autentificat · Progresul tău este urmărit și salvat în cloud'
})

const syncLabelShort = computed(() => {
  if (syncState.value.status === 'syncing') return isEn.value ? 'Syncing…' : 'Se salvează…'
  if (syncState.value.status === 'offline') return isEn.value ? 'Signed in · Local' : 'Autentificat · Local'
  return isEn.value ? 'Signed in · Tracked' : 'Autentificat · Salvat'
})

const normalizedLessonKey = computed(() => {
  const clean = (route.path || '')
    .replace(/^\/(ro|en)\//, '/')
    .replace(/\.html$/i, '')
    .replace(/\/$/, '')
  return clean
})

const isSyllabusPage = computed(() => {
  const p = (route.path || '').toLowerCase()
  return p.includes('/syllabus')
})

const completedCount = computed(() => {
  if (!course.value) return 0
  const prefix = `/sessions/`
  const slug = `/${course.value.slug}/`
  return Object.keys(completedMap.value).filter(
    (k) => completedMap.value[k] && k.includes(prefix) && k.includes(slug)
  ).length
})

const progressPercent = computed(() => {
  if (!course.value || !course.value.sessionsCount) return 0
  return Math.min(100, Math.round((completedCount.value / course.value.sessionsCount) * 100))
})

const isCurrentLessonDone = computed(() => Boolean(completedMap.value[normalizedLessonKey.value]))

function loadProgress() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    completedMap.value = raw ? JSON.parse(raw) : {}
  } catch {
    completedMap.value = {}
  }
}

function refreshSyncState() {
  syncState.value = getSyncState()
}

function triggerFreeAccountSync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'lesson_header' } }))
  }
}

function toggleLessonDone() {
  const key = normalizedLessonKey.value
  const hadNoLessons = !Object.keys(completedMap.value).some((k) => completedMap.value[k])
  const next = { ...completedMap.value }
  if (next[key]) {
    delete next[key]
  } else {
    next[key] = true
  }
  completedMap.value = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore storage quota errors
    }
  }
  scheduleCloudSync()
  if (hadNoLessons && next[key]) {
    trackEvent('first_lesson_completed', { page: route.path })
  }
}

function handleCloudSynced() {
  loadProgress()
  refreshSyncState()
}

onMounted(() => {
  loadProgress()
  refreshSyncState()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.addEventListener('qualiadept-sync-status', refreshSyncState)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.removeEventListener('qualiadept-sync-status', refreshSyncState)
  }
})

watch(() => route.path, () => {
  loadProgress()
  refreshSyncState()
})
</script>

<style scoped>
.course-lms-header {
  margin-bottom: 28px;
}

/* MODE A: Cinematic Course Syllabus Banner */
.syllabus-banner {
  position: relative;
  border-radius: 18px;
  padding: 26px 28px;
  color: #ffffff;
  overflow: hidden;
  box-shadow: 0 22px 48px -24px rgba(10, 37, 64, 0.55);
}

.banner-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
}

.banner-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: center;
}

@media (min-width: 820px) {
  .banner-inner {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
  }
}

.banner-crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 14px;
}

.banner-crumbs a {
  color: rgba(255, 255, 255, 0.86) !important;
  text-decoration: none !important;
}

.banner-crumbs a:hover {
  text-decoration: underline !important;
}

.crumb-current {
  color: #ffffff;
  font-weight: 700;
}

.banner-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 12px;
}

.b-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  padding: 4px 9px;
  border-radius: 6px;
}

.b-pill-free {
  background: rgba(16, 185, 129, 0.92);
  color: #042f24;
}

.b-pill-premium {
  background: #f59e0b;
  color: #1c1917;
}

.b-pill-solid {
  background: #ffffff;
  color: #0A2540;
}

.b-pill-ghost {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.banner-subtitle {
  margin: 0 0 18px;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.28rem;
  font-weight: 700;
  line-height: 1.3;
  color: #ffffff;
}

.banner-progress {
  margin-bottom: 20px;
}

.prog-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 7px;
}

.prog-meta strong {
  font-family: 'JetBrains Mono', monospace;
  color: #6ee7b7;
}

.prog-track {
  height: 7px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.18);
  overflow: hidden;
}

.prog-fill {
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #34d399, #7dd3fc);
  transition: width 0.35s ease;
}

.banner-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.b-cta-primary {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 18px;
  border-radius: 9px;
  background: #ffffff;
  color: #09203A !important;
  font-weight: 800;
  font-size: 13.5px;
  text-decoration: none !important;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.b-cta-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px -8px rgba(0, 0, 0, 0.35);
}

.b-cta-sim {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 16px;
  border-radius: 9px;
  border: 1px solid rgba(52, 211, 153, 0.55);
  background: rgba(16, 185, 129, 0.22);
  color: #ecfdf5 !important;
  font-weight: 700;
  font-size: 13px;
  text-decoration: none !important;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}

.b-cta-sim:hover {
  background: rgba(16, 185, 129, 0.38);
  border-color: #6ee7b7;
  transform: translateY(-1px);
}

.banner-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.banner-tags span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.25);
  color: rgba(255, 255, 255, 0.88);
}

.banner-art {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 18px 36px -18px rgba(0, 0, 0, 0.55);
}

/* MODE B: Lesson Context Bar */
.lesson-context-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-subtle);
}

.lesson-bar-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.lesson-back-link {
  font-weight: 700;
  color: var(--qa-cobalt) !important;
  text-decoration: none !important;
}

.lesson-back-link:hover {
  text-decoration: underline !important;
}

.lesson-sep {
  color: var(--vp-c-text-3);
}

.lesson-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 5px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.lesson-bar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.lesson-progress-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.prog-sync-row {
  margin-top: 8px;
  display: flex;
  align-items: center;
}

.sync-badge-banner {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #a7f3d0;
}

.sync-cta-banner {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.88);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: rgba(255, 255, 255, 0.4);
  transition: color 0.15s ease;
}

.sync-cta-banner:hover {
  color: #6ee7b7;
  text-decoration-color: #6ee7b7;
}

.lesson-sync-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #059669;
}

.dark .lesson-sync-pill {
  color: #34d399;
}

.lesson-sync-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px dashed var(--qa-border-strong);
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}

.lesson-sync-btn:hover {
  border-color: var(--qa-cobalt);
  border-style: solid;
  color: var(--qa-cobalt);
  background: var(--qa-cobalt-soft);
}

.sync-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.sync-dot.dot-syncing {
  background: #f59e0b;
}

.sync-dot.dot-offline {
  background: #94a3b8;
}

.lesson-complete-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.16s ease;
}

.lesson-complete-btn:hover {
  border-color: var(--qa-emerald);
  color: var(--qa-emerald);
}

.lesson-complete-btn.is-done {
  background: var(--qa-emerald);
  border-color: var(--qa-emerald);
  color: #ffffff;
}

.btn-icon {
  font-weight: 800;
}
</style>
