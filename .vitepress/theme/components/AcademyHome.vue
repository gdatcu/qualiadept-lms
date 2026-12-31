<script setup>
// P1-4 (19 Dec 2026): home page in direction "A · Instructorul".
// One main action, the instructor up front, paths, all the courses, the certificate, the ISTQB simulator.
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vitepress'
import { COURSES_CATALOG } from '../coursesCatalog.mjs'
import { getSyncState } from '../cloudProgressSync.mjs'
import { readCompletedLessons, readLastLesson, courseLessonCount, courseProgressText, pickContinueTarget } from '../learnerProgress.mjs'
import { BUY_ME_A_COFFEE_URL, BUY_ME_A_COFFEE_SHOP_URL } from '../supportConfig.mjs'

const props = defineProps({
  lang: { type: String, default: 'ro' }
})

const router = useRouter()
const isEn = computed(() => props.lang === 'en')
const L = computed(() => (isEn.value ? 'en' : 'ro'))
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })
const isNativeApp = ref(false)
const apkUrl = ref('/downloads/app/qualiadept-lms-latest.apk')

// P2-3: lesson progress kept in this browser (and synced to the account): continue button + card progress.
// Read after mount only, so the page built on the server stays the same for everyone.
const completed = ref({})
const lastLesson = ref(null)

function refreshProgress() {
  completed.value = readCompletedLessons()
  lastLesson.value = readLastLesson()
}

function refreshSyncState() {
  syncState.value = getSyncState()
  refreshProgress()
}

const continueTarget = computed(() =>
  syncState.value.isAuthenticated
    ? pickContinueTarget({ completed: completed.value, lastKey: lastLesson.value, isEn: isEn.value })
    : null
)

function go(target) {
  if (router?.go) router.go(target)
  else if (typeof window !== 'undefined') window.location.href = target
}

// Sign-up buttons keep their report names: home_hero_cta (hero) and home_account_section (certificate block)
function triggerStartFree() {
  go(`/${L.value}/auth?mode=register&src=home_hero_cta`)
}

function triggerFreeAccount() {
  go(`/${L.value}/auth?mode=register&src=home_account_section`)
}

onMounted(async () => {
  refreshSyncState()
  if (typeof window === 'undefined') return
  window.addEventListener('qualiadept-sync-status', refreshSyncState)
  window.addEventListener('qualiadept-cloud-synced', refreshSyncState)
  window.addEventListener('qualiadept-progress-updated', refreshProgress)
  if (window.Capacitor?.isNativePlatform?.()) {
    isNativeApp.value = true
    return
  }
  try {
    const res = await fetch('/downloads/app/apk-info.json', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      if (data?.downloadUrl) apkUrl.value = data.downloadUrl
    }
  } catch {
    // offline or local dev: keep the default APK link
  }
})

onUnmounted(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('qualiadept-sync-status', refreshSyncState)
  window.removeEventListener('qualiadept-cloud-synced', refreshSyncState)
  window.removeEventListener('qualiadept-progress-updated', refreshProgress)
})

const IMG = '/images/instructor/'

// Courses: order and one-line descriptions for the home page; titles, links and sessions come from the catalog
const COURSE_ORDER = [
  'masterclass-qa-manual',
  'it-made-easy',
  'security-testing-owasp',
  'agentic-product-engineering',
  'python-for-testing',
  'java-kotlin-for-testing',
  'linux-for-testing',
  'embedded-hil',
  'seminar-selenium-webdriver-vs-selenide',
  'typescript-playwright',
  'n8n-openai-rag'
]
const CERT_COURSES = ['security-testing-owasp']
const SHORT = {
  'masterclass-qa-manual': {
    ro: 'De la zero la ISTQB CTFL v4.0: test design, Jira, Postman, SQL.',
    en: 'From zero to ISTQB CTFL v4.0: test design, Jira, Postman, SQL.'
  },
  'it-made-easy': {
    ro: 'Cum funcționează calculatorul, rețelele, Cloud-ul și AI-ul.',
    en: 'How computers, networks, the Cloud and AI work.'
  },
  'security-testing-owasp': {
    ro: 'Threat modeling, RBAC, security gates în CI/CD.',
    en: 'Threat modeling, RBAC, security gates in CI/CD.'
  },
  'agentic-product-engineering': {
    ro: 'Agenți AI sub control: AGENTS.md, guardrails, EU AI Act.',
    en: 'AI agents under control: AGENTS.md, guardrails, EU AI Act.'
  },
  'python-for-testing': {
    ro: 'pytest, requests și Selene, cu Python care rulează în browser.',
    en: 'pytest, requests and Selene, with Python running in your browser.'
  },
  'java-kotlin-for-testing': {
    ro: 'Java 21 și Kotlin 2.0, comparate pas cu pas.',
    en: 'Java 21 and Kotlin 2.0, compared step by step.'
  },
  'linux-for-testing': {
    ro: 'Terminal, log-uri cu grep și tail, Bash pentru QA.',
    en: 'The terminal, logs with grep and tail, Bash for QA.'
  },
  'embedded-hil': {
    ro: 'Multimetru, ESP32-S3, analizor logic și un banc HIL cu pytest. Beta.',
    en: 'Multimeter, ESP32-S3, logic analyser and a pytest HIL bench (in Romanian). Beta.'
  },
  'seminar-selenium-webdriver-vs-selenide': {
    ro: 'Teste UI stabile, fără sleep-uri.',
    en: 'Stable UI tests, no sleeps.'
  },
  'typescript-playwright': {
    ro: 'Page Object Model, Trace Viewer, rulare în paralel în CI/CD.',
    en: 'Page Object Model, Trace Viewer, parallel runs in CI/CD.'
  },
  'n8n-openai-rag': {
    ro: 'Workflow-uri cu AI, embeddings și baze vectoriale.',
    en: 'AI workflows, embeddings and vector databases.'
  }
}

