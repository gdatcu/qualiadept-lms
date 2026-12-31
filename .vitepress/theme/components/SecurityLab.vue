<template>
  <section
    v-if="lab"
    class="sec-lab-card"
    :class="{
      'is-solved': isSolved,
      'is-fullscreen': isFullscreen,
      'mode-secure': mode === 'secure',
      'mode-vulnerable': mode === 'vulnerable'
    }"
    :data-lab-id="id"
  >
    <!-- Header Bar -->
    <header class="sl-head">
      <div class="sl-head-left">
        <span class="sl-badge-owasp">🛡️ {{ lab.owaspTag }}</span>
        <span v-if="isSolved" class="sl-solved-pill">
          ✓ {{ isEn ? 'Lab Completed' : 'Lab Rezolvat' }}
        </span>
      </div>

      <div class="sl-head-right">
        <!-- Vulnerable vs Secure Toggle -->
        <div class="sl-segmented" role="group" :aria-label="isEn ? 'FinPulse Mode' : 'Mod FinPulse'">
          <button
            type="button"
            class="sl-seg-btn"
            :class="{ active: mode === 'vulnerable', 'is-vuln': mode === 'vulnerable' }"
            @click="mode = 'vulnerable'"
          >
            🔓 {{ isEn ? 'Vulnerable :3000' : 'Vulnerabil :3000' }}
          </button>
          <button
            type="button"
            class="sl-seg-btn"
            :class="{ active: mode === 'secure', 'is-sec': mode === 'secure' }"
            @click="mode = 'secure'"
          >
            🔒 {{ isEn ? 'Secure :3001' : 'Securizat :3001' }}
          </button>
        </div>

        <!-- Hybrid Target Toggle (Simulated vs Localhost) -->
        <button
          type="button"
          class="sl-ghost-btn"
          :class="{ 'is-local': target === 'local' }"
          @click="toggleTarget"
          :title="target === 'local'
            ? (isEn ? 'Sending live requests to local FinPulse (localhost:3000/3001). Click for In-Browser Simulator.' : 'Trimite cereri live către FinPulse local (localhost:3000/3001). Apasă pentru Simulatorul din Browser.')
            : (isEn ? 'In-Browser FinPulse Simulator (instant & offline). Click to target local Docker/Node FinPulse.' : 'Simulator FinPulse în Browser (instant & offline). Apasă pentru FinPulse local Docker/Node.')"
        >
          {{ target === 'local' ? '🐳 Localhost' : '⚡ In-Browser' }}
        </button>

        <button
          v-if="loc.hint"
          type="button"
          class="sl-ghost-btn"
          @click="showHint = !showHint"
        >
          💡 {{ showHint ? (isEn ? 'Hide Hint' : 'Ascunde Indiciu') : (isEn ? 'Hint' : 'Indiciu') }}
        </button>

        <button
          type="button"
          class="sl-ghost-btn"
          @click="resetLab"
          :title="isEn ? 'Reset lab state & history' : 'Resetează starea și istoricul lab-ului'"
        >
          ↺ {{ isEn ? 'Reset' : 'Reset' }}
        </button>

        <button
          type="button"
          class="sl-ghost-btn"
          @click="toggleFullscreen"
          :title="isFullscreen ? (isEn ? 'Exit Fullscreen' : 'Ieși din ecran complet') : (isEn ? 'Fullscreen' : 'Ecran complet')"
        >
          {{ isFullscreen ? '✕' : '⛶' }}
        </button>
      </div>
    </header>

    <!-- Title, Prompt & Mission Objectives -->
    <div class="sl-intro">
      <div class="sl-title" role="heading" aria-level="3">{{ loc.title }}</div>
      <p class="sl-prompt">{{ loc.prompt }}</p>

      <div v-if="showHint && loc.hint" class="sl-hint-box">
        <strong>💡 {{ isEn ? 'Hint:' : 'Indiciu:' }}</strong> {{ loc.hint }}
      </div>

      <ul v-if="objectivesWithStatus.length" class="sl-objectives">
        <li
          v-for="obj in objectivesWithStatus"
          :key="obj.id"
          class="sl-obj-item"
          :class="{ 'is-pass': obj.passed }"
        >
          <span class="sl-obj-icon">{{ obj.passed ? '✓' : '○' }}</span>
          <span>{{ obj.label }}</span>
        </li>
      </ul>
    </div>

    <!-- Account Switcher Bar -->
    <div class="sl-account-bar">
      <span class="sl-acct-label">👤 {{ isEn ? 'Session Identity:' : 'Identitate Sesiune:' }}</span>
      <div class="sl-acct-pills">
        <button
          v-for="acct in accounts"
          :key="acct.key"
          type="button"
          class="sl-acct-btn"
          :class="{ active: activeAccountKey === acct.key }"
          @click="selectAccount(acct.key)"
        >
          {{ acct.label }}
        </button>
      </div>
    </div>

    <!-- Workspace Grid: Request (Left) + Response (Right) -->
    <div class="sl-grid">
      <!-- REQUEST PANE -->
      <div class="sl-pane">
        <div class="sl-tabs">
          <button
            type="button"
            class="sl-tab"
            :class="{ active: reqTab === 'repeater' }"
            @click="reqTab = 'repeater'"
          >
            📡 {{ isEn ? 'HTTP Repeater' : 'Repeater HTTP' }}
          </button>
          <button
            type="button"
            class="sl-tab"
            :class="{ active: reqTab === 'curl' }"
            @click="switchToCurlTab"
          >
            💻 curl
          </button>
          <button
            type="button"
            class="sl-tab"
            :class="{ active: reqTab === 'jwt' }"
            @click="openJwtTab"
          >
            🔑 JWT
          </button>
        </div>

        <!-- Tab 1: HTTP Repeater -->
        <div v-if="reqTab === 'repeater'" class="sl-pane-body">
          <div class="sl-url-row">
            <select v-model="reqMethod" class="sl-method-select" :aria-label="isEn ? 'HTTP Method' : 'Metodă HTTP'">
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="HEAD">HEAD</option>
            </select>
            <input
              v-model="reqPath"
              type="text"
              class="sl-path-input"
              placeholder="/api/v1/reports/1043401"
              @keydown.enter.prevent="executeRepeaterRequest"
            />
            <button
              type="button"
              class="sl-send-btn"
              :disabled="isSending"
              @click="executeRepeaterRequest"
            >
              {{ isSending ? '...' : (isEn ? 'Send →' : 'Trimite →') }}
            </button>
          </div>

          <label class="sl-field-label">{{ isEn ? 'Headers (Key: Value, one per line)' : 'Antete (Cheie: Valoare, câte unul pe linie)' }}</label>
          <textarea
            v-model="reqHeadersText"
            class="sl-code-area sl-headers-area"
            rows="3"
            spellcheck="false"
            placeholder="Authorization: Bearer ...&#10;Origin: https://evil.test"
          ></textarea>

          <label v-if="reqMethod !== 'GET' && reqMethod !== 'HEAD'" class="sl-field-label">
            {{ isEn ? 'JSON Request Body' : 'Corp Cerere (JSON)' }}
          </label>
          <textarea
            v-if="reqMethod !== 'GET' && reqMethod !== 'HEAD'"
            v-model="reqBodyText"
            class="sl-code-area"
            rows="4"
            spellcheck="false"
            placeholder='{"email": "alice@alpha.finpulse.test"}'
          ></textarea>

          <div class="sl-req-footer">
            <button type="button" class="sl-mini-btn" @click="copyCurl">
              📋 {{ copiedCurl ? (isEn ? 'Copied!' : 'Copiat!') : (isEn ? 'Copy as curl' : 'Copiază ca curl') }}
            </button>
            <span class="sl-origin-preview">
              {{ target === 'local' ? 'Live:' : 'Sim:' }} http://localhost:{{ mode === 'secure' ? '3001' : '3000' }}
            </span>
          </div>
        </div>

        <!-- Tab 2: curl Console -->
        <div v-else-if="reqTab === 'curl'" class="sl-pane-body">
          <label class="sl-field-label">qa@finpulse-lab:~$</label>
          <textarea
            v-model="curlInput"
            class="sl-code-area sl-curl-area"
            rows="5"
            spellcheck="false"
            placeholder='curl -s -i "http://localhost:3000/__lab/info"'
          ></textarea>
          <div v-if="curlError" class="sl-error-banner">{{ curlError }}</div>
          <div class="sl-req-footer">
            <button
              type="button"
              class="sl-send-btn"
              :disabled="isSending"
              @click="executeCurlRequest"
            >
              ▶ {{ isEn ? 'Run curl' : 'Rulează curl' }}
            </button>
            <span class="sl-origin-preview">
              {{ isEn ? 'Port :3000 = Vulnerable · :3001 = Secure' : 'Port :3000 = Vulnerabil · :3001 = Securizat' }}
            </span>
          </div>
        </div>

        <!-- Tab 3: JWT Inspector & Tamperer -->
        <div v-else-if="reqTab === 'jwt'" class="sl-pane-body">
          <div v-if="!jwtHasToken" class="sl-empty-note">
            {{ isEn ? 'Select a signed-in account above (e.g. Alice) to inspect and tamper with its JWT.' : 'Selectează un cont autentificat mai sus (ex. Alice) pentru a inspecta și modifica JWT-ul.' }}
          </div>
          <template v-else>
            <div class="sl-jwt-meta">
              <span class="sl-jwt-sig" :class="jwtSigValid ? 'is-valid' : 'is-invalid'">
                {{ jwtSigValid ? (isEn ? '✓ Signature Valid (HS256)' : '✓ Semnătură Validă (HS256)') : (isEn ? '⚠ Unsigned / Tampered' : '⚠ Nesemnat / Modificat') }}
              </span>
              <button type="button" class="sl-mini-btn" @click="setAlgNone">
                🔓 Set alg: "none"
              </button>
            </div>

            <label class="sl-field-label">JWT Header (JSON)</label>
            <textarea v-model="jwtHeaderJson" class="sl-code-area" rows="3" spellcheck="false"></textarea>

            <label class="sl-field-label">JWT Payload (JSON)</label>
            <textarea v-model="jwtPayloadJson" class="sl-code-area" rows="6" spellcheck="false"></textarea>

            <div v-if="jwtError" class="sl-error-banner">{{ jwtError }}</div>

            <div class="sl-req-footer">
              <button type="button" class="sl-send-btn" @click="applyTamperedJwt">
                🔑 {{ isEn ? 'Apply Tampered JWT' : 'Aplică JWT Modificat' }}
              </button>
            </div>
          </template>
        </div>
      </div>

      <!-- RESPONSE PANE -->
      <div class="sl-pane">
        <div class="sl-tabs sl-res-tabs">
          <div class="sl-tab-group">
            <button
              type="button"
              class="sl-tab"
              :class="{ active: resTab === 'body' }"
              @click="resTab = 'body'"
            >
              📄 {{ isEn ? 'Body' : 'Răspuns' }}
            </button>
            <button
              type="button"
              class="sl-tab"
              :class="{ active: resTab === 'headers' }"
              @click="resTab = 'headers'"
            >
              🏷️ {{ isEn ? 'Headers' : 'Antete' }}
              <span v-if="lastExchange" class="sl-count-pill">{{ Object.keys(lastExchange.response.headers || {}).length }}</span>
            </button>
            <button
              type="button"
              class="sl-tab"
              :class="{ active: resTab === 'history' }"
              @click="resTab = 'history'"
            >
              🕒 {{ isEn ? 'History' : 'Istoric' }}
              <span class="sl-count-pill">{{ history.length }}</span>
            </button>
            <button
              v-if="lab.enableSandboxPreview"
              type="button"
              class="sl-tab"
              :class="{ active: resTab === 'preview' }"
              @click="resTab = 'preview'"
            >
              🪟 {{ isEn ? 'Sandboxed Preview' : 'Previzualizare Sandbox' }}
            </button>
          </div>

          <div v-if="lastExchange" class="sl-res-meta">
            <span class="sl-status-pill" :class="statusClass(lastExchange.response.status)">
              HTTP {{ lastExchange.response.status }}
            </span>
            <span class="sl-time-pill">{{ lastExchange.durationMs }}ms</span>
          </div>
        </div>

        <div v-if="networkError" class="sl-error-banner sl-net-err">
          {{ networkError }}
        </div>

        <!-- Response Body -->
        <div v-if="resTab === 'body'" class="sl-pane-body">
          <div v-if="!lastExchange" class="sl-empty-note">
            {{ isEn ? 'Send a request to inspect the FinPulse response.' : 'Trimite o cerere pentru a inspecta răspunsul FinPulse.' }}
          </div>
          <pre v-else class="sl-response-pre"><code>{{ lastExchange.response.bodyText || '(empty body)' }}</code></pre>
        </div>

        <!-- Response Headers -->
        <div v-else-if="resTab === 'headers'" class="sl-pane-body">
          <div v-if="!lastExchange" class="sl-empty-note">
            {{ isEn ? 'No response headers yet.' : 'Niciun antet de răspuns încă.' }}
          </div>
          <div v-else class="sl-headers-table">
            <div
              v-for="(val, key) in lastExchange.response.headers"
              :key="key"
              class="sl-header-row"
            >
              <code class="sl-h-key">{{ key }}</code>
              <code class="sl-h-val">{{ val }}</code>
            </div>
          </div>
        </div>

        <!-- History -->
        <div v-else-if="resTab === 'history'" class="sl-pane-body">
          <div v-if="history.length === 0" class="sl-empty-note">
            {{ isEn ? 'No requests recorded in this lab session yet.' : 'Nicio cerere înregistrată încă în această sesiune.' }}
          </div>
          <ul v-else class="sl-history-list">
            <li
              v-for="item in [...history].reverse()"
              :key="item.id || item.ts"
              class="sl-history-item"
              @click="inspectExchange(item)"
            >
              <span class="sl-status-pill" :class="statusClass(item.response.status)">{{ item.response.status }}</span>
              <span class="sl-hist-mode">{{ item.mode === 'secure' ? '🔒' : '🔓' }}</span>
              <code class="sl-hist-req">{{ item.request.method }} {{ item.request.path }}</code>
            </li>
          </ul>
        </div>

        <!-- Sandboxed HTML Output Preview (strictly isolated: sandbox="" disables scripts & same-origin) -->
        <div v-else-if="resTab === 'preview' && lab.enableSandboxPreview" class="sl-pane-body">
          <div v-if="!lastExchange" class="sl-empty-note">
            {{ isEn ? 'Send a request first to inspect rendered vs. escaped output.' : 'Trimite o cerere mai întâi pentru a compara randarea brută vs. escapată.' }}
          </div>
          <template v-else>
            <div class="sl-origin-preview">
              🛡️ {{ isEn ? 'Isolated sandbox="" iframe (scripts & storage access disabled)' : 'Iframe izolat sandbox="" (scripturile și accesul la storage sunt dezactivate)' }}
            </div>
            <iframe
              class="sl-sandbox-frame"
              sandbox=""
              :srcdoc="sandboxPreviewDoc"
              :title="isEn ? 'Sandboxed HTML output preview' : 'Previzualizare HTML în sandbox'"
            ></iframe>
          </template>
        </div>
      </div>
    </div>

    <!-- P2-8: free-account suggestion after the lab is solved here (guests only, once, never blocking) -->
    <SignupNudge moment="lab_passed" inset :when="justPassed" :lang="isEn ? 'en' : 'ro'" />
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vitepress'
import { getSecurityLabById } from '../security/securityLabsData.mjs'
import {
  FINPULSE_ACCOUNTS,
  createFinPulseSession,
  signDemoJwt,
  decodeDemoJwt,
  buildTamperedJwt,
  parseCurlCommand,
  formatCurlCommand,
  sendLiveLocalRequest,
  evaluateLabAssertions
} from '../security/finpulseEngine.mjs'
import { isChallengeCompleted, markChallengeCompleted } from '../challengeProgress.mjs'
import SignupNudge from './SignupNudge.vue'

