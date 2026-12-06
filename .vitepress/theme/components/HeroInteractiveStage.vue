<template>
  <div class="qa-deck" :class="{ 'has-bug': bugInjected && hasRun }">
    <!-- Top Window Bar -->
    <div class="deck-header">
      <div class="deck-tabs" role="tablist" :aria-label="isEn ? 'Interactive QA Lab Tabs' : 'Taburi Laborator QA Interactiv'">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          class="deck-tab"
          :class="{ 'is-active': activeTab === tab.id }"
          @click="selectTab(tab.id)"
        >
          <span class="tab-dot" :style="{ background: tab.dot }"></span>
          <span>{{ tab.label }}</span>
        </button>
      </div>
      <span class="deck-filename">{{ currentLab.filename }}</span>
    </div>

    <!-- Code Editor Surface -->
    <div class="deck-code-wrap">
      <div class="code-gutter" aria-hidden="true">
        <span
          v-for="(_, idx) in currentLab.lines"
          :key="idx"
          class="gutter-num"
          :class="{ 'is-bug-line': bugInjected && idx === currentLab.bugLineIndex }"
        >
          {{ idx + 1 }}
        </span>
      </div>
      <pre class="deck-code" tabindex="0" aria-label="Interactive QA code snippet"><code v-for="(line, idx) in activeCodeLines" :key="idx" class="code-line" :class="{ 'is-bug-line': bugInjected && idx === currentLab.bugLineIndex }" v-html="line"></code></pre>
    </div>

    <!-- Interactive Runner Output Panel -->
    <div class="deck-runner">
      <div class="runner-bar">
        <div class="runner-status">
          <span
            class="status-indicator"
            :class="{
              'is-running': isRunning,
              'is-pass': hasRun && !isRunning && !bugInjected,
              'is-fail': hasRun && !isRunning && bugInjected
            }"
          ></span>
          <span class="runner-status-text">{{ statusSummary }}</span>
        </div>

        <div class="runner-actions">
          <button
            type="button"
            class="deck-btn deck-btn-ghost"
            :class="{ 'is-bug-active': bugInjected }"
            :disabled="isRunning"
            @click="toggleBug"
          >
            {{ bugInjected
              ? (isEn ? 'Fix Defect' : 'Repară Defectul')
              : (isEn ? 'Inject Defect' : 'Simulează Bug')
            }}
          </button>
          <button
            type="button"
            class="deck-btn deck-btn-run"
            :disabled="isRunning"
            @click="runSuite"
          >
            <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
              <path d="M4 2.8v10.4L13 8 4 2.8z"/>
            </svg>
            <span>{{ isRunning ? (isEn ? 'Running…' : 'Rulează…') : (isEn ? 'Run Suite' : 'Rulează') }}</span>
          </button>
        </div>
      </div>

      <!-- Assertion Rows -->
      <div class="assertions-list">
        <div
          v-for="(item, idx) in activeAssertions"
          :key="item.label"
          class="assertion-row"
          :class="{
            'is-visible': idx < visibleCount,
            'is-fail': item.fail && idx < visibleCount
          }"
        >
          <span class="assertion-badge" :class="item.fail ? 'badge-fail' : 'badge-pass'">
            {{ item.fail ? 'FAIL' : 'PASS' }}
          </span>
          <span class="assertion-label">{{ item.label }}</span>
          <span class="assertion-ms">{{ item.ms }}</span>
        </div>
      </div>

      <!-- Root Cause Diagnostic Banner when Bug is Caught -->
      <div v-if="bugInjected && hasRun && !isRunning" class="bug-diagnosis">
        <span class="diag-kicker">{{ isEn ? 'DEFECT CAUGHT' : 'DEFECT PRINS' }}</span>
        <span class="diag-msg">{{ currentLab.bugDiagnosis }}</span>
      </div>
    </div>

    <!-- Footer Link to Actual Course Lesson -->
    <div class="deck-footer">
      <div class="deck-footer-meta">
        <span class="meta-pill">{{ currentLab.trackTag }}</span>
        <span class="meta-copy">{{ currentLab.footerNote }}</span>
      </div>
      <a :href="currentLab.link" class="deck-footer-link">
        <span>{{ isEn ? 'Open lesson' : 'Deschide lecția' }}</span>
        <span class="arrow">→</span>
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'

