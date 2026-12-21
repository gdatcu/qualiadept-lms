<template>
  <div class="verify-shell" data-testid="verify">
    <form class="verify-search" @submit.prevent="runLookup">
      <input
        v-model="inputCode"
        type="text"
        :placeholder="isEn ? 'Certificate ID' : 'ID-ul certificatului'"
        :aria-label="isEn ? 'Certificate ID' : 'ID-ul certificatului'"
        autocomplete="off"
        spellcheck="false"
      />
      <button type="submit" class="v-btn v-btn-primary" :disabled="loading">
        {{ loading ? (isEn ? 'Checking…' : 'Se verifică…') : (isEn ? 'Verify' : 'Verifică') }}
      </button>
    </form>
    <p class="verify-hint">{{ isEn ? 'The ID looks like this: QA-2026-SEC-XXXXXX' : 'ID-ul arată așa: QA-2026-SEC-XXXXXX' }}</p>

    <!-- P1-7: built for the employer who opens the link or scans the QR code: the answer first -->
    <article v-if="result && result.status === 'valid' && result.certificate" class="verify-card verify-valid">
      <div class="verify-status verify-pill-ok" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>
        <span>{{ isEn ? 'Valid certificate' : 'Certificat valid' }}</span>
        <small>{{ isEn ? 'checked' : 'verificat' }} {{ todayLabel }}</small>
      </div>

      <div class="verify-body">
        <p class="verify-label">{{ isEn ? 'Holder' : 'Titular' }}</p>
        <h2 class="verify-name">{{ cert.holder_name }}</h2>
        <p class="verify-course-line">
          {{ isEn ? 'passed the certification exam for the course' : 'a promovat examenul de certificare pentru cursul' }}<br />
          <a v-if="courseHref" :href="courseHref" class="verify-course">{{ courseTitle }} →</a>
          <strong v-else class="verify-course">{{ courseTitle }}</strong>
        </p>

        <div class="verify-metrics">
          <div><b>{{ cert.hours_invested }} h</b><span>{{ isEn ? 'verified study' : 'studiu verificat' }}</span></div>
          <div><b>{{ cert.exam_score_pct }}%</b><span>{{ isEn ? 'exam score' : 'scor la examen' }}</span></div>
          <div v-if="cert.practical_total_count > 0">
            <b>{{ cert.practical_passed_count }} {{ isEn ? 'of' : 'din' }} {{ cert.practical_total_count }}</b>
            <span>{{ isEn ? 'practical challenges' : 'provocări practice' }}</span>
          </div>
          <div v-if="cert.labs_completed > 0"><b>{{ cert.labs_completed }}</b><span>{{ isEn ? 'labs solved' : 'laboratoare rezolvate' }}</span></div>
        </div>

        <template v-if="skills.length">
          <p class="verify-label">{{ isEn ? 'Assessed skills' : 'Competențe evaluate' }}</p>
          <div class="verify-skills">
            <span v-for="skill in skills" :key="skill" class="verify-skill">{{ skill }}</span>
          </div>
        </template>

        <div class="verify-issuer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
          <p>
            {{ isEn ? 'Issued on' : 'Emis pe' }} <b>{{ formatDate(cert.issued_at) }}</b> {{ isEn ? 'by' : 'de' }} <b>QualiAdept</b>
            · DATCU GEORGE-CRISTIAN PFA · CUI 53430793<br />
            ID <span class="verify-code">{{ cert.certificate_code }}</span>
            <template v-if="disclaimer"> · {{ disclaimer }}</template>
          </p>
        </div>

        <div class="verify-actions">
          <button type="button" class="v-btn v-btn-primary" @click="printCert">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
            {{ isEn ? 'Download PDF' : 'Descarcă PDF' }}
          </button>
          <button type="button" class="v-btn v-btn-ghost" @click="copyLink">
            {{ copied ? (isEn ? 'Link copied' : 'Link copiat') : (isEn ? 'Copy link' : 'Copiază linkul') }}
          </button>
        </div>
      </div>
    </article>

    <article v-else-if="result && result.status === 'revoked'" class="verify-card">
      <div class="verify-status verify-status-bad verify-pill-bad" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 8l8 8M16 8l-8 8" /></svg>
        <span>{{ isEn ? 'This certificate was revoked' : 'Acest certificat a fost revocat' }}</span>
      </div>
      <p class="verify-body verify-small">
        {{ isEn ? 'QualiAdept revoked this certificate. It is no longer valid.' : 'QualiAdept a revocat acest certificat. Nu mai este valid.' }}
        <template v-if="cert"> ID <span class="verify-code">{{ cert.certificate_code }}</span></template>
      </p>
    </article>

    <article v-else-if="result && result.status === 'private'" class="verify-card">
      <div class="verify-status verify-status-warn" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        <span>{{ isEn ? 'This certificate is private' : 'Acest certificat este privat' }}</span>
      </div>
      <p class="verify-body verify-small">
        {{ isEn
          ? 'The certificate exists, but its holder chose not to show it publicly (GDPR). Ask the holder to make it public or to send you the PDF.'
          : 'Certificatul există, dar titularul a ales să nu-l arate public (GDPR). Cere-i titularului să-l facă public sau să-ți trimită PDF-ul.' }}
      </p>
    </article>

    <article v-else-if="result && result.status === 'not_found'" class="verify-card">
      <div class="verify-status verify-status-warn verify-pill-bad" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></svg>
        <span>{{ isEn ? 'No certificate found with the ID' : 'Nu am găsit niciun certificat cu ID-ul' }} {{ lookedUp }}</span>
      </div>
      <p class="verify-body verify-small">
        {{ isEn
          ? 'Check the letters and digits on the certificate. If the holder made the certificate private, it no longer shows here. Questions:'
          : 'Verifică literele și cifrele de pe certificat. Dacă titularul a ascuns certificatul, el nu mai apare aici. Pentru întrebări:' }}
        <a href="mailto:george@qualiadept.eu">george@qualiadept.eu</a>
      </p>
    </article>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import { verifyCertificateById, buildVerifyUrl } from '../certificationClient.mjs'