const props = defineProps({
  id: {
    type: String,
    required: true
  }
})

let route = null
try {
  route = useRoute()
} catch (_) {
  route = { path: '/en/' }
}

const isEn = computed(() => {
  const path = route?.path || (typeof window !== 'undefined' ? window.location.pathname : '/en/')
  return path.startsWith('/en/')
})

const lab = computed(() => getSecurityLabById(props.id))
const loc = computed(() => {
  if (!lab.value) return {}
  return isEn.value ? (lab.value.en || lab.value.ro) : (lab.value.ro || lab.value.en)
})

const accounts = FINPULSE_ACCOUNTS
const session = createFinPulseSession()

const mode = ref('vulnerable')
const target = ref('simulated')
const activeAccountKey = ref('anon')
const reqTab = ref('repeater')
const resTab = ref('body')
const isFullscreen = ref(false)
const showHint = ref(false)
const isSending = ref(false)
const copiedCurl = ref(false)
const isSolved = ref(false)
// P2-8: solved by a request on this page just now (sign-up suggestion for guests)
const justPassed = ref(false)

const reqMethod = ref('GET')
const reqPath = ref('/')
const reqHeadersText = ref('')
const reqBodyText = ref('')
const curlInput = ref('')
const curlError = ref('')
const networkError = ref('')