const route = useRoute()
const isEn = computed(() => route.path.startsWith('/en/'))

const activeTab = ref('playwright')
const bugInjected = ref(false)
const isRunning = ref(false)
const hasRun = ref(true)
const visibleCount = ref(3)
let runTimers = []

const tabs = [
  { id: 'playwright', label: 'Playwright E2E', dot: '#10B981' },
  { id: 'api', label: 'Postman API', dot: '#22A7F0' },
  { id: 'sql', label: 'SQL Audit', dot: '#F59E0B' }
]

const labs = computed(() => {
  const langPrefix = isEn.value ? '/en' : '/ro'
  return {
    playwright: {
      filename: 'checkout.spec.ts',
      trackTag: 'TypeScript & Playwright',
      footerNote: isEn.value ? 'Resilient role locators & BVA' : 'Locatoare robuste & BVA',
      link: `${langPrefix}/sessions/premium/typescript-playwright/syllabus`,
      bugLineIndex: 3,
      bugDiagnosis: isEn.value
        ? 'Boundary Value bug: expected "80.00 RON" for voucher QA20, received "100.00 RON" (discount skipped).'
        : 'Defect BVA: așteptat „80.00 RON” pentru codul QA20, obținut „100.00 RON” (reducerea nu s-a aplicat).',
      lines: [
        `<span class="tok-fn">test</span>(<span class="tok-str">'voucher QA20 aplică reducerea de 20%'</span>, <span class="tok-kw">async</span> ({ page }) => {`,
        `  <span class="tok-kw">await</span> page.<span class="tok-fn">goto</span>(<span class="tok-str">'/checkout'</span>);`,
        `  <span class="tok-kw">await</span> page.<span class="tok-fn">getByLabel</span>(<span class="tok-str">'Voucher'</span>).<span class="tok-fn">fill</span>(<span class="tok-str">'QA20'</span>);`,
        `  <span class="tok-kw">await</span> page.<span class="tok-fn">getByRole</span>(<span class="tok-str">'button'</span>, { name: <span class="tok-str">'Aplică'</span> }).<span class="tok-fn">click</span>();`,
        `  <span class="tok-kw">await</span> <span class="tok-fn">expect</span>(page.<span class="tok-fn">getByTestId</span>(<span class="tok-str">'total'</span>)).<span class="tok-fn">toHaveText</span>(<span class="tok-str">'80.00 RON'</span>);`,
        `});`
      ],
      bugLineHtml: isEn.value
        ? `  <span class="tok-com">// BUG: missing click handler — total is not recalculated</span>`
        : `  <span class="tok-com">// BUG: click handler lipsă — totalul nu se recalculează</span>`,
      assertions: [
        { label: isEn.value ? 'getByRole("button", "Apply") visible & enabled' : 'getByRole("button", "Aplică") accesibil și activ', ms: '42ms', fail: false },
        { label: isEn.value ? 'POST /api/cart/voucher → 200 OK' : 'POST /api/cart/voucher → 200 OK', ms: '96ms', fail: false },
        { label: isEn.value ? 'expect(total).toHaveText("80.00 RON")' : 'expect(total).toHaveText("80.00 RON")', ms: '18ms', fail: false }
      ],
      bugAssertions: [
        { label: isEn.value ? 'getByRole("button", "Apply") visible & enabled' : 'getByRole("button", "Aplică") accesibil și activ', ms: '41ms', fail: false },
        { label: isEn.value ? 'POST /api/cart/voucher → 200 OK' : 'POST /api/cart/voucher → 200 OK', ms: '98ms', fail: false },
        { label: isEn.value ? 'Expected "80.00 RON", received "100.00 RON"' : 'Așteptat "80.00 RON", obținut "100.00 RON"', ms: '14ms', fail: true }
      ]
    },
    api: {
      filename: 'simple-books.postman.js',
      trackTag: 'Masterclass QA Manual · S9',
      footerNote: isEn.value ? 'Automated API tests & Newman CI' : 'Teste API automate & Newman CI',
      link: `${langPrefix}/sessions/masterclass-qa-manual/session-9`,
      bugLineIndex: 2,
      bugDiagnosis: isEn.value
        ? 'Contract breach: missing Bearer token returned 500 Server Error instead of 401 Unauthorized.'
        : 'Defect de contract API: fără Bearer token, serverul a returnat 500 în loc de 401 Unauthorized.',
      lines: [
        `<span class="tok-com">// POST {{baseUrl}}/orders — Simple Books API</span>`,
        `pm.<span class="tok-fn">test</span>(<span class="tok-str">'Status 201 Created & orderId valid'</span>, () => {`,
        `  pm.response.to.have.<span class="tok-fn">status</span>(<span class="tok-num">201</span>);`,
        `  <span class="tok-kw">const</span> body = pm.response.<span class="tok-fn">json</span>();`,
        `  pm.<span class="tok-fn">expect</span>(body.orderId).to.be.<span class="tok-fn">a</span>(<span class="tok-str">'string'</span>).and.not.empty;`,
        `  pm.environment.<span class="tok-fn">set</span>(<span class="tok-str">'orderId'</span>, body.orderId);`,
        `});`
      ],
      bugLineHtml: `  pm.response.to.have.<span class="tok-fn">status</span>(<span class="tok-num">401</span>); <span class="tok-com">// ← Server returned 500 Internal Error</span>`,
      assertions: [
        { label: 'HTTP 201 Created · application/json', ms: '118ms', fail: false },
        { label: isEn.value ? 'JSON schema: orderId is non-empty string' : 'Schemă JSON: orderId string nevid', ms: '6ms', fail: false },
        { label: isEn.value ? 'Chained variable {{orderId}} saved' : 'Variabila {{orderId}} salvată pentru GET', ms: '2ms', fail: false }
      ],
      bugAssertions: [
        { label: 'HTTP 500 Internal Server Error (expected 401)', ms: '134ms', fail: true },
        { label: isEn.value ? 'Response body exposes stack trace' : 'Body-ul expune stack trace intern', ms: '4ms', fail: true },
        { label: isEn.value ? 'Newman exit code = 1 (CI pipeline blocked)' : 'Newman exit code = 1 (pipeline CI oprit)', ms: '1ms', fail: true }
      ]
    },
    sql: {
      filename: 'audit_qualiadept_hr.sql',
      trackTag: 'Masterclass QA Manual · S14',
      footerNote: isEn.value ? 'MySQL 8 integrity checks on SAMPLE_DB' : 'Verificări MySQL 8 pe SAMPLE_DB',
      link: `${langPrefix}/sessions/masterclass-qa-manual/session-14`,
      bugLineIndex: 3,
      bugDiagnosis: isEn.value
        ? 'Business rule violation: emp_id = 8 exceeded 21 annual leave days (24 approved days found in DB).'
        : 'Încălcare regulă de business: emp_id = 8 are 24 zile de concediu aprobate (limita legală: 21).',
      lines: [
        `<span class="tok-kw">SELECT</span> e.full_name, <span class="tok-fn">SUM</span>(l.days) <span class="tok-kw">AS</span> approved_days`,
        `<span class="tok-kw">FROM</span> employees e`,
        `<span class="tok-kw">JOIN</span> leave_requests l <span class="tok-kw">ON</span> e.emp_id = l.emp_id`,
        `<span class="tok-kw">WHERE</span> l.status = <span class="tok-str">'APPROVED'</span>`,
        `<span class="tok-kw">GROUP BY</span> e.emp_id <span class="tok-kw">HAVING</span> approved_days &gt; <span class="tok-num">21</span>;`
      ],
      bugLineHtml: `<span class="tok-kw">WHERE</span> l.status = <span class="tok-str">'APPROVED'</span> <span class="tok-com">-- ← 1 anomally detected: Ana Marin (24 days)</span>`,
      assertions: [
        { label: isEn.value ? 'FK constraints: 0 orphan leave_requests' : 'Constrângeri FK: 0 cereri orfane', ms: '9ms', fail: false },
        { label: isEn.value ? 'CHECK(end_date >= start_date) verified' : 'CHECK(end_date >= start_date) validat', ms: '5ms', fail: false },
        { label: isEn.value ? '0 employees over 21-day leave cap' : '0 angajați peste plafonul de 21 zile', ms: '11ms', fail: false }
      ],
      bugAssertions: [
        { label: isEn.value ? 'FK constraints: 0 orphan leave_requests' : 'Constrângeri FK: 0 cereri orfane', ms: '9ms', fail: false },
        { label: isEn.value ? 'CHECK(end_date >= start_date) verified' : 'CHECK(end_date >= start_date) validat', ms: '5ms', fail: false },
        { label: isEn.value ? '1 row returned: emp_id=8 (24 > 21 days)' : '1 rând returnat: emp_id=8 (24 > 21 zile)', ms: '12ms', fail: true }
      ]
    }
  }
})

