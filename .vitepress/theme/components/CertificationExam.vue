<template>
  <div class="cert-exam-shell">
    <!-- Loading -->
    <div v-if="loading" class="cert-card cert-center">
      <p>{{ isEn ? 'Checking certification eligibility...' : 'Verificăm eligibilitatea pentru examenul de certificare...' }}</p>
    </div>

    <!-- Guest / Not authenticated -->
    <!-- P1-6: guests get a free sign-up first (src=certificate_page), login second -->
    <div v-else-if="!isAuthenticated" class="cert-card cert-center">
      <h3>{{ isEn ? 'Create your free account to earn this certificate' : 'Creează-ți contul gratuit ca să obții certificatul' }}</h3>
      <p class="cert-muted">
        {{ isEn
          ? 'Your QualiAdept certificate is tied to your account: that is how we check your completed lessons, you sign the Honor Code and take the timed exam. Once you pass, you get a PDF in RO and EN, a public verification link and an "Add to LinkedIn" button. The account is free, no credit card.'
          : 'Certificatul QualiAdept se leagă de contul tău: așa îți verificăm lecțiile parcurse, semnezi Acordul de Onestitate și susții examenul cronometrat. După promovare primești PDF în RO și EN, un link public de verificare și butonul „Adaugă pe LinkedIn”. Contul este gratuit, fără card.' }}
      </p>
      <div class="cert-actions-row cert-auth-actions">
        <button type="button" class="cert-btn cert-btn-primary cert-signup-btn" @click="triggerRegister">
          {{ isEn ? 'Create free account →' : 'Creează cont gratuit →' }}
        </button>
        <button type="button" class="cert-btn cert-login-btn" @click="triggerLogin">
          {{ isEn ? 'I already have an account · Log in' : 'Am deja cont · Autentificare' }}
        </button>
      </div>
    </div>

    <!-- Backend error -->
    <div v-else-if="errorMessage && stage === 'overview'" class="cert-card">
      <div class="cert-alert cert-alert-error">{{ errorMessage }}</div>
      <button type="button" class="cert-btn" @click="loadEligibility">
        {{ isEn ? 'Retry' : 'Reîncearcă' }}
      </button>
    </div>

    <!-- Already Certified OR Passed Result -->
    <div v-else-if="activeCertificate" class="cert-card cert-success-card">
      <div class="cert-badge-row">
        <span class="cert-status-pill cert-status-valid">
          ✅ {{ isEn ? 'Verified Certificate Issued' : 'Certificat Verificat Emis' }}
        </span>
        <span class="cert-code-chip">{{ activeCertificate.certificate_code }}</span>
      </div>

      <h3 class="cert-holder-title">{{ activeCertificate.holder_name }}</h3>
      <p class="cert-course-subtitle">
        {{ isEn ? activeCertificate.course_title_en : activeCertificate.course_title_ro }}
      </p>

      <div class="cert-metrics-grid">
        <div class="cert-metric">
          <span class="cert-metric-val">{{ activeCertificate.hours_invested }}h</span>
          <span class="cert-metric-lbl">{{ isEn ? 'Verified Hours' : 'Ore Verificate' }}</span>
        </div>
        <div class="cert-metric">
          <span class="cert-metric-val">{{ activeCertificate.exam_score_pct }}%</span>
          <span class="cert-metric-lbl">{{ isEn ? 'Exam Score' : 'Scor Examen' }}</span>
        </div>
        <div class="cert-metric">
          <span class="cert-metric-val">{{ activeCertificate.lessons_completed }}</span>
          <span class="cert-metric-lbl">{{ isEn ? 'Sessions Completed' : 'Sesiuni Parcurse' }}</span>
        </div>
        <div class="cert-metric" v-if="activeCertificate.practical_total_count > 0">
          <span class="cert-metric-val">{{ activeCertificate.practical_passed_count }}/{{ activeCertificate.practical_total_count }}</span>
          <span class="cert-metric-lbl">{{ isEn ? 'Practical Challenges' : 'Provocări Practice' }}</span>
        </div>
        <div class="cert-metric" v-if="activeCertificate.labs_completed > 0">
          <span class="cert-metric-val">{{ activeCertificate.labs_completed }}</span>
          <span class="cert-metric-lbl">{{ isEn ? 'Course Labs' : 'Lab-uri Curs' }}</span>
        </div>
      </div>

      <div class="cert-skills">
        <span
          v-for="skill in (isEn ? activeCertificate.skills_en : activeCertificate.skills_ro)"
          :key="skill"
          class="cert-skill-tag"
        >{{ skill }}</span>
      </div>

      <div class="cert-actions-row">
        <button type="button" class="cert-btn cert-btn-primary" @click="downloadPdf('ro')">
          {{ isEn ? 'Download PDF (RO)' : 'Descarcă PDF (RO)' }}
        </button>
        <button type="button" class="cert-btn cert-btn-primary" @click="downloadPdf('en')">
          {{ isEn ? 'Download PDF (EN)' : 'Descarcă PDF (EN)' }}
        </button>
        <a
          :href="verifyPageHref"
          target="_blank"
          rel="noopener noreferrer"
          class="cert-btn"
        >{{ isEn ? 'Open Verification Page' : 'Deschide Pagina de Verificare' }}</a>
        <a
          :href="linkedInHref"
          target="_blank"
          rel="noopener noreferrer"
          class="cert-btn cert-btn-linkedin"
        >{{ isEn ? 'Add to LinkedIn' : 'Adaugă pe LinkedIn' }}</a>
      </div>

      <div class="cert-privacy-bar">
        <label class="cert-toggle-label">
          <input
            type="checkbox"
            :checked="activeCertificate.is_public"
            :disabled="togglingVisibility"
            @change="onToggleVisibility($event.target.checked)"
          />
          <span>
            {{ isEn
              ? 'Publicly verifiable via link/ID (GDPR consent — you can switch to private anytime)'
              : 'Verificabil public prin link/ID (consimțământ GDPR — poți comuta pe privat oricând)' }}
          </span>
        </label>
      </div>
    </div>

    <!-- Active Timed Hybrid Exam (Part A: Scenarios + Part B: In-Browser Practical Challenges) -->
    <div v-else-if="stage === 'exam'" class="cert-card">
      <div class="cert-exam-topbar">
        <div class="cert-part-tabs">
          <button
            type="button"
            class="cert-part-tab"
            :class="{ active: examPart === 'mcq' }"
            @click="examPart = 'mcq'"
          >
            {{ isEn ? 'Part A: Scenarios' : 'Partea A: Scenarii' }}
            ({{ answeredMcqCount }}/{{ questions.length }})
          </button>
          <button
            v-if="practicalChallenges.length > 0"
            type="button"
            class="cert-part-tab"
            :class="{ active: examPart === 'practical' }"
            @click="examPart = 'practical'"
          >
            🧪 {{ isEn ? 'Part B: Practical Labs' : 'Partea B: Provocări Practice' }}
            ({{ answeredPracticalCount }}/{{ practicalChallenges.length }})
          </button>
        </div>
        <div class="cert-timer" :class="{ 'cert-timer-warn': remainingSeconds < 180 }">
          ⏱️ {{ formattedRemaining }}
        </div>
      </div>

      <!-- Part A: MCQ Questions -->
      <template v-if="examPart === 'mcq'">
        <div class="cert-q-meta">
          <strong>{{ isEn ? 'Question' : 'Întrebarea' }} {{ currentIndex + 1 }} / {{ questions.length }}</strong>
          <span class="cert-module-chip">{{ currentQuestion.module_tag }}</span>
        </div>

        <h3 class="cert-question-text">{{ currentQuestion.text }}</h3>

        <div class="cert-options-list">
          <label
            v-for="(opt, idx) in currentQuestion.options"
            :key="idx"
            class="cert-option"
            :class="{ selected: answers[currentQuestion.id] === idx }"
          >
            <input
              type="radio"
              :name="'q_' + currentQuestion.id"
              :value="idx"
              v-model="answers[currentQuestion.id]"
            />
            <span>{{ opt }}</span>
          </label>
        </div>

        <div class="cert-nav-row">
          <button
            type="button"
            class="cert-btn"
            :disabled="currentIndex === 0"
            @click="currentIndex--"
          >{{ isEn ? 'Previous' : 'Înapoi' }}</button>

          <div class="cert-dots">
            <button
              v-for="(q, idx) in questions"
              :key="q.id"
              type="button"
              class="cert-dot"
              :class="{
                active: idx === currentIndex,
                answered: answers[q.id] !== undefined
              }"
              @click="currentIndex = idx"
            >{{ idx + 1 }}</button>
          </div>

          <button
            v-if="currentIndex < questions.length - 1"
            type="button"
            class="cert-btn cert-btn-primary"
            @click="currentIndex++"
          >{{ isEn ? 'Next' : 'Următoarea' }}</button>

          <button
            v-else-if="practicalChallenges.length > 0"
            type="button"
            class="cert-btn cert-btn-primary"
            @click="examPart = 'practical'"
          >{{ isEn ? 'Go to Part B (Practical Labs) →' : 'Mergi la Partea B (Provocări Practice) →' }}</button>

          <button
            v-else
            type="button"
            class="cert-btn cert-btn-submit"
            :disabled="submitting"
            @click="handleSubmitExam"
          >{{ submitting ? (isEn ? 'Grading...' : 'Se evaluează...') : (isEn ? 'Submit Exam' : 'Trimite Examenul') }}</button>
        </div>
      </template>

      <!-- Part B: In-Browser Practical Challenges (Server-Validated) -->
      <template v-else>
        <div class="cert-practical-list">
          <div
            v-for="(ch, idx) in practicalChallenges"
            :key="ch.id"
            class="cert-practical-card"
          >
            <div class="cert-q-meta">
              <strong>{{ idx + 1 }}. {{ ch.title }}</strong>
              <span class="cert-module-chip">{{ ch.module_tag }} · {{ ch.challenge_type }}</span>
            </div>
            <p class="cert-practical-prompt">{{ ch.prompt }}</p>
            <pre v-if="ch.context_snippet" class="cert-context-code"><code>{{ ch.context_snippet }}</code></pre>
            <label class="cert-field">
              <span>{{ isEn ? 'Your solution (evaluated server-side on submit):' : 'Soluția ta (evaluată pe server la trimitere):' }}</span>
              <textarea
                v-model="practicalSubmissions[ch.id]"
                rows="4"
                class="cert-code-textarea"
                spellcheck="false"
              ></textarea>
            </label>
          </div>
        </div>

        <div class="cert-nav-row">
          <button type="button" class="cert-btn" @click="examPart = 'mcq'">
            ← {{ isEn ? 'Back to Part A' : 'Înapoi la Partea A' }}
          </button>
          <button
            type="button"
            class="cert-btn cert-btn-submit"
            :disabled="submitting"
            @click="handleSubmitExam"
          >{{ submitting ? (isEn ? 'Grading on server...' : 'Se evaluează pe server...') : (isEn ? 'Submit Full Exam' : 'Trimite Examenul Complet') }}</button>
        </div>
      </template>
    </div>

    <!-- Failed Result Screen -->
    <div v-else-if="stage === 'failed' && submitResult" class="cert-card">
      <h3>{{ isEn ? 'Exam Not Passed Yet' : 'Examenul nu a fost promovat încă' }}</h3>
      <p>
        {{ isEn ? 'Your total score:' : 'Scorul tău total:' }}
        <strong>{{ submitResult.score_pct }}%</strong>
        ({{ isEn ? 'Scenarios:' : 'Scenarii:' }} {{ submitResult.correct_count }} / {{ submitResult.total_count }}
        <template v-if="submitResult.practical_total_count > 0">
          · {{ isEn ? 'Practical:' : 'Practic:' }} {{ submitResult.practical_passed_count }} / {{ submitResult.practical_total_count }}
        </template>
        · {{ isEn ? 'Required:' : 'Prag minim:' }} {{ submitResult.pass_threshold_pct }}%)
      </p>
      <p v-if="submitResult.expired" class="cert-alert cert-alert-error">
        {{ isEn ? 'The server-enforced time limit expired before submission.' : 'Timpul limită impus de server a expirat înainte de trimitere.' }}
      </p>
      <div class="cert-breakdown" v-if="submitResult.topic_breakdown">
        <h4>{{ isEn ? 'Score by Topic' : 'Rezultat pe capitole' }}</h4>
        <div
          v-for="(stats, topic) in submitResult.topic_breakdown"
          :key="topic"
          class="cert-breakdown-row"
        >
          <span>{{ topic }}</span>
          <strong>{{ stats.correct }} / {{ stats.total }}</strong>
        </div>
      </div>
      <p v-if="submitResult.next_retake_at" class="cert-muted">
        {{ isEn ? 'Next attempt available after:' : 'Următoarea încercare disponibilă după:' }}
        <strong>{{ formatDateTime(submitResult.next_retake_at) }}</strong>
      </p>
    </div>

    <!-- Overview + Eligibility + Honor Code -->
    <div v-else-if="eligibility" class="cert-card">
      <div class="cert-badge-row">
        <span class="cert-status-pill">
          🎓 {{ eligibility.course.estimated_hours }}h · {{ eligibility.course.exam_question_count }} {{ isEn ? 'Scenarios' : 'Scenarii' }}
          <template v-if="eligibility.course.practical_challenge_count > 0">
            + {{ eligibility.course.practical_challenge_count }} {{ isEn ? 'Practical Labs' : 'Provocări Practice' }}
          </template>
          · {{ eligibility.course.time_limit_minutes }} min
        </span>
        <span class="cert-status-pill">
          {{ isEn ? 'Pass threshold:' : 'Prag promovare:' }} {{ eligibility.course.pass_threshold_pct }}%
        </span>
      </div>

      <h3>{{ isEn ? eligibility.course.title_en : eligibility.course.title_ro }}</h3>

      <div class="cert-skills">
        <span
          v-for="skill in (isEn ? eligibility.course.skills_en : eligibility.course.skills_ro)"
          :key="skill"
          class="cert-skill-tag"
        >{{ skill }}</span>
      </div>

      <!-- Prerequisites -->
      <div class="cert-prereq-box">
        <h4>{{ isEn ? 'Prerequisites (Proof of Study)' : 'Condiții de Eligibilitate (Dovada Studiului)' }}</h4>
        <ul>
          <li>
            {{ eligibility.progress.meetsLessons ? '✅' : '⏳' }}
            {{ isEn ? 'Sessions completed:' : 'Sesiuni parcurse:' }}
            <strong>{{ eligibility.progress.lessonsCompleted }} / {{ eligibility.progress.totalSessions }} ({{ eligibility.progress.lessonsPct }}%)</strong>
            — {{ isEn ? 'minimum required' : 'minim necesar' }} {{ eligibility.progress.minLessonsPct }}%
          </li>
          <li v-if="eligibility.progress.minLabsCount > 0">
            {{ eligibility.progress.meetsLabs ? '✅' : '⏳' }}
            {{ isEn ? 'Practical labs solved:' : 'Laboratoare practice rezolvate:' }}
            <strong>{{ eligibility.progress.labsCompleted }}</strong>
            — {{ isEn ? 'minimum required' : 'minim necesar' }} {{ eligibility.progress.minLabsCount }}
          </li>
          <li v-if="eligibility.progress.minLabSessions > 0">
            {{ eligibility.progress.meetsLabSessions ? '✅' : '⏳' }}
            {{ isEn ? 'Module coverage (≥1 lab per session):' : 'Acoperire pe module (≥1 lab din fiecare sesiune):' }}
            <strong>{{ eligibility.progress.labSessionsCount || 0 }} / {{ eligibility.progress.minLabSessions }}</strong>
          </li>
        </ul>
      </div>

      <div v-if="eligibility.cooldownUntil" class="cert-alert cert-alert-error">
        {{ isEn ? 'Retake cooldown active until:' : 'Pauză obligatorie între încercări până la:' }}
        <strong>{{ formatDateTime(eligibility.cooldownUntil) }}</strong>
      </div>

      <!-- Honor Code & Name Confirmation -->
      <div v-if="eligibility.eligible" class="cert-honor-box">
        <h4>🛡️ {{ isEn ? 'Student Honor Code & GDPR Consent' : 'Acord de Onestitate & Consimțământ GDPR' }}</h4>

        <label class="cert-field">
          <span>{{ isEn ? 'Full Name on Certificate (locked upon issuance):' : 'Numele complet de pe certificat (blocat la emitere):' }}</span>
          <input
            type="text"
            v-model="fullName"
            maxlength="100"
            :placeholder="isEn ? 'e.g. Elena Popescu' : 'ex. Elena Popescu'"
          />
        </label>

        <label class="cert-checkbox">
          <input type="checkbox" v-model="agreedHonesty" />
          <span>
            {{ isEn
              ? 'I pledge that all completed labs and exam answers represent my own individual work. I will not share or publish exam questions, and I acknowledge that QualiAdept Academy may revoke my certificate if academic dishonesty is detected.'
              : 'Declar pe propria răspundere că laboratoarele și răspunsurile la acest examen reprezintă munca mea individuală. Nu voi distribui întrebările examenului și accept dreptul QualiAdept Academy de a revoca certificatul în caz de fraudă.' }}
          </span>
        </label>

        <label class="cert-checkbox">
          <input type="checkbox" v-model="agreedPublicVerification" />
          <span>
            {{ isEn
              ? 'I consent (GDPR) for my name, course title, verified hours, skills, and certificate ID to be publicly verifiable via link/QR code (reversible anytime).'
              : 'Îmi exprim acordul (GDPR) ca numele meu, cursul, orele verificate, competențele și ID-ul certificatului să fie verificabile public prin link/QR code (reversibil oricând).' }}
          </span>
        </label>

        <div v-if="formError" class="cert-alert cert-alert-error">{{ formError }}</div>

        <button
          type="button"
          class="cert-btn cert-btn-primary"
          :disabled="starting"
          @click="handleStartExam"
        >
          {{ starting ? (isEn ? 'Preparing exam...' : 'Pregătim examenul...') : (isEn ? 'Accept Honor Code & Start Exam' : 'Accept Acordul și Încep Examenul') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import {
  buildLinkedInCertUrl,
  buildVerifyUrl,
  checkCertificationEligibility,
  startCertificationExam,
  submitCertificationExam,
  updateCertificateVisibility,
  validateHonorCodeInput
} from '../certificationClient.mjs'
import { openPrintableCertificate } from '../certificatePdf.mjs'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'
import { trackEvent, withSignupSource } from '../analytics.mjs'

const props = defineProps({
  courseSlug: {
    type: String,
    required: true
  }
})

const route = useRoute()
const router = useRouter()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const loading = ref(true)
const isAuthenticated = ref(false)
const errorMessage = ref('')
const eligibility = ref(null)
const stage = ref('overview') // 'overview' | 'exam' | 'failed'

const fullName = ref('')
const agreedHonesty = ref(false)
const agreedPublicVerification = ref(true)
const formError = ref('')
const starting = ref(false)

const attemptId = ref('')
const examPart = ref('mcq') // 'mcq' | 'practical'
const questions = ref([])
const practicalChallenges = ref([])
const currentIndex = ref(0)
const answers = ref({})
const practicalSubmissions = ref({})
const remainingSeconds = ref(0)
const submitting = ref(false)
const submitResult = ref(null)
const activeCertificate = ref(null)
const togglingVisibility = ref(false)

let timerHandle = null

const currentQuestion = computed(() => questions.value[currentIndex.value] || { id: '', text: '', options: [] })
const answeredMcqCount = computed(() => Object.keys(answers.value).length)
const answeredPracticalCount = computed(() =>
  practicalChallenges.value.filter((c) => {
    const val = (practicalSubmissions.value[c.id] || '').trim()
    return val.length > 0 && val !== (c.starter_input || '').trim()
  }).length
)

const formattedRemaining = computed(() => {
  const s = Math.max(0, remainingSeconds.value)
  const mins = Math.floor(s / 60)
  const secs = s % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
})

const verifyPageHref = computed(() =>
  activeCertificate.value
    ? buildVerifyUrl(activeCertificate.value.certificate_code, isEn.value ? 'en' : 'ro')
    : ''
)

const linkedInHref = computed(() =>
  activeCertificate.value
    ? buildLinkedInCertUrl(activeCertificate.value, isEn.value ? 'en' : 'ro')
    : ''
)

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString(isEn.value ? 'en-US' : 'ro-RO')
  } catch {
    return iso
  }
}