const jwtHeaderJson = ref('')
const jwtPayloadJson = ref('')
const jwtSigValid = ref(false)
const jwtRawSignature = ref('')
const jwtError = ref('')

const history = ref([])
const lastExchange = ref(null)
const assertionResults = ref([])

const objectivesWithStatus = computed(() => {
  const objs = loc.value?.objectives || []
  const map = new Map(assertionResults.value.map((r) => [r.id, r.passed]))
  return objs.map((o) => ({
    ...o,
    passed: isSolved.value || Boolean(map.get(o.id))
  }))
})

const jwtHasToken = computed(() => Boolean(extractAuthHeader()))

const sandboxPreviewDoc = computed(() => {
  if (!lastExchange.value) return ''
  const b = lastExchange.value.response?.body
  let snippet = ''
  if (b && typeof b === 'object' && b.comment?.text !== undefined) {
    snippet = String(b.comment.text)
  } else if (typeof b === 'string') {
    snippet = b
  } else {
    snippet = String(lastExchange.value.response?.bodyText || '')
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;font-size:14px;padding:12px;margin:0;color:#111827;background:#ffffff;}</style></head><body>${snippet}</body></html>`
})

function parseHeadersText(text) {
  const out = {}
  for (const line of String(text || '').split('\n')) {
    const idx = line.indexOf(':')
    if (idx > 0) {
      const k = line.slice(0, idx).trim()
      const v = line.slice(idx + 1).trim()
      if (k && v) out[k] = v
    }
  }
  return out
}

function serializeHeaders(obj) {
  return Object.entries(obj || {})
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
}

function extractAuthHeader() {
  const h = parseHeadersText(reqHeadersText.value)
  for (const [k, v] of Object.entries(h)) {
    if (k.toLowerCase() === 'authorization') return v
  }
  return ''
}

function setAuthHeader(token) {
  const h = parseHeadersText(reqHeadersText.value)
  for (const k of Object.keys(h)) {
    if (k.toLowerCase() === 'authorization') delete h[k]
  }
  if (token) {
    h['Authorization'] = `Bearer ${token}`
  }
  reqHeadersText.value = serializeHeaders(h)
}

function selectAccount(key) {
  activeAccountKey.value = key
  const acct = accounts.find((a) => a.key === key)
  if (!acct || !acct.email) {
    setAuthHeader('')
    return
  }
  const token = signDemoJwt(acct)
  setAuthHeader(token)
  if (reqTab.value === 'jwt') {
    syncJwtEditorFromHeader()
  }
}

function syncJwtEditorFromHeader() {
  jwtError.value = ''
  const raw = extractAuthHeader()
  if (!raw) return
  const decoded = decodeDemoJwt(raw)
  if (!decoded.validFormat) {
    jwtError.value = decoded.error || 'Invalid JWT'
    return
  }
  jwtHeaderJson.value = JSON.stringify(decoded.header, null, 2)
  jwtPayloadJson.value = JSON.stringify(decoded.payload, null, 2)
  jwtSigValid.value = decoded.signatureValid
  jwtRawSignature.value = decoded.signature
}

function openJwtTab() {
  reqTab.value = 'jwt'
  syncJwtEditorFromHeader()
}

function setAlgNone() {
  jwtError.value = ''
  try {
    const h = JSON.parse(jwtHeaderJson.value || '{}')
    h.alg = 'none'
    jwtHeaderJson.value = JSON.stringify(h, null, 2)
    jwtSigValid.value = false
  } catch (_) {
    jwtError.value = isEn.value ? 'Invalid JSON in JWT header' : 'JSON invalid în antetul JWT'
  }
}

function applyTamperedJwt() {
  jwtError.value = ''
  try {
    const h = JSON.parse(jwtHeaderJson.value)
    const p = JSON.parse(jwtPayloadJson.value)
    const forged = buildTamperedJwt(h, p, { preserveSignature: jwtRawSignature.value })
    setAuthHeader(forged)
    jwtSigValid.value = false
    reqTab.value = 'repeater'
  } catch (_) {
    jwtError.value = isEn.value ? 'Fix JSON syntax before applying JWT' : 'Corectează sintaxa JSON înainte de aplicare'
  }
}

function switchToCurlTab() {
  reqTab.value = 'curl'
  curlError.value = ''
  curlInput.value = formatCurlCommand({
    method: reqMethod.value,
    path: reqPath.value,
    headers: parseHeadersText(reqHeadersText.value),
    body: reqBodyText.value,
    mode: mode.value
  })
}

async function copyCurl() {
  const cmd = formatCurlCommand({
    method: reqMethod.value,
    path: reqPath.value,
    headers: parseHeadersText(reqHeadersText.value),
    body: reqBodyText.value,
    mode: mode.value
  })
  try {
    await navigator.clipboard?.writeText(cmd)
    copiedCurl.value = true
    setTimeout(() => { copiedCurl.value = false }, 1600)
  } catch (_) {}
}

function toggleTarget() {
  target.value = target.value === 'simulated' ? 'local' : 'simulated'
  networkError.value = ''
}

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value
}

