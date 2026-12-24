<script setup>
// Faza 1 — the paid part of a premium lesson, loaded from the server after login + entitlement check.
// The markdown page keeps only the public header (title, buttons, video); see premiumContent.mjs.
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute } from 'vitepress'
import { fetchPremiumLesson, fetchPremiumFileUrl, waitForAuthToken, premiumPdfFromHref } from '../premiumContent.mjs'
import { showToast } from '../utils.mjs'
import { COURSES_CATALOG } from '../coursesCatalog.mjs'

const props = defineProps({
  course: { type: String, required: true },
  lesson: { type: String, required: true }
})

const TEXT = {
  ro: {
    loading: 'Se încarcă lecția…',
    loginTitle: 'Lecție PRO — autentifică-te ca s-o deschizi',
    loginBody: 'Conținutul complet se încarcă după autentificare, pentru cursanții care au cumpărat cursul.',
    login: 'Autentificare',
    register: 'Cont gratuit',
    lockedTitle: 'Lecția face parte din cursul PRO',
    lockedBody: 'Contul tău nu are încă acces la acest curs. După cumpărare, accesul se activează automat pe adresa de e-mail folosită la plată.',
    syllabus: 'Vezi programa și cumpără cursul',
    // Google Play build (html.qa-play): no wording about buying (Play sprint item 3)
    playLoginBody: 'Conținutul complet se încarcă după autentificare, pentru cursanții cu acces PRO.',
    playLockedBody: 'Contul tău nu are acces la acest curs PRO. Dacă ai deja acces, verifică să fii autentificat cu aceeași adresă de e-mail.',
    playSyllabus: 'Vezi programa cursului',
    missingTitle: 'Lecția nu este încă disponibilă',
    missingBody: 'Conținutul este în pregătire. Revino în curând.',
    errorTitle: 'Lecția nu s-a putut încărca',
    errorBody: 'Verifică conexiunea la internet și încearcă din nou.',
    retry: 'Încearcă din nou',
    toc: 'Cuprinsul lecției',
    pdfLogin: 'Autentifică-te ca să deschizi suportul de curs.',
    pdfLocked: 'Suportul de curs este disponibil doar pentru cursanții PRO.',
    pdfError: 'Suportul de curs nu s-a putut deschide. Încearcă din nou.'
  },
  en: {
    loading: 'Loading the lesson…',
    loginTitle: 'PRO lesson — sign in to open it',
    loginBody: 'The full lesson loads after you sign in, for students who bought the course.',
    login: 'Sign in',
    register: 'Free account',
    lockedTitle: 'This lesson is part of the PRO course',
    lockedBody: 'Your account does not have access to this course yet. After purchase, access is activated automatically for the e-mail address used to pay.',
    syllabus: 'See the syllabus and buy the course',
    playLoginBody: 'The full lesson loads after you sign in, for students with PRO access.',
    playLockedBody: 'Your account does not have access to this PRO course. If you already have access, check that you are signed in with the same e-mail address.',
    playSyllabus: 'See the course syllabus',
    missingTitle: 'This lesson is not available yet',
    missingBody: 'The content is being prepared. Please check back soon.',
    errorTitle: 'The lesson could not be loaded',
    errorBody: 'Check your internet connection and try again.',
    retry: 'Try again',
    toc: 'Lesson contents',
    pdfLogin: 'Sign in to open the course handout.',
    pdfLocked: 'The course handout is available to PRO students only.',
    pdfError: 'The course handout could not be opened. Please try again.'
  }
}

const route = useRoute()
const lang = computed(() => (String(route.path || '').startsWith('/en/') ? 'en' : 'ro'))
const t = computed(() => TEXT[lang.value])
const state = ref('loading') // loading | ready | login | locked | missing | error
const html = ref('')
const toc = ref([])
const bodyEl = ref(null)
const loginHref = computed(() => `/${lang.value}/auth.html`)
const registerHref = computed(() => `/${lang.value}/auth.html?mode=register&src=premium_lesson`)
// Faza 2: the syllabus link comes from the catalog (freemium courses keep their syllabus outside /premium/)
const catalogCourse = COURSES_CATALOG.find((c) => c.slug === props.course)
const syllabusHref = computed(() =>
  (lang.value === 'en' ? catalogCourse?.syllabusEn : catalogCourse?.syllabusRo) || `/${lang.value}/sessions/premium/${props.course}/syllabus`
)
let alive = true

const STATUS_STATE = { 401: 'login', 403: 'locked', 404: 'missing' }

async function load() {
  state.value = 'loading'
  const token = await waitForAuthToken()
  if (!alive) return
  if (!token) {
    state.value = 'login'
    return
  }
  const res = await fetchPremiumLesson({ course: props.course, lesson: props.lesson, lang: lang.value, token })
  if (!alive) return
  if (!res.ok) {
    state.value = STATUS_STATE[res.status] || 'error'
    return
  }
  html.value = res.html
  state.value = 'ready'
  await nextTick()
  enhance()
}