import { openPrintableCertificate } from '../certificatePdf.mjs'

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const inputCode = ref('')
const lookedUp = ref('')
const loading = ref(false)
const result = ref(null)
const copied = ref(false)

const cert = computed(() => result.value?.certificate || null)
const courseTitle = computed(() => {
  if (!cert.value) return ''
  return isEn.value ? (cert.value.course_title_en || cert.value.course_title_ro) : (cert.value.course_title_ro || cert.value.course_title_en)
})
const courseHref = computed(() =>
  cert.value?.course_slug ? `/${isEn.value ? 'en' : 'ro'}/sessions/${cert.value.course_slug}/syllabus` : ''
)
const skills = computed(() => (cert.value ? (isEn.value ? cert.value.skills_en : cert.value.skills_ro) || [] : []))
const disclaimer = computed(() => (cert.value ? (isEn.value ? cert.value.disclaimer_en : cert.value.disclaimer_ro) || '' : ''))
const todayLabel = computed(() => formatDate(new Date().toISOString()))

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(isEn.value ? 'en-GB' : 'ro-RO', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return iso
  }
}

async function runLookup() {
  const code = inputCode.value.trim().toUpperCase()
  if (!code) return
  loading.value = true
  result.value = null
  copied.value = false
  lookedUp.value = code
  try {
    result.value = await verifyCertificateById(code)
  } catch {
    result.value = { status: 'not_found' }
  } finally {
    loading.value = false
  }
}

function printCert() {
  if (cert.value) openPrintableCertificate(cert.value, isEn.value ? 'en' : 'ro')
}

async function copyLink() {
  if (!cert.value || typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(buildVerifyUrl(cert.value.certificate_code, isEn.value ? 'en' : 'ro'))
    copied.value = true
    setTimeout(() => { copied.value = false }, 2500)
  } catch {}
}

onMounted(() => {
  if (typeof window === 'undefined') return
  const id = new URLSearchParams(window.location.search).get('id')
  if (id) {
    inputCode.value = id.trim().toUpperCase()
    runLookup()
  }
})
</script>

