<template>
  <div v-if="course && !isSimulatorPage && !isCertificationPage" class="course-lms-header">
    <!-- MODE A (P1-5): course page header, light, one main action -->
    <header v-if="isSyllabusPage" class="course-head" data-testid="course-head">
      <nav class="ch-crumbs" :aria-label="isEn ? 'Breadcrumb' : 'Navigare'">
        <a :href="isEn ? '/en/' : '/ro/'">QualiAdept</a>
        <span aria-hidden="true">/</span>
        <a :href="isEn ? '/en/#catalog' : '/ro/#catalog'">{{ isEn ? 'Courses' : 'Cursuri' }}</a>
        <span aria-hidden="true">/</span>
        <span class="ch-crumb-current">{{ courseTitle }}</span>
      </nav>

      <div class="ch-tags">
        <span class="ch-tag" :class="course.freemium ? 'ch-tag-freemium' : course.isPro ? 'ch-tag-pro' : 'ch-tag-free'">{{ course.freemium ? (isEn ? course.badgeEn : course.badgeRo) : course.isPro ? 'PRO' : (isEn ? 'Free' : 'Gratuit') }}</span>
        <span v-if="hasCertificate" class="ch-tag ch-tag-free">{{ isEn ? 'Certificate' : 'Certificat' }}</span>
        <span class="ch-tag">{{ isEn ? course.badgeEn : course.badgeRo }}</span>
        <span class="ch-tag">{{ isEn ? course.levelEn : course.levelRo }}</span>
      </div>

      <h1 class="ch-title">{{ courseTitle }}</h1>
      <p class="ch-sub">{{ isEn ? course.subtitleEn : course.subtitleRo }}</p>
      <p class="ch-about">{{ isEn ? course.descEn : course.descRo }}</p>

      <ul class="ch-facts">
        <li><b>{{ course.sessionsCount }}</b> {{ isEn ? (course.sessionsCount === 1 ? 'session' : 'sessions') : (course.sessionsCount === 1 ? 'sesiune' : 'sesiuni') }}</li>
        <li><b>RO · EN</b></li>
        <li v-for="tag in course.tags || []" :key="tag" class="ch-fact-tag">{{ tag }}</li>
      </ul>

      <div class="ch-cta">
        <template v-if="course.freemium">
          <a :href="courseStartHref" class="ch-btn ch-btn-primary" data-testid="course-start">
            {{ hasCourseProgress ? (isEn ? 'Continue the kit' : 'Continuă kit-ul') : (isEn ? 'Start free · Module 1' : 'Începe gratuit · Modulul 1') }}
          </a>
          <a v-if="course.shopUrl" :href="course.shopUrl" target="_blank" rel="noopener noreferrer" class="ch-btn ch-btn-ghost qa-play-hide" data-testid="course-buy">
            {{ isEn ? 'Get PRO access' : 'Cumpără acces PRO' }}
          </a>
          <span v-else class="ch-soon" data-testid="course-pro-soon">{{ isEn ? 'PRO modules: coming soon' : 'Modulele PRO: în curând' }}</span>
        </template>
        <template v-else-if="course.isPro && course.shopUrl">
          <a :href="course.shopUrl" target="_blank" rel="noopener noreferrer" class="ch-btn ch-btn-primary qa-play-hide" data-testid="course-buy">
            {{ isEn ? 'Get PRO access' : 'Cumpără acces PRO' }}
          </a>
          <a :href="isEn ? course.firstLessonEn : course.firstLessonRo" class="ch-link qa-play-hide">
            {{ isEn ? 'I already have access · Sign in →' : 'Am deja acces · Autentificare →' }}
          </a>
          <!-- Google Play build (html.qa-play): no purchase link, only sign-in for people who already have access -->
          <a :href="isEn ? course.firstLessonEn : course.firstLessonRo" class="ch-btn ch-btn-primary qa-play-only" data-testid="course-play-signin">
            {{ isEn ? 'I already have PRO access · Sign in' : 'Am deja acces PRO · Autentificare' }}
          </a>
          <span class="ch-soon qa-play-only" data-testid="course-play-note">
            {{ isEn ? 'Sessions open for accounts with PRO access.' : 'Sesiunile se deschid pentru conturile cu acces PRO.' }}
          </span>
        </template>
        <template v-else>
          <a :href="courseStartHref" class="ch-btn ch-btn-primary" data-testid="course-start">
            {{ hasCourseProgress ? (isEn ? 'Continue the course' : 'Continuă cursul') : (isEn ? 'Start session 1' : 'Începe Sesiunea 1') }}
          </a>
          <a
            v-if="course.slug === 'masterclass-qa-manual'"
            :href="isEn ? '/en/sessions/masterclass-qa-manual/istqb-simulator' : '/ro/sessions/masterclass-qa-manual/istqb-simulator'"
            class="ch-btn ch-btn-ghost"
          >{{ isEn ? 'ISTQB simulator' : 'Simulatorul ISTQB' }}</a>
          <a v-if="hasCertificate" :href="certificationUrl" class="ch-btn ch-btn-ghost">{{ isEn ? 'Certification exam' : 'Examenul de certificare' }}</a>
        </template>
      </div>

      <div v-if="completedCount > 0" class="ch-progress">
        <span>{{ isEn ? 'Your progress' : 'Progresul tău' }}: <b>{{ completedCount }} / {{ course.sessionsCount }}</b> ({{ progressPercent }}%)</span>
        <div class="ch-bar" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100"><i :style="{ width: `${progressPercent}%` }"></i></div>
      </div>

      <p class="ch-note">
        <template v-if="syncState.isAuthenticated">{{ syncLabel }}</template>
        <template v-else>
          {{ course.isPro ? '' : (isEn ? 'Free, no card. ' : 'Gratuit, fără card. ') }}
          <button type="button" class="ch-inline-btn" @click="triggerFreeAccountSync">{{ isEn ? 'With a free account' : 'Cu un cont gratuit' }}</button>
          {{ isEn ? 'your progress is saved on your phone and laptop.' : 'progresul se salvează pe telefon și pe laptop.' }}
        </template>
      </p>

      <div v-if="hasCertificate" class="ch-cert">
        <b>{{ isEn ? 'This course has a certification exam.' : 'Cursul are examen de certificare.' }}</b>
        <span>
          {{ isEn ? 'Pass it to get a verifiable certificate you can add to LinkedIn.' : 'După examen primești un certificat verificabil, pe care îl adaugi pe LinkedIn.' }}
          <a :href="certificationUrl">{{ isEn ? 'See the exam →' : 'Vezi examenul →' }}</a>
        </span>
      </div>

      <div class="ch-by">
        <picture>
          <source type="image/webp" srcset="/images/instructor/george-datcu-avatar-400.webp" />
          <img src="/images/instructor/george-datcu-avatar-400.jpg" width="44" height="44" alt="" loading="lazy" decoding="async" />
        </picture>
        <div>
          <b>{{ isEn ? 'Course by George Datcu' : 'Curs creat de George Datcu' }}</b>
          <span>{{ isEn ? 'QA Automation Engineer · ~200 technical interviews · ISTQB Foundation' : 'QA Automation Engineer · ~200 interviuri tehnice · ISTQB Foundation' }}</span>
        </div>
      </div>

      <p class="ch-content-label">{{ isEn ? 'What you learn, session by session' : 'Ce înveți, sesiune cu sesiune' }}</p>
    </header>

    <!-- MODE B (P1-6): lesson bar, quiet: back to the course, reading time, progress, mark complete -->
    <div v-else class="lesson-context-bar" data-testid="lesson-bar">
      <div class="lesson-bar-top">
        <a :href="isEn ? course.syllabusEn : course.syllabusRo" class="lesson-back-link">← {{ courseTitle }}</a>
        <span class="lesson-meta" data-testid="lesson-meta">{{ readingInfo || '\u00a0' }}</span>
      </div>
      <div class="lesson-bar-row">
        <div class="lesson-progress">
          <div class="lesson-track" role="progressbar" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100" :aria-label="isEn ? 'Course progress' : 'Progresul în curs'"><i :style="{ width: `${progressPercent}%` }"></i></div>
          <span class="lesson-progress-pill">
            {{ completedCount }} {{ isEn ? 'of' : 'din' }} {{ course.sessionsCount }} {{ isEn ? 'lessons done' : 'lecții finalizate' }}
          </span>
        </div>
        <div class="lesson-bar-actions">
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
          >{{ isEn ? 'Save progress (free)' : 'Salvează progresul (gratuit)' }}</button>
          <button
            type="button"
            class="lesson-complete-btn"
            :class="{ 'is-done': isCurrentLessonDone }"
            :aria-pressed="isCurrentLessonDone ? 'true' : 'false'"
            @click="toggleLessonDone"
          >
            <span class="btn-icon" aria-hidden="true">{{ isCurrentLessonDone ? '✓' : '○' }}</span>
            <span>
              {{ isCurrentLessonDone
                ? (isEn ? 'Completed' : 'Finalizată')
                : (isEn ? 'Mark complete' : 'Marchează finalizată')
              }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter, useData } from 'vitepress'
