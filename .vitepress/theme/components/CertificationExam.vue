<template>
  <div class="cert-exam-shell">
    <!-- P1-7: four clear steps: conditions, agreement, exam, result -->
    <ol v-if="isAuthenticated && !loading && !errorMessage" class="cert-steps" :aria-label="isEn ? 'Exam steps' : 'Pașii examenului'">
      <li v-for="(label, idx) in stepLabels" :key="label" :class="{ done: idx + 1 < step, now: idx + 1 === step }" :aria-current="idx + 1 === step ? 'step' : undefined">
        <i>{{ idx + 1 < step ? '✓' : idx + 1 }}</i>{{ label }}
      </li>
    </ol>

    <!-- Loading -->
    <div v-if="loading" class="cert-card cert-center">
      <p class="cert-muted">{{ isEn ? 'Checking whether you can take the exam…' : 'Verificăm dacă poți susține examenul…' }}</p>
    </div>

    <!-- Guest / Not authenticated -->
    <!-- P1-6: guests get a free sign-up first (src=certificate_page), login second -->
    <div v-else-if="!isAuthenticated" class="cert-card cert-center">
      <h3 class="cert-h">{{ isEn ? 'Create your free account to earn this certificate' : 'Creează-ți contul gratuit ca să obții certificatul' }}</h3>
      <p class="cert-muted cert-narrow">
        {{ isEn
          ? 'The certificate is tied to your account: that is how we check the lessons you completed. You accept the honor code and take the timed exam. When you pass, you get a PDF in Romanian and English, a public verification link and an "Add to LinkedIn" button. The account is free, no credit card.'
          : 'Certificatul se leagă de contul tău: așa verificăm lecțiile parcurse. Accepți acordul de onestitate și susții examenul cronometrat. După promovare primești PDF în română și engleză, un link public de verificare și butonul „Adaugă pe LinkedIn”. Contul este gratuit, fără card.' }}
      </p>
      <div class="cert-actions-row cert-auth-actions">
        <button type="button" class="cert-btn cert-btn-primary cert-signup-btn" @click="triggerRegister">
          {{ isEn ? 'Create free account' : 'Creează cont gratuit' }}
        </button>
        <button type="button" class="cert-btn cert-login-btn" @click="triggerLogin">
          {{ isEn ? 'I already have an account · Log in' : 'Am deja cont · Autentificare' }}
        </button>
      </div>
    </div>

    <!-- Backend error -->
    <div v-else-if="errorMessage && stage === 'overview'" class="cert-card">
      <div class="cert-alert cert-alert-error">{{ errorMessage }}</div>
      <button type="button" class="cert-btn" @click="loadEligibility">{{ isEn ? 'Try again' : 'Încearcă din nou' }}</button>
    </div>

    <!-- Step 4: certificate issued (just passed, or already certified) -->
    <div v-else-if="activeCertificate" class="cert-card cert-result cert-success-card">
      <div class="cert-big cert-big-ok" aria-hidden="true">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" /><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5" /></svg>
      </div>
      <p class="cert-status-pill cert-status-valid">{{ isEn ? 'Certificate issued' : 'Certificat emis' }}</p>
      <h3 class="cert-result-title">
        <template v-if="submitResult && submitResult.passed">{{ isEn ? 'You passed with' : 'Ai promovat cu' }} {{ activeCertificate.exam_score_pct }}%</template>
        <template v-else>{{ isEn ? 'You already have this certificate' : 'Ai deja acest certificat' }}</template>
      </h3>
      <p class="cert-muted cert-narrow">
        {{ isEn ? 'Certificate' : 'Certificatul' }} <span class="cert-code-chip">{{ activeCertificate.certificate_code }}</span>
        {{ isEn ? 'is issued to' : 'e emis pe numele' }} <b>{{ activeCertificate.holder_name }}</b>
        {{ isEn ? 'for' : 'pentru' }} {{ isEn ? activeCertificate.course_title_en : activeCertificate.course_title_ro }}.
      </p>
      <div class="cert-facts">
        <div><b>{{ activeCertificate.hours_invested }} h</b><span>{{ isEn ? 'verified study' : 'studiu verificat' }}</span></div>
        <div><b>{{ activeCertificate.exam_score_pct }}%</b><span>{{ isEn ? 'exam score' : 'scor la examen' }}</span></div>
        <div v-if="activeCertificate.practical_total_count > 0">
          <b>{{ activeCertificate.practical_passed_count }} {{ isEn ? 'of' : 'din' }} {{ activeCertificate.practical_total_count }}</b>
          <span>{{ isEn ? 'practical challenges' : 'provocări practice' }}</span>
        </div>
        <div v-if="activeCertificate.labs_completed > 0"><b>{{ activeCertificate.labs_completed }}</b><span>{{ isEn ? 'labs solved' : 'laboratoare rezolvate' }}</span></div>
      </div>
      <div class="cert-actions-row cert-center-row">
        <button type="button" class="cert-btn cert-btn-primary" @click="downloadPdf(isEn ? 'en' : 'ro')">{{ isEn ? 'Download PDF' : 'Descarcă PDF' }}</button>
        <button type="button" class="cert-btn" @click="downloadPdf(isEn ? 'ro' : 'en')">{{ isEn ? 'PDF in Romanian' : 'PDF în engleză' }}</button>
        <a :href="linkedInHref" target="_blank" rel="noopener noreferrer" class="cert-btn cert-btn-linkedin">{{ isEn ? 'Add to LinkedIn' : 'Adaugă pe LinkedIn' }}</a>
        <button type="button" class="cert-btn" @click="copyLink">{{ copied ? (isEn ? 'Link copied' : 'Link copiat') : (isEn ? 'Copy link' : 'Copiază linkul') }}</button>
      </div>
      <div class="cert-privacy-bar">
        <label class="cert-toggle-label">
          <input type="checkbox" :checked="activeCertificate.is_public" :disabled="togglingVisibility" @change="onToggleVisibility($event.target.checked)" />
          <span>{{ isEn ? 'Publicly verifiable via link and QR code (you can hide it anytime)' : 'Verificabil public prin link și cod QR (îl poți ascunde oricând)' }}</span>
        </label>
        <span>
          <a :href="verifyPageHref" class="cert-link">{{ isEn ? 'Verification page' : 'Pagina de verificare' }}</a> ·
          <a :href="isEn ? '/en/certificates' : '/ro/certificates'" class="cert-link">{{ isEn ? 'My certificates' : 'Certificatele mele' }}</a>
        </span>
      </div>
    </div>

    <!-- Step 3: the timed exam (Part A scenarios + Part B practical, graded on the server) -->
    <div v-else-if="stage === 'exam'" class="cert-card cert-exam-card">
      <div class="cert-exam-topbar">
        <div class="cert-part-tabs">
          <button type="button" class="cert-part-tab" :class="{ active: examPart === 'mcq' }" @click="examPart = 'mcq'">
            {{ isEn ? 'A · Scenarios' : 'A · Scenarii' }} {{ answeredMcqCount }}/{{ questions.length }}
          </button>
          <button v-if="practicalChallenges.length > 0" type="button" class="cert-part-tab" :class="{ active: examPart === 'practical' }" @click="examPart = 'practical'">
            {{ isEn ? 'B · Practical' : 'B · Practic' }} {{ answeredPracticalCount }}/{{ practicalChallenges.length }}
          </button>
        </div>
        <div class="cert-progress" role="progressbar" :aria-valuenow="examProgress" aria-valuemin="0" aria-valuemax="100" :aria-label="isEn ? 'Answered' : 'Răspunsuri date'"><i :style="{ width: examProgress + '%' }"></i></div>
        <div class="cert-timer" :class="{ 'cert-timer-warn': remainingSeconds < 180 }" :aria-label="isEn ? 'Time left' : 'Timp rămas'">{{ formattedRemaining }}</div>
      </div>

      <!-- Part A: scenario questions -->
      <template v-if="examPart === 'mcq'">
        <div class="cert-q">
          <div class="cert-q-meta">
            <span>{{ isEn ? 'Question' : 'Întrebarea' }} {{ currentIndex + 1 }} {{ isEn ? 'of' : 'din' }} {{ questions.length }}</span>
            <span v-if="currentQuestion.module_tag" class="cert-module-chip">{{ currentQuestion.module_tag }}</span>
          </div>
          <h3 class="cert-question-text">{{ currentQuestion.text }}</h3>
          <div class="cert-options-list" role="radiogroup">
            <label v-for="(opt, idx) in currentQuestion.options" :key="idx" class="cert-option" :class="{ selected: answers[currentQuestion.id] === idx }">
              <input type="radio" :name="'q_' + currentQuestion.id" :value="idx" v-model="answers[currentQuestion.id]" />
              <span class="cert-key" aria-hidden="true">{{ letters[idx] || idx + 1 }}</span>
              <span>{{ opt }}</span>
            </label>
          </div>
        </div>
        <div class="cert-nav-row">
          <button type="button" class="cert-btn cert-btn-sm" :disabled="currentIndex === 0" @click="currentIndex--">{{ isEn ? 'Back' : 'Înapoi' }}</button>
          <div class="cert-dots">
            <button
              v-for="(q, idx) in questions"
              :key="q.id"
              type="button"
              class="cert-dot"
              :class="{ active: idx === currentIndex, answered: answers[q.id] !== undefined }"
              :aria-label="(isEn ? 'Question ' : 'Întrebarea ') + (idx + 1)"
              @click="currentIndex = idx"
            >{{ idx + 1 }}</button>
          </div>
          <button v-if="currentIndex < questions.length - 1" type="button" class="cert-btn cert-btn-primary cert-btn-sm" @click="currentIndex++">{{ isEn ? 'Next' : 'Următoarea' }}</button>
          <button v-else-if="practicalChallenges.length > 0" type="button" class="cert-btn cert-btn-primary cert-btn-sm" @click="examPart = 'practical'">
            {{ isEn ? 'Go to part B (practical challenges) →' : 'Mergi la partea B (provocări practice) →' }}
          </button>
          <button v-else type="button" class="cert-btn cert-btn-submit cert-btn-sm" :disabled="submitting" @click="handleSubmitExam">
            {{ submitting ? (isEn ? 'Grading…' : 'Se evaluează…') : (isEn ? 'Submit the exam' : 'Trimite examenul') }}
          </button>
        </div>
      </template>

      <!-- Part B: practical challenges, checked on the server -->
      <template v-else>
        <div class="cert-practical-list">
          <div v-for="(ch, idx) in practicalChallenges" :key="ch.id" class="cert-practical-card">
            <div class="cert-q-meta">
              <span>{{ idx + 1 }}. {{ ch.title }}</span>
              <span class="cert-module-chip">{{ ch.module_tag }} · {{ ch.challenge_type }}</span>
            </div>
            <p class="cert-practical-prompt">{{ ch.prompt }}</p>
            <pre v-if="ch.context_snippet" class="cert-context-code"><code>{{ ch.context_snippet }}</code></pre>
            <label class="cert-field">
              <span>{{ isEn ? 'Your solution (checked on the server when you submit):' : 'Soluția ta (verificată pe server la trimitere):' }}</span>
              <textarea v-model="practicalSubmissions[ch.id]" rows="4" class="cert-code-textarea" spellcheck="false"></textarea>
            </label>
          </div>
        </div>
        <div class="cert-nav-row">
          <button type="button" class="cert-btn cert-btn-sm" @click="examPart = 'mcq'">← {{ isEn ? 'Back to part A' : 'Înapoi la partea A' }}</button>
          <button type="button" class="cert-btn cert-btn-submit" :disabled="submitting" @click="handleSubmitExam">
            {{ submitting ? (isEn ? 'Grading on the server…' : 'Se evaluează pe server…') : (isEn ? 'Submit the full exam' : 'Trimite examenul complet') }}
          </button>
        </div>
      </template>
    </div>

    <!-- Step 4: not passed: exactly what to review -->
    <div v-else-if="stage === 'failed' && submitResult" class="cert-card cert-result">
      <div class="cert-big cert-big-warn" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" /></svg>
      </div>
      <h3 class="cert-result-title">{{ isEn ? 'Not this time:' : 'De data asta nu a mers:' }} {{ submitResult.score_pct }}%</h3>
      <p class="cert-muted cert-narrow">
        {{ isEn ? 'The pass mark is' : 'Pragul e' }} {{ submitResult.pass_threshold_pct }}%.
        {{ isEn ? 'Scenarios:' : 'Scenarii:' }} {{ submitResult.correct_count }} {{ isEn ? 'of' : 'din' }} {{ submitResult.total_count }}<template v-if="submitResult.practical_total_count > 0">, {{ isEn ? 'practical:' : 'practic:' }} {{ submitResult.practical_passed_count }} {{ isEn ? 'of' : 'din' }} {{ submitResult.practical_total_count }}</template>.
      </p>
      <p v-if="submitResult.expired" class="cert-alert cert-alert-error">
        {{ isEn ? 'The time ran out before the exam was submitted.' : 'Timpul s-a terminat înainte ca examenul să fie trimis.' }}
      </p>
      <div v-if="breakdownRows.length" class="cert-breakdown">
        <h4>{{ isEn ? 'Score by topic' : 'Rezultat pe capitole' }}</h4>
        <div v-for="row in breakdownRows" :key="row.topic" class="cert-breakdown-row">
          <span>{{ row.topic }}</span>
          <span class="cert-bar"><i :class="row.pct >= 80 ? 'ok' : 'low'" :style="{ width: row.pct + '%' }"></i></span>
          <strong>{{ row.correct }}/{{ row.total }}</strong>
        </div>
      </div>
      <p v-if="submitResult.next_retake_at" class="cert-muted">
        {{ isEn ? 'Review the weaker topics. You can try again after' : 'Recapitulează capitolele mai slabe. Poți încerca din nou după' }}
        <strong>{{ formatDateTime(submitResult.next_retake_at) }}</strong>.
      </p>
      <a :href="isEn ? '/en/sessions/' + courseSlug + '/syllabus' : '/ro/sessions/' + courseSlug + '/syllabus'" class="cert-btn">{{ isEn ? 'Back to the course' : 'Înapoi la curs' }}</a>
    </div>

    <!-- Steps 1-2: conditions + honor code, on one page -->
    <div v-else-if="eligibility" class="cert-card">
      <div class="cert-examinfo">
        <div><b>{{ eligibility.course.exam_question_count }}</b>{{ isEn ? 'scenarios' : 'scenarii' }}</div>
        <div v-if="eligibility.course.practical_challenge_count > 0"><b>{{ eligibility.course.practical_challenge_count }}</b>{{ isEn ? 'practical challenges' : 'provocări practice' }}</div>
        <div><b>{{ eligibility.course.time_limit_minutes }} min</b>{{ isEn ? 'total time' : 'timp total' }}</div>
        <div><b>{{ eligibility.course.pass_threshold_pct }}%</b>{{ isEn ? 'pass mark' : 'prag de promovare' }}</div>
      </div>

      <div class="cert-prereq-box">
        <h4>{{ eligibility.eligible ? (isEn ? 'Conditions met' : 'Condiții îndeplinite') : (isEn ? 'Before the exam' : 'Înainte de examen') }}</h4>
        <ul class="cert-checks">
          <li>
            <span class="cert-ic" :class="eligibility.progress.meetsLessons ? 'ok' : 'wait'" aria-hidden="true">{{ eligibility.progress.meetsLessons ? '✓' : '…' }}</span>
            <span>{{ isEn ? 'Sessions completed' : 'Sesiuni parcurse' }} <small>({{ isEn ? 'at least' : 'minim' }} {{ eligibility.progress.minLessonsPct }}%)</small></span>
            <strong>{{ eligibility.progress.lessonsCompleted }} {{ isEn ? 'of' : 'din' }} {{ eligibility.progress.totalSessions }}</strong>
          </li>
          <li v-if="eligibility.progress.minLabsCount > 0">
            <span class="cert-ic" :class="eligibility.progress.meetsLabs ? 'ok' : 'wait'" aria-hidden="true">{{ eligibility.progress.meetsLabs ? '✓' : '…' }}</span>
            <span>{{ isEn ? 'Labs solved' : 'Laboratoare rezolvate' }} <small>({{ isEn ? 'at least' : 'minim' }} {{ eligibility.progress.minLabsCount }})</small></span>
            <strong>{{ eligibility.progress.labsCompleted }}</strong>
          </li>
          <li v-if="eligibility.progress.minLabSessions > 0">
            <span class="cert-ic" :class="eligibility.progress.meetsLabSessions ? 'ok' : 'wait'" aria-hidden="true">{{ eligibility.progress.meetsLabSessions ? '✓' : '…' }}</span>
            <span>{{ isEn ? 'One lab from every session' : 'Un laborator din fiecare sesiune' }}</span>
            <strong>{{ eligibility.progress.labSessionsCount || 0 }} {{ isEn ? 'of' : 'din' }} {{ eligibility.progress.minLabSessions }}</strong>
          </li>
        </ul>
        <p v-if="!eligibility.eligible" class="cert-muted cert-small">
          {{ isEn ? 'Finish what is still open, then come back: the exam unlocks by itself.' : 'Termină ce a rămas deschis, apoi revino: examenul se deblochează singur.' }}
          <a :href="isEn ? '/en/sessions/' + courseSlug + '/syllabus' : '/ro/sessions/' + courseSlug + '/syllabus'" class="cert-link">{{ isEn ? 'Back to the course →' : 'Înapoi la curs →' }}</a>
        </p>
      </div>

      <div v-if="eligibility.cooldownUntil" class="cert-alert cert-alert-error">
        {{ isEn ? 'You can try again after' : 'Poți încerca din nou după' }} <strong>{{ formatDateTime(eligibility.cooldownUntil) }}</strong>.
      </div>

      <div v-if="eligibility.eligible" class="cert-honor-box">
        <label class="cert-field">
          <span>{{ isEn ? 'Name on the certificate' : 'Numele de pe certificat' }}</span>
          <input type="text" v-model="fullName" maxlength="100" :placeholder="isEn ? 'e.g. Elena Popescu' : 'ex. Elena Popescu'" />
        </label>
        <p class="cert-warn">{{ isEn ? 'Check your name: it appears on the certificate and cannot be changed after it is issued.' : 'Verifică numele: apare pe certificat și nu se mai poate schimba după emitere.' }}</p>

        <div class="cert-checkbox">
          <input id="qa-honor" type="checkbox" v-model="agreedHonesty" />
          <div>
            <label for="qa-honor">{{ isEn ? 'I work alone and I do not publish the exam questions.' : 'Lucrez singur și nu public întrebările examenului.' }}</label>
            <details>
              <summary>{{ isEn ? 'Read the full agreement' : 'Citește acordul complet' }}</summary>
              {{ isEn
                ? 'I declare that the labs and exam answers are my own individual work. I will not share or publish the exam questions, and I accept that QualiAdept may revoke the certificate if cheating is detected.'
                : 'Declar că laboratoarele și răspunsurile reprezintă munca mea individuală. Nu voi distribui întrebările examenului și accept dreptul QualiAdept de a revoca certificatul în caz de fraudă.' }}
            </details>
          </div>
        </div>
        <div class="cert-checkbox">
          <input id="qa-public" type="checkbox" v-model="agreedPublicVerification" />
          <div>
            <label for="qa-public">{{ isEn ? 'The certificate can be verified publicly by link and QR code. I can hide it anytime.' : 'Certificatul poate fi verificat public prin link și cod QR. Pot să-l ascund oricând.' }}</label>
            <details>
              <summary>{{ isEn ? 'What is shown publicly' : 'Ce date apar public' }}</summary>
              {{ isEn
                ? 'Your name, the course, verified hours, assessed skills and the certificate ID (GDPR consent, reversible).'
                : 'Numele, cursul, orele verificate, competențele și ID-ul certificatului (acord GDPR, reversibil).' }}
            </details>
          </div>
        </div>

        <div v-if="formError" class="cert-alert cert-alert-error">{{ formError }}</div>
        <div class="cert-actions-row">
          <button type="button" class="cert-btn cert-btn-primary" :disabled="starting" @click="handleStartExam">
            {{ starting ? (isEn ? 'Preparing the exam…' : 'Pregătim examenul…') : (isEn ? 'Start the exam' : 'Încep examenul') }}
          </button>
          <span class="cert-muted cert-small">{{ isEn ? 'The timer starts when you press it.' : 'Cronometrul pornește la apăsare.' }}</span>
        </div>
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
const copied = ref(false)
const letters = ['A', 'B', 'C', 'D', 'E', 'F']