const currentLab = computed(() => labs.value[activeTab.value])

const activeCodeLines = computed(() => {
  const base = [...currentLab.value.lines]
  if (bugInjected.value) {
    base[currentLab.value.bugLineIndex] = currentLab.value.bugLineHtml
  }
  return base
})

const activeAssertions = computed(() =>
  bugInjected.value ? currentLab.value.bugAssertions : currentLab.value.assertions
)

const statusSummary = computed(() => {
  if (isRunning.value) {
    return isEn.value ? 'Executing QA verification checks…' : 'Se execută verificările QA…'
  }
  if (!hasRun.value) {
    return isEn.value ? 'Ready to run' : 'Pregătit de rulare'
  }
  if (bugInjected.value) {
    const failed = activeAssertions.value.filter(a => a.fail).length
    return isEn.value
      ? `${failed} assertion${failed > 1 ? 's' : ''} failed · Defect isolated`
      : `${failed} ${failed > 1 ? 'aserțiuni eșuate' : 'aserțiune eșuată'} · Defect izolat`
  }
  return isEn.value
    ? `${activeAssertions.value.length}/${activeAssertions.value.length} checks passed · 0 regressions`
    : `${activeAssertions.value.length}/${activeAssertions.value.length} verificări trecute · 0 regresii`
})