const courses = computed(() =>
  COURSE_ORDER.map((id) => COURSES_CATALOG.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => {
      const en = isEn.value
      const tag = c.freemium
        ? (en ? c.badgeEn : c.badgeRo)
        : c.isPro
        ? 'PRO'
        : CERT_COURSES.includes(c.id)
          ? (en ? 'Free · Certificate' : 'Gratuit · Certificat')
          : (en ? 'Free' : 'Gratuit')
      const sessions = c.sessionsCount === 1
        ? '1 seminar'
        : `${c.sessionsCount} ${en ? 'sessions' : 'sesiuni'}`
      const done = courseLessonCount(completed.value, c)
      return {
        id: c.id,
        done,
        progressText: done ? courseProgressText(done, c.sessionsCount, en) : '',
        progressPct: done && c.sessionsCount ? Math.round((done / c.sessionsCount) * 100) : 0,
        title: en ? c.titleEn : c.titleRo,
        desc: SHORT[c.id]?.[L.value] || (en ? c.descEn : c.descRo),
        meta: c.sessionsCount === 1 ? sessions : `${sessions} · ${en ? c.levelEn : c.levelRo}`,
        href: en ? c.syllabusEn : c.syllabusRo,
        tag,
        tagClass: c.freemium ? 'tag-freemium' : c.isPro ? 'tag-pro' : CERT_COURSES.includes(c.id) ? 'tag-cert' : ''
      }
    })
)

