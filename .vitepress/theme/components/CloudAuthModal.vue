<template>
  <teleport to="body">
    <transition name="qa-auth-fade">
      <div
        v-if="isOpen"
        class="qa-auth-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="isEn ? 'Create your free QualiAdept account' : 'Creează-ți contul gratuit QualiAdept'"
        @click.self="closeModal"
      >
        <div class="qa-auth-modal">
          <div class="qam-head">
            <span class="qam-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="6"/>
                <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
              </svg>
            </span>
            <div class="qam-head-copy">
              <h3 class="qam-title">
                {{ isEn ? 'Free account: certificate + saved progress' : 'Cont gratuit: certificat + progres salvat' }}
              </h3>
              <p class="qam-sub">
                {{ isEn
                  ? 'Earn a verifiable QualiAdept certificate you can add to LinkedIn, and keep your lessons, ISTQB scores, bookmarks and code saved on phone and laptop.'
                  : 'Obții un certificat QualiAdept verificabil, pe care îl poți adăuga pe LinkedIn, iar lecțiile, scorurile ISTQB, favoritele și codul tău rămân salvate pe telefon și laptop.'
                }}
              </p>
            </div>
            <button type="button" class="qam-close" @click="closeModal" :aria-label="isEn ? 'Close' : 'Închide'">×</button>
          </div>

          <div class="qam-actions">
            <button type="button" class="qam-btn qam-btn-primary" @click="goRegister">
              <span>{{ isEn ? 'Create Free Account (30s) →' : 'Creează Cont Gratuit (30 sec) →' }}</span>
              <small>{{ isEn ? 'New to QualiAdept · No credit card' : 'Cont nou · Fără card bancar' }}</small>
            </button>

            <button type="button" class="qam-btn qam-btn-secondary" @click="goLogin">
              <span>{{ isEn ? 'I already have an account · Log In →' : 'Am deja cont · Autentificare →' }}</span>
              <small>{{ isEn ? 'Restore your synced cloud progress' : 'Restaurează progresul salvat în cloud' }}</small>
            </button>
          </div>

          <p class="qam-footnote">
            {{ isEn
              ? 'Any progress already made in this browser merges automatically once you sign in.'
              : 'Progresul lucrat deja în acest browser se păstrează și se combină automat la conectare.'
            }}
          </p>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import { normalizeSource, withSignupSource } from '../analytics.mjs'

const route = useRoute()
const router = useRouter()
const isOpen = ref(false)
const signupSource = ref('cloud_modal')

const isEn = computed(() => (route.path || '').startsWith('/en/'))

function openModal(event) {
  signupSource.value = normalizeSource(event?.detail?.source) || 'cloud_modal'
  isOpen.value = true
}

function closeModal() {
  isOpen.value = false
}

function navigateTo(target) {
  isOpen.value = false
  if (router?.go) {
    router.go(target)
  } else if (typeof window !== 'undefined') {
    window.location.href = target
  }
}

function goRegister() {
  navigateTo(withSignupSource(isEn.value ? '/en/auth?mode=register' : '/ro/auth?mode=register', signupSource.value))
}

function goLogin() {
  navigateTo(isEn.value ? '/en/auth' : '/ro/auth')
}

function handleKeydown(e) {
  if (e.key === 'Escape' && isOpen.value) closeModal()
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-open-auth-modal', openModal)
    window.addEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-open-auth-modal', openModal)
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<style scoped>
.qa-auth-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(6, 12, 22, 0.65);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.qa-auth-modal {
  width: 100%;
  max-width: 430px;
  border-radius: 18px;
  padding: 22px;
  background: var(--qa-surface-card, var(--vp-c-bg));
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  box-shadow: 0 28px 64px -20px rgba(0, 0, 0, 0.45);
  font-family: 'Plus Jakarta Sans', var(--vp-font-family-base), sans-serif;
}

.qam-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.qam-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: rgba(20, 110, 245, 0.14);
  border: 1px solid rgba(20, 110, 245, 0.3);
  color: #146EF5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qam-head-copy {
  flex: 1;
}

.qam-title {
  margin: 0 0 4px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 16.5px !important;
  font-weight: 800 !important;
  line-height: 1.25 !important;
  color: var(--vp-c-text-1) !important;
}

.qam-sub {
  margin: 0;
  font-size: 12.8px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.qam-close {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}

.qam-close:hover {
  color: var(--vp-c-text-1);
  background: var(--qa-surface-recessed, var(--vp-c-bg-soft));
}

.qam-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qam-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  padding: 13px 16px;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}

.qam-btn span {
  font-size: 14px;
  font-weight: 800;
}

.qam-btn small {
  font-size: 11.8px;
  font-weight: 500;
}

.qam-btn-primary {
  border: none;
  background: linear-gradient(135deg, #146EF5 0%, #0B55CC 100%);
  color: #ffffff;
  box-shadow: 0 10px 24px -10px rgba(20, 110, 245, 0.65);
}

.qam-btn-primary small {
  color: rgba(255, 255, 255, 0.84);
}

.qam-btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px -10px rgba(20, 110, 245, 0.78);
}

.qam-btn-secondary {
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-recessed, var(--vp-c-bg-soft));
  color: var(--vp-c-text-1);
}

.qam-btn-secondary small {
  color: var(--vp-c-text-2);
}

.qam-btn-secondary:hover {
  border-color: #146EF5;
  transform: translateY(-1px);
}

.qam-footnote {
  margin: 14px 0 0;
  font-size: 11.5px;
  line-height: 1.48;
  color: var(--vp-c-text-3);
  text-align: center;
}

.qa-auth-fade-enter-active,
.qa-auth-fade-leave-active {
  transition: opacity 0.16s ease;
}

.qa-auth-fade-enter-from,
.qa-auth-fade-leave-to {
  opacity: 0;
}
</style>
