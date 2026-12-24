<template>
  <section class="qa-del" data-testid="account-deletion">
    <h2 class="qa-del-h">{{ heading }}</h2>

    <p v-if="state === 'loading' || state === 'link-loading'" class="qa-del-muted">{{ t.loading }}</p>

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
        <li v-for="step in t.formSteps" :key="step">{{ step }}</li>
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
        <template v-if="sendError === 'TOO_MANY_REQUESTS'">{{ t.tooMany }}</template>
        <template v-else>{{ t.errorBefore }} <a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.errorAfter }}</template>
      </p>
      <p class="qa-del-small">
        {{ t.account }} <strong class="qa-del-email">{{ accountLabel }}</strong>.
        {{ t.notThisAccount }} <a :href="logoutHref">{{ t.logout }}</a>
      </p>
    </div>

    <div v-else-if="state === 'sent' || state === 'held'" :class="state === 'held' ? 'qa-del-held' : 'qa-del-done'" role="status">
      <p class="qa-del-box">
        <strong>{{ t.receivedOn }} {{ formatDate(request.requested_at) }}.</strong>
        {{ state === 'held' ? t.held(formatDate(request.due_at)) : sentText }}
      </p>
      <div class="qa-del-actions qa-del-after">
        <button
          type="button"
          class="qa-del-btn qa-del-btn-secondary qa-del-cancel"
          :disabled="cancelling"
          @click="cancelSignedIn"
        >{{ cancelling ? t.cancelling : t.cancel }}</button>
        <span v-if="state === 'sent'" class="qa-del-until">{{ t.cancelUntil(lastCancelDay(request.due_at)) }}</span>
      </div>
      <p v-if="cancelError" class="qa-del-error" role="alert">
        {{ cancelError === 'TOO_LATE' ? t.tooLate : t.cancelErrorBefore }}
        <template v-if="cancelError !== 'TOO_LATE'"><a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.cancelErrorAfter }}</template>
      </p>
      <p v-if="state === 'sent' && request.confirmation_sent" class="qa-del-small">{{ t.spam }}</p>
    </div>

    <div v-else-if="state === 'cancelled'" class="qa-del-cancelled" role="status">
      <p class="qa-del-box"><strong>{{ t.cancelledTitle }}</strong> {{ t.cancelledText }}</p>
      <p class="qa-del-small">
        {{ t.againBefore }} <a href="#" class="qa-del-again" @click.prevent="startAgain">{{ t.againLink }}</a> {{ t.againAfter }}
      </p>
    </div>

    <div v-else-if="state === 'link-confirm'" class="qa-del-link-confirm">
      <p class="qa-del-text">{{ linkText }}</p>
      <div class="qa-del-actions">
        <button
          type="button"
          class="qa-del-btn qa-del-btn-primary qa-del-link-yes"
          :disabled="cancelling"
          @click="cancelByLink"
        >{{ cancelling ? t.cancelling : t.linkYes }}</button>
        <a :href="homeHref" class="qa-del-link-no">{{ t.linkNo }}</a>
      </div>
      <p v-if="cancelError" class="qa-del-error" role="alert">
        {{ t.cancelErrorBefore }} <a :href="mailto">{{ DELETION_EMAIL }}</a> {{ t.cancelErrorAfter }}
      </p>
    </div>

    <div v-else-if="state === 'link-done'" class="qa-del-link-done" role="status">
      <p class="qa-del-box">{{ t.linkDoneText }}</p>
      <p class="qa-del-small"><a :href="homeHref">{{ t.home }}</a></p>
    </div>

    <div v-else-if="state === 'link-invalid'" class="qa-del-link-invalid">
      <p class="qa-del-text">{{ t.linkInvalidText }}</p>
      <div class="qa-del-actions">
        <button type="button" class="qa-del-btn qa-del-btn-secondary qa-del-login" @click="login">{{ t.login }}</button>
      </div>
    </div>

    <div v-else class="qa-del-link-error">
      <p class="qa-del-text" role="alert">{{ t.linkErrorText }}</p>
      <div class="qa-del-actions">
        <button type="button" class="qa-del-btn qa-del-btn-secondary qa-del-retry" @click="openLink">{{ t.retry }}</button>
      </div>
    </div>
  </section>
</template>