const COPY = {
  ro: {
    title: 'Știu ce se cere la un interviu de QA. Aici te învăț exact asta.',
    lead: 'Sunt George Datcu. Lucrez de 7 ani în QA automation, am intervievat în jur de 200 de candidați și am predat la peste 250 de cursanți. Pe QualiAdept înveți testare manuală, ISTQB, API, SQL și automatizare, în română și engleză.',
    startFree: 'Începe gratuit',
    continue: 'Continuă să înveți',
    seeCourses: 'Vezi cele {n} cursuri →',
    noteGuest: 'Cont gratuit, fără card. {free} din {n} cursuri sunt complet gratuite.',
    noteUser: 'Ești conectat: progresul tău se salvează automat.',
    noteOffline: 'Ești conectat, dar progresul nu e salvat încă în cont. Reîncercăm automat.',
    capRole: 'QA Automation Engineer · Trainer',
    facts: [['7 ani', 'în QA automation'], ['250+', 'cursanți'], ['~200', 'interviuri tehnice'], ['{n}', 'cursuri, RO și EN']],
    pathsEyebrow: 'De unde pornești',
    pathsTitle: 'Alege un traseu. Fiecare pas are lecții și exerciții.',
    paths: [
      {
        title: 'Ești la început',
        who: 'Nu ai lucrat în IT sau vrei primul job de QA.',
        steps: [
          ['IT-ul pe Înțelesul Tuturor', '8 sesiuni · cum funcționează tehnologia', '/ro/sessions/it-made-easy/syllabus'],
          ['Masterclass QA Manual', '16 sesiuni · test design, Jira, Postman, SQL', '/ro/sessions/masterclass-qa-manual/syllabus'],
          ['Simulatorul ISTQB', 'Exersezi până treci constant de 26/40', '/ro/sessions/masterclass-qa-manual/istqb-simulator']
        ],
        cta: 'Începe cu prima lecție',
        href: '/ro/sessions/it-made-easy/session-1'
      },
      {
        title: 'Vrei să automatizezi',
        who: 'Știi testare manuală și vrei să scrii teste automate.',
        steps: [
          ['Python, Java/Kotlin sau Linux', 'Cod care rulează direct în browser', '/ro/sessions/python-for-testing/syllabus'],
          ['Selenide vs. Selenium WebDriver', 'Teste UI stabile, fără sleep-uri', '/ro/sessions/seminar-selenium-webdriver-vs-selenide/seminar'],
          ['TypeScript & Playwright', '20 sesiuni · PRO · POM și CI/CD', '/ro/sessions/premium/typescript-playwright/syllabus']
        ],
        cta: 'Începe cu Python',
        href: '/ro/sessions/python-for-testing/syllabus'
      }
    ],
    coursesEyebrow: 'Cursuri',
    coursesTitle: 'Cele {n} cursuri',
    coursesLead: 'Lecții scrise, exerciții interactive și laboratoare în browser. Nu instalezi nimic.',
    certEyebrow: 'Certificat',
    certTitle: 'Un certificat pe care oricine îl poate verifica',
    certSteps: [
      ['Îți faci cont gratuit', 'Progresul tău se salvează pe telefon și pe laptop.'],
      ['Termini cursul și dai examenul', 'Examen cronometrat, cu întrebări și exerciții practice.'],
      ['Primești certificatul', 'PDF cu cod unic, pagină publică de verificare și buton „Adaugă pe LinkedIn”.']
    ],
    certCta: 'Creează cont gratuit',
    certCtaUser: 'Vezi examenul de certificare',
    myCerts: 'Certificatele mele →',
    verify: 'Verifică un certificat →',
    certNote: 'Examen disponibil acum:',
    certExam: 'Security Testing (OWASP Top 10)',
    sample: { to: 'Certificat acordat lui', name: 'Numele tău', for: 'pentru cursul', course: 'Security Testing Aplicat pentru QA (OWASP Top 10)', code: 'Cod', check: 'Verificare', disc: 'Certificat de absolvire și evaluare competențe practice emis de QualiAdept. Nu reprezintă o diplomă acreditată universitar.' },
    simEyebrow: 'Simulator ISTQB CTFL v4.0',
    simTitle: 'Exersează ca la examenul real',
    simNums: [['3.880+', 'întrebări, RO și EN'], ['40 / 60 min', 'ca la examen'], ['26 din 40', 'prag de promovare'], ['Gratuit', 'fără cont']],
    simCta: 'Pornește o simulare',
    quiz: {
      kicker: 'Încearcă o întrebare · Analiza valorilor limită',
      q: 'Un câmp acceptă vârste între 18 și 65. Ce valori alegi cu analiza valorilor limită (2 valori)?',
      ok: 'Corect: 17, 18, 65, 66. Testezi fiecare limită și prima valoare din afara ei.',
      bad: 'Nu chiar. Răspunsul corect e 17, 18, 65, 66: fiecare limită și prima valoare din afara ei.',
      lesson: 'Lecția despre valorile limită →',
      lessonHref: '/ro/sessions/masterclass-qa-manual/session-5'
    },
    teachEyebrow: 'Cine te învață',
    teachRole: 'QA Automation Engineer · Trainer · Intervievator tehnic',
    bio: 'Lucrez de 7 ani în QA automation. Am predat la peste 250 de cursanți, în academii IT din România și în programe corporate internaționale prin Luxoft Training. Am făcut aproximativ 200 de interviuri tehnice pentru roluri de QA Automation și software development, cu candidați din mai multe țări, așa că știu ce se cere la interviu. Cursurile QualiAdept pornesc de acolo.',
    chips: ['7 ani în QA automation', '~200 interviuri tehnice'],
    artEyebrow: 'Articole',
    artTitle: 'Din experiența de intervievator',
    arts: [
      ['Interviu tehnic', '10 scenarii reale de interviu QA', 'Bug-uri doar în producție, plăți duble, IDOR, SQL: cum răspunde un senior.', '12 min de citit', '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior'],
      ['ISTQB', 'Cum treci ISTQB CTFL v4.0 din prima', 'Un plan pe 30 de zile: unde sunt cele 40 de puncte și cum lucrezi întrebările K3.', '10 min de citit', '/ro/articles/plan-studiu-istqb-ctfl-30-zile'],
      ['Strategie QA', 'AI-ul nu a micșorat QA-ul. L-a făcut mai mare.', 'De ce codul generat de AI cere mai multă verificare, nu mai puțină.', '8 min de citit', '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare']
    ],
    allArts: 'Toate articolele →',
    appTitle: 'Aplicația QualiAdept pentru Android',
    appText: 'Toate cursurile și simulatorul ISTQB pe telefon, cu progresul sincronizat. Fără reclame.',
    appCta: 'Descarcă APK-ul',
    appGuide: 'Cum o instalezi →',
    supTitle: 'Susține QualiAdept',
    supText: 'Cursurile gratuite rămân gratuite. Dacă te-au ajutat, poți oferi o cafea sau poți lua caietul ISTQB.',
    supCta: 'Oferă o cafea',
    supShop: 'Vezi magazinul →'
  },
  en: {
    title: 'I know what QA interviews ask for. This is where I teach it.',
    lead: "I'm George Datcu. I've worked in QA automation for 7 years, interviewed about 200 candidates and taught more than 250 students. On QualiAdept you learn manual testing, ISTQB, API, SQL and automation, in English and Romanian.",
    startFree: 'Start free',
    continue: 'Continue learning',
    seeCourses: 'See all {n} courses →',
    noteGuest: 'Free account, no card. {free} of the {n} courses are completely free.',
    noteUser: "You're signed in: your progress is saved automatically.",
    noteOffline: "You're signed in, but your progress isn't saved to your account yet. We'll retry automatically.",
    capRole: 'QA Automation Engineer · Trainer',
    facts: [['7 years', 'in QA automation'], ['250+', 'students'], ['~200', 'technical interviews'], ['{n}', 'courses, EN and RO']],
    pathsEyebrow: 'Where to start',
    pathsTitle: 'Pick a path. Every step has lessons and exercises.',
    paths: [
      {
        title: "You're just starting",
        who: "You haven't worked in IT yet, or you want your first QA job.",
        steps: [
          ['IT Made Easy for Everyone', '8 sessions · how technology works', '/en/sessions/it-made-easy/syllabus'],
          ['Masterclass Manual QA', '16 sessions · test design, Jira, Postman, SQL', '/en/sessions/masterclass-qa-manual/syllabus'],
          ['The ISTQB simulator', 'Practise until you pass 26/40 every time', '/en/sessions/masterclass-qa-manual/istqb-simulator']
        ],
        cta: 'Start with the first lesson',
        href: '/en/sessions/it-made-easy/session-1'
      },
      {
        title: 'You want to automate',
        who: 'You know manual testing and want to write automated tests.',
        steps: [
          ['Python, Java/Kotlin or Linux', 'Code that runs right in your browser', '/en/sessions/python-for-testing/syllabus'],
          ['Selenide vs. Selenium WebDriver', 'Stable UI tests, no sleeps', '/en/sessions/seminar-selenium-webdriver-vs-selenide/seminar'],
          ['TypeScript & Playwright', '20 sessions · PRO · POM and CI/CD', '/en/sessions/premium/typescript-playwright/syllabus']
        ],
        cta: 'Start with Python',
        href: '/en/sessions/python-for-testing/syllabus'
      }
    ],
    coursesEyebrow: 'Courses',
    coursesTitle: 'All {n} courses',
    coursesLead: 'Written lessons, interactive exercises and labs in your browser. Nothing to install.',
    certEyebrow: 'Certificate',
    certTitle: 'A certificate anyone can verify',
    certSteps: [
      ['Create a free account', 'Your progress is saved on your phone and laptop.'],
      ['Finish the course and take the exam', 'A timed exam with questions and hands-on tasks.'],
      ['Get your certificate', 'A PDF with a unique code, a public verification page and an "Add to LinkedIn" button.']
    ],
    certCta: 'Create a free account',
    certCtaUser: 'See the certification exam',
    myCerts: 'My certificates →',
    verify: 'Verify a certificate →',
    certNote: 'Exam available now:',
    certExam: 'Security Testing (OWASP Top 10)',
    sample: { to: 'Certificate awarded to', name: 'Your name', for: 'for the course', course: 'Applied Security Testing for QA (OWASP Top 10)', code: 'Code', check: 'Verify at', disc: 'Certificate of Completion and Practical Skill Assessment issued by QualiAdept. Not an accredited university degree.' },
    simEyebrow: 'ISTQB CTFL v4.0 simulator',
    simTitle: 'Practise like the real exam',
    simNums: [['3,880+', 'questions, EN and RO'], ['40 / 60 min', 'like the exam'], ['26 of 40', 'to pass'], ['Free', 'no account needed']],
    simCta: 'Start a mock exam',
    quiz: {
      kicker: 'Try one question · Boundary value analysis',
      q: 'An age field accepts values from 18 to 65. Which values do you pick with 2-value boundary value analysis?',
      ok: 'Correct: 17, 18, 65, 66. You test each boundary and the first value outside it.',
      bad: 'Not quite. The answer is 17, 18, 65, 66: each boundary and the first value outside it.',
      lesson: 'The lesson on boundary values →',
      lessonHref: '/en/sessions/masterclass-qa-manual/session-5'
    },
    teachEyebrow: 'Who teaches you',
    teachRole: 'QA Automation Engineer · Trainer · Technical interviewer',
    bio: "I've worked in QA automation for 7 years. I've taught more than 250 students, at IT academies in Romania and in international corporate programmes through Luxoft Training. I've run about 200 technical interviews for QA automation and software development roles, with candidates from many countries, so I know what interviews ask for. QualiAdept's courses start from there.",
    chips: ['7 years in QA automation', '~200 technical interviews'],
    artEyebrow: 'Articles',
    artTitle: 'From my experience as an interviewer',
    arts: [
      ['Tech interview', '10 real-world QA interview scenarios', 'Prod-only bugs, double payments, IDOR, SQL: how a senior answers.', '12 min read', '/en/articles/10-real-world-qa-interview-scenarios'],
      ['ISTQB', 'How to pass ISTQB CTFL v4.0 on your first try', 'A 30-day plan: where the 40 points are and how to work K3 questions.', '10 min read', '/en/articles/istqb-ctfl-30-day-study-plan'],
      ['QA strategy', "AI didn't shrink QA. It made it bigger.", 'Why AI-generated code needs more checking, not less.', '8 min read', '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger']
    ],
    allArts: 'All articles →',
    appTitle: 'The QualiAdept Android app',
    appText: 'All courses and the ISTQB simulator on your phone, with your progress synced. No ads.',
    appCta: 'Download the APK',
    appGuide: 'How to install it →',
    supTitle: 'Support QualiAdept',
    supText: 'The free courses stay free. If they helped you, you can buy a coffee or get the ISTQB workbook.',
    supCta: 'Buy a coffee',
    supShop: 'See the shop →'
  }
}