function enhance() {
  const el = bodyEl.value
  if (!el) return
  toc.value = [...el.querySelectorAll('h2[id]')].map((h) => ({
    id: h.id,
    text: (h.textContent || '').replace(/\s*#\s*$/, '').trim()
  }))
  import('medium-zoom')
    .then(({ default: mediumZoom }) => mediumZoom(el.querySelectorAll('img:not(.medium-zoom-image)'), { background: 'var(--vp-c-bg)' }))
    .catch(() => {})
  const hash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : ''
  if (hash) {
    const target = document.getElementById(hash)
    if (target) target.scrollIntoView()
  }
}

async function openPdf(pdf) {
  // Opened synchronously from the click, so popup blockers allow it; filled once the link is signed.
  let win = null
  try {
    win = window.open('', '_blank')
    if (win) win.opener = null
  } catch {
    win = null
  }
  const token = await waitForAuthToken({ timeoutMs: 4000 })
  const res = token ? await fetchPremiumFileUrl({ ...pdf, token }) : { ok: false, status: 401 }
  if (res.ok) {
    if (win && !win.closed) win.location.replace(res.url)
    else window.location.assign(res.url)
    return
  }
  if (win && !win.closed) win.close()
  const msg = res.status === 401 ? t.value.pdfLogin : res.status === 403 ? t.value.pdfLocked : t.value.pdfError
  showToast(msg, 'error', 5000)
}

function onDocumentClick(e) {
  const a = e.target && e.target.closest ? e.target.closest('a[href]') : null
  if (!a) return
  const pdf = premiumPdfFromHref(a.getAttribute('href'))
  if (!pdf) return
  e.preventDefault()
  e.stopPropagation()
  openPdf(pdf)
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick, true)
  load()
})

onBeforeUnmount(() => {
  alive = false
  document.removeEventListener('click', onDocumentClick, true)
})
</script>

<template>
  <div class="qa-premium-lesson" :data-state="state">
    <template v-if="state === 'ready'">
      <nav v-if="toc.length > 1" class="qa-premium-toc" :aria-label="t.toc">
        <details>
          <summary>{{ t.toc }} ({{ toc.length }})</summary>
          <ol>
            <li v-for="item in toc" :key="item.id"><a :href="`#${item.id}`">{{ item.text }}</a></li>
          </ol>
        </details>
      </nav>
      <div ref="bodyEl" class="qa-premium-body" data-testid="premium-lesson-body" v-html="html"></div>
    </template>

    <div v-else-if="state === 'loading'" class="qa-premium-panel" role="status" aria-live="polite" data-testid="premium-lesson-loading">
      <span class="qa-premium-spinner" aria-hidden="true"></span>
      <span>{{ t.loading }}</span>
    </div>

    <section v-else class="qa-premium-panel" :data-testid="`premium-lesson-${state}`" aria-live="polite">
      <template v-if="state === 'login'">
        <p class="qa-premium-title">🔒 {{ t.loginTitle }}</p>
        <p class="qa-play-hide">{{ t.loginBody }}</p>
        <p class="qa-play-only">{{ t.playLoginBody }}</p>
        <div class="qa-premium-actions">
          <a class="qa-premium-btn qa-premium-btn-primary" :href="loginHref">{{ t.login }}</a>
          <a class="qa-premium-btn" :href="registerHref">{{ t.register }}</a>
        </div>
      </template>
      <template v-else-if="state === 'locked'">
        <p class="qa-premium-title">⭐ {{ t.lockedTitle }}</p>
        <p class="qa-play-hide">{{ t.lockedBody }}</p>
        <p class="qa-play-only">{{ t.playLockedBody }}</p>
        <div class="qa-premium-actions">
          <a class="qa-premium-btn qa-premium-btn-primary" :href="syllabusHref"><span class="qa-play-hide">{{ t.syllabus }}</span><span class="qa-play-only">{{ t.playSyllabus }}</span></a>
        </div>
      </template>
      <template v-else-if="state === 'missing'">
        <p class="qa-premium-title">🛠️ {{ t.missingTitle }}</p>
        <p>{{ t.missingBody }}</p>
      </template>
      <template v-else>
        <p class="qa-premium-title">⚠️ {{ t.errorTitle }}</p>
        <p>{{ t.errorBody }}</p>
        <div class="qa-premium-actions">
          <button type="button" class="qa-premium-btn qa-premium-btn-primary" @click="load">{{ t.retry }}</button>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.qa-premium-lesson { margin-top: 1.5rem; }
.qa-premium-panel {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.qa-premium-panel[role='status'] { flex-direction: row; align-items: center; gap: 0.75rem; }
.qa-premium-panel p { margin: 0.25rem 0; }
.qa-premium-title { font-weight: 700; font-size: 1.1rem; color: var(--vp-c-text-1); }
.qa-premium-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.75rem; }
.qa-premium-btn {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 1.1rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: transparent;
  font-weight: 600;
  text-decoration: none !important;
  cursor: pointer;
}
.qa-premium-btn-primary { background: var(--vp-c-brand-1); color: var(--vp-c-white) !important; }
.qa-premium-btn:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.qa-premium-spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--vp-c-divider);
  border-top-color: var(--vp-c-brand-1);
  animation: qa-premium-spin 0.8s linear infinite;
}
@keyframes qa-premium-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .qa-premium-spinner { animation: none; } }
.qa-premium-toc { margin: 0 0 1.5rem; border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 0.75rem 1rem; }
.qa-premium-toc summary { cursor: pointer; font-weight: 600; }
.qa-premium-toc ol { margin: 0.5rem 0 0; }
</style>
