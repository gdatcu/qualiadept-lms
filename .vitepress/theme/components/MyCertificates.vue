<template>
  <div class="my-certs-shell">
    <div v-if="loading" class="mc-card mc-center">
      <p class="mc-muted">{{ isEn ? 'Loading your certificates…' : 'Se încarcă certificatele tale…' }}</p>
    </div>

    <!-- P1-6: guests get a free sign-up first (src=my_certificates), login second -->
    <div v-else-if="!isAuthenticated" class="mc-card mc-center">
      <h2 class="mc-h">{{ isEn ? 'Create a free account for your certificates' : 'Creează un cont gratuit pentru certificatele tale' }}</h2>
      <p class="mc-muted">
        {{ isEn
          ? 'Your certificates are kept in your QualiAdept account: from here you download them as PDF, add them to LinkedIn and choose whether they can be verified publicly. The account is free, no credit card.'
          : 'Certificatele se păstrează în contul tău QualiAdept: de aici le descarci ca PDF, le adaugi pe LinkedIn și alegi dacă pot fi verificate public. Contul este gratuit, fără card.' }}
      </p>
      <div class="mc-actions my-certs-auth-actions">
        <button type="button" class="mc-btn mc-btn-primary my-certs-signup-btn" @click="triggerRegister">
          {{ isEn ? 'Create free account' : 'Creează cont gratuit' }}
        </button>
        <button type="button" class="mc-btn mc-btn-ghost my-certs-login-btn" @click="triggerLogin">
          {{ isEn ? 'I already have an account · Log in' : 'Am deja cont · Autentificare' }}
        </button>
      </div>
    </div>

    <div v-else-if="errorMessage" class="mc-card">
      <p class="mc-error">{{ errorMessage }}</p>
      <button type="button" class="mc-btn mc-btn-ghost" @click="loadCertificates">{{ isEn ? 'Try again' : 'Încearcă din nou' }}</button>
    </div>

    <div v-else-if="certificates.length === 0" class="mc-card mc-center mc-empty">
      <h2 class="mc-h">{{ isEn ? 'You have no certificate yet' : 'Încă nu ai niciun certificat' }}</h2>
      <p class="mc-muted">
        {{ isEn
          ? 'Go through the Security Testing (OWASP Top 10) course, solve the labs and take the exam. The certificate shows up here right after you pass.'
          : 'Parcurge cursul Security Testing (OWASP Top 10), rezolvă laboratoarele și susține examenul. Certificatul apare aici imediat după promovare.' }}
      </p>
      <a :href="isEn ? '/en/sessions/security-testing-owasp/certification' : '/ro/sessions/security-testing-owasp/certification'" class="mc-btn mc-btn-primary">
        {{ isEn ? 'See the OWASP exam' : 'Vezi examenul OWASP' }}
      </a>
    </div>

    <template v-else>
      <p class="mc-count">
        {{ certificates.length }} {{ certificates.length === 1 ? (isEn ? 'certificate issued' : 'certificat emis') : (isEn ? 'certificates issued' : 'certificate emise') }}
      </p>
      <article v-for="cert in certificates" :key="cert.certificate_code" class="mc-card mc-item" data-testid="my-cert">
        <div class="mc-thumb" aria-hidden="true">
          <img src="/logo-wordmark.svg" alt="" />
          <span class="mc-thumb-k">{{ isEn ? 'CERTIFICATE' : 'CERTIFICAT' }}</span>
          <span class="mc-thumb-n">{{ cert.holder_name }}</span>
          <span class="mc-thumb-c">{{ title(cert) }}</span>
          <i class="mc-thumb-qr"></i>
        </div>
        <div class="mc-info">
          <div class="mc-row mc-between">
            <span class="my-certs-code">{{ cert.certificate_code }}</span>
            <span v-if="cert.status !== 'valid'" class="mc-revoked">{{ isEn ? 'Revoked' : 'Revocat' }}</span>
            <span v-else class="mc-date">{{ isEn ? 'issued on' : 'emis pe' }} {{ formatDate(cert.issued_at) }}</span>
          </div>
          <h3 class="mc-title">{{ title(cert) }}</h3>
          <p class="mc-facts">
            {{ cert.hours_invested }} h {{ isEn ? 'verified study' : 'studiu verificat' }}
            · {{ cert.exam_score_pct }}% {{ isEn ? 'on the exam' : 'la examen' }}
            <template v-if="cert.practical_total_count > 0">
              · {{ cert.practical_passed_count }} {{ isEn ? 'of' : 'din' }} {{ cert.practical_total_count }} {{ isEn ? 'practical challenges' : 'provocări practice' }}
            </template>
          </p>
          <div class="mc-actions">
            <button type="button" class="mc-btn mc-btn-primary mc-sm" @click="downloadPdf(cert, isEn ? 'en' : 'ro')">
              {{ isEn ? 'Download PDF' : 'Descarcă PDF' }}
            </button>
            <button type="button" class="mc-btn mc-btn-ghost mc-sm" @click="downloadPdf(cert, isEn ? 'ro' : 'en')">
              {{ isEn ? 'PDF in Romanian' : 'PDF în engleză' }}
            </button>
            <a :href="buildLinkedInCertUrl(cert, isEn ? 'en' : 'ro')" target="_blank" rel="noopener noreferrer" class="mc-btn mc-btn-ghost mc-sm my-certs-btn-linkedin">
              {{ isEn ? 'Add to LinkedIn' : 'Adaugă pe LinkedIn' }}
            </a>
            <button type="button" class="mc-btn mc-btn-ghost mc-sm" @click="copyLink(cert)">
              {{ copiedCode === cert.certificate_code ? (isEn ? 'Link copied' : 'Link copiat') : (isEn ? 'Copy link' : 'Copiază linkul') }}
            </button>
          </div>
          <div class="mc-row mc-between mc-privacy">
            <label class="my-certs-toggle">
              <input
                type="checkbox"
                :checked="cert.is_public"
                :disabled="updatingCode === cert.certificate_code"
                @change="onToggleVisibility(cert, $event.target.checked)"
              />
              <span class="mc-switch" aria-hidden="true"></span>
              <span>{{ cert.is_public
                ? (isEn ? 'Publicly visible via link and QR code' : 'Vizibil public prin link și cod QR')
                : (isEn ? 'Private: only you can see it' : 'Privat: doar tu îl vezi') }}</span>
            </label>
            <a :href="buildVerifyUrl(cert.certificate_code, isEn ? 'en' : 'ro')" class="mc-link">
              {{ isEn ? 'See the verification page →' : 'Vezi pagina de verificare →' }}
            </a>
          </div>
        </div>
      </article>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import {
  buildLinkedInCertUrl,
  buildVerifyUrl,
  listMyCertificates,
  updateCertificateVisibility
} from '../certificationClient.mjs'
import { openPrintableCertificate } from '../certificatePdf.mjs'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'
import { withSignupSource } from '../analytics.mjs'