// Course counts in the copy ({n}, {free}) come from the catalog, so the hero button,
// the stat strip, the guest note and the section title always agree with the cards.
const COUNTS = computed(() => {
  const list = COURSE_ORDER.map((id) => COURSES_CATALOG.find((c) => c.id === id)).filter(Boolean)
  return { n: list.length, free: list.filter((c) => !c.isPro && !c.freemium).length }
})
function fillCounts(v, k) {
  if (typeof v === 'string') return v.replace(/\{(n|free)\}/g, (_, key) => String(k[key]))
  if (Array.isArray(v)) return v.map((x) => fillCounts(x, k))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([key, x]) => [key, fillCounts(x, k)]))
  return v
}
const t = computed(() => fillCounts(COPY[L.value], COUNTS.value))
// P2-3 follow-up (c), 31 Dec 2026: "saved automatically" only while sync works (idle, syncing, synced);
// when the last save or read failed, say it is not in the account yet (cloudProgressSync retries it)
const heroNote = computed(() => {
  if (!syncState.value.isAuthenticated) return t.value.noteGuest
  return syncState.value.status === 'offline' ? t.value.noteOffline : t.value.noteUser
})

const QUIZ_OPTIONS = ['18, 30, 50, 65', '17, 18, 65, 66', '0, 18, 65, 100', '16, 19, 64, 67']
const QUIZ_CORRECT = 1
const quizPick = ref(null)
function pickAnswer(idx) {
  if (quizPick.value === null) quizPick.value = idx
}
</script>

