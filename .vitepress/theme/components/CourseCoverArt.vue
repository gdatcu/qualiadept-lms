<template>
  <div class="cover-stage" :class="[`art-${art}`, { 'is-compact': compact }]" aria-hidden="true">
    <!-- Subtle Architectural Grid Overlay -->
    <div class="cover-grid-lines"></div>

    <!-- 1. Masterclass QA Manual: ISTQB BVA Matrix + Postman 200 + SQL -->
    <div v-if="art === 'qa-manual'" class="ui-scene scene-qa">
      <div class="mini-win">
        <div class="mini-bar">
          <span class="mini-tag tag-blue">ISTQB CTFL v4.0</span>
          <span class="mini-pill pill-green">PASS · 100%</span>
        </div>
        <div class="bva-strip">
          <div class="bva-cell cell-err"><span>17</span><small>INVALID</small></div>
          <div class="bva-cell cell-ok"><span>18</span><small>MIN</small></div>
          <div class="bva-cell cell-ok"><span>65</span><small>MAX</small></div>
          <div class="bva-cell cell-err"><span>66</span><small>INVALID</small></div>
        </div>
        <div class="mini-meta-row">
          <span class="mini-chip">POST /orders <b>201</b></span>
          <span class="mini-chip">MySQL 8 · JOIN</span>
          <span class="mini-chip">Jira Bug #402</span>
        </div>
      </div>
    </div>

    <!-- 2. IT Made Easy: Clean Layered Stack Diagram (Binary -> CPU -> OS -> Cloud) -->
    <div v-else-if="art === 'it-made-easy'" class="ui-scene scene-it">
      <div class="stack-layers">
        <div class="stack-row row-top">
          <span class="stack-idx">L4</span>
          <span class="stack-name">HTTP · DNS · Cloud &amp; AI</span>
          <span class="stack-dot dot-cyan"></span>
        </div>
        <div class="stack-row row-mid">
          <span class="stack-idx">L3</span>
          <span class="stack-name">OS Kernel · RAM · Procese</span>
          <span class="stack-dot dot-green"></span>
        </div>
        <div class="stack-row row-low">
          <span class="stack-idx">L2</span>
          <span class="stack-name">CPU · ALU · Registre · Cache</span>
          <span class="stack-dot dot-amber"></span>
        </div>
        <div class="stack-row row-base">
          <span class="stack-idx">L1</span>
          <span class="stack-code">01010001 01000001 · Siliciu</span>
        </div>
      </div>
    </div>

    <!-- 3. TypeScript & Playwright: Trace Timeline + Resilient Locator -->
    <div v-else-if="art === 'playwright'" class="ui-scene scene-pw">
      <div class="mini-win">
        <div class="mini-bar">
          <span class="mini-tag tag-green">Playwright Trace</span>
          <span class="mini-mono">chromium · 18ms</span>
        </div>
        <div class="pw-timeline">
          <div class="pw-step">
            <span class="pw-check">✓</span>
            <code>getByRole('button', { name: 'Pay' })</code>
          </div>
          <div class="pw-step">
            <span class="pw-check">✓</span>
            <code>expect(total).toHaveText('80 RON')</code>
          </div>
        </div>
        <div class="pw-bars">
          <span style="width: 34%"></span>
          <span style="width: 48%"></span>
          <span style="width: 18%"></span>
        </div>
      </div>
    </div>

    <!-- 4. Python for Testing: Interactive Pytest Browser IDE -->
    <div v-else-if="art === 'python'" class="ui-scene scene-py">
      <div class="mini-win">
        <div class="mini-bar">
          <span class="mini-tag tag-gold">Python 3.11 WASM</span>
          <span class="mini-pill pill-green">▶ Run</span>
        </div>
        <div class="mini-code">
          <div><span class="c-kw">def</span> <span class="c-fn">test_discount</span>():</div>
          <div>&nbsp;&nbsp;<span class="c-kw">assert</span> apply_qa20(<span class="c-num">100</span>) == <span class="c-num">80</span></div>
        </div>
        <div class="mini-console">$ pytest -q → <b>4 passed in 0.12s</b></div>
      </div>
    </div>

    <!-- 5. Linux for Testing: Clean Shell Log Inspection -->
    <div v-else-if="art === 'linux'" class="ui-scene scene-linux">
      <div class="mini-win win-term">
        <div class="mini-bar">
          <span class="mini-mono">qa@ubuntu:~/logs</span>
          <span class="mini-tag tag-green">BASH LIVE</span>
        </div>
        <div class="mini-code">
          <div><span class="c-grn">$</span> grep -rn <span class="c-str">"500 ERR"</span> api.log</div>
          <div class="c-dim">line 42: POST /checkout → 500</div>
          <div><span class="c-grn">$</span> chmod 755 run_smoke.sh</div>
        </div>
      </div>
    </div>

    <!-- 10. Embedded & HIL Lab: pytest bench run on an ESP32-S3 -->
    <div v-else-if="art === 'embedded'" class="ui-scene scene-embedded">
      <div class="mini-win win-term">
        <div class="mini-bar">
          <span class="mini-mono">banc@esp32-s3</span>
          <span class="mini-tag tag-green">HIL BENCH</span>
        </div>
        <div class="mini-code">
          <div><span class="c-grn">$</span> pytest banc_complet <span class="c-str">-q</span></div>
          <div class="c-dim">UART 115200 · analizor 24 MHz · UT139C</div>
          <div><span class="c-grn">✓</span> placa acceptată · Lab Note generat</div>
        </div>
      </div>
    </div>

    <!-- 6. AI Automation: n8n Visual Workflow Nodes -->
    <div v-else-if="art === 'ai-rag'" class="ui-scene scene-rag">
      <div class="rag-flow">
        <div class="rag-node">
          <span class="node-kicker">TRIGGER</span>
          <strong>Webhook</strong>
        </div>
        <span class="rag-wire">→</span>
        <div class="rag-node node-highlight">
          <span class="node-kicker">VECTOR</span>
          <strong>RAG DB</strong>
        </div>
        <span class="rag-wire">→</span>
        <div class="rag-node">
          <span class="node-kicker">LLM</span>
          <strong>QA Agent</strong>
        </div>
      </div>
      <div class="rag-status">Embeddings · OpenAI API · Autonomous Triage</div>
    </div>

    <!-- 7. Java vs Kotlin: Crisp Side-by-Side Split Diff -->
    <div v-else-if="art === 'jvm'" class="ui-scene scene-jvm">
      <div class="jvm-split">
        <div class="jvm-pane">
          <span class="mini-tag tag-orange">Java 21</span>
          <code>String? → Optional</code>
          <code>record User(int id)</code>
        </div>
        <div class="jvm-vs">VS</div>
        <div class="jvm-pane pane-kt">
          <span class="mini-tag tag-blue">Kotlin 2.0</span>
          <code>val email: String?</code>
          <code>data class User</code>
        </div>
      </div>
    </div>

    <!-- 8. Selenide vs Selenium: Before/After Reduction Visual -->
    <div v-else-if="art === 'selenide'" class="ui-scene scene-sel">
      <div class="sel-compare">
        <div class="sel-box sel-old">
          <span class="sel-lbl">WebDriver · 14 linii</span>
          <div class="sel-lines">
            <span></span><span></span><span></span><span></span>
          </div>
        </div>
        <div class="sel-arrow">→</div>
        <div class="sel-box sel-new">
          <span class="sel-lbl">Selenide · 2 linii</span>
          <code>$("#pay").shouldBe(visible)</code>
          <code>&nbsp;&nbsp;.click();</code>
        </div>
      </div>
    </div>

    <!-- 9. Security Testing (OWASP Top 10): Intercepted HTTP + IDOR / SQLi Guard -->
    <div v-else-if="art === 'security'" class="ui-scene scene-sec">
      <div class="mini-win win-sec">
        <div class="mini-bar">
          <span class="mini-tag tag-red">OWASP TOP 10</span>
          <span class="mini-pill pill-red">A01 · A03</span>
        </div>
        <div class="sec-rows">
          <div class="sec-row sec-warn">
            <span class="sec-code">IDOR</span>
            <code>GET /orders/1043</code>
            <span class="sec-status">403 ✓</span>
          </div>
          <div class="sec-row sec-ok">
            <span class="sec-code">SQLi</span>
            <code>WHERE id = ?</code>
            <span class="sec-status">SAFE</span>
          </div>
        </div>
        <div class="mini-meta-row">
          <span class="mini-chip">XSS · CSP</span>
          <span class="mini-chip">HttpOnly</span>
          <span class="mini-chip">SCA Audit</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  art: { type: String, required: true },
  compact: { type: Boolean, default: false }
})
</script>

