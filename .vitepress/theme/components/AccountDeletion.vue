<template>
  <section class="qa-del" data-testid="account-deletion">
    <h2 class="qa-del-h">{{ t.title }}</h2>

    <p v-if="state === 'loading'" class="qa-del-muted">{{ t.loading }}</p>

    <div v-else-if="state === 'guest'" class="qa-del-guest">
      <ol class="qa-del-steps">
        <li v-for="step in t.guestSteps" :key="step">{{ step }}</li>
      </ol>
      <div class="qa-del-actions">
        <button type="button" class="qa-del-btn qa-del-btn-primary qa-del-login" @click="login">{{ t.login }}</button>
      </div>
      <p class="qa-del-small">
        {{ t.noAccessBefore }} <a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.noAccessAfter }}
      </p>
    </div>

    <div v-else-if="state === 'form'" class="qa-del-form">
      <ol class="qa-del-steps">
        <li v-for="step in formSteps" :key="step">{{ step }}</li>
      </ol>
      <label class="qa-del-check">
        <input v-model="confirmed" type="checkbox" class="qa-del-confirm">
        <span>{{ t.confirm }}</span>
      </label>
      <div class="qa-del-actions">
        <button
          type="button"
          class="qa-del-btn qa-del-btn-danger qa-del-send"
          :disabled="!confirmed || sending"
          @click="send"
        >{{ sending ? t.sending : t.send }}</button>
      </div>
      <p v-if="sendError" class="qa-del-error" role="alert">
        {{ t.errorBefore }} <a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.errorAfter }}
      </p>
      <p class="qa-del-small">
        {{ t.account }} <strong class="qa-del-email">{{ accountLabel }}</strong>.
        {{ t.notThisAccount }} <a :href="logoutHref">{{ t.logout }}</a>
      </p>
    </div>

    <div v-else class="qa-del-done" role="status">
      <p><strong>{{ t.receivedOn }} {{ formatDate(request.requested_at) }}.</strong> {{ doneText }}</p>
      <p class="qa-del-small">
        {{ t.changedMindBefore }} <a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.changedMindAfter }}
      </p>
    </div>
  </section>
</template>

<script setup>
// Google Play sprint item 2 (23 Dec 2026): request account deletion from the account itself.
// Guests sign in first (or email us); signed-in users confirm and send; the request is saved by
// the account-deletion-request function and the owner deletes the data within 30 days.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vitepress'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'
import {
  DELETION_EMAIL,
  deletionMailto,
  localRequest,
  getAccountDeletionRequest,
  sendAccountDeletionRequest
} from '../accountDeletionClient.mjs'

const TEXT = {
  ro: {
    title: 'Cum ceri ștergerea',
    loading: 'Verificăm contul…',
    guestSteps: [
      'Autentifică-te cu contul pe care vrei să-l ștergi (merge și din browser, fără aplicație).',
      'Revii pe această pagină și trimiți cererea cu un clic.',
      'Ștergem contul și datele în cel mult 30 de zile și îți scriem pe email când am terminat.'
    ],
    login: 'Autentificare',
    noAccessBefore: 'Nu te mai poți autentifica? Scrie-ne la',
    noAccessAfter: 'de pe adresa contului, cu subiectul „Ștergere cont QualiAdept”. Îți cerem o confirmare înainte să ștergem ceva.',
    stepConfirm: 'Bifează confirmarea și apasă „Trimite cererea de ștergere”.',
    stepSaved: 'Cererea se salvează imediat, iar pagina îți arată data până la care ștergem contul.',
    stepDone: (email) => `Ștergem contul și datele în cel mult 30 de zile și îți scriem${email ? ` la ${email}` : ' pe email'} când am terminat.`,
    confirm: 'Am înțeles că pierd progresul, certificatele și accesul PRO, iar ștergerea nu poate fi anulată după ce o facem.',
    send: 'Trimite cererea de ștergere',
    sending: 'Se trimite…',
    errorBefore: 'Nu am putut trimite cererea. Încearcă din nou sau scrie-ne la',
    errorAfter: 'de pe adresa contului.',
    account: 'Contul:',
    notThisAccount: 'Nu e contul pe care vrei să-l ștergi?',
    logout: 'Deconectare',
    receivedOn: 'Am primit cererea ta pe',
    done: (due, email) => `Ștergem contul cel târziu pe ${due} și îți scriem${email ? ` la ${email}` : ' pe email'}. Până atunci contul funcționează normal.`,
    changedMindBefore: 'Te-ai răzgândit? Scrie-ne la',
    changedMindAfter: 'înainte de termen și anulăm cererea.'
  },
  en: {
    title: 'How to request deletion',
    loading: 'Checking your account…',
    guestSteps: [
      'Sign in with the account you want to delete (works in a browser too, no app needed).',
      'Come back to this page and send the request with one click.',
      'We delete the account and its data within 30 days and email you when it’s done.'
    ],
    login: 'Log in',
    noAccessBefore: 'Can’t sign in any more? Email',
    noAccessAfter: 'from your account’s address, with the subject “Delete QualiAdept account”. We’ll ask you to confirm before we delete anything.',
    stepConfirm: 'Tick the confirmation and press “Send deletion request”.',
    stepSaved: 'The request is saved at once, and this page shows the date by which we delete the account.',
    stepDone: (email) => `We delete the account and its data within 30 days and email ${email || 'you'} when it’s done.`,
    confirm: 'I understand I lose my progress, certificates and PRO access, and the deletion can’t be undone once we’ve done it.',
    send: 'Send deletion request',
    sending: 'Sending…',
    errorBefore: 'We couldn’t send the request. Try again, or email',
    errorAfter: 'from your account’s address.',
    account: 'Account:',
    notThisAccount: 'Not the account you want to delete?',
    logout: 'Logout',
    receivedOn: 'We received your request on',
    done: (due, email) => `We’ll delete the account by ${due} at the latest and email ${email || 'you'}. Until then your account works as usual.`,
    changedMindBefore: 'Changed your mind? Email',
    changedMindAfter: 'before that date and we’ll cancel the request.'
  }
}

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))
const lang = computed(() => (isEn.value ? 'en' : 'ro'))
const t = computed(() => TEXT[lang.value])