<template>
  <!-- P1-8: role="main" so the home page has a main landmark (the page layout has no <main>) -->
  <div class="home" role="main" :class="{ 'is-en': isEn }">
    <!-- 1. Hero: George's voice, one main action -->
    <section class="home-hero">
      <div class="hw hero-grid">
        <div class="hero-copy">
          <h1 class="home-title" data-testid="home-hero-title">{{ t.title }}</h1>
          <p class="hero-lead">{{ t.lead }}</p>
          <div class="hero-cta-row">
            <button
              v-if="!syncState.isAuthenticated"
              type="button"
              class="btn btn-primary btn-start-free"
              @click="triggerStartFree"
            >{{ t.startFree }}</button>
            <a
              v-else
              :href="continueTarget ? continueTarget.href : '#catalog'"
              class="btn btn-primary btn-continue"
              data-testid="home-continue"
            >{{ continueTarget ? continueTarget.label : t.continue }}</a>
            <a href="#catalog" class="txt-link">{{ t.seeCourses }}</a>
          </div>
          <p class="hero-note" data-testid="hero-note" :data-sync="syncState.status">{{ heroNote }}</p>
        </div>
        <figure class="hero-photo">
          <picture>
            <source
              type="image/webp"
              :srcset="`${IMG}george-datcu-800.webp 800w, ${IMG}george-datcu-1600.webp 1600w`"
              sizes="(max-width: 760px) 100vw, 560px"
            />
            <img
              :src="`${IMG}george-datcu-800.jpg`"
              :srcset="`${IMG}george-datcu-800.jpg 800w, ${IMG}george-datcu-1600.jpg 1600w`"
              sizes="(max-width: 760px) 100vw, 560px"
              width="800"
              height="533"
              alt="George Datcu"
              fetchpriority="high"
              decoding="async"
            />
          </picture>
          <figcaption class="hero-cap"><b>George Datcu</b><span>{{ t.capRole }}</span></figcaption>
        </figure>
      </div>
      <div class="hw">
        <dl class="facts">
          <div v-for="f in t.facts" :key="f[1]"><dt>{{ f[0] }}</dt><dd>{{ f[1] }}</dd></div>
        </dl>
      </div>
    </section>

    <!-- 2. Paths -->
    <section class="home-sec paths-section">
      <div class="hw">
        <div class="sec-head">
          <p class="eyebrow">{{ t.pathsEyebrow }}</p>
          <h2>{{ t.pathsTitle }}</h2>
        </div>
        <div class="paths">
          <div v-for="p in t.paths" :key="p.title" class="path">
            <h3>{{ p.title }}</h3>
            <p class="path-who">{{ p.who }}</p>
            <ol class="steps">
              <li v-for="s in p.steps" :key="s[0]">
                <a :href="s[2]"><b>{{ s[0] }}</b></a>
                <span>{{ s[1] }}</span>
              </li>
            </ol>
            <a :href="p.href" class="btn btn-ghost">{{ p.cta }}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. All the courses (count comes from the catalog) -->
    <section id="catalog" class="home-sec soft catalog-section">
      <div class="hw">
        <div class="sec-head">
          <p class="eyebrow">{{ t.coursesEyebrow }}</p>
          <h2>{{ t.coursesTitle }}</h2>
          <p>{{ t.coursesLead }}</p>
        </div>
        <div class="course-grid">
          <a v-for="c in courses" :key="c.id" :href="c.href" class="course-card" :data-course="c.id">
            <span class="tag" :class="c.tagClass">{{ c.tag }}</span>
            <h3 class="course-title">{{ c.title }}</h3>
            <p class="course-desc">{{ c.desc }}</p>
            <span class="course-meta">{{ c.meta }}</span>
            <span v-if="c.done" class="course-progress" :data-testid="`course-progress-${c.id}`">
              <span class="course-progress-text">{{ c.progressText }}</span>
              <span class="course-progress-bar" aria-hidden="true"><i :style="{ width: `${c.progressPct}%` }"></i></span>
            </span>
          </a>
        </div>
      </div>
    </section>

    <!-- 4. Certificate -->
    <section id="certificate" class="home-sec cert-section">
      <div class="hw cert-grid">
        <div>
          <p class="eyebrow">{{ t.certEyebrow }}</p>
          <h2>{{ t.certTitle }}</h2>
          <ol class="cert-steps">
            <li v-for="(s, i) in t.certSteps" :key="s[0]">
              <i aria-hidden="true">{{ i + 1 }}</i>
              <div><b>{{ s[0] }}</b><span>{{ s[1] }}</span></div>
            </li>
          </ol>
          <div class="row-links">
            <button
              v-if="!syncState.isAuthenticated"
              type="button"
              class="btn btn-primary btn-free-account"
              @click="triggerFreeAccount"
            >{{ t.certCta }}</button>
            <a v-else :href="`/${L}/sessions/security-testing-owasp/certification`" class="btn btn-primary">{{ t.certCtaUser }}</a>
            <a
              v-if="syncState.isAuthenticated"
              :href="`/${L}/certificates.html`"
              class="txt-link"
              data-testid="home-my-certificates"
            >{{ t.myCerts }}</a>
            <a :href="`/${L}/verify`" class="txt-link">{{ t.verify }}</a>
          </div>
          <p class="cert-note">
            {{ t.certNote }}
            <a :href="`/${L}/sessions/security-testing-owasp/certification`" class="cert-exam-link">{{ t.certExam }}</a>
          </p>
        </div>
        <div class="cert-paper" aria-hidden="true">
          <div class="cp-top">
            <span class="cp-brand"><img class="cp-wm cp-wm-light" src="/logo-wordmark.svg" alt="QualiAdept" width="105" height="20" /><img class="cp-wm cp-wm-dark" src="/logo-wordmark-dark.svg" alt="QualiAdept" width="105" height="20" /></span>
            <span class="cp-valid">✓ VALID</span>
          </div>
          <small>{{ t.sample.to }}</small>
          <div class="cp-name">{{ t.sample.name }}</div>
          <small>{{ t.sample.for }}</small>
          <div class="cp-course">{{ t.sample.course }}</div>
          <div class="cp-row">
            <div>{{ t.sample.code }}: <b>QA-2026-SEC-XXXXXX</b><br />{{ t.sample.check }}: qualiadept.eu/verify</div>
            <div class="cp-qr"></div>
          </div>
          <p class="cp-disc">{{ t.sample.disc }}</p>
        </div>
      </div>
    </section>

    <!-- 5. ISTQB simulator with one question to try -->
    <section id="simulator" class="home-sec soft sim-section">
      <div class="hw sim-grid">
        <div>
          <p class="eyebrow">{{ t.simEyebrow }}</p>
          <h2>{{ t.simTitle }}</h2>
          <dl class="sim-nums">
            <div v-for="n in t.simNums" :key="n[1]"><dt>{{ n[0] }}</dt><dd>{{ n[1] }}</dd></div>
          </dl>
          <a :href="`/${L}/sessions/masterclass-qa-manual/istqb-simulator`" class="btn btn-primary btn-sim">{{ t.simCta }}</a>
        </div>
        <div class="quiz">
          <p class="quiz-kicker">{{ t.quiz.kicker }}</p>
          <p class="quiz-q" id="home-quiz-q">{{ t.quiz.q }}</p>
          <div role="group" aria-labelledby="home-quiz-q">
            <button
              v-for="(o, i) in QUIZ_OPTIONS"
              :key="o"
              type="button"
              class="q-option"
              :class="{
                'is-right': quizPick !== null && i === QUIZ_CORRECT,
                'is-wrong': quizPick === i && i !== QUIZ_CORRECT
              }"
              :aria-pressed="quizPick === i ? 'true' : 'false'"
              :disabled="quizPick !== null && quizPick !== i && i !== QUIZ_CORRECT"
              @click="pickAnswer(i)"
            >{{ o }}</button>
          </div>
          <div aria-live="polite">
            <p v-if="quizPick !== null" class="q-feedback" :class="quizPick === QUIZ_CORRECT ? 'fb-ok' : 'fb-bad'">
              {{ quizPick === QUIZ_CORRECT ? t.quiz.ok : t.quiz.bad }}
              <a :href="t.quiz.lessonHref">{{ t.quiz.lesson }}</a>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Instructor -->
    <section id="instructor" class="home-sec teacher-section">
      <div class="hw teacher">
        <picture>
          <source type="image/webp" :srcset="`${IMG}george-datcu-portrait-800.webp`" />
          <img
            :src="`${IMG}george-datcu-portrait-800.jpg`"
            width="800"
            height="1200"
            alt="George Datcu"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div>
          <p class="eyebrow">{{ t.teachEyebrow }}</p>
          <h2>George Datcu</h2>
          <p class="teacher-role">{{ t.teachRole }}</p>
          <p class="teacher-bio">{{ t.bio }}</p>
          <ul class="chips">
            <li class="chip chip-ok">ISTQB Foundation</li>
            <li class="chip chip-ok">SAFe 6.0 Agilist</li>
            <li v-for="c in t.chips" :key="c" class="chip">{{ c }}</li>
          </ul>
          <p class="teacher-tools">Playwright, Cypress, Selenium · RestAssured, Postman · k6, JMeter · Java, Python, TypeScript · Jenkins, GitHub Actions, Docker</p>
        </div>
      </div>
    </section>

    <!-- 7. Articles -->
    <section class="home-sec soft articles-section">
      <div class="hw">
        <div class="sec-head">
          <p class="eyebrow">{{ t.artEyebrow }}</p>
          <h2>{{ t.artTitle }}</h2>
        </div>
        <div class="art-grid">
          <a v-for="a in t.arts" :key="a[4]" :href="a[4]" class="art-card">
            <span class="art-kicker">{{ a[0] }}</span>
            <h3>{{ a[1] }}</h3>
            <p>{{ a[2] }}</p>
            <span class="art-time">{{ a[3] }}</span>
          </a>
        </div>
        <p class="more"><a :href="`/${L}/articles/`" class="txt-link">{{ t.allArts }}</a></p>
      </div>
    </section>

    <!-- 8. Android app + support -->
    <section id="android-app" class="home-sec duo-section qa-play-hide">
      <div class="hw duo" :class="{ single: isNativeApp }">
        <div v-if="!isNativeApp" class="box" data-testid="android-apk-card">
          <h3>{{ t.appTitle }}</h3>
          <p>{{ t.appText }}</p>
          <div class="row-links">
            <a
              :href="apkUrl"
              download="qualiadept-lms-latest.apk"
              class="btn btn-ghost"
              data-testid="android-apk-download-btn"
            >{{ t.appCta }}</a>
            <a :href="`/${L}/android-app`" class="txt-link">{{ t.appGuide }}</a>
          </div>
        </div>
        <div class="box support-box">
          <h3>{{ t.supTitle }}</h3>
          <p>{{ t.supText }}</p>
          <div class="row-links">
            <a :href="BUY_ME_A_COFFEE_URL" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">{{ t.supCta }}</a>
            <a :href="BUY_ME_A_COFFEE_SHOP_URL" target="_blank" rel="noopener noreferrer" class="txt-link">{{ t.supShop }}</a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* P1-4 home page. Colours, type and radii come from the P1-2 tokens (--qa-*), so dark mode follows automatically. */