function triggerRegister() {
  // P1-6: the route guard records signup_click and opens Kinde sign-up in this language;
  // after Kinde, P1-3 brings the visitor back to this page
  const target = withSignupSource(isEn.value ? '/en/auth?mode=register' : '/ro/auth?mode=register', 'certificate_page')
  if (router?.go) {
    router.go(target)
  } else if (typeof window !== 'undefined') {
    window.location.href = target
  }
}

function triggerLogin() {
  if (typeof window !== 'undefined' && typeof window.__qualiadeptKindeLogin === 'function') {
    window.__qualiadeptKindeLogin()
  }
}

async function loadEligibility() {
  loading.value = true
  errorMessage.value = ''
  const user = getAuthenticatedUser()
  isAuthenticated.value = Boolean(user)
  if (!user) {
    loading.value = false
    return
  }

  try {
    const res = await checkCertificationEligibility(props.courseSlug)
    eligibility.value = res
    fullName.value = res.user?.name || user.name || ''
    if (res.existingCertificate) {
      activeCertificate.value = res.existingCertificate
    }
  } catch (err) {
    errorMessage.value = isEn.value
      ? `Could not reach the certification service (${err.message}). Make sure Supabase Edge Functions are deployed.`
      : `Nu am putut contacta serviciul de certificare (${err.message}). Verifică dacă funcțiile Supabase Edge sunt publicate.`
  } finally {
    loading.value = false
  }
}