function recordAndGrade(exchange) {
  lastExchange.value = exchange
  if (exchange.target === 'local') {
    history.value = [...history.value, { ...exchange, id: history.value.length + 1 }]
  } else {
    history.value = session.getHistory()
  }

  const results = evaluateLabAssertions(lab.value?.assertions || [], history.value)
  assertionResults.value = results

  if (results.length > 0 && results.every((r) => r.passed) && !isSolved.value) {
    isSolved.value = true
    justPassed.value = true
    markChallengeCompleted(props.id, {
      title: loc.value?.title || props.id,
      durationMs: exchange.durationMs || 1
    })
  }
}

async function dispatchRequest({ method, path, headers, body, reqMode }) {
  isSending.value = true
  networkError.value = ''
  try {
    const activeMode = reqMode || mode.value
    if (target.value === 'local') {
      const ex = await sendLiveLocalRequest({ method, path, headers, body, mode: activeMode })
      recordAndGrade(ex)
    } else {
      const ex = session.sendRequest({ method, path, headers, body, mode: activeMode })
      recordAndGrade(ex)
    }
  } catch (err) {
    networkError.value = isEn.value
      ? `Local FinPulse unreachable (${err?.message || 'network error'}). Start FinPulse locally or switch back to ⚡ In-Browser.`
      : `FinPulse local nu răspunde (${err?.message || 'eroare rețea'}). Pornește FinPulse local sau comută pe ⚡ In-Browser.`
  } finally {
    isSending.value = false
  }
}