import { findCourseByRoute } from '../coursesCatalog.mjs'
import { getSyncState, scheduleCloudSync } from '../cloudProgressSync.mjs'
import { trackEvent } from '../analytics.mjs'
import { rememberLastLesson, readLastLesson, courseStartTarget, sidebarLessonKeys } from '../learnerProgress.mjs'

const STORAGE_KEY = 'qualiadept_completed_lessons_v1'
const route = useRoute()
// P1-8: page data carries the reading time counted at build time (qaReading); tests mock useData without it
const vpData = useData()
const router = useRouter()

const completedMap = ref({})
// L-21: the last lesson opened (this browser only) and whether the page has mounted
const lastLesson = ref(null)
const isMounted = ref(false)
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })

const isEn = computed(() => (route.path || '').startsWith('/en/'))
const course = computed(() => findCourseByRoute(route.path))
const isSimulatorPage = computed(() => (route.path || '').toLowerCase().includes('/istqb-simulator'))
// P1-7: the certification exam is not a lesson (no reading time, no lesson progress, no "mark complete")
const isCertificationPage = computed(() => /\/certification(\.html)?\/?$/.test((route.path || '').toLowerCase()))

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

// L-21 (1 Jan 2027): the syllabus button continues THIS course from the saved progress. The built page
// (and the first client render) keep lesson 1; after mount the link follows completedMap + lastLesson.
const courseLessons = computed(() => sidebarLessonKeys(vpData?.theme?.value?.sidebar, course.value, isEn.value))
const startTarget = computed(() => {
  if (!isMounted.value || !course.value) return null
  return courseStartTarget({
    course: course.value,
    completed: completedMap.value,
    lastKey: lastLesson.value,
    isEn: isEn.value,
    lessons: courseLessons.value
  })
})
const hasCourseProgress = computed(() => Boolean(startTarget.value))
const courseStartHref = computed(() => startTarget.value?.href || (isEn.value ? course.value?.firstLessonEn : course.value?.firstLessonRo))