function clearTimers() {
  runTimers.forEach(t => clearTimeout(t))
  runTimers = []
}

function runSuite() {
  clearTimers()
  isRunning.value = true
  hasRun.value = false
  visibleCount.value = 0

  const total = activeAssertions.value.length
  for (let i = 1; i <= total; i++) {
    runTimers.push(
      setTimeout(() => {
        visibleCount.value = i
        if (i === total) {
          isRunning.value = false
          hasRun.value = true
        }
      }, i * 190)
    )
  }
}

function selectTab(id) {
  if (activeTab.value === id) return
  activeTab.value = id
  bugInjected.value = false
  runSuite()
}

function toggleBug() {
  bugInjected.value = !bugInjected.value
  runSuite()
}

onMounted(() => {
  visibleCount.value = activeAssertions.value.length
})

onUnmounted(() => {
  clearTimers()
})
</script>

<style scoped>
.qa-deck {
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  border-radius: 16px;
  background: #0d1218;
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow:
    0 24px 64px -20px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.03) inset;
  overflow: hidden;
  color: #e2e8f0;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.qa-deck.has-bug {
  border-color: rgba(239, 68, 68, 0.45);
  box-shadow:
    0 24px 64px -20px rgba(239, 68, 68, 0.2),
    0 0 0 1px rgba(239, 68, 68, 0.15) inset;
}

:root:not(.dark) .qa-deck {
  box-shadow:
    0 24px 54px -18px rgba(15, 23, 42, 0.28),
    0 4px 12px -4px rgba(15, 23, 42, 0.1);
  border-color: rgba(15, 23, 42, 0.16);
}

/* Header & Tabs */
.deck-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #131a22;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  flex-wrap: wrap;
}

.deck-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
}

.deck-tabs::-webkit-scrollbar {
  display: none;
}

.deck-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: #94a3b8;
  font-size: 0.74rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: color 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
}

.deck-tab:hover {
  color: #f1f5f9;
  background: rgba(255, 255, 255, 0.04);
}

.deck-tab.is-active {
  color: #f8fafc;
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(148, 163, 184, 0.2);
}

.tab-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.deck-filename {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.7rem;
  color: #94a3b8;
}

/* Code Surface */
.deck-code-wrap {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  background: #0a0e13;
  padding: 14px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
  text-align: left !important;
}