.home {
  width: 100%;
  background: var(--qa-bg);
  color: var(--qa-ink);
  font-family: var(--qa-font-body);
  font-size: 1.0625rem;
  line-height: 1.6;
}
.hw {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 40px);
}
.home h1,
.home h2,
.home h3 {
  font-family: var(--qa-font-display);
  color: var(--qa-ink);
  letter-spacing: -0.025em;
  margin: 0;
  border: 0;
  padding: 0;
}
.home h2 {
  font-weight: 800;
  font-size: clamp(1.625rem, 2.6vw, 2.125rem);
  line-height: 1.15;
}
.home h3 {
  font-weight: 700;
  font-size: 1.1875rem;
  line-height: 1.3;
}
.home a {
  color: inherit;
  text-decoration: none;
}
.home p {
  margin: 0;
}

/* Buttons and links */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
  border-radius: var(--qa-radius-md, 12px);
  font-family: var(--qa-font-body);
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.2;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 0.15s, border-color 0.15s;
}
.home a.btn-primary,
.btn-primary {
  background: var(--qa-button, var(--qa-accent));
  color: var(--qa-on-accent, #fff);
}
.btn-primary:hover {
  background: var(--qa-accent-hover);
}
.dark .btn-primary:hover {
  background: #2A63CC;
}
.home a.btn-ghost,
.btn-ghost {
  background: var(--qa-surface);
  color: var(--qa-ink);
  border-color: var(--qa-line-strong);
}
.btn-ghost:hover {
  background: var(--qa-bg-soft);
}
.btn:focus-visible,
.txt-link:focus-visible,
.course-card:focus-visible,
.art-card:focus-visible,
.q-option:focus-visible {
  outline: 3px solid var(--qa-accent);
  outline-offset: 2px;
}
.home a.txt-link,
.txt-link {
  font-weight: 700;
  color: var(--qa-accent);
}
.txt-link:hover {
  text-decoration: underline;
}
.eyebrow {
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--qa-accent);
  margin-bottom: 10px !important;
}