<script setup>
// Google Play sprint item 2 (23 Dec 2026), automatic deletion (24 Dec 2026).
// Guests sign in first (or email us); signed-in users confirm and send. The request is deleted
// automatically 7 days later by the daily job (held up to 30 days if PRO was bought in the last
// 14 days). Undo is self-service: the cancel button here, or the link in the confirmation e-mail
// (?anuleaza=<token>), which opens a confirmation and cancels only on the button (POST).
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vitepress'
import { getAuthenticatedUser } from '../cloudProgressSync.mjs'
import {
  DELETION_EMAIL,
  deletionMailto,
  localRequest,
  readCancelToken,
  getAccountDeletionRequest,
  sendAccountDeletionRequest,
  cancelAccountDeletionRequest,
  peekDeletionByToken,
  cancelDeletionByToken
} from '../accountDeletionClient.mjs'

const TEXT = {
  ro: {
    title: 'Cum ceri ștergerea',
    loading: 'Verificăm contul…',
    guestSteps: [
      'Autentifică-te cu contul pe care vrei să-l ștergi (merge și din browser, fără aplicație).',
      'Revii pe această pagină și trimiți cererea cu un clic.',
      'Îți trimitem un email de confirmare. Ștergem contul și datele automat la 7 zile după cerere, iar până atunci o poți anula.'
    ],
    login: 'Autentificare',
    noAccessBefore: 'Nu te mai poți autentifica? Scrie-ne la',
    noAccessAfter: 'de pe adresa contului, cu subiectul „Ștergere cont QualiAdept”. Îți cerem o confirmare înainte să ștergem ceva.',
    formSteps: [
      'Bifează confirmarea și apasă „Trimite cererea de ștergere”.',
      'Îți trimitem un email de confirmare, iar pagina îți arată data ștergerii.',
      'Ștergem automat contul și datele la 7 zile după cerere. Până atunci poți anula cererea de aici sau din email.'
    ],
    confirm: 'Am înțeles că pierd progresul, certificatele și accesul PRO. Pot anula cererea până la data ștergerii; după aceea nu mai poate fi anulată.',
    send: 'Trimite cererea de ștergere',
    sending: 'Se trimite…',
    errorBefore: 'Nu am putut trimite cererea. Încearcă din nou sau scrie-ne la',
    errorAfter: 'de pe adresa contului.',
    tooMany: 'Ai trimis deja 3 cereri azi. Încearcă din nou mâine.',
    account: 'Contul:',
    notThisAccount: 'Nu e contul pe care vrei să-l ștergi?',
    logout: 'Deconectare',
    receivedOn: 'Am primit cererea ta pe',
    sent: (due, email, mailed) => `Ștergem contul pe ${due}.${mailed ? ` Ți-am trimis confirmarea ${email ? `la ${email}` : 'pe email'}.` : ''} Până atunci contul funcționează normal.`,
    held: (due) => `Ai cumpărat acces PRO în ultimele 14 zile, așa că verificăm întâi dacă îți returnăm banii. Ștergem contul cel târziu pe ${due} și îți scriem.`,
    cancel: 'Anulează cererea',
    cancelling: 'Se anulează…',
    cancelUntil: (last) => `Poți anula până pe ${last}, inclusiv.`,
    spam: 'Nu a venit emailul? Verifică dosarul Spam. Cererea e salvată oricum.',
    tooLate: 'Ștergerea a început deja și nu mai poate fi anulată.',
    cancelErrorBefore: 'Nu am putut anula cererea. Încearcă din nou sau scrie-ne la',
    cancelErrorAfter: 'înainte de data ștergerii.',
    cancelledTitle: 'Cererea de ștergere a fost anulată.',
    cancelledText: 'Contul tău rămâne activ, cu tot progresul și certificatele.',
    againBefore: 'Te-ai răzgândit din nou?',
    againLink: 'Trimite o cerere nouă',
    againAfter: '(data ștergerii pornește de azi).',
    linkTitle: 'Anulezi cererea de ștergere?',
    linkText: (email, req, due) => `Cererea ${email ? `pentru contul ${email}` : 'de ștergere'}, trimisă pe ${req}. Fără anulare, ștergem contul pe ${due}.`,
    linkYes: 'Da, anulează',
    linkNo: 'Nu, păstrez cererea',
    linkDoneTitle: 'Cererea a fost anulată',
    linkDoneText: 'Contul tău rămâne activ. Nu trebuie să mai faci nimic.',
    home: 'Mergi la pagina principală',
    linkInvalidTitle: 'Linkul nu mai este valabil',
    linkInvalidText: 'Cererea a fost deja anulată sau contul a fost deja șters. Dacă ai trimis o cerere nouă, folosește linkul din emailul ei sau autentifică-te și anuleaz-o de pe această pagină.',
    linkErrorTitle: 'Nu am putut verifica linkul',
    linkErrorText: 'Serverul nu a răspuns. Cererea ta nu s-a schimbat. Încearcă din nou peste câteva minute.',
    retry: 'Încearcă din nou'
  },
  en: {
    title: 'How to request deletion',
    loading: 'Checking your account…',
    guestSteps: [
      'Sign in with the account you want to delete (works in a browser too, no app needed).',
      'Come back to this page and send the request with one click.',
      'We email you a confirmation. We delete the account and its data automatically 7 days after the request, and until then you can cancel it.'
    ],
    login: 'Log in',
    noAccessBefore: 'Can’t sign in any more? Email',
    noAccessAfter: 'from your account’s address, with the subject “Delete QualiAdept account”. We’ll ask you to confirm before we delete anything.',
    formSteps: [
      'Tick the confirmation and press “Send deletion request”.',
      'We email you a confirmation, and this page shows the deletion date.',
      'We delete the account and its data automatically 7 days after the request. Until then you can cancel it here or from the email.'
    ],
    confirm: 'I understand I lose my progress, certificates and PRO access. I can cancel the request until the deletion date; after that it can’t be undone.',
    send: 'Send deletion request',
    sending: 'Sending…',
    errorBefore: 'We couldn’t send the request. Try again, or email',
    errorAfter: 'from your account’s address.',
    tooMany: 'You’ve already sent 3 requests today. Please try again tomorrow.',
    account: 'Account:',
    notThisAccount: 'Not the account you want to delete?',
    logout: 'Logout',
    receivedOn: 'We received your request on',
    sent: (due, email, mailed) => `We’ll delete the account on ${due}.${mailed ? ` We sent a confirmation to ${email || 'your email'}.` : ''} Until then your account works as usual.`,
    held: (due) => `You bought PRO access in the last 14 days, so we first check whether you’re due a refund. We’ll delete the account by ${due} at the latest and email you.`,
    cancel: 'Cancel the request',
    cancelling: 'Cancelling…',
    cancelUntil: (last) => `You can cancel until ${last}, inclusive.`,
    spam: 'No email? Check your spam folder. The request is saved either way.',
    tooLate: 'The deletion has already started and can’t be cancelled any more.',
    cancelErrorBefore: 'We couldn’t cancel the request. Try again, or email',
    cancelErrorAfter: 'before the deletion date.',
    cancelledTitle: 'Your deletion request was cancelled.',
    cancelledText: 'Your account stays active, with all your progress and certificates.',
    againBefore: 'Changed your mind again?',
    againLink: 'Send a new request',
    againAfter: '(the deletion date starts from today).',
    linkTitle: 'Cancel the deletion request?',
    linkText: (email, req, due) => `The request ${email ? `for the account ${email}` : 'to delete your account'}, sent on ${req}. Unless you cancel it, we delete the account on ${due}.`,
    linkYes: 'Yes, cancel it',
    linkNo: 'No, keep the request',
    linkDoneTitle: 'The request was cancelled',
    linkDoneText: 'Your account stays active. There’s nothing else to do.',
    home: 'Go to the home page',
    linkInvalidTitle: 'This link is no longer valid',
    linkInvalidText: 'The request was already cancelled, or the account was already deleted. If you sent a new request, use the link in its email, or sign in and cancel it on this page.',
    linkErrorTitle: 'We couldn’t check the link',
    linkErrorText: 'The server didn’t answer. Your request hasn’t changed. Please try again in a few minutes.',
    retry: 'Try again'
  }
}