async function handleStartExam() {
  formError.value = ''
  const check = validateHonorCodeInput({
    fullName: fullName.value,
    agreedHonesty: agreedHonesty.value
  })
  if (!check.valid) {
    formError.value = check.error === 'INVALID_FULL_NAME'
      ? (isEn.value ? 'Please enter your full name (at least 3 characters).' : 'Introdu numele complet (minim 3 caractere).')
      : (isEn.value ? 'You must accept the Honor Code before starting.' : 'Trebuie să accepți Acordul de Onestitate înainte de a începe.')
    return
  }

  starting.value = true
  try {
    const data = await startCertificationExam({
      courseSlug: props.courseSlug,
      lang: isEn.value ? 'en' : 'ro',
      fullName: check.cleanName,
      agreedHonesty: true,
      agreedPublicVerification: agreedPublicVerification.value
    })
    attemptId.value = data.attempt_id
    examPart.value = 'mcq'
    questions.value = data.questions || []
    practicalChallenges.value = data.practical_challenges || []
    currentIndex.value = 0
    answers.value = {}
    const initialPractical = {}
    for (const ch of practicalChallenges.value) {
      initialPractical[ch.id] = ch.starter_input || ''
    }
    practicalSubmissions.value = initialPractical
    const expiresMs = new Date(data.expires_at).getTime()
    remainingSeconds.value = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000))
    stage.value = 'exam'
    trackEvent('exam_started', { source: props.courseSlug, page: route.path })

    clearInterval(timerHandle)
    timerHandle = setInterval(() => {
      remainingSeconds.value = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000))
      if (remainingSeconds.value <= 0) {
        clearInterval(timerHandle)
        handleSubmitExam()
      }
    }, 1000)
  } catch (err) {
    formError.value = err.message
  } finally {
    starting.value = false
  }
}

