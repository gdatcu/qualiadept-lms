<template>
  <section
    v-if="challenge"
    class="qa-ic-card"
    :class="{ 'is-solved': isSolved, [`mode-${challenge.mode}`]: true }"
    :data-challenge-id="id"
  >
    <!-- Header Bar -->
    <header class="ic-head">
      <div class="ic-head-left">
        <span class="ic-mode-badge" :class="`badge-${challenge.mode}`">
          {{ modeLabel }}
        </span>
        <span v-if="challenge.tag" class="ic-tag">{{ challenge.tag }}</span>
      </div>
      <div class="ic-head-right">
        <span v-if="isSolved" class="ic-solved-pill">
          ✓ {{ isEn ? 'Completed' : 'Rezolvat' }}
        </span>
        <button
          v-if="loc.hint"
          type="button"
          class="ic-ghost-btn"
          @click="showHint = !showHint"
        >
          💡 {{ showHint ? (isEn ? 'Hide Hint' : 'Ascunde Indiciu') : (isEn ? 'Hint' : 'Indiciu') }}
        </button>
      </div>
    </header>

    <!-- Title & Prompt -->
    <div class="ic-body">
      <h4 class="ic-title">{{ loc.title }}</h4>
      <p class="ic-prompt">{{ loc.prompt }}</p>

      <!-- Optional Hint Box -->
      <div v-if="showHint && loc.hint" class="ic-hint-box">
        <strong>💡 {{ isEn ? 'Hint:' : 'Indiciu:' }}</strong> {{ loc.hint }}
      </div>

      <!-- ============================================================
           MODE 1: SPOT THE DEFECT / BUG / LINE INSPECTOR (`spot`)
           ============================================================ -->
      <div v-if="challenge.mode === 'spot'" class="ic-spot-box">
        <div class="ic-spot-bar">
          <span class="spot-dot r"></span>
          <span class="spot-dot y"></span>
          <span class="spot-dot g"></span>
          <span class="spot-filename">{{ loc.artifactTitle || (isEn ? 'Click the defective line' : 'Apasă pe linia cu defectul') }}</span>
        </div>
        <div class="ic-spot-lines">
          <button
            v-for="(line, idx) in loc.lines"
            :key="idx"
            type="button"
            class="ic-spot-line"
            :class="spotLineClass(idx)"
            @click="selectSpot(idx)"
          >
            <span class="line-num">{{ idx + 1 }}</span>
            <code class="line-code">{{ line }}</code>
          </button>
        </div>
      </div>

      <!-- ============================================================
           MODE 2: INTERACTIVE CALCULATOR / BUILDER (`input`)
           ============================================================ -->
      <div v-else-if="challenge.mode === 'input'" class="ic-input-box">
        <pre v-if="loc.snippet" class="ic-snippet"><code>{{ loc.snippet }}</code></pre>
        <div class="ic-input-row">
          <input
            v-model="inputValue"
            type="text"
            class="ic-text-input"
            :placeholder="loc.placeholder || (isEn ? 'Type your answer...' : 'Scrie răspunsul tău...')"
            @keydown.enter.prevent="checkAnswer"
          />
          <button type="button" class="ic-verify-btn" @click="checkAnswer">
            {{ isEn ? 'Verify' : 'Verifică' }} →
          </button>
        </div>
      </div>

      <!-- ============================================================
           MODE 3: PIPELINE / STEP ORDERING (`order`)
           ============================================================ -->
      <div v-else-if="challenge.mode === 'order'" class="ic-order-box">
        <div class="ic-order-zone">
          <span class="ic-order-lbl">
            {{ isEn ? 'Your sequence (click steps below in order):' : 'Secvența ta (apasă pașii de mai jos în ordine):' }}
          </span>
          <div class="ic-order-slots">
            <span v-if="orderedIndices.length === 0" class="ic-order-empty">
              {{ isEn ? 'Select step 1 below...' : 'Alege pasul 1 de mai jos...' }}
            </span>
            <button
              v-for="(origIdx, pos) in orderedIndices"
              :key="'sel-' + origIdx"
              type="button"
              class="ic-order-chip is-selected"
              :class="orderSlotClass(origIdx, pos)"
              @click="removeOrderStep(origIdx)"
              :title="isEn ? 'Click to remove' : 'Apasă pentru a elimina'"
            >
              <span class="chip-num">{{ pos + 1 }}</span>
              <span>{{ loc.steps[origIdx] }}</span>
              <span class="chip-x">×</span>
            </button>
          </div>
        </div>

        <div class="ic-order-pool">
          <button
            v-for="origIdx in shuffledPool"
            :key="'pool-' + origIdx"
            type="button"
            class="ic-order-chip"
            :disabled="orderedIndices.includes(origIdx)"
            @click="addOrderStep(origIdx)"
          >
            <span>+ {{ loc.steps[origIdx] }}</span>
          </button>
        </div>
      </div>

      <!-- ============================================================
           MODE 4: REAL-WORLD SCENARIO (`choice` & `multi`)
           ============================================================ -->
      <div v-else class="ic-choice-list">
        <pre v-if="loc.snippet" class="ic-snippet"><code>{{ loc.snippet }}</code></pre>
        <p v-if="challenge.mode === 'multi'" class="ic-multi-note">
          {{ isEn ? 'Select ALL correct options, then click Verify:' : 'Selectează TOATE variantele corecte, apoi apasă Verifică:' }}
        </p>
        <button
          v-for="(opt, idx) in loc.options"
          :key="idx"
          type="button"
          class="ic-choice-btn"
          :class="choiceClass(idx)"
          @click="selectChoice(idx)"
        >
          <span class="choice-key">{{ LETTERS[idx] }}</span>
          <span class="choice-text">{{ opt }}</span>
        </button>
      </div>

      <!-- Action Row (for spot / order / choice / multi) -->
      <div v-if="challenge.mode !== 'input'" class="ic-actions">
        <button
          type="button"
          class="ic-verify-btn"
          :disabled="!canSubmit"
          @click="checkAnswer"
        >
          ✓ {{ isEn ? 'Check Answer' : 'Verifică Răspunsul' }}
        </button>
        <button
          v-if="checked || orderedIndices.length > 0 || selectedIndices.length > 0"
          type="button"
          class="ic-reset-btn"
          @click="resetChallenge"
        >
          ↺ {{ isEn ? 'Reset' : 'Resetează' }}
        </button>
      </div>
      <div v-else-if="checked" class="ic-actions">
        <button type="button" class="ic-reset-btn" @click="resetChallenge">
          ↺ {{ isEn ? 'Try again' : 'Încearcă din nou' }}
        </button>
      </div>

      <!-- Instant Feedback + Detailed Explanation -->
      <div
        v-if="checked"
        class="ic-feedback"
        :class="lastCorrect ? 'fb-ok' : 'fb-err'"
      >
        <div class="fb-head">
          <strong>
            {{ lastCorrect
              ? (isEn ? '✓ Spot on! Challenge completed.' : '✓ Exact! Provocare rezolvată.')
              : (isEn ? '✗ Not quite — check the explanation below:' : '✗ Mai încearcă — verifică explicația:')
            }}
          </strong>
        </div>
        <p class="fb-text">{{ loc.explanation }}</p>
      </div>
      <SignupNudge moment="challenge_passed" :when="justSolved" :lang="isEn ? 'en' : 'ro'" />
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'
import { INTERACTIVE_CHALLENGES } from '../interactiveChallengesData.mjs'
import { isChallengeCompleted, markChallengeCompleted } from '../challengeProgress.mjs'
import SignupNudge from './SignupNudge.vue'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