// P1-5: course page header
const CERT_COURSES = ['security-testing-owasp']
const courseTitle = computed(() => (course.value ? (isEn.value ? course.value.titleEn : course.value.titleRo) : ''))
const hasCertificate = computed(() => Boolean(course.value && CERT_COURSES.includes(course.value.slug)))
const certificationUrl = computed(() => `/${isEn.value ? 'en' : 'ro'}/sessions/${course.value?.slug}/certification`)

// P1-5: on course pages the chapters of each session are collapsed, with a button to open them.
// Only adds buttons and classes; the content stays in the page (search, links and tests still see it).
function setupSyllabusCollapse() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('qa-syllabus', isSyllabusPage.value)
  if (!isSyllabusPage.value) return
  const doc = document.querySelector('.vp-doc')
  if (!doc) return
  const en = isEn.value
  let n = 0
  const make = (list, anchor, isChapters) => {
    if (!list || list.dataset.qaCollapse) return
    const count = list.children.length
    if (count < 2) return
    n += 1
    const id = `qa-syl-list-${n}`
    list.id = list.id || id
    list.dataset.qaCollapse = '1'
    list.classList.add('qa-syl-collapsed')
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'qa-syl-toggle'
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-controls', list.id)
    const showText = en ? `Show ${isChapters ? 'chapters' : 'topics'} (${count})` : `Vezi ${isChapters ? 'capitolele' : 'subiectele'} (${count})`
    const hideText = en ? 'Hide' : 'Ascunde'
    btn.textContent = showText
    btn.addEventListener('click', () => {
      const open = list.classList.toggle('qa-syl-collapsed') === false
      btn.setAttribute('aria-expanded', open ? 'true' : 'false')
      btn.textContent = open ? hideText : showText
    })
    anchor.insertAdjacentElement('afterend', btn)
  }
  // A) "### Session" heading followed by its list of chapters
  doc.querySelectorAll('h3').forEach((h) => {
    let el = h.nextElementSibling
    while (el && !/^H[1-3]$/.test(el.tagName)) {
      if (el.tagName === 'UL' || el.tagName === 'OL') {
        const isChapters = /Capitol|Chapter/i.test(el.textContent.slice(0, 40))
        make(el, h, isChapters)
        break
      }
      if (el.tagName === 'BLOCKQUOTE') break
      el = el.nextElementSibling
    }
  })
  // B) module blocks: each session is a list item with its own nested list of topics
  doc.querySelectorAll('blockquote > ul > li').forEach((li) => {
    const sub = [...li.children].find((c) => c.tagName === 'UL' || c.tagName === 'OL')
    if (!sub) return
    const first = [...li.children].find((c) => c !== sub) || li.firstChild
    const anchor = sub.previousElementSibling || first
    if (anchor && anchor.nodeType === 1) make(sub, anchor, false)
  })
}