.code-gutter {
  display: flex;
  flex-direction: column;
  text-align: right;
  padding-right: 10px;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.72rem;
  line-height: 1.72;
  color: #475569;
  user-select: none;
}

.gutter-num.is-bug-line {
  color: #f87171;
  font-weight: 700;
}

.deck-code {
  margin: 0;
  padding: 0 14px 0 4px;
  overflow-x: auto;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.74rem;
  line-height: 1.72;
  color: #e2e8f0;
  background: transparent !important;
  text-align: left !important;
}

.code-line {
  display: block;
  padding: 0 6px;
  border-radius: 4px;
  white-space: pre;
  text-align: left !important;
}

.code-line.is-bug-line {
  background: rgba(239, 68, 68, 0.14);
  box-shadow: inset 2px 0 0 #ef4444;
}

:deep(.tok-kw) { color: #38bdf8; }
:deep(.tok-fn) { color: #34d399; }
:deep(.tok-str) { color: #fbbf24; }
:deep(.tok-num) { color: #fb923c; }
:deep(.tok-com) { color: #94a3b8; font-style: italic; }

/* Runner Output */
.deck-runner {
  padding: 12px 14px;
  background: #0f151c;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.runner-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.runner-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
  flex-shrink: 0;
}

.status-indicator.is-running {
  background: #f59e0b;
}

.status-indicator.is-pass {
  background: #10b981;
}

.status-indicator.is-fail {
  background: #ef4444;
}

.runner-status-text {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  color: #cbd5e1;
}

.runner-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.deck-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
}

.deck-btn:disabled {
  opacity: 0.55;
  cursor: wait;
}

.deck-btn-ghost {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(148, 163, 184, 0.22);
  color: #cbd5e1;
}

.deck-btn-ghost:hover:not(:disabled) {
  border-color: #f59e0b;
  color: #fbbf24;
  background: rgba(245, 158, 11, 0.08);
}

.deck-btn-ghost.is-bug-active {
  border-color: rgba(16, 185, 129, 0.45);
  color: #34d399;
  background: rgba(16, 185, 129, 0.1);
}

.deck-btn-run {
  background: #10b981;
  border: 1px solid #10b981;
  color: #052016;
}

.deck-btn-run:hover:not(:disabled) {
  background: #34d399;
  border-color: #34d399;
  transform: translateY(-1px);
}

/* Assertions List */
.assertions-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.assertion-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(148, 163, 184, 0.08);
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.71rem;
  opacity: 0.15;
  transform: translateX(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
}

.assertion-row.is-visible {
  opacity: 1;
  transform: translateX(0);
}

.assertion-row.is-fail {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.26);
}

.assertion-badge {
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.badge-pass {
  background: rgba(16, 185, 129, 0.16);
  color: #34d399;
}

.badge-fail {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.assertion-label {
  color: #e2e8f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  text-align: left;
}

.assertion-ms {
  color: #94a3b8;
  flex-shrink: 0;
}

/* Root Cause Banner */
.bug-diagnosis {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.28);
  font-size: 0.75rem;
  line-height: 1.45;
  text-align: left;
}

.diag-kicker {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.64rem;
  font-weight: 800;
  color: #f87171;
  letter-spacing: 0.05em;
  flex-shrink: 0;
}

.diag-msg {
  color: #fecaca;
}

/* Footer */
.deck-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #0b0f14;
  border-top: 1px solid rgba(148, 163, 184, 0.1);
  flex-wrap: wrap;
}

.deck-footer-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.73rem;
  color: #94a3b8;
}

.meta-pill {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 5px;
  background: rgba(34, 167, 240, 0.12);
  color: #38bdf8;
}

.deck-footer-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.76rem;
  font-weight: 700;
  color: #34d399 !important;
  text-decoration: none !important;
  transition: transform 0.15s ease, color 0.15s ease;
}

.deck-footer-link:hover {
  color: #6ee7b7 !important;
}

.deck-footer-link:hover .arrow {
  transform: translateX(3px);
}

.arrow {
  display: inline-block;
  transition: transform 0.15s ease;
}

@media (max-width: 540px) {
  .deck-filename,
  .meta-copy {
    display: none;
  }
  .deck-code {
    font-size: 0.68rem;
  }
}
</style>