const props = defineProps({
  id: { type: String, required: true },
  lang: { type: String, default: '' }
})

const route = useRoute()
const isEn = computed(() => {
  if (props.lang) return props.lang === 'en'
  return (route.path || '').startsWith('/en/')
})

const challenge = computed(() => INTERACTIVE_CHALLENGES[props.id] || null)
const loc = computed(() => {
  if (!challenge.value) return {}
  return isEn.value ? challenge.value.en : challenge.value.ro
})

const modeLabel = computed(() => {
  const m = challenge.value?.mode
  if (m === 'spot') return isEn.value ? 'BUG SPOTTER' : 'GĂSEȘTE DEFECTUL'
  if (m === 'input') return isEn.value ? 'PRACTICE LAB' : 'CALCUL / BUILDER'
  if (m === 'order') return isEn.value ? 'ORDER PIPELINE' : 'ORDINE CORECTĂ'
  if (m === 'multi') return isEn.value ? 'MULTI-SELECT' : 'SELECȚIE MULTIPLĂ'
  return isEn.value ? 'SCENARIO CHECK' : 'SCENARIU PRACTIC'
})

const isSolved = ref(false)
const showHint = ref(false)
const checked = ref(false)
const lastCorrect = ref(false)
// P2-8: solved by this answer (a challenge already solved earlier shows no suggestion)
const justSolved = ref(false)