/* 1. Hero */
.home-hero {
  padding: clamp(36px, 6vw, 80px) 0 8px;
}
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: clamp(28px, 4vw, 64px);
  align-items: center;
}
.home h1.home-title {
  font-weight: 800;
  font-size: clamp(2.125rem, 4.2vw, 3.375rem);
  line-height: 1.08;
  letter-spacing: -0.03em;
}
.hero-lead {
  font-size: clamp(1.0625rem, 1.4vw, 1.1875rem);
  color: var(--qa-ink-2);
  margin: 22px 0 30px !important;
  max-width: 33em;
}
.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
}
.hero-note {
  font-size: 0.875rem;
  color: var(--qa-ink-3);
  margin-top: 16px !important;
}
.hero-photo {
  position: relative;
  margin: 0;
  border-radius: var(--qa-radius-xl, 20px);
  overflow: hidden;
  background: var(--qa-bg-soft);
  aspect-ratio: 3 / 2;
}
.hero-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 30% 30%;
  display: block;
}
.hero-cap {
  position: absolute;
  left: 16px;
  bottom: 16px;
  background: var(--qa-surface);
  border-radius: 12px;
  padding: 10px 14px;
  box-shadow: var(--qa-shadow-float);
}
.hero-cap b {
  display: block;
  font-size: 0.9375rem;
}
.hero-cap span {
  font-size: 0.8125rem;
  color: var(--qa-ink-2);
}
.facts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin: clamp(28px, 4vw, 44px) 0 0;
  padding: 22px 0 8px;
  border-top: 1px solid var(--qa-line);
}
.facts dt {
  font-family: var(--qa-font-display);
  font-weight: 800;
  font-size: 1.75rem;
  line-height: 1.1;
  color: var(--qa-ink);
}
.facts dd {
  margin: 0;
  font-size: 0.875rem;
  color: var(--qa-ink-2);
}

/* Sections */
.home-sec {
  padding: clamp(56px, 7vw, 96px) 0;
}
.home-sec.soft {
  background: var(--qa-bg-soft);
}
.sec-head {
  max-width: 640px;
  margin-bottom: 36px;
}
.sec-head p:not(.eyebrow) {
  color: var(--qa-ink-2);
  margin-top: 12px;
}

/* 2. Paths */
.paths {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.path {
  background: var(--qa-surface);
  border: 1px solid var(--qa-line);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 28px;
}
.home .path h3 {
  font-size: 1.375rem;
}
.path-who {
  color: var(--qa-ink-2);
  font-size: 0.9375rem;
  margin: 6px 0 20px !important;
}
.steps {
  list-style: none;
  margin: 0 0 22px;
  padding: 0;
  counter-reset: s;
}
.steps li {
  position: relative;
  padding: 0 0 16px 44px;
  counter-increment: s;
}
.steps li::before {
  content: counter(s);
  position: absolute;
  left: 0;
  top: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--qa-accent-tint);
  color: var(--qa-accent);
  font-weight: 800;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.steps li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 13.5px;
  top: 30px;
  bottom: 2px;
  width: 1px;
  background: var(--qa-line-strong);
}
.steps b {
  display: block;
  font-size: 1rem;
}
.steps a:hover b {
  color: var(--qa-accent);
}
.steps span {
  font-size: 0.875rem;
  color: var(--qa-ink-2);
}

/* 3. Courses */
.course-grid,
.art-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.course-card {
  display: flex;
  flex-direction: column;
  background: var(--qa-surface);
  border: 1px solid var(--qa-line);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 22px;
  transition: border-color 0.15s, transform 0.15s;
}
.course-card:hover {
  border-color: var(--qa-accent);
  transform: translateY(-2px);
}
.course-desc {
  color: var(--qa-ink-2);
  font-size: 0.9375rem;
  margin: 8px 0 16px !important;
  flex: 1;
}
.course-meta {
  font-size: 0.8125rem;
  color: var(--qa-ink-3);
}
/* P2-3: progress on started courses (lessons kept in this browser / synced to the account) */
.course-progress {
  display: block;
  margin-top: 10px;
}
.course-progress-text {
  display: block;
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--qa-accent);
}
.course-progress-bar {
  display: block;
  height: 6px;
  margin-top: 5px;
  border-radius: 999px;
  background: var(--qa-accent-tint);
  overflow: hidden;
}
.course-progress-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--qa-accent);
}
.tag {
  align-self: flex-start;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--qa-radius-sm, 8px);
  background: var(--qa-bg-soft);
  color: var(--qa-ink-2);
  margin-bottom: 12px;
}
.tag-cert {
  background: var(--qa-success-tint);
  color: var(--qa-success);
}
.tag-pro {
  background: var(--qa-warning-tint);
  color: var(--qa-warning);
}
.tag-freemium {
  background: rgba(124, 58, 237, 0.12);
  color: #6D28D9;
}
.dark .tag-freemium {
  background: rgba(167, 139, 250, 0.16);
  color: #C4B5FD;
}