async function handleSubmitExam() {
  if (submitting.value) return
  submitting.value = true
  clearInterval(timerHandle)

  try {
    const res = await submitCertificationExam({
      attemptId: attemptId.value,
      answers: answers.value,
      practicalSubmissions: practicalSubmissions.value
    })
    submitResult.value = res
    if (res.passed && res.certificate) {
      activeCertificate.value = res.certificate
    } else {
      stage.value = 'failed'
    }
  } catch (err) {
    errorMessage.value = err.message
    stage.value = 'overview'
  } finally {
    submitting.value = false
  }
}

function downloadPdf(lang) {
  if (!activeCertificate.value) return
  openPrintableCertificate(activeCertificate.value, lang)
}

async function onToggleVisibility(isPublic) {
  if (!activeCertificate.value) return
  togglingVisibility.value = true
  try {
    const res = await updateCertificateVisibility({
      certificateCode: activeCertificate.value.certificate_code,
      isPublic
    })
    if (res.updated) {
      activeCertificate.value = {
        ...activeCertificate.value,
        is_public: res.updated.is_public
      }
    }
  } finally {
    togglingVisibility.value = false
  }
}

onMounted(() => {
  loadEligibility()
})

onUnmounted(() => {
  clearInterval(timerHandle)
})
</script>