// Mode states
const selectedIndices = ref([])
const inputValue = ref('')
const orderedIndices = ref([])

// Deterministic shuffle for `order` steps based on challenge id so SSR/CSR match cleanly
const shuffledPool = computed(() => {
  const steps = loc.value?.steps || []
  const indices = steps.map((_, i) => i)
  if (indices.length <= 1) return indices
  let hash = 0
  for (let i = 0; i < props.id.length; i++) {
    hash = ((hash << 5) - hash + props.id.charCodeAt(i)) | 0
  }
  const out = [...indices]
  for (let i = out.length - 1; i > 0; i--) {
    hash = (Math.imul(hash, 1664525) + 1013904223) | 0
    const j = Math.abs(hash) % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  // Ensure shuffled order isn't already identical to [0, 1, 2, ...]
  if (out.every((v, idx) => v === idx)) {
    ;[out[0], out[out.length - 1]] = [out[out.length - 1], out[0]]
  }
  return out
})

const canSubmit = computed(() => {
  const m = challenge.value?.mode
  if (m === 'order') return orderedIndices.value.length === (loc.value?.steps?.length || 0)
  if (m === 'input') return inputValue.value.trim().length > 0
  return selectedIndices.value.length > 0
})

function selectSpot(idx) {
  checked.value = false
  selectedIndices.value = [idx]
}

function selectChoice(idx) {
  checked.value = false
  if (challenge.value?.mode === 'multi') {
    if (selectedIndices.value.includes(idx)) {
      selectedIndices.value = selectedIndices.value.filter((i) => i !== idx)
    } else {
      selectedIndices.value = [...selectedIndices.value, idx].sort((a, b) => a - b)
    }
  } else {
    selectedIndices.value = [idx]
  }
}

function addOrderStep(origIdx) {
  if (orderedIndices.value.includes(origIdx)) return
  checked.value = false
  orderedIndices.value = [...orderedIndices.value, origIdx]
}

function removeOrderStep(origIdx) {
  checked.value = false
  orderedIndices.value = orderedIndices.value.filter((i) => i !== origIdx)
}

function normalizeText(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ',')
    .replace(/;+$/, '')
}

function checkAnswer() {
  if (!challenge.value) return
  const m = challenge.value.mode
  let ok = false

  if (m === 'spot' || m === 'choice') {
    ok = selectedIndices.value.length === 1 && selectedIndices.value[0] === challenge.value.answer
  } else if (m === 'multi') {
    const expected = [...(challenge.value.answer || [])].sort((a, b) => a - b)
    const actual = [...selectedIndices.value].sort((a, b) => a - b)
    ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
  } else if (m === 'order') {
    const stepsLen = (loc.value?.steps || []).length
    ok = orderedIndices.value.length === stepsLen && orderedIndices.value.every((v, idx) => v === idx)
  } else if (m === 'input') {
    const norm = normalizeText(inputValue.value)
    const accepted = (challenge.value.accepted || []).map(normalizeText)
    ok = accepted.includes(norm)
  }

  checked.value = true
  lastCorrect.value = ok

  if (ok) {
    isSolved.value = true
    justSolved.value = true
    markChallengeCompleted(props.id, {
      title: loc.value?.title || props.id
    })
  }
}

function resetChallenge() {
  justSolved.value = false
  checked.value = false
  lastCorrect.value = false
  selectedIndices.value = []
  orderedIndices.value = []
  inputValue.value = ''
}

function spotLineClass(idx) {
  const isSel = selectedIndices.value.includes(idx)
  if (!checked.value) return { 'is-selected': isSel }
  if (idx === challenge.value.answer) return { 'is-correct': true }
  if (isSel && idx !== challenge.value.answer) return { 'is-wrong': true }
  return {}
}

function choiceClass(idx) {
  const isSel = selectedIndices.value.includes(idx)
  if (!checked.value) return { 'is-selected': isSel }
  const expected = challenge.value.mode === 'multi'
    ? (challenge.value.answer || [])
    : [challenge.value.answer]
  if (expected.includes(idx)) return { 'is-correct': true }
  if (isSel && !expected.includes(idx)) return { 'is-wrong': true }
  return {}
}

function orderSlotClass(origIdx, pos) {
  if (!checked.value) return {}
  return origIdx === pos ? { 'is-correct': true } : { 'is-wrong': true }
}

function syncSolvedState() {
  isSolved.value = isChallengeCompleted(props.id)
}