function scheduleSyllabusSetup() {
  if (typeof window === 'undefined') return
  document.documentElement.classList.toggle('qa-syllabus', isSyllabusPage.value)
  // content can arrive later on slow connections; setup is idempotent
  nextTick(() => [60, 400, 1200, 2500, 5000].forEach((ms) => setTimeout(setupSyllabusCollapse, ms)))
}


// P1-6: lesson pages: reading time + chapter count, html.qa-lesson class, sync with the end-of-lesson box
const isLessonPage = computed(() => Boolean(course.value) && !isSyllabusPage.value && !isSimulatorPage.value && !isCertificationPage.value)

function formatReadingInfo(words, chapters) {
  if (!words || words < 80) return ''
  const minutes = Math.max(1, Math.round(words / 200))
  const en = isEn.value
  const parts = [en ? `≈ ${minutes} min read` : `≈ ${minutes} min de citit`]
  if (chapters > 1) parts.push(en ? `${chapters} chapters` : `${chapters} capitole`)
  return parts.join(' · ')
}

function buildTimeReadingInfo() {
  const stats = vpData?.page?.value?.qaReading
  if (!stats || !isLessonPage.value) return ''
  return formatReadingInfo(stats.words, stats.chapters)
}

// P1-8: rendered on the server when the build counted it, so the lesson bar never changes after load
const readingInfo = ref(buildTimeReadingInfo())

function setupLessonMeta() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('qa-lesson', isLessonPage.value)
  if (!isLessonPage.value) { readingInfo.value = ''; return }
  const fromBuild = buildTimeReadingInfo()
  if (fromBuild) { readingInfo.value = fromBuild; return }
  const doc = document.querySelector('.vp-doc')
  if (!doc) return
  const words = (doc.innerText || '').split(/\s+/).filter(Boolean).length
  if (words < 80) return
  readingInfo.value = formatReadingInfo(words, doc.querySelectorAll('h2').length)
}

function scheduleLessonMeta() {
  if (typeof window === 'undefined') return
  nextTick(() => [60, 600, 2000].forEach((ms) => setTimeout(setupLessonMeta, ms)))
}

function announceLessonProgress() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('qualiadept-lesson-progress', {
    detail: { key: normalizedLessonKey.value, done: isCurrentLessonDone.value }
  }))
}

function loadProgress() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    completedMap.value = raw ? JSON.parse(raw) : {}
  } catch {
    completedMap.value = {}
  }
  lastLesson.value = readLastLesson()
}

function refreshSyncState() {
  syncState.value = getSyncState()
}

// P2-3: the home "Continue learning" button goes back to the last lesson opened (kept in this browser only)
function rememberLesson() {
  if (isLessonPage.value) rememberLastLesson(route.path)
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
  announceLessonProgress()
}