async function executeRepeaterRequest() {
  await dispatchRequest({
    method: reqMethod.value,
    path: reqPath.value,
    headers: parseHeadersText(reqHeadersText.value),
    body: reqBodyText.value,
    reqMode: mode.value
  })
}

async function executeCurlRequest() {
  curlError.value = ''
  const parsed = parseCurlCommand(curlInput.value)
  if (parsed.error) {
    curlError.value = parsed.error
    return
  }
  reqMethod.value = parsed.method
  reqPath.value = parsed.path
  if (Object.keys(parsed.headers).length > 0) {
    reqHeadersText.value = serializeHeaders(parsed.headers)
  }
  reqBodyText.value = parsed.body
  if (parsed.modeFromPort) {
    mode.value = parsed.modeFromPort
  }
  await dispatchRequest({
    method: parsed.method,
    path: parsed.path,
    headers: Object.keys(parsed.headers).length > 0 ? parsed.headers : parseHeadersText(reqHeadersText.value),
    body: parsed.body,
    reqMode: parsed.modeFromPort || mode.value
  })
}

function inspectExchange(item) {
  lastExchange.value = item
  resTab.value = 'body'
}

function statusClass(code) {
  if (code >= 200 && code < 300) return 'st-2xx'
  if (code >= 400 && code < 500) return 'st-4xx'
  if (code >= 500) return 'st-5xx'
  return 'st-other'
}