const route = useRoute()
const router = useRouter()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const loading = ref(true)
const isAuthenticated = ref(false)
const errorMessage = ref('')
const certificates = ref([])
const updatingCode = ref('')
const copiedCode = ref('')

function title(cert) {
  return isEn.value ? (cert.course_title_en || cert.course_title_ro) : (cert.course_title_ro || cert.course_title_en)
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(isEn.value ? 'en-GB' : 'ro-RO', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return iso
  }
}

function triggerRegister() {
  // P1-6: the route guard records signup_click and opens Kinde sign-up in this language;
  // after Kinde, P1-3 brings the visitor back to this page
  const target = withSignupSource(isEn.value ? '/en/auth?mode=register' : '/ro/auth?mode=register', 'my_certificates')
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

async function loadCertificates() {
  loading.value = true
  errorMessage.value = ''
  const user = getAuthenticatedUser()
  isAuthenticated.value = Boolean(user)
  if (!user) {
    loading.value = false
    return
  }
  try {
    const res = await listMyCertificates()
    certificates.value = res.certificates || []
  } catch (err) {
    errorMessage.value = err.message
  } finally {
    loading.value = false
  }
}

function downloadPdf(cert, lang) {
  openPrintableCertificate(cert, lang)
}

async function copyLink(cert) {
  if (typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(buildVerifyUrl(cert.certificate_code, isEn.value ? 'en' : 'ro'))
    copiedCode.value = cert.certificate_code
    setTimeout(() => { copiedCode.value = '' }, 2500)
  } catch {}
}

async function onToggleVisibility(cert, isPublic) {
  updatingCode.value = cert.certificate_code
  try {
    const res = await updateCertificateVisibility({ certificateCode: cert.certificate_code, isPublic })
    if (res.updated) cert.is_public = res.updated.is_public
  } finally {
    updatingCode.value = ''
  }
}

onMounted(() => {
  loadCertificates()
})
</script>

<style scoped>
.my-certs-shell { margin: 16px 0 8px; max-width: 860px; font-family: var(--qa-font-body, inherit); color: var(--qa-ink); }
.mc-card { border: 1px solid var(--qa-line); border-radius: var(--qa-radius-lg, 16px); background: var(--qa-surface); padding: 24px; margin-bottom: 18px; }
.mc-center { text-align: center; }
.mc-empty { border-style: dashed; }
.mc-h { margin: 0 0 6px !important; padding: 0 !important; border: 0 !important; font-family: var(--qa-font-display, inherit); font-size: 20px; font-weight: 800; letter-spacing: -0.01em; color: var(--qa-ink); }
.mc-muted { margin: 0 auto 16px !important; max-width: 520px; font-size: 15px; line-height: 1.6; color: var(--qa-ink-2); }
.mc-error { color: var(--qa-danger); margin: 0 0 12px !important; }
.mc-count { margin: 0 0 14px !important; font-size: 15px; color: var(--qa-ink-3); }
.mc-item { display: grid; grid-template-columns: 200px 1fr; gap: 24px; align-items: start; padding: 22px; }
.mc-thumb { position: relative; aspect-ratio: 1.414; border: 1px solid #E3E8F0; border-radius: 10px; background: #fff; padding: 12px; display: flex; flex-direction: column; gap: 3px; overflow: hidden; color: #5B6676; font-size: 8px; line-height: 1.3; }
.mc-thumb img { height: 11px; width: auto; align-self: flex-start; }
.mc-thumb-k { margin-top: 8px; font-weight: 800; letter-spacing: 0.1em; color: #1262DC; }
.mc-thumb-n { font-family: var(--qa-font-display, inherit); font-size: 13px; font-weight: 800; color: #14213D; }
.mc-thumb-c { max-width: 72%; }
.mc-thumb-qr { position: absolute; right: 10px; bottom: 10px; width: 24px; height: 24px; background: repeating-linear-gradient(90deg, #14213D 0 3px, #fff 3px 5px); }
.mc-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mc-between { justify-content: space-between; }
.my-certs-code { font-family: var(--qa-font-mono, ui-monospace, monospace); font-size: 13.5px; background: var(--qa-bg-soft); border: 1px solid var(--qa-line); padding: 2px 8px; border-radius: 7px; color: var(--qa-ink); }
.mc-date { font-size: 14px; color: var(--qa-ink-3); }
.mc-revoked { font-size: 13px; font-weight: 700; color: var(--qa-danger); background: var(--qa-danger-tint); padding: 3px 10px; border-radius: 999px; }
.mc-title { margin: 10px 0 4px !important; font-family: var(--qa-font-display, inherit); font-size: 21px; font-weight: 700; line-height: 1.3; color: var(--qa-ink); }
.mc-facts { margin: 0 0 16px !important; font-size: 14px; color: var(--qa-ink-3); }
.mc-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.mc-center .mc-actions { justify-content: center; }
.mc-btn {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 44px; padding: 0 20px;
  border-radius: var(--qa-radius-md, 12px); border: 1px solid transparent;
  font: inherit; font-weight: 700; font-size: 15px;
  text-decoration: none !important; cursor: pointer; white-space: nowrap;
}
.mc-sm { min-height: 38px; padding: 0 14px; font-size: 14px; border-radius: 10px; }
.mc-btn-primary { background: var(--qa-button, var(--qa-accent)); color: var(--qa-on-accent, #fff) !important; }
.mc-btn-primary:hover { background: var(--qa-accent-hover, var(--qa-accent)); }
.mc-btn-ghost { background: var(--qa-surface); color: var(--qa-ink) !important; border-color: var(--qa-line-strong); }
.mc-btn-ghost:hover { background: var(--qa-bg-soft); }
.mc-privacy { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--qa-line); }
.my-certs-toggle { display: inline-flex; align-items: center; gap: 10px; font-size: 14px; color: var(--qa-ink-2); cursor: pointer; position: relative; }
.my-certs-toggle input { position: absolute; left: 0; top: 50%; transform: translateY(-50%); z-index: 1; opacity: 0; width: 38px; height: 22px; margin: 0; cursor: pointer; }
.mc-switch { flex: none; width: 38px; height: 22px; border-radius: 99px; background: var(--qa-line-strong); position: relative; transition: background 0.15s; }
.mc-switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: left 0.15s; }
.my-certs-toggle input:checked + .mc-switch { background: var(--qa-success); }
.my-certs-toggle input:checked + .mc-switch::after { left: 19px; }
.my-certs-toggle input:focus-visible + .mc-switch { outline: 2px solid var(--qa-accent); outline-offset: 2px; }
.my-certs-toggle input:disabled + .mc-switch { opacity: 0.6; }
.mc-link { font-size: 14px; font-weight: 600; color: var(--qa-accent) !important; text-decoration: none !important; }
@media (max-width: 720px) {
  .mc-item { grid-template-columns: 1fr; }
  .mc-thumb { max-width: 240px; }
}
</style>
