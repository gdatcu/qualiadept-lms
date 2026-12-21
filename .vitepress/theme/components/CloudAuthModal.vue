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
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="6"/>
                <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
              </svg>
            </span>
            <h3 class="qam-title">
              {{ isEn ? 'Free account: certificate and saved progress' : 'Cont gratuit: certificat și progres salvat' }}
            </h3>
            <button type="button" class="qam-close" @click="closeModal" :aria-label="isEn ? 'Close' : 'Închide'">×</button>
          </div>

          <!-- P1-7: the benefits as three short lines instead of one paragraph -->
          <ul class="qam-sub qam-list">
            <li v-for="line in benefits" :key="line">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>
              <span>{{ line }}</span>
            </li>
          </ul>

          <div class="qam-actions">
            <button type="button" class="qam-btn qam-btn-primary" @click="goRegister">
              {{ isEn ? 'Create free account' : 'Creează cont gratuit' }}
            </button>
            <button type="button" class="qam-btn qam-btn-secondary" @click="goLogin">
              {{ isEn ? 'I already have an account · Log in' : 'Am deja cont · Autentificare' }}
            </button>
          </div>

          <p class="qam-footnote">
            {{ isEn
              ? 'Progress already made in this browser is kept and added to your account automatically.'
              : 'Progresul din acest browser se păstrează și se adaugă automat în cont.'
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
const benefits = computed(() => isEn.value
  ? [
      'A verifiable QualiAdept certificate you can add to LinkedIn',
      'Your lessons, ISTQB scores and code, saved on phone and laptop',
      'No credit card, it takes 30 seconds'
    ]
  : [
      'Certificat QualiAdept verificabil, pe care îl adaugi pe LinkedIn',
      'Lecțiile, scorurile ISTQB și codul tău, salvate pe telefon și laptop',
      'Fără card bancar, durează 30 de secunde'
    ])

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
  background: rgba(20, 33, 61, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.qa-auth-modal {
  width: 100%;
  max-width: 460px;
  border-radius: var(--qa-radius-xl, 20px);
  padding: 26px 26px 22px;
  background: var(--qa-surface, #fff);
  border: 1px solid var(--qa-line, #E3E8F0);
  box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.5);
  font-family: var(--qa-font-body, 'Plus Jakarta Sans', sans-serif);
  color: var(--qa-ink, #14213D);
}
.qam-head { display: flex; align-items: flex-start; gap: 14px; }
.qam-icon {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--qa-accent-tint, #EAF1FD);
  color: var(--qa-accent, #1262DC);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.qam-title {
  flex: 1;
  margin: 2px 0 0 !important;
  font-family: var(--qa-font-display, 'Bricolage Grotesque', sans-serif) !important;
  font-size: 21px !important;
  font-weight: 800 !important;
  line-height: 1.25 !important;
  letter-spacing: -0.01em;
  color: var(--qa-ink) !important;
}
.qam-close {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  color: var(--qa-ink-3);
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
}
.qam-close:hover { background: var(--qa-bg-soft); color: var(--qa-ink); }
.qam-list { list-style: none; margin: 16px 0 20px; padding: 0; font-size: 15px; line-height: 1.5; color: var(--qa-ink); }
.qam-list li { display: flex; gap: 10px; padding: 5px 0; }
.qam-list svg { flex: none; width: 18px; height: 18px; margin-top: 2px; fill: none; stroke: var(--qa-success, #0E7A43); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.qam-actions { display: grid; gap: 10px; }
.qam-btn {
  width: 100%;
  min-height: 48px;
  padding: 0 20px;
  border-radius: var(--qa-radius-md, 12px);
  border: 1px solid transparent;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
.qam-btn-primary { background: var(--qa-button, var(--qa-accent, #1262DC)); color: var(--qa-on-accent, #fff); }
.qam-btn-primary:hover { background: var(--qa-accent-hover, var(--qa-accent)); }
.qam-btn-secondary { background: var(--qa-surface, #fff); color: var(--qa-ink); border-color: var(--qa-line-strong, #CBD3DF); }
.qam-btn-secondary:hover { background: var(--qa-bg-soft); }
.qam-btn:focus-visible, .qam-close:focus-visible { outline: 2px solid var(--qa-accent); outline-offset: 2px; }
.qam-footnote { margin: 14px 0 0; font-size: 13px; line-height: 1.5; color: var(--qa-ink-3); text-align: center; }
.qa-auth-fade-enter-active,
.qa-auth-fade-leave-active { transition: opacity 0.16s ease; }
.qa-auth-fade-enter-from,
.qa-auth-fade-leave-to { opacity: 0; }
</style>