<style scoped>
.verify-shell { max-width: 760px; margin: 20px 0 8px; font-family: var(--qa-font-body, inherit); color: var(--qa-ink); }
.verify-search { display: flex; gap: 10px; flex-wrap: wrap; }
.verify-search input {
  flex: 1 1 260px;
  min-height: 48px;
  padding: 0 16px;
  border-radius: var(--qa-radius-md, 12px);
  border: 1px solid var(--qa-line-strong);
  background: var(--qa-surface);
  color: var(--qa-ink);
  font-family: var(--qa-font-mono, ui-monospace, monospace);
  font-size: 15px;
}
.verify-search input:focus { outline: 2px solid var(--qa-accent); outline-offset: 1px; }
.verify-hint { margin: 8px 0 26px !important; font-size: 14px; color: var(--qa-ink-3); }
.v-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 48px; padding: 0 22px;
  border-radius: var(--qa-radius-md, 12px);
  border: 1px solid transparent;
  font: inherit; font-weight: 700; font-size: 15px;
  cursor: pointer; white-space: nowrap;
}
.v-btn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; }
.v-btn-primary { background: var(--qa-button, var(--qa-accent)); color: var(--qa-on-accent, #fff); }
.v-btn-primary:hover { background: var(--qa-accent-hover, var(--qa-accent)); }
.v-btn-primary:disabled { opacity: 0.6; cursor: wait; }
.v-btn-ghost { background: var(--qa-surface); color: var(--qa-ink); border-color: var(--qa-line-strong); }
.v-btn-ghost:hover { background: var(--qa-bg-soft); }
.verify-card { border: 1px solid var(--qa-line); border-radius: var(--qa-radius-lg, 16px); background: var(--qa-surface); overflow: hidden; margin-bottom: 18px; }
.verify-status { display: flex; align-items: center; gap: 12px; padding: 14px 22px; font-weight: 700; background: var(--qa-success-tint, #E7F5EE); color: var(--qa-success); }
.verify-status svg { width: 22px; height: 22px; flex: none; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.verify-status small { margin-left: auto; font-weight: 500; font-size: 13px; color: var(--qa-ink-2); }
.verify-status-warn { background: var(--qa-warning-tint); color: var(--qa-warning); }
.verify-status-bad { background: var(--qa-danger-tint); color: var(--qa-danger); }
.verify-body { padding: 24px 28px 26px; margin: 0 !important; }
.verify-small { font-size: 15px; color: var(--qa-ink-2); line-height: 1.6; }
.verify-label { margin: 0 0 6px !important; font-size: 13px; color: var(--qa-ink-3); }
.verify-name {
  margin: 0 0 6px !important; padding: 0 !important; border: 0 !important;
  font-family: var(--qa-font-display, inherit); font-size: 34px; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; color: var(--qa-ink);
}
.verify-course-line { margin: 0 !important; font-size: 16px; color: var(--qa-ink-2); line-height: 1.6; }
.verify-course { font-size: 18px; font-weight: 700; color: var(--qa-accent) !important; text-decoration: none !important; }
.verify-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); border-top: 1px solid var(--qa-line); border-bottom: 1px solid var(--qa-line); margin: 22px 0; }
.verify-metrics div { padding: 14px 16px; border-right: 1px solid var(--qa-line); }
.verify-metrics div:last-child { border-right: 0; }
.verify-metrics b { display: block; font-family: var(--qa-font-display, inherit); font-size: 26px; line-height: 1.1; color: var(--qa-ink); }
.verify-metrics span { font-size: 13px; color: var(--qa-ink-3); }
.verify-skills { display: flex; flex-wrap: wrap; gap: 8px; }
.verify-skill { font-size: 13px; font-weight: 600; color: var(--qa-ink-2); background: var(--qa-bg-soft); border: 1px solid var(--qa-line); padding: 5px 11px; border-radius: 999px; }
.verify-issuer { display: flex; gap: 14px; align-items: flex-start; background: var(--qa-bg-soft); border-radius: var(--qa-radius-md, 12px); padding: 14px 16px; margin: 22px 0 20px; }
.verify-issuer svg { width: 20px; height: 20px; flex: none; fill: none; stroke: var(--qa-ink-3); stroke-width: 2; margin-top: 2px; }
.verify-issuer p { margin: 0 !important; font-size: 14px; line-height: 1.6; color: var(--qa-ink-2); }
.verify-issuer b { color: var(--qa-ink); }
.verify-code { font-family: var(--qa-font-mono, ui-monospace, monospace); font-size: 13.5px; background: var(--qa-surface); border: 1px solid var(--qa-line); padding: 2px 7px; border-radius: 7px; color: var(--qa-ink); }
.verify-actions { display: flex; flex-wrap: wrap; gap: 10px; }
@media (max-width: 640px) {
  .verify-body { padding: 20px 18px 22px; }
  .verify-name { font-size: 28px; }
  .verify-status small { display: none; }
  .verify-metrics div:nth-child(2n) { border-right: 0; }
}
</style>
