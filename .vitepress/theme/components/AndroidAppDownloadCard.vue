<template>
  <div v-if="!isNativeApp" class="android-app-card" data-testid="android-apk-card">
    <div class="aac-copy">
      <div class="aac-badges">
        <span class="aac-pill aac-pill-android">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/>
          </svg>
          {{ isEn ? 'ANDROID MOBILE APP · APK' : 'APLICAȚIE MOBILĂ ANDROID · APK' }}
        </span>
        <span class="aac-pill aac-pill-meta">
          {{ apkMetaLabel }}
        </span>
      </div>

      <h2 class="aac-title">
        {{ isEn
          ? 'Learn QA on the go with the QualiAdept Android App'
          : 'Învață QA oriunde cu aplicația QualiAdept pentru Android'
        }}
      </h2>

      <p class="aac-desc">
        {{ isEn
          ? 'All 8 courses, the 3,880+ question ISTQB CTFL v4.0 simulator, and your local progress packaged in a fast, lightweight native Android APK — automatically rebuilt and tested on every release.'
          : 'Toate cele 8 cursuri, simulatorul ISTQB CTFL v4.0 (3.880+ întrebări) și progresul tău local într-un APK Android rapid și ușor — construit și testat automat la fiecare lansare.'
        }}
      </p>

      <ol class="aac-steps">
        <li>{{ isEn ? 'Download the latest verified APK below.' : 'Descarcă cea mai recentă versiune APK verificată.' }}</li>
        <li>{{ isEn ? 'Tap the downloaded file and allow "Install unknown apps" for your browser.' : 'Deschide fișierul descărcat și permite „Instalare aplicații necunoscute” pentru browser.' }}</li>
        <li>{{ isEn ? 'Launch QualiAdept LMS and sign in optionally for cloud sync.' : 'Deschide QualiAdept LMS și conectează-te opțional pentru sincronizare în cloud.' }}</li>
      </ol>
    </div>

    <div class="aac-actions">
      <a
        :href="downloadUrl"
        download="qualiadept-lms-latest.apk"
        class="aac-download-btn"
        data-testid="android-apk-download-btn"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        <span>{{ isEn ? 'Download Latest APK' : 'Descarcă Ultimul APK' }}</span>
      </a>

      <div class="aac-meta-box">
        <span>{{ isEn ? 'Package:' : 'Pachet:' }} <code>eu.qualiadept.lms</code></span>
        <span v-if="apkInfo?.sizeMB">{{ isEn ? 'Size:' : 'Dimensiune:' }} <strong>{{ apkInfo.sizeMB }} MB</strong></span>
        <span v-if="formattedDate">{{ isEn ? 'Updated:' : 'Actualizat:' }} <strong>{{ formattedDate }}</strong></span>
        <span v-else>{{ isEn ? 'Always up-to-date · 5-Layer CI Verified' : 'Mereu la zi · Verificat prin CI 5-Layer' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  lang: { type: String, default: 'ro' }
})

const isEn = computed(() => props.lang === 'en')
const isNativeApp = ref(false)
const apkInfo = ref(null)

const downloadUrl = computed(() => apkInfo.value?.downloadUrl || '/downloads/app/qualiadept-lms-latest.apk')

const apkMetaLabel = computed(() => {
  if (apkInfo.value?.version) {
    const buildPart = apkInfo.value.buildNumber ? ` (build #${apkInfo.value.buildNumber})` : ''
    return `v${apkInfo.value.version}${buildPart}`
  }
  return isEn.value ? 'Latest Release · Verified' : 'Ultima Versiune · Verificată'
})

const formattedDate = computed(() => {
  if (!apkInfo.value?.builtAt) return ''
  try {
    return new Date(apkInfo.value.builtAt).toLocaleDateString(isEn.value ? 'en-US' : 'ro-RO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return ''
  }
})

onMounted(async () => {
  if (typeof window === 'undefined') return
  if (window.Capacitor?.isNativePlatform?.()) {
    isNativeApp.value = true
    return
  }

  try {
    const res = await fetch('/downloads/app/apk-info.json', { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      if (data && typeof data === 'object') {
        apkInfo.value = data
      }
    }
  } catch {
    // Offline or local dev without built APK metadata — graceful fallback
  }
})
</script>

<style scoped>
.android-app-card {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 28px;
  align-items: center;
  padding: 32px;
  border-radius: 20px;
  border: 1px solid var(--vp-c-divider);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(20, 110, 245, 0.07) 100%);
}

.aac-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.aac-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.aac-pill-android {
  background: #047857;
  color: #ffffff;
}

.aac-pill-meta {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
}

.aac-title {
  margin: 0 0 10px;
  font-size: clamp(1.35rem, 2.2vw, 1.75rem);
  font-weight: 800;
  line-height: 1.25;
  color: var(--vp-c-text-1);
}

.aac-desc {
  margin: 0 0 16px;
  font-size: 0.98rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.aac-steps {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
}

.aac-actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
}

.aac-download-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 48px;
  padding: 14px 24px;
  border-radius: 12px;
  background: #047857;
  color: #ffffff !important;
  font-weight: 700;
  font-size: 1rem;
  text-decoration: none !important;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.aac-download-btn:hover {
  background: #065f46;
  transform: translateY(-1px);
}

.aac-meta-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  font-size: 0.85rem;
  color: var(--vp-c-text-2);
}

.aac-meta-box code {
  font-size: 0.82rem;
  color: var(--vp-c-text-1);
}

@media (max-width: 820px) {
  .android-app-card {
    grid-template-columns: 1fr;
    padding: 22px;
  }
}
</style>
