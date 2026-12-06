<template>
  <transition name="qa-upd-slide">
    <div v-if="updateAvailable && !dismissed" class="qa-auto-update-banner" role="status" aria-live="polite">
      <div class="qa-upd-copy">
        <strong>
          {{ isEn ? 'New App Version Available' : 'Versiune nouă disponibilă' }}
          <span v-if="remoteInfo?.buildNumber" class="qa-upd-tag">build #{{ remoteInfo.buildNumber }}</span>
        </strong>
        <span v-if="status === 'downloading'" class="qa-upd-sub">
          {{ isEn ? `Downloading update... ${progress}%` : `Se descarcă actualizarea... ${progress}%` }}
        </span>
        <span v-else-if="status === 'installing'" class="qa-upd-sub">
          {{ isEn ? 'Opening Android installer...' : 'Se deschide instalarea Android...' }}
        </span>
        <span v-else-if="status === 'error'" class="qa-upd-sub qa-upd-err">
          {{ isEn ? 'Download failed. Tap to retry.' : 'Descărcarea a eșuat. Încearcă din nou.' }}
        </span>
        <span v-else class="qa-upd-sub">
          {{ isEn
            ? `v${remoteInfo?.version || '1.0.0'} · ${remoteInfo?.sizeMB || ''} MB · Tap to update`
            : `v${remoteInfo?.version || '1.0.0'} · ${remoteInfo?.sizeMB || ''} MB · Apasă pentru actualizare`
          }}
        </span>
      </div>

      <div class="qa-upd-actions">
        <button
          type="button"
          class="qa-upd-btn"
          :disabled="status === 'downloading' || status === 'installing'"
          @click="startUpdate"
        >
          {{ status === 'downloading'
            ? `${progress}%`
            : (isEn ? 'Update' : 'Actualizează')
          }}
        </button>
        <button
          type="button"
          class="qa-upd-close"
          :aria-label="isEn ? 'Dismiss' : 'Închide'"
          @click="dismissed = true"
        >
          ✕
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'

const APK_INFO_URL = 'https://qualiadept.eu/downloads/app/apk-info.json'
const APK_DOWNLOAD_URL = 'https://qualiadept.eu/downloads/app/qualiadept-lms-latest.apk'

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))

const updateAvailable = ref(false)
const dismissed = ref(false)
const remoteInfo = ref(null)
const status = ref('idle')
const progress = ref(0)

function handleUpdateEvent(e) {
  const detail = e?.detail || {}
  if (detail.status) status.value = detail.status
  if (typeof detail.progress === 'number') progress.value = detail.progress
}

function startUpdate() {
  if (typeof window === 'undefined' || !window.QualiAdeptUpdater) return
  status.value = 'downloading'
  progress.value = 0
  window.QualiAdeptUpdater.downloadAndInstallApk(APK_DOWNLOAD_URL)
}

onMounted(async () => {
  if (typeof window === 'undefined') return
  if (!window.Capacitor?.isNativePlatform?.() || !window.QualiAdeptUpdater) return

  window.addEventListener('qualiadept-apk-update', handleUpdateEvent)

  try {
    const installedBuild = Number(window.QualiAdeptUpdater.getInstalledBuildNumber?.() || 0)
    const res = await fetch(APK_INFO_URL, { cache: 'no-store' })
    if (!res.ok) return
    const info = await res.json()
    const remoteBuild = Number(info?.buildNumber || 0)
    if (remoteBuild > installedBuild && installedBuild > 0) {
      remoteInfo.value = info
      updateAvailable.value = true
    }
  } catch {
    // Offline or network unavailable — skip silently
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-apk-update', handleUpdateEvent)
  }
})
</script>

<style scoped>
.qa-auto-update-banner {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 72px;
  z-index: 250;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #0f172a;
  color: #f8fafc;
  border: 1px solid rgba(56, 189, 248, 0.35);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
}

.qa-upd-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font-size: 0.85rem;
}

.qa-upd-tag {
  margin-left: 6px;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
  font-size: 0.72rem;
  font-weight: 700;
}

.qa-upd-sub {
  font-size: 0.76rem;
  color: #cbd5e1;
}

.qa-upd-err {
  color: #fca5a5;
}

.qa-upd-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.qa-upd-btn {
  min-height: 38px;
  padding: 8px 14px;
  border-radius: 10px;
  border: none;
  background: #047857;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.82rem;
  cursor: pointer;
}

.qa-upd-btn:disabled {
  opacity: 0.7;
}

.qa-upd-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: transparent;
  color: #cbd5e1;
  font-size: 0.85rem;
  cursor: pointer;
}
</style>