const state = ref('loading') // loading | guest | form | sent
const user = ref(null)
const request = ref(null)
const confirmed = ref(false)
const sending = ref(false)
const sendError = ref('')

const mailto = computed(() => deletionMailto(lang.value))
const logoutHref = computed(() => `/${lang.value}/auth`)
const accountLabel = computed(() => user.value?.email || user.value?.name || 'Student')
const formSteps = computed(() => [t.value.stepConfirm, t.value.stepSaved, t.value.stepDone(user.value?.email)])
const doneText = computed(() => t.value.done(formatDate(request.value?.due_at), user.value?.email))

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(isEn.value ? 'en-GB' : 'ro-RO', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return iso
  }
}

function login() {
  if (typeof window !== 'undefined' && typeof window.__qualiadeptKindeLogin === 'function') {
    window.__qualiadeptKindeLogin()
  }
}

async function init() {
  const current = getAuthenticatedUser()
  user.value = current
  if (!current) {
    state.value = 'guest'
    return
  }
  try {
    const res = await getAccountDeletionRequest()
    if (res && res.request) {
      request.value = res.request
      state.value = 'sent'
      return
    }
  } catch {
    // The form still works; sending shows its own error with the e-mail fallback
  }
  state.value = 'form'
}

async function send() {
  if (!confirmed.value || sending.value) return
  sending.value = true
  sendError.value = ''
  try {
    const res = await sendAccountDeletionRequest({ lang: lang.value })
    request.value = (res && res.request) || localRequest()
    state.value = 'sent'
  } catch (err) {
    sendError.value = (err && err.message) || 'ERROR'
  } finally {
    sending.value = false
  }
}

// Kinde may answer after this page mounted: re-check a guest once the sign-in is known
function onAuthChange() {
  if (state.value === 'guest') init()
}

onMounted(() => {
  init()
  window.addEventListener('qualiadept-sync-status', onAuthChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('qualiadept-sync-status', onAuthChange)
})
</script>

<style scoped>
.qa-del {
  margin: 20px 0 8px;
  padding: 22px 24px;
  border: 1px solid var(--qa-line);
  border-left: 4px solid var(--qa-accent);
  border-radius: var(--qa-radius-md, 12px);
  background: var(--qa-surface);
  font-family: var(--qa-font-body, inherit);
  color: var(--qa-ink);
}
.qa-del-h {
  margin: 0 0 10px !important;
  padding: 0 !important;
  border: 0 !important;
  font-family: var(--qa-font-display, inherit);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--qa-ink);
}
.qa-del-steps { margin: 0 0 16px !important; padding-left: 22px !important; }
.qa-del-steps li { margin: 6px 0 !important; }
.qa-del-check { display: flex; gap: 10px; align-items: flex-start; margin: 4px 0 14px; font-size: 15px; line-height: 1.55; cursor: pointer; }
.qa-del-check input { flex: none; width: 16px; height: 16px; margin-top: 4px; accent-color: var(--qa-accent); }
.qa-del-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.qa-del-btn {
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid transparent;
  border-radius: 10px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.qa-del-btn-primary { background: var(--qa-button, var(--qa-accent)); color: var(--qa-on-accent); }
.qa-del-btn-primary:hover { background: var(--qa-accent-hover); }
.qa-del-btn-danger { background: var(--qa-ink); color: var(--qa-bg); }
.qa-del-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.qa-del-btn:focus-visible { outline: 2px solid var(--qa-accent); outline-offset: 2px; }
.qa-del-small, .qa-del-muted { margin: 14px 0 0 !important; font-size: 14px; line-height: 1.6; color: var(--qa-ink-2); }
.qa-del-error { margin: 12px 0 0 !important; font-size: 14px; line-height: 1.6; color: var(--qa-danger); }
.qa-del-email { font-weight: 600; color: var(--qa-ink); }
.qa-del-done > p:first-child {
  margin: 0 !important;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--qa-success-tint);
  color: var(--qa-ink);
  line-height: 1.6;
}
</style>