/* 4. Certificate */
.cert-grid,
.sim-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(28px, 4vw, 64px);
  align-items: center;
}
.cert-steps {
  list-style: none;
  padding: 0;
  margin: 26px 0 28px;
  display: grid;
  gap: 14px;
}
.cert-steps li {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.cert-steps i {
  flex: 0 0 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--qa-accent-tint);
  color: var(--qa-accent);
  font-style: normal;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cert-steps b {
  display: block;
}
.cert-steps span {
  font-size: 0.9375rem;
  color: var(--qa-ink-2);
}
.row-links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
}
.cert-note {
  font-size: 0.875rem;
  color: var(--qa-ink-3);
  margin-top: 16px !important;
}
.home a.cert-exam-link {
  color: var(--qa-accent);
  font-weight: 700;
}
.cert-paper {
  background: var(--qa-surface);
  border: 1px solid var(--qa-line-strong);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 30px 32px;
  box-shadow: var(--qa-shadow-float);
}
.cp-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--qa-line);
  padding-bottom: 14px;
  margin-bottom: 18px;
}
.cp-brand {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--qa-font-display);
  font-weight: 800;
}
.cp-wm {
  height: 20px;
  width: auto;
  display: block;
}
.cp-wm-dark,
.dark .cp-wm-light {
  display: none;
}
.dark .cp-wm-dark {
  display: block;
}
.cp-valid {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--qa-success);
  background: var(--qa-success-tint);
  padding: 4px 10px;
  border-radius: 8px;
}
.cert-paper small {
  display: block;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--qa-ink-3);
}
.cp-name {
  font-family: var(--qa-font-display);
  font-size: 1.875rem;
  font-weight: 800;
  margin: 4px 0 12px;
}
.cp-course {
  font-weight: 700;
  margin: 2px 0 16px;
}
.cp-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-end;
  border-top: 1px solid var(--qa-line);
  padding-top: 14px;
  font-size: 0.8125rem;
  color: var(--qa-ink-2);
}
.cp-qr {
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
  border-radius: 6px;
  background: repeating-conic-gradient(var(--qa-ink) 0 25%, var(--qa-surface) 0 50%) 0 0 / 12px 12px;
  opacity: 0.85;
}
.cp-disc {
  font-size: 0.75rem;
  color: var(--qa-ink-3);
  margin-top: 12px !important;
}

/* 5. Simulator */
.sim-nums {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 24px 0 28px;
}
.sim-nums div {
  background: var(--qa-surface);
  border: 1px solid var(--qa-line);
  border-radius: 12px;
  padding: 14px 16px;
}
.sim-nums dt {
  font-family: var(--qa-font-display);
  font-weight: 800;
  font-size: 1.5rem;
  color: var(--qa-ink);
}
.sim-nums dd {
  margin: 0;
  font-size: 0.875rem;
  color: var(--qa-ink-2);
}
.quiz {
  background: var(--qa-surface);
  border: 1px solid var(--qa-line);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 26px;
}
.quiz-kicker {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--qa-ink-3);
}
.quiz-q {
  font-weight: 600;
  margin: 8px 0 16px !important;
}
.q-option {
  display: block;
  width: 100%;
  min-height: 44px;
  text-align: left;
  font: inherit;
  font-size: 0.9375rem;
  background: var(--qa-surface);
  color: var(--qa-ink);
  border: 1px solid var(--qa-line-strong);
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 8px;
  cursor: pointer;
}
.q-option:hover:not(:disabled) {
  border-color: var(--qa-accent);
}
.q-option:disabled {
  cursor: default;
  opacity: 0.6;
}
.q-option.is-right {
  border-color: var(--qa-success);
  background: var(--qa-success-tint);
}
.q-option.is-wrong {
  border-color: var(--qa-danger);
  background: var(--qa-danger-tint);
}
.q-feedback {
  font-size: 0.9375rem;
  color: var(--qa-ink-2);
  margin-top: 10px !important;
}
.q-feedback a {
  display: inline-block;
  margin-top: 6px;
  color: var(--qa-accent);
  font-weight: 700;
}

/* 6. Instructor */
.teacher {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: clamp(28px, 4vw, 56px);
  align-items: center;
}
.teacher img {
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--qa-radius-xl, 20px);
  display: block;
}
.teacher-role {
  color: var(--qa-ink-2);
  margin: 6px 0 18px !important;
}
.teacher-bio {
  margin-bottom: 20px !important;
  max-width: 38em;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
}
.chip {
  font-size: 0.8125rem;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid var(--qa-line-strong);
  color: var(--qa-ink-2);
}
.chip-ok {
  border-color: transparent;
  background: var(--qa-success-tint);
  color: var(--qa-success);
}
.teacher-tools {
  font-size: 0.875rem;
  color: var(--qa-ink-3);
}

/* 7. Articles */
.art-card {
  display: flex;
  flex-direction: column;
  background: var(--qa-surface);
  border: 1px solid var(--qa-line);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 22px;
}
.art-card:hover {
  border-color: var(--qa-accent);
}
.art-kicker {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--qa-accent);
}
.home .art-card h3 {
  margin: 8px 0;
}
.art-card p {
  color: var(--qa-ink-2);
  font-size: 0.9375rem;
  margin-bottom: 12px !important;
  flex: 1;
}
.art-time {
  font-size: 0.8125rem;
  color: var(--qa-ink-3);
}
.more {
  margin-top: 24px !important;
}

/* 8. App + support */
.duo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.duo.single {
  grid-template-columns: 1fr;
}
.box {
  border: 1px solid var(--qa-line);
  border-radius: var(--qa-radius-lg, 16px);
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--qa-surface);
}
.box p {
  color: var(--qa-ink-2);
  font-size: 0.9375rem;
  flex: 1;
}
.box .row-links {
  margin-top: 6px;
}

@media (max-width: 900px) {
  .course-grid,
  .art-grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 760px) {
  .hero-grid,
  .paths,
  .cert-grid,
  .sim-grid,
  .teacher,
  .duo {
    grid-template-columns: 1fr;
  }
  .hero-photo {
    aspect-ratio: 16 / 10;
  }
  .facts {
    grid-template-columns: 1fr 1fr;
  }
  .course-grid,
  .art-grid {
    grid-template-columns: 1fr;
  }
  .course-card {
    padding: 16px 18px;
  }
  .course-desc {
    display: none;
  }
  .home .course-card .course-title {
    margin-bottom: 6px;
  }
  .tag {
    margin-bottom: 8px;
  }
  .teacher img {
    max-width: 280px;
  }
  .cert-paper {
    padding: 22px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .course-card,
  .btn {
    transition: none;
  }
  .course-card:hover {
    transform: none;
  }
}
</style>