<style scoped>
.cert-exam-shell { margin: 1.5rem 0; }
.cert-card {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 1.5rem;
}
.cert-center { text-align: center; }
.cert-auth-actions { justify-content: center; }
.cert-muted { color: var(--vp-c-text-2); font-size: 0.94rem; }
.cert-badge-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 0.75rem; align-items: center; }
.cert-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}
.cert-status-valid { background: rgba(16, 185, 129, 0.16); color: #10b981; }
.cert-code-chip { font-family: monospace; font-weight: 700; font-size: 0.9rem; color: var(--vp-c-brand-1); }
.cert-holder-title { margin: 0.5rem 0 0.25rem; font-size: 1.5rem; }
.cert-course-subtitle { margin: 0 0 1rem; color: var(--vp-c-brand-1); font-weight: 600; }
.cert-metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin: 1rem 0; }
.cert-metric {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 0.75rem;
  text-align: center;
}
.cert-metric-val { display: block; font-size: 1.25rem; font-weight: 800; color: var(--vp-c-text-1); }
.cert-metric-lbl { font-size: 0.78rem; color: var(--vp-c-text-2); }
.cert-skills { display: flex; flex-wrap: wrap; gap: 6px; margin: 1rem 0; }
.cert-skill-tag {
  font-size: 0.8rem;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}