<style scoped>
.cover-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10.6;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 46px 18px 18px;
  user-select: none;
}

.cover-stage.is-compact {
  aspect-ratio: auto;
  min-height: 176px;
  padding: 14px;
}

.cover-stage.is-compact .mini-win {
  padding: 10px 11px;
  gap: 7px;
}

/* Signature Editorial Color-Blocked Backgrounds (Webflow University / Framer Academy) */
.art-qa-manual { background: linear-gradient(135deg, #0A2540 0%, #0E4388 55%, #146EF5 100%); }
.art-it-made-easy { background: linear-gradient(135deg, #082F49 0%, #0C5675 58%, #0891B2 100%); }
.art-playwright { background: linear-gradient(135deg, #042F24 0%, #065F46 58%, #059669 100%); }
.art-python { background: linear-gradient(135deg, #172554 0%, #1D4ED8 60%, #2563EB 100%); }
.art-linux { background: linear-gradient(135deg, #0D1117 0%, #152232 58%, #0F4C45 100%); }
.art-ai-rag { background: linear-gradient(135deg, #3A1308 0%, #7C2D12 58%, #C2410C 100%); }
.art-jvm { background: linear-gradient(135deg, #1C1917 0%, #431407 48%, #1E3A8A 100%); }
.art-selenide { background: linear-gradient(135deg, #042F2E 0%, #0F5E59 58%, #0D9488 100%); }
.art-security { background: linear-gradient(135deg, #1E0A14 0%, #6D1025 55%, #B91C1C 100%); }
.art-embedded { background: linear-gradient(135deg, #0B1F2A 0%, #0F3D4A 55%, #0EA5A4 100%); }

/* Crisp Swiss Drafting Grid inside Cover */
.cover-grid-lines {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, #000 35%, transparent 100%);
  pointer-events: none;
}

.ui-scene {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 340px;
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Miniature Real-Product UI Window */
.mini-win {
  background: rgba(9, 14, 22, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 12px;
  padding: 12px 13px;
  box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #f1f5f9;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.mini-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mini-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 2px 7px;
  border-radius: 5px;
}

.tag-blue { background: rgba(34, 167, 240, 0.2); color: #7dd3fc; }
.tag-green { background: rgba(16, 185, 129, 0.2); color: #6ee7b7; }
.tag-gold { background: rgba(245, 158, 11, 0.22); color: #fcd34d; }
.tag-orange { background: rgba(249, 115, 22, 0.22); color: #fdba74; }

.mini-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.pill-green { background: #10b981; color: #042f24; }
.mini-mono { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #94a3b8; }

/* QA Manual BVA Matrix */
.bva-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.bva-cell {
  border-radius: 7px;
  padding: 6px 4px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1px;
  font-family: 'JetBrains Mono', monospace;
}

.bva-cell span { font-size: 13px; font-weight: 800; line-height: 1.1; }
.bva-cell small { font-size: 8px; font-weight: 700; letter-spacing: 0.04em; opacity: 0.9; }

.cell-ok { background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.45); color: #6ee7b7; }
.cell-err { background: rgba(244, 63, 94, 0.14); border: 1px solid rgba(244, 63, 94, 0.35); color: #fda4af; }

.mini-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.mini-chip {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  padding: 3px 6px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.07);
  color: #cbd5e1;
}

.mini-chip b { color: #34d399; }

/* IT Made Easy Stack Layers */
.stack-layers {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stack-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 11px;
  border-radius: 9px;
  background: rgba(9, 14, 22, 0.84);
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 18px -10px rgba(0, 0, 0, 0.45);
  font-size: 11px;
  color: #f1f5f9;
}

.stack-idx {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  color: #38bdf8;
  width: 18px;
}

.stack-name { font-weight: 600; flex: 1; }
.stack-code { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #7dd3fc; }

.stack-dot { width: 7px; height: 7px; border-radius: 50%; }
.dot-cyan { background: #38bdf8; }
.dot-green { background: #34d399; }
.dot-amber { background: #fbbf24; }

/* Playwright Trace */
.pw-timeline {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.pw-step {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: #e2e8f0;
  background: rgba(255, 255, 255, 0.05);
  padding: 5px 7px;
  border-radius: 6px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.pw-check { color: #34d399; font-weight: 800; }

.pw-bars {
  display: flex;
  gap: 4px;
  height: 5px;
}

.pw-bars span {
  border-radius: 99px;
  background: linear-gradient(90deg, #10b981, #38bdf8);
}

/* Python & Linux Code */
.mini-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  line-height: 1.55;
  color: #e2e8f0;
  background: rgba(0, 0, 0, 0.35);
  padding: 8px 10px;
  border-radius: 7px;
  white-space: nowrap;
  overflow: hidden;
}

.c-kw { color: #60a5fa; font-weight: 700; }
.c-fn { color: #fcd34d; }
.c-num { color: #34d399; }
.c-grn { color: #34d399; font-weight: 700; }
.c-str { color: #fbbf24; }
.c-dim { color: #94a3b8; }

.mini-console {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: #94a3b8;
}

.mini-console b { color: #34d399; }

/* AI RAG Node Graph */
.rag-flow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.rag-node {
  flex: 1;
  background: rgba(12, 16, 24, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  padding: 10px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 3px;
  box-shadow: 0 10px 22px -10px rgba(0, 0, 0, 0.5);
}

.node-highlight {
  border-color: rgba(251, 191, 36, 0.6);
  background: rgba(30, 18, 12, 0.94);
}

.node-kicker {
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  color: #fbbf24;
  letter-spacing: 0.06em;
}

.rag-node strong { font-size: 11.5px; color: #ffffff; }
.rag-wire { font-family: 'JetBrains Mono', monospace; color: #fbbf24; font-weight: 800; font-size: 14px; }

.rag-status {
  margin-top: 10px;
  text-align: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.82);
  background: rgba(0, 0, 0, 0.32);
  padding: 5px 10px;
  border-radius: 999px;
}

/* Java vs Kotlin Split */
.jvm-split {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
}

.jvm-pane {
  background: rgba(12, 16, 24, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.jvm-pane code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  color: #e2e8f0;
  white-space: nowrap;
}

.jvm-vs {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 800;
  font-size: 12px;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Selenide Before / After */
.sel-compare {
  display: grid;
  grid-template-columns: 0.82fr auto 1.25fr;
  align-items: center;
  gap: 8px;
}

.sel-box {
  background: rgba(9, 14, 22, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sel-new {
  border-color: rgba(52, 211, 153, 0.55);
}

.sel-lbl {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
}

.sel-new .sel-lbl { color: #34d399; }

.sel-lines {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sel-lines span {
  height: 5px;
  border-radius: 3px;
  background: rgba(148, 163, 184, 0.25);
}
.sel-lines span:nth-child(2) { width: 80%; }
.sel-lines span:nth-child(4) { width: 62%; }

.sel-new code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  color: #6ee7b7;
  white-space: nowrap;
}

.sel-arrow {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 800;
  font-size: 16px;
  color: #5eead4;
}

/* Security Testing OWASP Scene */
.tag-red {
  background: rgba(239, 68, 68, 0.22);
  color: #fca5a5;
  border: 1px solid rgba(248, 113, 113, 0.35);
}

.pill-red {
  background: rgba(220, 38, 38, 0.28);
  color: #fecaca;
}

.sec-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sec-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.sec-row code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: #e2e8f0;
  flex: 1;
}

.sec-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
  background: rgba(239, 68, 68, 0.22);
  color: #fca5a5;
}

.sec-ok .sec-code {
  background: rgba(16, 185, 129, 0.2);
  color: #6ee7b7;
}

.sec-status {
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 700;
  color: #34d399;
}
</style>