function handleCloudSynced() {
  loadProgress()
  refreshSyncState()
  announceLessonProgress()
}

onMounted(() => {
  isMounted.value = true
  loadProgress()
  refreshSyncState()
  rememberLesson()
  scheduleSyllabusSetup()
  scheduleLessonMeta()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-toggle-lesson-done', toggleLessonDone)
    window.addEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.addEventListener('qualiadept-sync-status', refreshSyncState)
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') document.documentElement.classList.remove('qa-syllabus', 'qa-lesson')
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-toggle-lesson-done', toggleLessonDone)
    window.removeEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.removeEventListener('qualiadept-sync-status', refreshSyncState)
  }
})

watch(() => route.path, () => {
  loadProgress()
  refreshSyncState()
  rememberLesson()
  scheduleSyllabusSetup()
  scheduleLessonMeta()
})
</script>

<style scoped>
.course-lms-header {
  margin-bottom: 28px;
}

/* MODE A (P1-5): course page header, uses the --qa-* design tokens (light + dark) */
.course-head {
  padding: 4px 0 8px;
  font-family: var(--qa-font-body);
  color: var(--qa-ink);
}
.ch-crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: var(--qa-ink-3);
  margin-bottom: 16px;
}
.ch-crumbs a {
  color: var(--qa-ink-2) !important;
  text-decoration: none !important;
}
.ch-crumbs a:hover {
  color: var(--qa-accent) !important;
}
.ch-crumb-current {
  color: var(--qa-ink-3);
}
.ch-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.ch-tag {
  font-size: 12px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--qa-radius-sm, 8px);
  background: var(--qa-bg-soft);
  color: var(--qa-ink-2);
}
.ch-tag-free {
  background: var(--qa-success-tint);
  color: var(--qa-success);
}
.ch-tag-pro {
  background: var(--qa-warning-tint);
  color: var(--qa-warning);
}
.ch-tag-freemium {
  background: rgba(124, 58, 237, 0.12);
  color: #6D28D9;
}
.dark .ch-tag-freemium {
  background: rgba(167, 139, 250, 0.16);
  color: #C4B5FD;
}
.ch-soon {
  align-self: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--qa-ink-3);
}
.course-head h1.ch-title {
  font-family: var(--qa-font-display);
  font-weight: 800;
  font-size: clamp(1.875rem, 3.4vw, 2.625rem);
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--qa-ink);
  margin: 0;
  border: 0;
  padding: 0;
}
.ch-sub {
  font-size: 1.1875rem;
  color: var(--qa-ink-2);
  margin: 8px 0 0 !important;
  line-height: 1.45;
}
.ch-about {
  color: var(--qa-ink-2);
  margin: 14px 0 0 !important;
  max-width: 42em;
  line-height: 1.6;
}
.ch-facts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
  list-style: none;
  margin: 20px 0 22px !important;
  padding: 14px 0 !important;
  border-top: 1px solid var(--qa-line);
  border-bottom: 1px solid var(--qa-line);
  font-size: 14px;
  color: var(--qa-ink-2);
}
.ch-facts li {
  margin: 0 !important;
}
.ch-facts b {
  font-family: var(--qa-font-display);
  font-size: 17px;
  color: var(--qa-ink);
}
.ch-fact-tag {
  font-size: 13px;
  padding: 2px 9px;
  border: 1px solid var(--qa-line-strong);
  border-radius: 8px;
}
.ch-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
}
.ch-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: var(--qa-radius-md, 12px);
  font-weight: 700;
  font-size: 16px;
  text-decoration: none !important;
  border: 1px solid transparent;
  transition: background-color 0.15s;
}
.ch-btn-primary {
  background: var(--qa-button, var(--qa-accent));
  color: var(--qa-on-accent, #fff) !important;
}
.ch-btn-primary:hover {
  background: var(--qa-accent-hover);
}
.ch-btn-ghost {
  background: var(--qa-surface);
  color: var(--qa-ink) !important;
  border-color: var(--qa-line-strong);
}
.ch-btn-ghost:hover {
  background: var(--qa-bg-soft);
}
.ch-link {
  font-weight: 700;
  color: var(--qa-accent) !important;
  text-decoration: none !important;
}
.ch-link:hover {
  text-decoration: underline !important;
}
.ch-btn:focus-visible,
.ch-link:focus-visible,
.ch-inline-btn:focus-visible {
  outline: 3px solid var(--qa-accent);
  outline-offset: 2px;
}
.ch-progress {
  margin-top: 18px;
  font-size: 14px;
  color: var(--qa-ink-2);
  max-width: 420px;
}
.ch-bar {
  height: 6px;
  border-radius: 9px;
  background: var(--qa-bg-soft);
  margin-top: 6px;
  overflow: hidden;
}
.ch-bar i {
  display: block;
  height: 100%;
  background: var(--qa-accent);
}
.ch-note {
  margin: 14px 0 0 !important;
  font-size: 14px;
  color: var(--qa-ink-3);
}
.ch-inline-btn {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-weight: 600;
  color: var(--qa-accent);
  cursor: pointer;
}
.ch-inline-btn:hover {
  text-decoration: underline;
}
.ch-cert {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--qa-success-tint);
  font-size: 14px;
  color: var(--qa-ink-2);
}
.ch-cert b {
  display: block;
  color: var(--qa-success);
}
.ch-cert a {
  color: var(--qa-accent) !important;
  font-weight: 700;
  text-decoration: none !important;
}
.ch-by {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
  padding: 12px 16px;
  border: 1px solid var(--qa-line);
  border-radius: 14px;
  max-width: 540px;
}
.ch-by img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}
.ch-by b {
  display: block;
  font-size: 15px;
  color: var(--qa-ink);
}
.ch-by span {
  font-size: 13px;
  color: var(--qa-ink-2);
}
.ch-content-label {
  margin: 40px 0 0 !important;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--qa-accent);
}
@media (max-width: 640px) {
  .ch-cta .ch-btn {
    width: 100%;
  }
}