const route = useRoute()
const isEn = computed(() => (route.path || '').startsWith('/en/'))
const lang = computed(() => (isEn.value ? 'en' : 'ro'))
const t = computed(() => TEXT[lang.value])

// loading | guest | form | sent | held | cancelled
// link-loading | link-confirm | link-done | link-invalid | link-error (cancel link from the e-mail)
const state = ref('loading')
const user = ref(null)
const request = ref(null)
const confirmed = ref(false)
const sending = ref(false)
const sendError = ref('')
const cancelling = ref(false)
const cancelError = ref('')
const linkToken = ref(null)
const linkInfo = ref(null)

const mailto = computed(() => deletionMailto(lang.value))
const logoutHref = computed(() => `/${lang.value}/auth`)
const homeHref = computed(() => `/${lang.value}/`)
const accountLabel = computed(() => user.value?.email || user.value?.name || 'Student')
const sentText = computed(() => t.value.sent(
  formatDate(request.value?.due_at),
  user.value?.email,
  Boolean(request.value?.confirmation_sent)
))
const linkText = computed(() => t.value.linkText(
  linkInfo.value?.email,
  formatDate(linkInfo.value?.request?.requested_at),
  formatDate(linkInfo.value?.request?.due_at)
))
const heading = computed(() => ({
  'link-confirm': t.value.linkTitle,
  'link-done': t.value.linkDoneTitle,
  'link-invalid': t.value.linkInvalidTitle,
  'link-error': t.value.linkErrorTitle
}[state.value] || t.value.title))