function initFromLab() {
  if (!lab.value) return
  session.reset()
  history.value = []
  lastExchange.value = null
  assertionResults.value = []
  networkError.value = ''
  curlError.value = ''
  jwtError.value = ''

  mode.value = lab.value.defaultMode || 'vulnerable'
  reqMethod.value = lab.value.initialRequest?.method || 'GET'
  reqPath.value = lab.value.initialRequest?.path || '/'
  reqHeadersText.value = serializeHeaders(lab.value.initialRequest?.headers || {})
  reqBodyText.value = lab.value.initialRequest?.body || ''
  selectAccount(lab.value.defaultAccount || 'anon')
  justPassed.value = false
  isSolved.value = isChallengeCompleted(props.id)
}

function resetLab() {
  initFromLab()
}

function onProgressEvent(e) {
  if (e?.detail?.challengeId === props.id && e?.detail?.passed) {
    isSolved.value = true
  }
}

function onKeydown(e) {
  if (e.key === 'Escape' && isFullscreen.value) {
    isFullscreen.value = false
  }
}

onMounted(() => {
  initFromLab()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-progress-updated', onProgressEvent)
    window.addEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-progress-updated', onProgressEvent)
    window.removeEventListener('keydown', onKeydown)
  }
})

watch(() => props.id, () => initFromLab())
</script>

