<template>
  <div class="my-certs-shell">
    <div v-if="loading" class="my-certs-card my-certs-center">
      <p>{{ isEn ? 'Loading your verified certificates...' : 'Se încarcă certificatele tale verificate...' }}</p>
    </div>

    <div v-else-if="!isAuthenticated" class="my-certs-card my-certs-center">
      <h3>{{ isEn ? 'Sign in to view your certificates' : 'Autentifică-te pentru a vedea certificatele tale' }}</h3>
      <p class="my-certs-muted">
        {{ isEn
          ? 'Sign in with your QualiAdept account to download PDF certificates, share them on LinkedIn, or manage GDPR public verification settings.'
          : 'Autentifică-te în contul tău QualiAdept pentru a descărca certificatele PDF, a le adăuga pe LinkedIn sau a gestiona vizibilitatea publică (GDPR).' }}
      </p>
      <button type="button" class="my-certs-btn my-certs-btn-primary" @click="triggerLogin">
        {{ isEn ? 'Sign in' : 'Autentificare' }}
      </button>
    </div>

    <div v-else-if="errorMessage" class="my-certs-card">
      <p class="my-certs-error">{{ errorMessage }}</p>
      <button type="button" class="my-certs-btn" @click="loadCertificates">
        {{ isEn ? 'Retry' : 'Reîncearcă' }}
      </button>
    </div>

    <div v-else-if="certificates.length === 0" class="my-certs-card my-certs-center">
      <h3>{{ isEn ? 'No certificates earned yet' : 'Nu ai obținut încă niciun certificat' }}</h3>
      <p class="my-certs-muted">
        {{ isEn
          ? 'Complete a course and pass its server-graded certification exam to earn a publicly verifiable QualiAdept Academy certificate.'
          : 'Finalizează un curs și promovează examenul de certificare notat pe server pentru a obține un certificat verificabil QualiAdept Academy.' }}
      </p>
      <a
        :href="isEn ? '/en/sessions/security-testing-owasp/certification' : '/ro/sessions/security-testing-owasp/certification'"
        class="my-certs-btn my-certs-btn-primary"
      >
        🎓 {{ isEn ? 'Take Security Testing (OWASP) Certification Exam' : 'Susține Examenul de Certificare — Security Testing (OWASP)' }}
      </a>
    </div>

    <div v-else class="my-certs-grid">
      <article v-for="cert in certificates" :key="cert.certificate_code" class="my-certs-card">
        <div class="my-certs-head">
          <span class="my-certs-pill" :class="cert.status === 'valid' ? 'pill-valid' : 'pill-revoked'">
            {{ cert.status === 'valid'
              ? (isEn ? '✅ Valid' : '✅ Valid')
              : (isEn ? '⛔ Revoked' : '⛔ Revocat') }}
          </span>
          <span class="my-certs-code">{{ cert.certificate_code }}</span>
        </div>

        <h3 class="my-certs-title">{{ isEn ? cert.course_title_en : cert.course_title_ro }}</h3>
        <p class="my-certs-holder">
          {{ cert.holder_name }} · {{ formatDate(cert.issued_at) }}
        </p>

        <div class="my-certs-metrics">
          <span><strong>{{ cert.hours_invested }}h</strong> {{ isEn ? 'Verified' : 'Verificate' }}</span>
          <span><strong>{{ cert.exam_score_pct }}%</strong> {{ isEn ? 'Exam' : 'Examen' }}</span>
          <span v-if="cert.practical_total_count > 0">
            <strong>{{ cert.practical_passed_count }}/{{ cert.practical_total_count }}</strong> {{ isEn ? 'Practical' : 'Practic' }}
          </span>
        </div>

        <div class="my-certs-actions">
          <button type="button" class="my-certs-btn my-certs-btn-primary" @click="downloadPdf(cert, 'ro')">
            PDF (RO)
          </button>
          <button type="button" class="my-certs-btn my-certs-btn-primary" @click="downloadPdf(cert, 'en')">
            PDF (EN)
          </button>
          <a
            :href="buildVerifyUrl(cert.certificate_code, isEn ? 'en' : 'ro')"
            target="_blank"
            rel="noopener noreferrer"
            class="my-certs-btn"
          >{{ isEn ? 'Verify Link' : 'Link Verificare' }}</a>
          <a
            :href="buildLinkedInCertUrl(cert, isEn ? 'en' : 'ro')"
            target="_blank"
            rel="noopener noreferrer"
            class="my-certs-btn my-certs-btn-linkedin"
          >LinkedIn</a>
        </div>

        <div class="my-certs-privacy">
          <label class="my-certs-toggle">
            <input
              type="checkbox"
              :checked="cert.is_public"
              :disabled="updatingCode === cert.certificate_code"
              @change="onToggleVisibility(cert, $event.target.checked)"
            />
            <span>
              {{ isEn ? 'Publicly verifiable via link/QR (GDPR)' : 'Verificabil public prin link/QR (GDPR)' }}
            </span>
          </label>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import {
  buildLinkedInCertUrl,
  buildVerifyUrl,
  listMyCertificates,
  updateCertificateVisibility
} from '../certificationClient.mjs'
import { openPrintableCertificate } from '../certificatePdf.mjs'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const loading = ref(true)
const isAuthenticated = ref(false)
const errorMessage = ref('')
const certificates = ref([])
const updatingCode = ref('')

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(isEn.value ? 'en-US' : 'ro-RO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch {
    return iso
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

async function onToggleVisibility(cert, isPublic) {
  updatingCode.value = cert.certificate_code
  try {
    const res = await updateCertificateVisibility({
      certificateCode: cert.certificate_code,
      isPublic
    })
    if (res.updated) {
      cert.is_public = res.updated.is_public
    }
  } finally {
    updatingCode.value = ''
  }
}

onMounted(() => {
  loadCertificates()
})
</script>

<style scoped>
.my-certs-shell { margin: 1.5rem 0; }
.my-certs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem; }
.my-certs-card {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  padding: 1.35rem;
}
.my-certs-center { text-align: center; }
.my-certs-muted { color: var(--vp-c-text-2); font-size: 0.94rem; margin-bottom: 1rem; }
.my-certs-error { color: #ef4444; }
.my-certs-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 0.5rem; }
.my-certs-pill { font-size: 0.78rem; font-weight: 700; padding: 3px 10px; border-radius: 999px; }
.pill-valid { background: rgba(16, 185, 129, 0.16); color: #10b981; }
.pill-revoked { background: rgba(239, 68, 68, 0.16); color: #ef4444; }
.my-certs-code { font-family: monospace; font-weight: 700; font-size: 0.85rem; color: var(--vp-c-brand-1); }
.my-certs-title { margin: 0.35rem 0 0.25rem; font-size: 1.12rem; }
.my-certs-holder { margin: 0 0 0.85rem; font-size: 0.88rem; color: var(--vp-c-text-2); }
.my-certs-metrics { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.88rem; margin-bottom: 1rem; }
.my-certs-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.my-certs-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}
.my-certs-btn-primary { background: var(--vp-c-brand-1); color: #fff; border-color: transparent; }
.my-certs-btn-linkedin { background: #0a66c2; color: #fff; border-color: transparent; }
.my-certs-privacy { margin-top: 1rem; padding-top: 0.75rem; border-top: 1px solid var(--vp-c-divider); font-size: 0.84rem; }
.my-certs-toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; }
</style>