.cert-prereq-box, .cert-honor-box {
  margin-top: 1.25rem;
  padding: 1rem 1.25rem;
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}
.cert-field { display: flex; flex-direction: column; gap: 6px; margin: 0.75rem 0; font-size: 0.9rem; font-weight: 600; }
.cert-field input {
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}
.cert-checkbox { display: flex; gap: 10px; align-items: flex-start; margin: 0.75rem 0; font-size: 0.88rem; cursor: pointer; }
.cert-checkbox input { margin-top: 4px; }
.cert-actions-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 1.25rem; }
.cert-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.55rem 1.1rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  text-decoration: none;
}
.cert-btn-primary { background: var(--vp-c-brand-1); color: #fff; border-color: transparent; }
.cert-btn-linkedin { background: #0a66c2; color: #fff; border-color: transparent; }
.cert-btn-submit { background: #10b981; color: #fff; border-color: transparent; }
.cert-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.cert-alert-error {
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #ef4444;
  margin: 0.75rem 0;
  font-size: 0.9rem;
}
.cert-exam-topbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; gap: 10px; flex-wrap: wrap; }
.cert-module-chip { margin-left: 8px; font-size: 0.78rem; padding: 2px 8px; border-radius: 6px; background: var(--vp-c-default-soft); }
.cert-timer { font-family: monospace; font-weight: 700; font-size: 1rem; padding: 4px 10px; border-radius: 8px; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); }
.cert-timer-warn { color: #ef4444; border-color: #ef4444; }
.cert-question-text { font-size: 1.1rem; line-height: 1.5; margin: 0.75rem 0 1.25rem; }
.cert-options-list { display: flex; flex-direction: column; gap: 10px; }
.cert-option {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  cursor: pointer;
}
.cert-option.selected { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.cert-nav-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 1.5rem; flex-wrap: wrap; }
.cert-dots { display: flex; flex-wrap: wrap; gap: 5px; }
.cert-dot {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}
.cert-dot.answered { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); }
.cert-dot.active { background: var(--vp-c-brand-1); color: #fff; border-color: var(--vp-c-brand-1); }
.cert-breakdown { margin: 1rem 0; }
.cert-breakdown-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--vp-c-divider); }
.cert-privacy-bar { margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--vp-c-divider); font-size: 0.85rem; }
.cert-toggle-label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
.cert-part-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.cert-part-tab {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}
.cert-part-tab.active {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.cert-q-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 0.5rem; }
.cert-practical-list { display: flex; flex-direction: column; gap: 1rem; margin: 1rem 0; }
.cert-practical-card {
  padding: 1rem 1.2rem;
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}
.cert-practical-prompt { margin: 0.4rem 0 0.75rem; font-size: 0.92rem; line-height: 1.5; }
.cert-context-code {
  margin: 0.5rem 0 0.75rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  font-size: 0.82rem;
  overflow-x: auto;
}
.cert-code-textarea {
  width: 100%;
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85rem;
  line-height: 1.45;
  resize: vertical;
}
</style>