<style scoped>
.sec-lab-card {
  margin: 1.5rem 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
  transition: border-color 0.2s ease;
}

.sec-lab-card.is-solved {
  border-color: #10b981;
}

.sec-lab-card.is-fullscreen {
  position: fixed;
  inset: 12px;
  z-index: 9999;
  margin: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
  background: var(--vp-c-bg);
}

.sl-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1rem;
  background: var(--vp-c-bg-mute);
  border-bottom: 1px solid var(--vp-c-divider);
}

.sl-head-left,
.sl-head-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.sl-badge-owasp {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: rgba(239, 68, 68, 0.14);
  color: #b91c1c; /* P1-8: AA contrast */
}

.dark .sl-badge-owasp {
  color: #fca5a5;
}

.sl-solved-pill {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  color: #059669;
}

.dark .sl-solved-pill {
  color: #6ee7b7;
}

.sl-segmented {
  display: inline-flex;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}

.sl-seg-btn {
  padding: 0.28rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  border: none;
}

.sl-seg-btn.is-vuln {
  background: rgba(239, 68, 68, 0.16);
  color: #b91c1c;
}

.dark .sl-seg-btn.is-vuln {
  color: #fca5a5;
}

.sl-seg-btn.is-sec {
  background: rgba(16, 185, 129, 0.16);
  color: #065f46;
}

.dark .sl-seg-btn.is-sec {
  color: #6ee7b7;
}

.sl-ghost-btn,
.sl-mini-btn {
  padding: 0.28rem 0.55rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.sl-ghost-btn.is-local {
  border-color: #3b82f6;
  color: #2563eb;
}

.sl-intro {
  padding: 0.9rem 1rem 0.6rem;
}

.sl-title {
  margin: 0 0 0.35rem;
  font-size: 1rem;
  font-weight: 700;
}

.sl-prompt {
  margin: 0 0 0.6rem;
  font-size: 0.88rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}

.sl-hint-box {
  margin: 0.5rem 0 0.7rem;
  padding: 0.55rem 0.75rem;
  border-radius: 8px;
  font-size: 0.84rem;
  background: rgba(245, 158, 11, 0.12);
  border-left: 3px solid #f59e0b;
}

.sl-objectives {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.sl-obj-item {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.83rem;
  color: var(--vp-c-text-2);
}

.sl-obj-item.is-pass {
  color: #059669;
  font-weight: 600;
}

.dark .sl-obj-item.is-pass {
  color: #6ee7b7;
}

.sl-obj-icon {
  font-weight: 700;
  width: 1rem;
  text-align: center;
}

.sl-account-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  border-top: 1px solid var(--vp-c-divider);
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.sl-acct-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.sl-acct-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.sl-acct-btn {
  padding: 0.22rem 0.55rem;
  font-size: 0.74rem;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.sl-acct-btn.active {
  background: #146ef5;
  border-color: #146ef5;
  color: #fff;
}

.sl-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 300px;
}

@media (max-width: 860px) {
  .sl-grid {
    grid-template-columns: 1fr;
  }
}

.sl-pane {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--vp-c-divider);
}

.sl-pane:last-child {
  border-right: none;
}

.sl-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.3rem;
  padding: 0.4rem 0.75rem;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-mute);
}

