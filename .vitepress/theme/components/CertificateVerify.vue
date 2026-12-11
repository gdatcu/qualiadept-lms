<template>
  <div class="verify-shell">
    <form class="verify-search-bar" @submit.prevent="runLookup">
      <input
        type="text"
        v-model="inputCode"
        :placeholder="isEn ? 'Enter Certificate ID (e.g. QA-2026-SEC-7K3M9P)' : 'Introdu ID-ul certificatului (ex. QA-2026-SEC-7K3M9P)'"
        aria-label="Certificate ID"
      />
      <button type="submit" class="verify-btn" :disabled="loading">
        {{ loading ? (isEn ? 'Verifying...' : 'Se verifică...') : (isEn ? 'Verify Certificate' : 'Verifică Certificatul') }}
      </button>
    </form>

    <div v-if="result && result.status === 'valid' && result.certificate" class="verify-card verify-valid">
      <div class="verify-status-header">
        <span class="verify-pill verify-pill-ok">✅ {{ isEn ? 'AUTHENTIC & VALID' : 'AUTENTIC ȘI VALID' }}</span>
        <span class="verify-code">{{ result.certificate.certificate_code }}</span>
      </div>

      <h2>{{ result.certificate.holder_name }}</h2>
      <p class="verify-course">{{ isEn ? result.certificate.course_title_en : result.certificate.course_title_ro }}</p>

      <div class="verify-metrics">
        <div><strong>{{ result.certificate.hours_invested }}h</strong> {{ isEn ? 'Verified Curriculum' : 'Ore Verificate' }}</div>
        <div><strong>{{ result.certificate.exam_score_pct }}%</strong> {{ isEn ? 'Exam Score' : 'Scor Examen' }}</div>
        <div v-if="result.certificate.practical_total_count > 0">
          <strong>{{ result.certificate.practical_passed_count }}/{{ result.certificate.practical_total_count }}</strong> {{ isEn ? 'Practical Exam Challenges' : 'Provocări Practice Examen' }}
        </div>
        <div v-if="result.certificate.labs_completed > 0">
          <strong>{{ result.certificate.labs_completed }}</strong> {{ isEn ? 'Course Labs' : 'Lab-uri Curs' }}
        </div>
        <div>
          {{ isEn ? 'Issued:' : 'Emis la:' }}
          <strong>{{ formatDate(result.certificate.issued_at) }}</strong>
        </div>
      </div>

      <div class="verify-skills">
        <span
          v-for="skill in (isEn ? result.certificate.skills_en : result.certificate.skills_ro)"
          :key="skill"
          class="verify-skill"
        >{{ skill }}</span>
      </div>

      <p class="verify-disclaimer">
        {{ isEn ? result.certificate.disclaimer_en : result.certificate.disclaimer_ro }}
      </p>

      <button type="button" class="verify-btn" @click="printCert">
        {{ isEn ? 'Print / Save PDF' : 'Tipărește / Salvează PDF' }}
      </button>
    </div>

    <div v-else-if="result && result.status === 'revoked'" class="verify-card verify-revoked">
      <span class="verify-pill verify-pill-bad">⛔ {{ isEn ? 'REVOKED' : 'REVOCAT' }}</span>
      <p>{{ isEn ? 'This certificate has been revoked by QualiAdept Academy.' : 'Acest certificat a fost revocat de QualiAdept Academy.' }}</p>
    </div>

    <div v-else-if="result && result.status === 'private'" class="verify-card">
      <span class="verify-pill">🔒 {{ isEn ? 'PRIVATE CERTIFICATE' : 'CERTIFICAT PRIVAT' }}</span>
      <p>{{ isEn ? 'This certificate exists, but the holder has chosen to keep it private (GDPR).' : 'Acest certificat există, dar titularul a ales să îl păstreze privat (GDPR).' }}</p>
    </div>

    <div v-else-if="result && result.status === 'not_found'" class="verify-card verify-revoked">
      <span class="verify-pill verify-pill-bad">❌ {{ isEn ? 'NOT FOUND' : 'INEXISTENT' }}</span>
      <p>{{ isEn ? 'No QualiAdept Academy certificate matches this ID.' : 'Nu există niciun certificat QualiAdept Academy cu acest ID.' }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vitepress'
import { verifyCertificateById } from '../certificationClient.mjs'
import { openPrintableCertificate } from '../certificatePdf.mjs'

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const inputCode = ref('')
const loading = ref(false)
const result = ref(null)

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

async function runLookup() {
  const code = inputCode.value.trim().toUpperCase()
  if (!code) return
  loading.value = true
  result.value = null
  try {
    result.value = await verifyCertificateById(code)
  } catch (err) {
    result.value = { status: err.status === 404 ? 'not_found' : 'not_found' }
  } finally {
    loading.value = false
  }
}

function printCert() {
  if (result.value?.certificate) {
    openPrintableCertificate(result.value.certificate, isEn.value ? 'en' : 'ro')
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    if (id) {
      inputCode.value = id.trim().toUpperCase()
      runLookup()
    }
  }
})
</script>

<style scoped>
.verify-shell { max-width: 780px; margin: 1.5rem 0; }
.verify-search-bar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 1.25rem; }
.verify-search-bar input {
  flex: 1 1 280px;
  padding: 0.7rem 1rem;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-family: monospace;
  font-size: 0.95rem;
}
.verify-btn {
  padding: 0.7rem 1.25rem;
  border-radius: 10px;
  border: none;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
.verify-card {
  padding: 1.5rem;
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}
.verify-valid { border-color: rgba(16, 185, 129, 0.45); }
.verify-revoked { border-color: rgba(239, 68, 68, 0.45); }
.verify-status-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.verify-pill { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 0.8rem; font-weight: 700; background: var(--vp-c-default-soft); }
.verify-pill-ok { background: rgba(16, 185, 129, 0.16); color: #10b981; }
.verify-pill-bad { background: rgba(239, 68, 68, 0.16); color: #ef4444; }
.verify-code { font-family: monospace; font-weight: 700; color: var(--vp-c-brand-1); }
.verify-course { font-weight: 700; color: var(--vp-c-brand-1); margin-top: 0.25rem; }
.verify-metrics { display: flex; flex-wrap: wrap; gap: 16px; margin: 1rem 0; font-size: 0.92rem; }
.verify-skills { display: flex; flex-wrap: wrap; gap: 7px; margin: 1rem 0; }
.verify-skill { padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); }
.verify-disclaimer { font-size: 0.82rem; color: var(--vp-c-text-2); margin: 1rem 0; }
</style>