// Dates in Romanian time, like the server: due_at is the start of the deletion day there
function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(isEn.value ? 'en-GB' : 'ro-RO', {
      timeZone: 'Europe/Bucharest', year: 'numeric', month: 'long', day: 'numeric'
    })
  } catch {
    return iso
  }
}

function lastCancelDay(iso) {
  const due = Date.parse(iso || '')
  return Number.isNaN(due) ? '' : formatDate(new Date(due - 1).toISOString())
}

function showRequest(req) {
  request.value = req
  state.value = req && req.held ? 'held' : 'sent'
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
      showRequest(res.request)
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
  cancelError.value = ''
  try {
    const res = await sendAccountDeletionRequest({ lang: lang.value })
    showRequest((res && res.request) || localRequest())
  } catch (err) {
    sendError.value = (err && err.message) || 'ERROR'
  } finally {
    sending.value = false
  }
}

async function cancelSignedIn() {
  if (cancelling.value) return
  cancelling.value = true
  cancelError.value = ''
  try {
    await cancelAccountDeletionRequest()
    request.value = null
    state.value = 'cancelled'
  } catch (err) {
    cancelError.value = (err && err.message) || 'ERROR'
  } finally {
    cancelling.value = false
  }
}

function startAgain() {
  confirmed.value = false
  sendError.value = ''
  state.value = user.value ? 'form' : 'guest'
}

// The cancel link: show what would be cancelled, cancel only on "Da, anulează"
async function openLink() {
  state.value = 'link-loading'
  try {
    linkInfo.value = await peekDeletionByToken(linkToken.value)
    state.value = 'link-confirm'
  } catch (err) {
    state.value = err && (err.status === 404 || err.status === 400) ? 'link-invalid' : 'link-error'
  }
}

async function cancelByLink() {
  if (cancelling.value) return
  cancelling.value = true
  cancelError.value = ''
  try {
    await cancelDeletionByToken(linkToken.value)
    linkToken.value = null
    state.value = 'link-done'
  } catch (err) {
    if (err && (err.status === 404 || err.status === 400)) state.value = 'link-invalid'
    else cancelError.value = (err && err.message) || 'ERROR'
  } finally {
    cancelling.value = false
  }
}

// Kinde may answer after this page mounted: re-check a guest once the sign-in is known
function onAuthChange() {
  if (state.value === 'guest') init()
}

onMounted(() => {
  const token = readCancelToken()
  if (token !== null) {
    linkToken.value = token
    openLink()
  } else {
    init()
  }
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
.qa-del-actions { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; }
.qa-del-after { margin-top: 14px; }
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
.qa-del-btn-secondary { background: var(--qa-surface); border-color: var(--qa-line-strong); color: var(--qa-ink); }
.qa-del-btn-secondary:hover { background: var(--qa-bg-soft); }
.qa-del-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.qa-del-btn:focus-visible { outline: 2px solid var(--qa-accent); outline-offset: 2px; }
.qa-del-until { font-size: 14px; color: var(--qa-ink-2); }
.qa-del-text { margin: 0 0 14px !important; line-height: 1.6; }
.qa-del-small, .qa-del-muted { margin: 14px 0 0 !important; font-size: 14px; line-height: 1.6; color: var(--qa-ink-2); }
.qa-del-error { margin: 12px 0 0 !important; font-size: 14px; line-height: 1.6; color: var(--qa-danger); }
.qa-del-email { font-weight: 600; color: var(--qa-ink); }
.qa-del-box {
  margin: 0 !important;
  padding: 14px 16px;
  border-radius: 10px;
  color: var(--qa-ink);
  line-height: 1.6;
}
.qa-del-done .qa-del-box { background: var(--qa-success-tint); }
.qa-del-held .qa-del-box { background: var(--qa-warning-tint); }
.qa-del-cancelled .qa-del-box, .qa-del-link-done .qa-del-box { background: var(--qa-accent-tint); }
</style>