.sl-tab-group {
  display: flex;
  gap: 0.3rem;
}

.sl-tab {
  padding: 0.28rem 0.6rem;
  font-size: 0.76rem;
  font-weight: 600;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.sl-tab.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.sl-count-pill {
  margin-left: 0.25rem;
  font-size: 0.7rem;
  padding: 0.05rem 0.35rem;
  border-radius: 999px;
  background: var(--vp-c-divider);
}

.sl-pane-body {
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.sl-url-row {
  display: flex;
  gap: 0.35rem;
}

.sl-method-select {
  padding: 0.38rem 0.45rem;
  font-size: 0.78rem;
  font-weight: 700;
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.sl-path-input {
  flex: 1;
  min-width: 0;
  padding: 0.38rem 0.6rem;
  font-size: 0.82rem;
  font-family: var(--vp-font-family-mono);
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.sl-send-btn {
  padding: 0.38rem 0.85rem;
  font-size: 0.8rem;
  font-weight: 700;
  border-radius: 7px;
  border: none;
  background: #146ef5;
  color: #fff;
  cursor: pointer;
  white-space: nowrap;
}

.sl-send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sl-field-label {
  font-size: 0.73rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.sl-code-area {
  width: 100%;
  padding: 0.5rem 0.6rem;
  font-size: 0.78rem;
  font-family: var(--vp-font-family-mono);
  border-radius: 7px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  resize: vertical;
}

.sl-req-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: auto;
}

.sl-origin-preview {
  font-size: 0.72rem;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.sl-jwt-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.sl-jwt-sig {
  font-size: 0.76rem;
  font-weight: 700;
}

.sl-jwt-sig.is-valid {
  color: #059669;
}

.sl-jwt-sig.is-invalid {
  color: #d97706;
}

.sl-res-meta {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.sl-status-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
}

.st-2xx { background: rgba(16, 185, 129, 0.16); color: #059669; }
.st-4xx { background: rgba(245, 158, 11, 0.18); color: #b45309; }
.st-5xx { background: rgba(239, 68, 68, 0.18); color: #dc2626; }
.st-other { background: var(--vp-c-divider); color: var(--vp-c-text-1); }

.dark .st-2xx { color: #6ee7b7; }
.dark .st-4xx { color: #fcd34d; }
.dark .st-5xx { color: #fca5a5; }

.sl-time-pill {
  font-size: 0.7rem;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.sl-response-pre {
  margin: 0;
  padding: 0.65rem;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 0.77rem;
  line-height: 1.45;
  overflow: auto;
  max-height: 300px;
  white-space: pre-wrap;
  word-break: break-word;
}

.sl-headers-table {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-height: 300px;
  overflow: auto;
}

.sl-header-row {
  display: grid;
  grid-template-columns: minmax(120px, 40%) 1fr;
  gap: 0.5rem;
  font-size: 0.76rem;
  padding: 0.3rem 0.45rem;
  border-radius: 6px;
  background: var(--vp-c-bg);
}

.sl-h-key {
  font-weight: 700;
  color: #146ef5;
  word-break: break-all;
}

.sl-h-val {
  color: var(--vp-c-text-1);
  word-break: break-all;
}

.sl-history-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  max-height: 300px;
  overflow: auto;
}

.sl-history-item {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.5rem;
  border-radius: 7px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  cursor: pointer;
  font-size: 0.76rem;
}

.sl-hist-req {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sl-empty-note {
  font-size: 0.83rem;
  color: var(--vp-c-text-3);
  padding: 1rem 0.25rem;
}

.sl-error-banner {
  padding: 0.45rem 0.65rem;
  border-radius: 7px;
  font-size: 0.78rem;
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
  border-left: 3px solid #dc2626;
}

.dark .sl-error-banner {
  color: #fca5a5;
}

.sl-net-err {
  margin: 0.5rem 0.75rem 0;
}

.sl-sandbox-frame {
  width: 100%;
  min-height: 180px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: #ffffff;
}
</style>