// P1-7: which of the four steps the student is on
const stepLabels = computed(() => isEn.value
  ? ['Conditions', 'Agreement', 'Exam', 'Result']
  : ['Condiții', 'Acord', 'Examen', 'Rezultat'])
const step = computed(() => {
  if (activeCertificate.value || stage.value === 'failed') return 4
  if (stage.value === 'exam') return 3
  return eligibility.value?.eligible ? 2 : 1
})
const examProgress = computed(() => {
  const total = questions.value.length + practicalChallenges.value.length
  if (!total) return 0
  return Math.round(((answeredMcqCount.value + answeredPracticalCount.value) / total) * 100)
})
const breakdownRows = computed(() => {
  const b = submitResult.value?.topic_breakdown || {}
  return Object.entries(b).map(([topic, s]) => ({
    topic,
    correct: s.correct,
    total: s.total,
    pct: s.total ? Math.round((s.correct / s.total) * 100) : 0
  }))
})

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
      : (isEn.value ? 'Tick the honor code to start.' : 'Bifează acordul de onestitate ca să poți începe.')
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

async function copyLink() {
  if (!verifyPageHref.value || typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(verifyPageHref.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2500)
  } catch {}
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
.cert-exam-shell { margin: 18px 0 8px; font-family: var(--qa-font-body, inherit); color: var(--qa-ink); }
.cert-card { background: var(--qa-surface); border: 1px solid var(--qa-line); border-radius: var(--qa-radius-lg, 16px); padding: 26px 28px; }
.cert-center { text-align: center; }
.cert-card .cert-narrow { max-width: 560px; margin-left: auto !important; margin-right: auto !important; }
.cert-h { margin: 0 0 8px !important; font-family: var(--qa-font-display, inherit); font-size: 21px; font-weight: 800; color: var(--qa-ink); }
.cert-muted { color: var(--qa-ink-2); font-size: 15px; line-height: 1.6; margin: 0 0 14px !important; }
.cert-small { font-size: 14px; }
.cert-link { color: var(--qa-accent) !important; font-weight: 600; text-decoration: none !important; }

/* steps */
.cert-steps { display: flex; list-style: none; margin: 0 0 18px !important; padding: 0 !important; border: 1px solid var(--qa-line); border-radius: var(--qa-radius-md, 12px); overflow: hidden; background: var(--qa-surface); }
.cert-steps li { flex: 1; min-width: 0; display: flex; gap: 8px; align-items: center; margin: 0 !important; padding: 11px 12px; font-size: 14px; font-weight: 600; color: var(--qa-ink-3); border-right: 1px solid var(--qa-line); }
.cert-steps li:last-child { border-right: 0; }
.cert-steps i { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 12px; font-weight: 800; border: 1.5px solid var(--qa-line-strong); }
.cert-steps .done { color: var(--qa-ink); }
.cert-steps .done i { background: var(--qa-success); border-color: var(--qa-success); color: #fff; }
.cert-steps .now { color: var(--qa-accent); background: var(--qa-accent-tint); }
.cert-steps .now i { border-color: var(--qa-accent); color: var(--qa-accent); }

/* buttons */
.cert-actions-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 18px; }
.cert-auth-actions, .cert-center-row { justify-content: center; }
.cert-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 0 20px;
  border-radius: var(--qa-radius-md, 12px); border: 1px solid var(--qa-line-strong);
  background: var(--qa-surface); color: var(--qa-ink) !important;
  font: inherit; font-weight: 700; font-size: 15px;
  cursor: pointer; text-decoration: none !important; white-space: nowrap;
}
.cert-btn:hover { background: var(--qa-bg-soft); }
.cert-btn-sm { min-height: 38px; padding: 0 14px; font-size: 14px; border-radius: 10px; }
.cert-btn-primary, .cert-btn-submit { background: var(--qa-button, var(--qa-accent)); color: var(--qa-on-accent, #fff) !important; border-color: transparent; }
.cert-btn-primary:hover, .cert-btn-submit:hover { background: var(--qa-accent-hover, var(--qa-accent)); }
.cert-btn-linkedin { color: var(--qa-ink) !important; }
.cert-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.cert-btn:focus-visible, .cert-dot:focus-visible, .cert-part-tab:focus-visible { outline: 2px solid var(--qa-accent); outline-offset: 2px; }

/* overview */
.cert-examinfo { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin-bottom: 20px; }
.cert-examinfo div { background: var(--qa-bg-soft); border-radius: var(--qa-radius-md, 12px); padding: 12px 14px; font-size: 13px; color: var(--qa-ink-3); }
.cert-examinfo b { display: block; font-family: var(--qa-font-display, inherit); font-size: 20px; color: var(--qa-ink); }
.cert-prereq-box h4, .cert-breakdown h4 { margin: 0 0 4px !important; font-family: var(--qa-font-display, inherit); font-size: 16px; font-weight: 700; color: var(--qa-ink); }
.cert-checks { list-style: none; margin: 0 0 8px !important; padding: 0 !important; }
.cert-checks li { display: flex; gap: 14px; align-items: center; margin: 0 !important; padding: 12px 0; border-bottom: 1px solid var(--qa-line); font-size: 15px; }
.cert-checks li:last-child { border-bottom: 0; }
.cert-checks small { color: var(--qa-ink-3); }
.cert-checks strong { margin-left: auto; white-space: nowrap; }
.cert-ic { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 14px; }
.cert-ic.ok { background: var(--qa-success-tint, #E7F5EE); color: var(--qa-success); }
.cert-ic.wait { background: var(--qa-warning-tint); color: var(--qa-warning); }
.cert-honor-box { margin-top: 16px; padding-top: 18px; border-top: 1px solid var(--qa-line); }
.cert-field { display: flex; flex-direction: column; gap: 6px; margin: 0 0 8px; font-size: 14px; font-weight: 700; }
.cert-field input {
  min-height: 48px; padding: 0 16px;
  border-radius: var(--qa-radius-md, 12px); border: 1px solid var(--qa-line-strong);
  background: var(--qa-surface); color: var(--qa-ink); font: inherit; font-weight: 500; font-size: 16px;
}
.cert-field input:focus, .cert-code-textarea:focus { outline: 2px solid var(--qa-accent); outline-offset: 1px; }
.cert-warn { margin: 0 0 16px !important; padding: 10px 14px; border-left: 3px solid var(--qa-warning); border-radius: 10px; background: var(--qa-warning-tint); font-size: 14px; color: var(--qa-ink); }
.cert-checkbox { display: flex; gap: 12px; align-items: flex-start; margin: 0 0 10px; padding: 14px 16px; border: 1px solid var(--qa-line); border-radius: var(--qa-radius-md, 12px); font-size: 15px; }
.cert-checkbox label { cursor: pointer; }
.cert-checkbox input { flex: none; width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--qa-accent); cursor: pointer; }
.cert-checkbox details { margin-top: 4px; font-size: 13px; color: var(--qa-ink-3); }
.cert-checkbox summary { cursor: pointer; color: var(--qa-accent); font-weight: 600; }
.cert-alert-error { padding: 10px 14px; border-radius: 10px; background: var(--qa-danger-tint); color: var(--qa-danger); margin: 12px 0; font-size: 14px; }

/* exam */
.cert-exam-card { padding: 0; overflow: hidden; }
.cert-exam-topbar { position: sticky; top: var(--vp-nav-height, 64px); z-index: 2; display: flex; align-items: center; gap: 16px; padding: 14px 22px; border-bottom: 1px solid var(--qa-line); background: var(--qa-surface); flex-wrap: wrap; }
.cert-part-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.cert-part-tab { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--qa-line); background: var(--qa-surface); color: var(--qa-ink-3); font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.cert-part-tab.active { background: var(--qa-ink); color: var(--qa-surface); border-color: var(--qa-ink); }
.cert-progress { flex: 1; min-width: 80px; height: 6px; background: var(--qa-bg-soft); border-radius: 9px; overflow: hidden; }
.cert-progress i { display: block; height: 100%; background: var(--qa-accent); transition: width 0.2s; }
.cert-timer { font-family: var(--qa-font-mono, ui-monospace, monospace); font-weight: 700; font-size: 15px; padding: 6px 12px; border-radius: 10px; background: var(--qa-bg-soft); color: var(--qa-ink); }
.cert-timer-warn { background: var(--qa-danger-tint); color: var(--qa-danger); }
.cert-q { padding: 26px 28px 6px; }
.cert-q-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 13px; font-weight: 600; color: var(--qa-ink-3); }
.cert-module-chip { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 999px; background: var(--qa-bg-soft); border: 1px solid var(--qa-line); color: var(--qa-ink-2); }
.cert-question-text { margin: 10px 0 18px !important; font-family: var(--qa-font-display, inherit); font-size: 21px; font-weight: 700; line-height: 1.4; color: var(--qa-ink); }
.cert-options-list { display: flex; flex-direction: column; gap: 10px; }
.cert-option { display: flex; gap: 14px; align-items: flex-start; padding: 14px 16px; border-radius: var(--qa-radius-md, 12px); border: 1px solid var(--qa-line-strong); background: var(--qa-surface); font-size: 15px; cursor: pointer; position: relative; }
.cert-option input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
.cert-option:has(input:focus-visible) { outline: 2px solid var(--qa-accent); outline-offset: 2px; }
.cert-key { flex: none; width: 26px; height: 26px; border-radius: 8px; border: 1.5px solid var(--qa-line-strong); display: grid; place-items: center; font-weight: 800; font-size: 13px; color: var(--qa-ink-3); }
.cert-option.selected { border-color: var(--qa-accent); background: var(--qa-accent-tint); }
.cert-option.selected .cert-key { background: var(--qa-accent); border-color: var(--qa-accent); color: #fff; }
.cert-nav-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 16px 28px; margin-top: 20px; border-top: 1px solid var(--qa-line); }
.cert-dots { display: flex; flex-wrap: wrap; gap: 5px; flex: 1; justify-content: center; }
.cert-dot { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--qa-line); background: var(--qa-surface); color: var(--qa-ink-3); font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
.cert-dot.answered { background: var(--qa-bg-soft); color: var(--qa-ink); }
.cert-dot.active { border-color: var(--qa-accent); color: var(--qa-accent); box-shadow: 0 0 0 2px var(--qa-accent-tint); }
.cert-practical-list { display: flex; flex-direction: column; gap: 14px; padding: 22px 28px 0; }
.cert-practical-card { padding: 16px 18px; border-radius: var(--qa-radius-md, 12px); border: 1px solid var(--qa-line); background: var(--qa-surface); }
.cert-practical-prompt { margin: 8px 0 12px !important; font-size: 15px; line-height: 1.55; }
.cert-context-code { margin: 0 0 12px !important; padding: 12px; border-radius: 10px; background: var(--qa-code-bg, var(--qa-bg-soft)); border: 1px solid var(--qa-line); font-size: 13px; overflow-x: auto; }
.cert-code-textarea { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid var(--qa-line-strong); background: var(--qa-surface); color: var(--qa-ink); font-family: var(--qa-font-mono, ui-monospace, monospace); font-size: 14px; line-height: 1.45; resize: vertical; font-weight: 500; }

/* result */
.cert-result { text-align: center; padding: 36px 28px 30px; }
.cert-big { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; margin: 0 auto 14px; }
.cert-big svg { width: 32px; height: 32px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.cert-big-ok { background: var(--qa-success-tint, #E7F5EE); color: var(--qa-success); }
.cert-big-warn { background: var(--qa-warning-tint); color: var(--qa-warning); }
.cert-status-pill { display: inline-block; margin: 0 0 8px !important; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; }
.cert-status-valid { background: var(--qa-success-tint, #E7F5EE); color: var(--qa-success); }
.cert-result-title { margin: 0 0 10px !important; font-family: var(--qa-font-display, inherit); font-size: 30px; font-weight: 800; letter-spacing: -0.02em; color: var(--qa-ink); }
.cert-code-chip { font-family: var(--qa-font-mono, ui-monospace, monospace); font-size: 14px; background: var(--qa-bg-soft); border: 1px solid var(--qa-line); padding: 2px 8px; border-radius: 7px; color: var(--qa-ink); }
.cert-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); max-width: 620px; margin: 18px auto 4px; border-top: 1px solid var(--qa-line); border-bottom: 1px solid var(--qa-line); }
.cert-facts div { padding: 12px 10px; }
.cert-facts b { display: block; font-family: var(--qa-font-display, inherit); font-size: 22px; color: var(--qa-ink); }
.cert-facts span { font-size: 13px; color: var(--qa-ink-3); }
.cert-privacy-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; max-width: 620px; margin: 22px auto 0; padding-top: 14px; border-top: 1px solid var(--qa-line); font-size: 14px; color: var(--qa-ink-2); text-align: left; }
.cert-toggle-label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
.cert-toggle-label input { width: 18px; height: 18px; accent-color: var(--qa-success); }
.cert-breakdown { max-width: 520px; margin: 18px auto; text-align: left; }
.cert-breakdown-row { display: grid; grid-template-columns: 1fr 150px 48px; gap: 12px; align-items: center; padding: 6px 0; font-size: 14px; }
.cert-bar { height: 6px; background: var(--qa-bg-soft); border-radius: 9px; overflow: hidden; }
.cert-bar i { display: block; height: 100%; }
.cert-bar i.ok { background: var(--qa-success); }
.cert-bar i.low { background: var(--qa-warning); }
@media (max-width: 680px) {
  .cert-card { padding: 20px 18px; }
  .cert-exam-card { padding: 0; }
  .cert-q, .cert-practical-list { padding-left: 18px; padding-right: 18px; }
  .cert-nav-row { padding: 14px 18px; }
  .cert-steps { flex-direction: column; }
  .cert-steps li { border-right: 0; border-bottom: 1px solid var(--qa-line); }
  .cert-steps li:last-child { border-bottom: 0; }
  .cert-question-text { font-size: 19px; }
  .cert-breakdown-row { grid-template-columns: 1fr 90px 40px; }
}
</style>