onMounted(() => {
  syncSolvedState()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-cloud-synced', syncSolvedState)
    window.addEventListener('qualiadept-progress-updated', syncSolvedState)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-cloud-synced', syncSolvedState)
    window.removeEventListener('qualiadept-progress-updated', syncSolvedState)
  }
})
</script>

<style scoped>
.qa-ic-card {
  margin: 24px 0;
  border-radius: 16px;
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-card, var(--vp-c-bg-soft));
  overflow: hidden;
  box-shadow: 0 12px 30px -22px rgba(10, 37, 64, 0.25);
  transition: border-color 0.2s ease;
}

.qa-ic-card.is-solved {
  border-color: rgba(16, 185, 129, 0.5);
}

.ic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 16px;
  background: var(--qa-surface-recessed, var(--vp-c-bg-alt));
  border-bottom: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
}

.ic-head-left,
.ic-head-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ic-mode-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px; /* P2-4: was 10.5px; card labels are 12px or more */
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(20, 110, 245, 0.14);
  color: #0F57C4; /* P1-8: AA contrast (was #146EF5) */
}

.ic-mode-badge.badge-spot { background: rgba(239, 68, 68, 0.14); color: #B91C1C; }
.dark .ic-mode-badge.badge-spot { color: #F87171; }
.ic-mode-badge.badge-input { background: rgba(16, 185, 129, 0.15); color: #065F46; }
.dark .ic-mode-badge.badge-input { color: #34D399; }
.ic-mode-badge.badge-order { background: rgba(139, 92, 246, 0.15); color: #6D28D9; }
.dark .ic-mode-badge.badge-order { color: #A78BFA; }

.ic-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.ic-solved-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #059669;
}

.dark .ic-solved-pill { color: #34D399; }

.ic-ghost-btn {
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.ic-ghost-btn:hover {
  border-color: #146EF5;
  color: var(--vp-c-text-1);
}

.ic-body {
  padding: 16px 18px 18px;
}

.ic-title {
  margin: 0 0 6px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 16px !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.ic-prompt {
  margin: 0 0 14px !important;
  font-size: 14px !important;
  line-height: 1.58 !important;
  color: var(--vp-c-text-2) !important;
}

.ic-hint-box {
  margin: 0 0 14px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.32);
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}

.ic-snippet {
  margin: 0 0 12px !important;
  padding: 12px 14px !important;
  border-radius: 10px;
  background: #0F172A !important;
  color: #E2E8F0 !important;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.5px;
  line-height: 1.55;
  overflow-x: auto;
  white-space: pre-wrap;
}

/* SPOT MODE */
.ic-spot-box {
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: #0B1220;
}

.ic-spot-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #131D31;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.spot-dot { width: 9px; height: 9px; border-radius: 50%; }
.spot-dot.r { background: #EF4444; }
.spot-dot.y { background: #F59E0B; }
.spot-dot.g { background: #10B981; }

.spot-filename {
  margin-left: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: #94A3B8;
}

.ic-spot-lines {
  display: flex;
  flex-direction: column;
  padding: 6px 0;
}

.ic-spot-line {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 7px 14px;
  border: none;
  border-left: 3px solid transparent;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.13s ease, border-color 0.13s ease;
}

.ic-spot-line:hover { background: rgba(56, 189, 248, 0.1); }
.ic-spot-line.is-selected { background: rgba(20, 110, 245, 0.22); border-left-color: #38BDF8; }
.ic-spot-line.is-correct { background: rgba(16, 185, 129, 0.22); border-left-color: #10B981; }
.ic-spot-line.is-wrong { background: rgba(239, 68, 68, 0.22); border-left-color: #EF4444; }

.line-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: #64748B;
  min-width: 18px;
  user-select: none;
}

.line-code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.6px;
  line-height: 1.5;
  color: #E2E8F0 !important;
  background: transparent !important;
  padding: 0 !important;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  min-width: 0;
  flex: 1;
}

/* INPUT MODE */
.ic-input-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ic-text-input {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 42px;
  padding: 0 13px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-recessed, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  font-family: 'JetBrains Mono', monospace;
  font-size: 13.5px;
  outline: none;
  box-sizing: border-box;
}

.ic-text-input:focus {
  border-color: #146EF5;
}

/* ORDER MODE */
.ic-order-zone {
  padding: 12px;
  border-radius: 11px;
  border: 1px dashed var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-recessed, var(--vp-c-bg));
  margin-bottom: 10px;
}

.ic-order-lbl {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-3);
  margin-bottom: 8px;
}

.ic-order-slots,
.ic-order-pool {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.ic-order-empty {
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  font-style: italic;
}

.ic-order-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 8px 11px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-card, var(--vp-c-bg-soft));
  color: var(--vp-c-text-1);
  font-size: 12.8px;
  font-weight: 600;
  line-height: 1.38;
  text-align: left;
  white-space: normal;
  overflow-wrap: break-word;
  cursor: pointer;
  transition: all 0.14s ease;
}

.ic-order-chip:hover:not(:disabled) {
  border-color: #146EF5;
}

.ic-order-chip:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ic-order-chip.is-selected {
  border-color: #146EF5;
  background: rgba(20, 110, 245, 0.12);
}

.ic-order-chip.is-correct {
  border-color: #10B981;
  background: rgba(16, 185, 129, 0.16);
}

.ic-order-chip.is-wrong {
  border-color: #EF4444;
  background: rgba(239, 68, 68, 0.15);
}

.chip-num {
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: #146EF5;
  color: #ffffff;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chip-x {
  font-size: 14px;
  opacity: 0.65;
  flex-shrink: 0;
}

/* CHOICE / MULTI MODE */
.ic-multi-note {
  margin: 0 0 8px !important;
  font-size: 12.5px !important;
  font-weight: 700;
  color: var(--vp-c-text-3) !important;
}

.ic-choice-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.ic-choice-btn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: var(--qa-surface-recessed, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease;
}

.ic-choice-btn:hover { border-color: #146EF5; }
.ic-choice-btn.is-selected { border-color: #146EF5; background: rgba(20, 110, 245, 0.12); }
.ic-choice-btn.is-correct { border-color: #10B981; background: rgba(16, 185, 129, 0.15); }
.ic-choice-btn.is-wrong { border-color: #EF4444; background: rgba(239, 68, 68, 0.13); }

.choice-text {
  min-width: 0;
  overflow-wrap: break-word;
}

.choice-key {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 800;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--qa-surface-card, var(--vp-c-bg-soft));
  border: 1px solid var(--qa-border-subtle, var(--vp-c-divider));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ACTIONS & FEEDBACK */
.ic-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}

.ic-verify-btn {
  height: 40px;
  padding: 0 16px;
  border-radius: 9px;
  border: none;
  background: #146EF5;
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.14s ease, opacity 0.14s ease;
}

.ic-verify-btn:hover:not(:disabled) { background: #0E5AD0; }
.ic-verify-btn:disabled { opacity: 0.45; cursor: not-allowed; }

.ic-reset-btn {
  height: 38px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong, var(--vp-c-divider));
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.ic-reset-btn:hover { color: var(--vp-c-text-1); }

.ic-feedback {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 11px;
  font-size: 13.2px;
  line-height: 1.55;
}

.ic-feedback.fb-ok {
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.38);
}

.ic-feedback.fb-err {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.35);
}

.fb-text {
  margin: 5px 0 0 !important;
  color: var(--vp-c-text-2) !important;
}

/* ============================================================
   RESPONSIVE: MOBILE (<= 640px) & TABLET (641px - 1024px)
   ============================================================ */
@media (max-width: 640px) {
  .qa-ic-card {
    margin: 18px 0;
    border-radius: 13px;
  }
  .ic-head {
    padding: 9px 12px;
  }
  .ic-body {
    padding: 13px 12px 14px;
  }
  .ic-title {
    font-size: 15px !important;
  }
  .ic-prompt {
    font-size: 13.4px !important;
  }
  .ic-spot-line {
    padding: 8px 10px;
    gap: 8px;
  }
  .line-code {
    font-size: 12px;
  }
  .ic-input-row {
    flex-direction: column;
  }
  .ic-text-input {
    height: 44px;
    font-size: 14px;
  }
  .ic-verify-btn {
    width: 100%;
    height: 44px;
    font-size: 13.5px;
  }
  .ic-reset-btn {
    width: 100%;
    height: 40px;
  }
  .ic-order-chip {
    width: 100%;
    justify-content: flex-start;
    padding: 9px 11px;
    font-size: 12.6px;
  }
  .ic-choice-btn {
    padding: 11px 11px;
    font-size: 13.2px;
  }
}

@media (min-width: 641px) and (max-width: 1024px) {
  .ic-body {
    padding: 16px;
  }
  .ic-text-input {
    min-width: 240px;
  }
}
</style>