/* MODE B (P1-6): quiet lesson bar, --qa-* tokens */
.lesson-context-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 0 18px;
  border-bottom: 1px solid var(--qa-line);
  font-family: var(--qa-font-body);
}
.lesson-bar-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px 16px;
  font-size: 14px;
}
.lesson-back-link {
  font-weight: 600;
  color: var(--qa-ink-2) !important;
  text-decoration: none !important;
}
.lesson-back-link:hover {
  color: var(--qa-accent) !important;
}
.lesson-meta {
  font-size: 13px;
  color: var(--qa-ink-3);
}
.lesson-bar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
}
.lesson-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0; /* P2-4: may get narrower than the 140 px bar + text, so the bar shrinks */
}
.lesson-track {
  width: 140px;
  min-width: 48px;
  height: 5px;
  border-radius: 9px;
  background: var(--qa-bg-soft);
  overflow: hidden;
}
.lesson-track i {
  display: block;
  height: 100%;
  background: var(--qa-accent);
}
.lesson-progress-pill {
  font-size: 13px;
  color: var(--qa-ink-3);
  white-space: nowrap; /* P2-4: "2 din 16 lecții finalizate" stays on one line at 320 px */
}
.lesson-bar-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.lesson-sync-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  background: var(--qa-success-tint);
  color: var(--qa-success);
}
.lesson-sync-btn {
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  color: var(--qa-accent);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.lesson-sync-btn:hover {
  text-decoration: underline;
}
.sync-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--qa-success);
}
.sync-dot.dot-syncing {
  background: var(--qa-warning);
}
.sync-dot.dot-offline {
  background: var(--qa-ink-3);
}
.lesson-complete-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--qa-line-strong);
  background: var(--qa-surface);
  color: var(--qa-ink);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}
.lesson-complete-btn:hover {
  border-color: var(--qa-success);
  color: var(--qa-success);
}
.lesson-complete-btn.is-done {
  background: var(--qa-success-tint);
  border-color: transparent;
  color: var(--qa-success);
}
.lesson-complete-btn:focus-visible,
.lesson-sync-btn:focus-visible,
.lesson-back-link:focus-visible {
  outline: 3px solid var(--qa-accent);
  outline-offset: 2px;
}
.btn-icon {
  font-weight: 800;
}
</style>
