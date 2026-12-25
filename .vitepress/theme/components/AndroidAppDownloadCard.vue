<template>
  <!-- Compact Promo Strip (shown at bottom of lessons, syllabi & articles; hidden inside native app & on /android-app) -->
  <div
    v-if="!isNativeApp && variant === 'compact' && !isAndroidLandingPage"
    class="android-compact-strip"
    data-testid="android-apk-compact"
  >
    <div class="acs-left">
      <span class="acs-badge">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/>
        </svg>
        ANDROID APP
      </span>
      <div class="acs-text">
        <strong>
          {{ isEn
            ? 'Study faster on Android — Offline, Cloud Sync & Auto-Updates'
            : 'Învață mai rapid pe Android — Offline, Cloud Sync & Auto-Update'
          }}
        </strong>
        <span>
          {{ isEn
            ? `All ${courseCount} courses + 3,880+ ISTQB questions · 100% Free APK`
            : `Toate cele ${courseCount} cursuri + 3.880+ întrebări ISTQB · APK 100% Gratuit`
          }}
        </span>
      </div>
    </div>
    <div class="acs-actions">
      <a :href="guideUrl" class="acs-guide-btn">
        {{ isEn ? 'How to install' : 'Cum se instalează' }}
      </a>
      <a
        :href="downloadUrl"
        download="qualiadept-lms-latest.apk"
        class="acs-dl-btn"
      >
        {{ isEn ? 'Download APK' : 'Descarcă APK' }}
      </a>
    </div>
  </div>

  <!-- Full Showcase Card (Homepage & /android-app page) -->
  <div v-else-if="!isNativeApp && variant !== 'compact'" class="android-app-card" data-testid="android-apk-card">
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
          ? 'Learn QA anywhere with the QualiAdept Android App'
          : 'Învață QA oriunde cu aplicația QualiAdept pentru Android'
        }}
      </h2>

      <p class="aac-desc">
        {{ isEn
          ? `All ${courseCount} courses, the 3,880+ question ISTQB CTFL v4.0 simulator, and your synced cloud progress packaged in a fast, ad-free Android app with built-in 1-tap auto-updates.`
          : `Toate cele ${courseCount} cursuri, simulatorul ISTQB CTFL v4.0 (3.880+ întrebări) și progresul sincronizat în cloud într-o aplicație Android rapidă, fără reclame, cu auto-update integrat.`
        }}
      </p>

      <div class="aac-perks">
        <div class="aac-perk">
          <strong>{{ isEn ? '⚡ Instant & Offline-Ready' : '⚡ Rapidă & Offline' }}</strong>
          <span>{{ isEn ? 'Lessons & ISTQB simulator cached inside the app.' : 'Lecțiile și simulatorul ISTQB sunt incluse local.' }}</span>
        </div>
        <div class="aac-perk">
          <strong>{{ isEn ? '🔄 Built-In Auto-Update' : '🔄 Auto-Update Integrat' }}</strong>
          <span>{{ isEn ? 'Notifies & updates in-app with 1 tap.' : 'Te anunță și se actualizează direct din aplicație.' }}</span>
        </div>
        <div class="aac-perk">
          <strong>{{ isEn ? '☁️ Cloud Progress Sync' : '☁️ Sincronizare Cloud' }}</strong>
          <span>{{ isEn ? 'Resume seamlessly between phone & laptop.' : 'Continui exact de unde ai rămas între telefon și PC.' }}</span>
        </div>
        <div class="aac-perk">
          <strong>{{ isEn ? '🛡️ 5-Layer CI Verified' : '🛡️ Verificată prin CI 5-Layer' }}</strong>
          <span>{{ isEn ? 'Automated security, E2E & Android tests on every build.' : 'Testată automat (securitate, E2E & emulator Android).' }}</span>
        </div>
      </div>

      <ol class="aac-steps">
        <li>{{ isEn ? 'Tap "Download Latest APK" to save the verified file.' : 'Apasă „Descarcă Ultimul APK” pentru a salva fișierul verificat.' }}</li>
        <li>{{ isEn ? 'Open the downloaded file from your notifications or Downloads.' : 'Deschide fișierul descărcat din notificări sau Descărcări.' }}</li>
        <li>{{ isEn ? 'Allow "Install unknown apps" once for Chrome / your browser.' : 'Permite o singură dată „Instalare aplicații necunoscute” pentru Chrome / browser.' }}</li>
        <li>{{ isEn ? 'Tap Install — future updates happen automatically in-app!' : 'Apasă Instalează — actualizările viitoare se fac automat din aplicație!' }}</li>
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

      <a v-if="showGuideLink && !isAndroidLandingPage" :href="guideUrl" class="aac-guide-link">
        {{ isEn ? 'Full Installation Guide & FAQ →' : 'Ghid Complet de Instalare & Întrebări →' }}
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
import { COURSES_CATALOG } from '../coursesCatalog.mjs'

const courseCount = COURSES_CATALOG.length

const props = defineProps({
  lang: { type: String, default: '' },
  variant: { type: String, default: 'full' },
  showGuideLink: { type: Boolean, default: true }
})

const currentPath = ref('')
const isEn = computed(() => {
  if (props.lang) return props.lang === 'en'
  return currentPath.value.startsWith('/en/')
})
const isAndroidLandingPage = computed(() => currentPath.value.includes('/android-app'))
const guideUrl = computed(() => (isEn.value ? '/en/android-app' : '/ro/android-app'))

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
  currentPath.value = window.location.pathname || ''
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
/* Full Card */
.android-app-card {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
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
  font-size: 0.96rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.aac-perks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.aac-perk {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  font-size: 0.82rem;
}

.aac-perk strong {
  color: var(--vp-c-text-1);
  font-size: 0.84rem;
}

.aac-perk span {
  color: var(--vp-c-text-2);
  line-height: 1.4;
}

.aac-steps {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.88rem;
  color: var(--vp-c-text-2);
}

.aac-actions {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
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

.aac-guide-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1) !important;
  font-weight: 600;
  font-size: 0.9rem;
  text-decoration: none !important;
}

.aac-guide-link:hover {
  border-color: #047857;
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

/* Compact Promo Strip (Doc pages) */
.android-compact-strip {
  margin-top: 24px;
  padding: 16px 20px;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(20, 110, 245, 0.06) 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.acs-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 280px;
}

.acs-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #047857;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  flex-shrink: 0;
}

.acs-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.acs-text strong {
  font-size: 0.92rem;
  color: var(--vp-c-text-1);
}

.acs-text span {
  font-size: 0.82rem;
  color: var(--vp-c-text-2);
}

.acs-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.acs-guide-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1) !important;
  font-weight: 600;
  font-size: 0.84rem;
  text-decoration: none !important;
}

.acs-dl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 8px 16px;
  border-radius: 10px;
  background: #047857;
  color: #ffffff !important;
  font-weight: 700;
  font-size: 0.84rem;
  text-decoration: none !important;
}

.acs-dl-btn:hover {
  background: #065f46;
}

@media (max-width: 820px) {
  .android-app-card {
    grid-template-columns: 1fr;
    padding: 22px;
  }
  .aac-perks {
    grid-template-columns: 1fr;
  }
}
</style>
