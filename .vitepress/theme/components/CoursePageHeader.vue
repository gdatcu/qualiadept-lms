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
          </div>

          <div class="banner-actions">
            <a :href="isEn ? course.firstLessonEn : course.firstLessonRo" class="b-cta-primary">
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
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import { findCourseByRoute } from '../coursesCatalog.mjs'
import CourseCoverArt from './CourseCoverArt.vue'

const STORAGE_KEY = 'qualiadept_completed_lessons_v1'
const route = useRoute()

const completedMap = ref({})

const isEn = computed(() => (route.path || '').startsWith('/en/'))
const course = computed(() => findCourseByRoute(route.path))
const isSimulatorPage = computed(() => (route.path || '').toLowerCase().includes('/istqb-simulator'))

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

function toggleLessonDone() {
  const key = normalizedLessonKey.value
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
}

onMounted(loadProgress)
watch(() => route.path, loadProgress)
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
  align-items: center;
  gap: 10px;
}

.lesson-progress-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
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
