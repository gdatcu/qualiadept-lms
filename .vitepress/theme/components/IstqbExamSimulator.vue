<template>
  <div class="istqb-app" :class="{ 'is-en': isEn }">
    <!-- ================================================================
         VIEW 1: LOBBY / MISSION CONTROL
         ================================================================ -->
    <div v-if="view === 'lobby'" class="istqb-lobby">
      <!-- Hero Command Header -->
      <header class="sim-hero">
        <div class="sim-hero-bg" aria-hidden="true"></div>
        <div class="sim-hero-inner">
          <div class="sim-hero-copy">
            <div class="sim-hero-badges">
              <span class="sim-badge badge-solid">ISTQB® CTFL v4.0</span>
              <span class="sim-badge badge-outline">{{ poolStats.totalUniqueCapacity.toLocaleString() }}+ {{ isEn ? 'Unique Questions' : 'Întrebări Unice' }}</span>
              <span class="sim-badge badge-emerald">{{ isEn ? 'Official Weights · 65% Pass' : 'Ponderi Oficiale · Prag 65%' }}</span>
            </div>
            <h2 class="sim-hero-title">
              {{ isEn ? 'Real-Exam Certification Simulator' : 'Simulator Real de Examen ISTQB CTFL v4.0' }}
            </h2>
            <p class="sim-hero-desc">
              {{ isEn
                ? 'Practice with 40-question timed simulations matching official CTFL v4.0 chapter quotas (8/6/4/11/9/2), parametric K3 calculations (BVA, EP, Decision Tables, State Transitions, PERT), Pearson VUE-style strikethrough & flagging, and chapter-by-chapter diagnostics.'
                : 'Antrenează-te cu simulări cronometrate de 40 de întrebări pe ponderile oficiale CTFL v4.0 (8/6/4/11/9/2), probleme K3 dinamice (BVA, EP, Tabele de Decizie, Tranziții de Stare, PERT), tăiere a variantelor greșite (strikethrough), marcare ⚑ și analiză pe capitole.'
              }}
            </p>
            <div class="sim-cloud-row">
              <span v-if="syncState.isAuthenticated" class="sim-cloud-pill">
                <span class="sim-cloud-dot" :class="`dot-${syncState.status}`" aria-hidden="true"></span>
                {{ syncState.status === 'syncing'
                  ? (isEn ? 'Syncing exam stats to cloud…' : 'Se sincronizează statisticile…')
                  : (isEn ? 'Exam history synced to cloud' : 'Istoricul și scorurile sunt sincronizate în cloud')
                }}
              </span>
              <button v-else type="button" class="sim-cloud-cta" @click="triggerFreeAccountSync">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
                </svg>
                <span>{{ isEn ? 'Free account: save your exam history & chapter stats across devices →' : 'Cont gratuit: salvează istoricul simulărilor și statisticile pe capitole →' }}</span>
              </button>
            </div>
          </div>

          <!-- Student Readiness Stats -->
          <div class="sim-stats-panel">
            <div class="stat-box">
              <span class="stat-val">{{ stats.totalSolved }}</span>
              <span class="stat-lbl">{{ isEn ? 'Questions Solved' : 'Întrebări Rezolvate' }}</span>
            </div>
            <div class="stat-box">
              <span class="stat-val" :class="{ 'val-green': stats.bestOfficial >= 65 }">
                {{ stats.bestOfficial !== null ? `${stats.bestOfficial}%` : '—' }}
              </span>
              <span class="stat-lbl">{{ isEn ? 'Best Exam Score' : 'Cel Mai Bun Scor' }}</span>
            </div>
            <div class="stat-box">
              <span class="stat-val">{{ stats.examsPassed }}/{{ stats.examsTaken }}</span>
              <span class="stat-lbl">{{ isEn ? 'Exams Passed' : 'Examene Promovate' }}</span>
            </div>
            <div class="stat-box">
              <span class="stat-val val-amber">{{ stats.streak }}</span>
              <span class="stat-lbl">{{ isEn ? 'Day Streak' : 'Zile Consecutive' }}</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Smart Weakness Coach Banner (appears after >= 1 completed session) -->
      <div v-if="weakestChapterRecord" class="weakness-banner">
        <div class="weakness-copy">
          <span class="weakness-kicker">{{ isEn ? 'SMART COACH RECOMMENDATION' : 'RECOMANDARE INTELIGENTĂ' }}</span>
          <p>
            {{ isEn
              ? `Your lowest accuracy so far is in ${getChapterLabel(weakestChapterRecord.id)} (${weakestChapterRecord.pct}%). Run a targeted 15-question drill to raise it above 75%.`
              : `Cea mai mică acuratețe de până acum este la ${getChapterLabel(weakestChapterRecord.id)} (${weakestChapterRecord.pct}%). Rulează un drill țintit de 15 întrebări ca să treci peste 75%.`
            }}
          </p>
        </div>
        <button type="button" class="btn-weakness" @click="startChapterDrill(weakestChapterRecord.id)">
          {{ isEn ? 'Drill Weak Chapter →' : 'Antrenează Capitolul →' }}
        </button>
      </div>

      <!-- 4 Interactive Modes Grid -->
      <section class="modes-grid">
        <!-- Mode 1: Official Exam -->
        <div class="mode-card mode-featured" :class="{ 'is-selected': selectedMode === 'official' }" @click="selectedMode = 'official'">
          <div class="mode-top">
            <span class="mode-tag tag-blue">{{ isEn ? 'OFFICIAL RULES' : 'REGULI OFICIALE' }}</span>
            <span class="mode-meta">40 Q · {{ nonNativeTime ? '75' : '60' }} min</span>
          </div>
          <h3>{{ isEn ? 'Full Official Exam Simulation' : 'Simulare Examen Oficial CTFL v4.0' }}</h3>
          <p>
            {{ isEn
              ? 'Exact chapter quotas (Ch1:8, Ch2:6, Ch3:4, Ch4:11, Ch5:9, Ch6:2), single & Select-TWO questions, live countdown, no spoilers until submission.'
              : 'Distribuție oficială exactă (8/6/4/11/9/2), întrebări simple și „Selectează DOUĂ”, cronometru real, corectare la final (prag 26/40).'
            }}
          </p>
          <div class="mode-footer">
            <label class="toggle-inline" @click.stop>
              <input v-model="nonNativeTime" type="checkbox" />
              <span>{{ isEn ? '+25% non-native time (75m)' : '+25% timp extra non-nativ (75m)' }}</span>
            </label>
            <button type="button" class="btn-start-primary" @click.stop="launchExam('official')">
              {{ isEn ? 'Start Official Exam →' : 'Începe Examenul →' }}
            </button>
          </div>
        </div>

        <!-- Mode 2: Practice Tutor -->
        <div class="mode-card" :class="{ 'is-selected': selectedMode === 'practice' }" @click="selectedMode = 'practice'">
          <div class="mode-top">
            <span class="mode-tag tag-green">{{ isEn ? 'INSTANT TUTOR' : 'TUTOR INSTANT' }}</span>
            <span class="mode-meta">{{ practiceCount }} Q · {{ isEn ? 'Untimed' : 'Fără limită' }}</span>
          </div>
          <h3>{{ isEn ? 'Guided Practice & Worked Proofs' : 'Antrenament cu Explicații Imediate' }}</h3>
          <p>
            {{ isEn
              ? 'Verify each answer on the spot with step-by-step K3 formulas (BVA, EP, PERT, Coverage) and direct links back to Masterclass sessions.'
              : 'Verifică instant fiecare răspuns cu formule K3 pas cu pas (BVA, EP, PERT, Coverage) și link direct către sesiunea de curs.'
            }}
          </p>
          <div class="mode-footer">
            <div class="count-pills" @click.stop>
              <button v-for="n in [10, 20, 40]" :key="n" type="button" :class="{ active: practiceCount === n }" @click="practiceCount = n">{{ n }} Q</button>
            </div>
            <button type="button" class="btn-start-alt" @click.stop="launchExam('practice')">
              {{ isEn ? 'Start Practice →' : 'Începe Antrenamentul →' }}
            </button>
          </div>
        </div>

        <!-- Mode 3: Speed Blitz -->
        <div class="mode-card" :class="{ 'is-selected': selectedMode === 'blitz' }" @click="selectedMode = 'blitz'">
          <div class="mode-top">
            <span class="mode-tag tag-amber">{{ isEn ? 'RAPID FIRE' : 'VITEZĂ & REFLEX' }}</span>
            <span class="mode-meta">10 Q · 5 min</span>
          </div>
          <h3>{{ isEn ? '5-Minute Speed Blitz' : 'Speed Blitz de 5 Minute' }}</h3>
          <p>
            {{ isEn
              ? 'High-tempo 10-question sprint across all 6 chapters. Perfect for daily warm-ups and building exam-day decision speed.'
              : 'Sprint intens de 10 întrebări din toate cele 6 capitole. Ideal pentru încălzirea zilnică și viteza de decizie la examen.'
            }}
          </p>
          <div class="mode-footer">
            <span class="mode-hint">{{ isEn ? '30 sec / question pace' : 'Ritm 30 sec / întrebare' }}</span>
            <button type="button" class="btn-start-alt" @click.stop="launchExam('blitz')">
              {{ isEn ? 'Launch Blitz →' : 'Pornește Blitz →' }}
            </button>
          </div>
        </div>

        <!-- Mode 4: K3 Math & Chapter Drill -->
        <div class="mode-card" :class="{ 'is-selected': selectedMode === 'drill' }" @click="selectedMode = 'drill'">
          <div class="mode-top">
            <span class="mode-tag tag-cyan">{{ isEn ? 'CUSTOM DRILL' : 'DRILL PERSONALIZAT' }}</span>
            <span class="mode-meta">{{ selectedChapters.length }} {{ isEn ? 'chapters' : 'capitole' }}</span>
          </div>
          <h3>{{ isEn ? 'Chapter & K-Level Precision Drill' : 'Drill pe Capitole & Calcule K3' }}</h3>
          <p>
            {{ isEn
              ? 'Target specific syllabus chapters or train exclusively on K3 applied calculations (BVA, EP, Decision Tables, State Transitions, PERT).'
              : 'Selectează exact capitolele dorite sau antrenează-te exclusiv pe exerciții practice K3 (BVA, EP, Tabele Decizie, Stări, PERT).'
            }}
          </p>
          <div class="mode-footer">
            <button type="button" class="btn-k3-quick" @click.stop="launchK3Only">
              {{ isEn ? 'K3 Calculations Only' : 'Doar Calcule K3' }}
            </button>
            <button type="button" class="btn-start-alt" @click.stop="launchExam('drill')">
              {{ isEn ? 'Start Drill →' : 'Pornește Drill →' }}
            </button>
          </div>
        </div>
      </section>

      <!-- Custom Chapter & Cognitive Level Filter Panel -->
      <section class="customizer-panel">
        <div class="cust-group">
          <div class="cust-head">
            <span class="cust-label">{{ isEn ? 'SELECT SYLLABUS CHAPTERS (FOR PRACTICE / DRILL)' : 'SELECTEAZĂ CAPITOLELE PROGRAMEI (PENTRU ANTRENAMENT / DRILL)' }}</span>
            <button type="button" class="cust-toggle-all" @click="toggleAllChapters">
              {{ selectedChapters.length === 6 ? (isEn ? 'Reset to Ch. 4' : 'Doar Cap. 4') : (isEn ? 'Select All 6' : 'Selectează Toate 6') }}
            </button>
          </div>
          <div class="chapter-pills">
            <button
              v-for="ch in ISTQB_CHAPTERS"
              :key="ch.id"
              type="button"
              class="ch-pill"
              :class="{ 'is-on': selectedChapters.includes(ch.id) }"
              @click="toggleChapter(ch.id)"
            >
              <span class="ch-pill-name">{{ isEn ? ch.shortEn : ch.shortRo }}</span>
              <span class="ch-pill-quota">{{ ch.quota }}Q</span>
            </button>
          </div>
        </div>

        <div class="cust-group cust-k-row">
          <span class="cust-label">{{ isEn ? 'COGNITIVE LEVEL (K-LEVEL)' : 'NIVEL COGNITIV (K-LEVEL)' }}</span>
          <div class="k-pills">
            <button type="button" class="k-pill" :class="{ 'is-on': selectedKLevels.length === 0 }" @click="selectedKLevels = []">
              {{ isEn ? 'All (K1–K3)' : 'Toate (K1–K3)' }}
            </button>
            <button
              v-for="k in ['K1', 'K2', 'K3']"
              :key="k"
              type="button"
              class="k-pill"
              :class="{ 'is-on': selectedKLevels.includes(k) }"
              @click="toggleKLevel(k)"
            >
              {{ k }} · {{ kLabel(k) }}
            </button>
          </div>
        </div>
      </section>

      <!-- Official CTFL v4.0 Blueprint & History -->
      <section v-if="history.length > 0" class="history-panel">
        <div class="hist-head">
          <h4>{{ isEn ? 'Recent Simulation History' : 'Istoricul Simulărilor Recente' }}</h4>
          <button type="button" class="btn-clear-hist" @click="clearHistory">
            {{ isEn ? 'Clear history' : 'Șterge istoricul' }}
          </button>
        </div>
        <div class="hist-table-wrap">
          <table class="hist-table">
            <thead>
              <tr>
                <th>{{ isEn ? 'Date' : 'Dată' }}</th>
                <th>{{ isEn ? 'Mode' : 'Mod' }}</th>
                <th>{{ isEn ? 'Score' : 'Scor' }}</th>
                <th>{{ isEn ? 'Time' : 'Durată' }}</th>
                <th>{{ isEn ? 'Status' : 'Verdict' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in history.slice(0, 8)" :key="row.ts">
                <td>{{ formatDate(row.ts) }}</td>
                <td>{{ modeDisplayName(row.mode) }}</td>
                <td><strong>{{ row.correct }}/{{ row.total }}</strong> ({{ row.pct }}%)</td>
                <td>{{ formatDuration(row.elapsedSec) }}</td>
                <td>
                  <span class="verdict-pill" :class="row.passed ? 'vp-pass' : 'vp-fail'">
                    {{ row.passed ? (isEn ? 'PASS' : 'PROMOVAT') : (isEn ? 'FAIL' : 'NEPROMOVAT') }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Printable 120-Q Master Workbook & Support Resource Bar -->
      <section class="lobby-resource-strip qa-play-hide">
        <div class="lrs-copy">
          <span class="lrs-kicker">{{ isEn ? 'OFFLINE STUDY & COMMUNITY SUPPORT' : 'STUDIU OFFLINE & SUSȚINERE COMUNITATE' }}</span>
          <h4>
            {{ isEn
              ? 'Prefer paper-exam practice? Get the 74-page 120-Question ISTQB® Workbook (EN + RO)'
              : 'Vrei să exersezi pe hârtie? Descarcă Caietul Printabil cu 120 Întrebări Unice (74 pagini EN + RO)'
            }}
          </h4>
          <p>
            {{ isEn
              ? '3 full zero-duplicate mock exams (8/6/4/11/9/2), printable bubble sheets, worked K3 formulas & full solutions — or support this free simulator with a coffee.'
              : '3 examene complete fără duplicate (8/6/4/11/9/2), foi de răspuns printabile, formule K3 rezolvate și barem complet — sau susține simulatorul gratuit cu o cafea.'
            }}
          </p>
        </div>
        <div class="lrs-actions">
          <a :href="BUY_ME_A_COFFEE_SHOP_URL" target="_blank" rel="noopener noreferrer" class="lrs-btn-primary">
            {{ isEn ? 'Get 120-Q Workbook (€19) ↗' : 'Caiet Printabil 120 Q (€19) ↗' }}
          </a>
          <a :href="BUY_ME_A_COFFEE_URL" target="_blank" rel="noopener noreferrer" class="lrs-btn-coffee">
            {{ isEn ? 'Buy a coffee ☕' : 'Oferă o cafea ☕' }}
          </a>
        </div>
      </section>
    </div>

    <!-- ================================================================
         VIEW 2: ACTIVE EXAM / PRACTICE ARENA
         ================================================================ -->
    <div v-else-if="view === 'exam' && currentQuestion" class="istqb-arena">
      <!-- Sticky Exam Top Bar -->
      <div class="arena-topbar">
        <div class="topbar-left">
          <button type="button" class="btn-exit" @click="confirmExitToLobby">
            ← {{ isEn ? 'Lobby' : 'Ieșire' }}
          </button>
          <span class="arena-mode-pill">{{ modeDisplayName(activeMode) }}</span>
          <span class="arena-answered">
            {{ answeredCount }} / {{ questions.length }} {{ isEn ? 'answered' : 'răspunse' }}
          </span>
        </div>

        <div class="topbar-right">
          <div v-if="timeLimitSec > 0" class="timer-pill" :class="{ 'is-warn': timeRemainingSec <= 600 && timeRemainingSec > 180, 'is-danger': timeRemainingSec <= 180 }">
            <span class="timer-clock">⏱ {{ formatClock(timeRemainingSec) }}</span>
            <button type="button" class="timer-pause-btn" @click="isPaused = !isPaused">
              {{ isPaused ? (isEn ? 'Resume' : 'Reia') : (isEn ? 'Pause' : 'Pauză') }}
            </button>
          </div>
          <button type="button" class="btn-finish-exam" @click="requestFinishExam">
            {{ isEn ? 'Finish & Grade' : 'Finalizează & Corectează' }}
          </button>
        </div>

        <!-- Slim Progress Bar -->
        <div class="arena-progress-track">
          <div class="arena-progress-fill" :style="{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }"></div>
        </div>
      </div>

      <!-- Pause Overlay -->
      <div v-if="isPaused" class="pause-overlay">
        <div class="pause-card">
          <h3>{{ isEn ? 'Exam Paused' : 'Simulare în Pauză' }}</h3>
          <p>{{ isEn ? 'Timer is frozen. Resume whenever you are ready.' : 'Cronometrul este oprit. Reia examenul când ești pregătit.' }}</p>
          <button type="button" class="btn-start-primary" @click="isPaused = false">
            {{ isEn ? 'Resume Exam →' : 'Reia Examenul →' }}
          </button>
        </div>
      </div>

      <!-- Main 2-Column Exam Workspace -->
      <div v-else class="arena-grid">
        <!-- Question Card -->
        <main class="question-stage">
          <div class="q-meta-bar">
            <div class="q-meta-left">
              <span class="q-index">Q{{ currentIndex + 1 }} / {{ questions.length }}</span>
              <span class="q-ch-pill">{{ getChapterShort(currentQuestion.chapter) }}</span>
              <span class="q-lo-pill">{{ currentQuestion.lo }}</span>
              <span class="q-k-pill" :class="`k-${currentQuestion.kLevel.toLowerCase()}`">{{ currentQuestion.kLevel }}</span>
              <span v-if="currentQuestion.multi" class="q-multi-pill">
                {{ isEn ? 'SELECT TWO' : 'SELECTEAZĂ DOUĂ' }}
              </span>
            </div>

            <button
              type="button"
              class="btn-flag"
              :class="{ 'is-flagged': Boolean(flaggedMap[currentQuestion.id]) }"
              @click="toggleFlag(currentQuestion.id)"
            >
              ⚑ {{ flaggedMap[currentQuestion.id] ? (isEn ? 'Flagged' : 'Marcată') : (isEn ? 'Flag' : 'Marchează') }}
            </button>
          </div>

          <!-- Optional Code Snippet (White-box / K3 questions) -->
          <pre v-if="currentQuestion.code" class="q-code-block"><code>{{ currentQuestion.code }}</code></pre>

          <!-- Question Text -->
          <div class="q-prompt-text">{{ currentQuestion.prompt }}</div>

          <p v-if="currentQuestion.multi" class="q-multi-note">
            {{ isEn
              ? 'Official CTFL v4.0 rule: select exactly TWO answers. No partial credit is awarded.'
              : 'Regulă oficială CTFL v4.0: selectează exact DOUĂ variante. Nu se acordă punctaj parțial.'
            }}
          </p>

          <!-- Answer Options List -->
          <div class="options-list">
            <div
              v-for="(optText, idx) in currentQuestion.options"
              :key="idx"
              class="option-row"
              :class="optionClasses(currentQuestion, idx)"
            >
              <button
                type="button"
                class="option-main-btn"
                :disabled="isTutorRevealed"
                @click="toggleOption(currentQuestion, idx)"
              >
                <span class="opt-letter">{{ LETTERS[idx] }}</span>
                <span class="opt-copy" :class="{ 'is-struck': isStruck(currentQuestion.id, idx) }">{{ optText }}</span>
              </button>

              <button
                v-if="!isTutorRevealed"
                type="button"
                class="opt-strike-btn"
                :class="{ 'is-active': isStruck(currentQuestion.id, idx) }"
                :title="isEn ? 'Strikethrough distractor' : 'Taie varianta eliminată'"
                @click="toggleStrike(currentQuestion.id, idx)"
              >
                ✕
              </button>
            </div>
          </div>

          <!-- Practice / Tutor Instant Check Bar -->
          <div v-if="isTutorMode" class="tutor-bar">
            <button
              v-if="!isTutorRevealed"
              type="button"
              class="btn-check-answer"
              :disabled="!hasCurrentSelection"
              @click="revealCurrentAnswer"
            >
              {{ isEn ? 'Check Answer & Show Proof' : 'Verifică Răspunsul & Explicația' }}
            </button>

            <div v-else class="tutor-explanation" :class="isCurrentCorrect ? 'exp-ok' : 'exp-err'">
              <div class="exp-header">
                <strong>
                  {{ isCurrentCorrect
                    ? (isEn ? '✓ Correct Answer!' : '✓ Răspuns Corect!')
                    : (isEn ? `✗ Incorrect — Correct: ${currentQuestion.correct.map(i => LETTERS[i]).join(', ')}` : `✗ Greșit — Corect: ${currentQuestion.correct.map(i => LETTERS[i]).join(', ')}`)
                  }}
                </strong>
                <a :href="sessionLink(currentQuestion.session)" target="_blank" class="exp-lesson-link">
                  {{ isEn ? `Review ${currentQuestion.session} →` : `Recapitulează ${currentQuestion.session} →` }}
                </a>
              </div>
              <p>{{ currentQuestion.explanation }}</p>
            </div>
          </div>

          <!-- Bottom Navigation Controls -->
          <div class="stage-nav-footer">
            <button type="button" class="btn-nav" :disabled="currentIndex === 0" @click="currentIndex--">
              ← {{ isEn ? 'Previous' : 'Anterioară' }}
            </button>

            <span class="nav-shortcuts">
              {{ isEn ? 'Tip: Click ✕ to cross out wrong options' : 'Sfat: Apasă ✕ pentru a tăia variantele eliminate' }}
            </span>

            <button
              v-if="currentIndex < questions.length - 1"
              type="button"
              class="btn-nav btn-nav-next"
              @click="currentIndex++"
            >
              {{ isEn ? 'Next Question' : 'Următoarea' }} →
            </button>
            <button
              v-else
              type="button"
              class="btn-nav btn-nav-finish"
              @click="requestFinishExam"
            >
              {{ isEn ? 'Submit Exam ✓' : 'Trimite Examenul ✓' }}
            </button>
          </div>
        </main>

        <!-- Right Sidebar: Interactive Question Map (1..40) -->
        <aside class="question-map-panel">
          <div class="map-head">
            <span>{{ isEn ? 'Question Navigator' : 'Hartă Întrebări' }}</span>
            <span class="map-flagged-count" v-if="flaggedCount > 0">⚑ {{ flaggedCount }}</span>
          </div>

          <div class="map-filter-row">
            <button type="button" :class="{ active: mapFilter === 'all' }" @click="mapFilter = 'all'">{{ isEn ? 'All' : 'Toate' }}</button>
            <button type="button" :class="{ active: mapFilter === 'unanswered' }" @click="mapFilter = 'unanswered'">{{ isEn ? 'Open' : 'Lipsă' }}</button>
            <button type="button" :class="{ active: mapFilter === 'flagged' }" @click="mapFilter = 'flagged'">⚑ {{ flaggedCount }}</button>
          </div>

          <div class="map-grid">
            <button
              v-for="(q, idx) in questions"
              v-show="matchesMapFilter(q)"
              :key="q.id"
              type="button"
              class="map-tile"
              :class="{
                'is-current': idx === currentIndex,
                'is-answered': isAnswered(q.id),
                'is-flagged': Boolean(flaggedMap[q.id]),
                'is-tutor-ok': isTutorMode && revealedMap[q.id] && checkSingleCorrect(q),
                'is-tutor-err': isTutorMode && revealedMap[q.id] && !checkSingleCorrect(q)
              }"
              @click="currentIndex = idx"
            >
              <span>{{ idx + 1 }}</span>
              <i v-if="flaggedMap[q.id]" class="tile-flag"></i>
            </button>
          </div>

          <div class="map-legend">
            <span><i class="lg-dot lg-ans"></i> {{ isEn ? 'Answered' : 'Răspunsă' }}</span>
            <span><i class="lg-dot lg-flg"></i> {{ isEn ? 'Flagged' : 'Marcată' }}</span>
            <span><i class="lg-dot lg-cur"></i> {{ isEn ? 'Current' : 'Curentă' }}</span>
          </div>
        </aside>
      </div>

      <!-- Submit Confirmation Modal -->
      <div v-if="showSubmitConfirm" class="confirm-backdrop" @click.self="showSubmitConfirm = false">
        <div class="confirm-box">
          <h3>{{ isEn ? 'Submit Simulation?' : 'Finalizezi simularea?' }}</h3>
          <p>
            {{ unansweredCount > 0
              ? (isEn
                ? `You still have ${unansweredCount} unanswered question(s). Remember: ISTQB has zero penalty for guessing!`
                : `Mai ai ${unansweredCount} întrebări fără răspuns. Reține: la ISTQB nu există depunctare pentru răspuns greșit!`)
              : (isEn
                ? 'All questions answered! Ready to calculate your official ISTQB score and chapter breakdown?'
                : 'Ai răspuns la toate întrebările! Ești gata să vezi scorul final și analiza pe capitole?')
            }}
          </p>
          <div class="confirm-actions">
            <button type="button" class="btn-nav" @click="showSubmitConfirm = false">
              {{ isEn ? 'Keep Reviewing' : 'Continuă revizia' }}
            </button>
            <button type="button" class="btn-finish-exam" @click="finalizeExam">
              {{ isEn ? 'Submit & Grade Now' : 'Corectează Acum →' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ================================================================
         VIEW 3: RESULTS & CERTIFICATION ANALYTICS REPORT
         ================================================================ -->
    <div v-else-if="view === 'results' && results" class="istqb-results">
      <!-- Big Verdict Banner -->
      <div class="verdict-banner" :class="results.passed ? 'vb-pass' : 'vb-fail'">
        <div class="verdict-ring">
          <svg viewBox="0 0 120 120" class="ring-svg">
            <circle cx="60" cy="60" r="52" class="ring-track" />
            <circle
              cx="60"
              cy="60"
              r="52"
              class="ring-fill"
              :stroke-dasharray="326.7"
              :stroke-dashoffset="326.7 - (326.7 * results.percentage) / 100"
            />
          </svg>
          <div class="ring-center">
            <strong>{{ results.percentage }}%</strong>
            <span>{{ results.correctCount }}/{{ results.total }}</span>
          </div>
        </div>

        <div class="verdict-copy">
          <span class="verdict-kicker">
            {{ results.passed
              ? (isEn ? 'CERTIFICATION READY · PASSED' : 'PROMOVAT · PREGĂTIT PENTRU ISTQB')
              : (isEn ? 'BELOW 65% PASS THRESHOLD' : 'SUB PRAGUL DE PROMOVARE DE 65%')
            }}
          </span>
          <h2>
            {{ results.passed
              ? (isEn ? 'Great job — you passed the ISTQB CTFL v4.0 benchmark!' : 'Felicitări — ai depășit pragul oficial ISTQB CTFL v4.0!')
              : (isEn ? `You need ${results.passThreshold}/${results.total} (65%) to pass — review your weak chapters below.` : `Ai nevoie de ${results.passThreshold}/${results.total} (65%) pentru promovare — recapitulează capitolele slabe mai jos.`)
            }}
          </h2>
          <div class="verdict-meta">
            <span>{{ modeDisplayName(activeMode) }}</span>
            <span>·</span>
            <span>{{ isEn ? 'Time:' : 'Durată:' }} {{ formatDuration(lastElapsedSec) }}</span>
            <span>·</span>
            <span>{{ isEn ? 'Pass mark:' : 'Prag minim:' }} {{ results.passThreshold }}/{{ results.total }} (65%)</span>
          </div>

          <div class="verdict-actions">
            <button type="button" class="btn-start-primary" @click="launchExam(activeMode)">
              {{ isEn ? 'New Fresh Simulation →' : 'Simulare Nouă (Întrebări Noi) →' }}
            </button>
            <button
              v-if="results.weakestChapter && results.weakestChapter.percentage < 80"
              type="button"
              class="btn-start-alt"
              @click="startChapterDrill(results.weakestChapter.id)"
            >
              {{ isEn ? `Drill Ch. ${results.weakestChapter.id}` : `Antrenează Cap. ${results.weakestChapter.id}` }}
            </button>
            <button type="button" class="btn-nav" @click="view = 'lobby'">
              {{ isEn ? 'Back to Lobby' : 'Înapoi la Lobby' }}
            </button>
          </div>
        </div>
      </div>

      <!-- P2-8: free-account suggestion right after a result (guests, once per browser) -->
      <SignupNudge moment="istqb_result" :when="true" :lang="isEn ? 'en' : 'ro'" />

      <!-- Analytics Grid: Chapter Mastery + K-Level Accuracy -->
      <div class="analytics-grid">
        <section class="analytics-card">
          <h3>{{ isEn ? 'Performance by Syllabus Chapter' : 'Performanță pe Capitolele Programei' }}</h3>
          <div class="chapter-bars">
            <div v-for="ch in results.chapterBreakdown" :key="ch.id" class="ch-bar-row">
              <div class="ch-bar-head">
                <span class="ch-bar-name">{{ getChapterLabel(ch.id) }}</span>
                <span class="ch-bar-score" :class="ch.percentage >= 65 ? 'sc-ok' : 'sc-low'">
                  {{ ch.correct }}/{{ ch.total }} ({{ ch.percentage }}%)
                </span>
              </div>
              <div class="ch-bar-track">
                <div
                  class="ch-bar-fill"
                  :class="ch.percentage >= 75 ? 'bf-high' : ch.percentage >= 65 ? 'bf-mid' : 'bf-low'"
                  :style="{ width: `${ch.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </section>

        <section class="analytics-card">
          <h3>{{ isEn ? 'Accuracy by Cognitive Level (K1–K3)' : 'Acuratețe pe Nivel Cognitiv (K1–K3)' }}</h3>
          <div class="k-cards">
            <div v-for="k in results.kBreakdown" :key="k.level" class="k-stat-card">
              <div class="k-stat-top">
                <span class="q-k-pill" :class="`k-${k.level.toLowerCase()}`">{{ k.level }}</span>
                <span class="k-stat-desc">{{ kLabel(k.level) }}</span>
              </div>
              <strong class="k-stat-pct">{{ k.percentage }}%</strong>
              <span class="k-stat-sub">{{ k.correct }} / {{ k.total }} {{ isEn ? 'correct' : 'corecte' }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- Community Support (Buy Me a Coffee) -->
      <BuyMeACoffeeCard variant="simulator" :lang="props.lang" :passed="results.passed" />

      <!-- Detailed Question-by-Question Review -->
      <section class="review-section">
        <div class="review-head">
          <h3>{{ isEn ? 'Detailed Answer Review' : 'Revizuire Detaliată a Întrebărilor' }}</h3>
          <div class="review-filters">
            <button type="button" :class="{ active: reviewFilter === 'all' }" @click="reviewFilter = 'all'">
              {{ isEn ? 'All' : 'Toate' }} ({{ results.total }})
            </button>
            <button type="button" :class="{ active: reviewFilter === 'wrong' }" @click="reviewFilter = 'wrong'">
              {{ isEn ? 'Wrong Only' : 'Doar Greșite' }} ({{ results.wrongCount }})
            </button>
            <button type="button" :class="{ active: reviewFilter === 'flagged' }" @click="reviewFilter = 'flagged'">
              ⚑ {{ isEn ? 'Flagged' : 'Marcate' }} ({{ flaggedCount }})
            </button>
          </div>
        </div>

        <div class="review-list">
          <article
            v-for="(item, idx) in filteredReviewItems"
            :key="item.question.id"
            class="review-item"
            :class="item.isCorrect ? 'ri-ok' : 'ri-err'"
          >
            <div class="ri-meta">
              <span class="ri-status">{{ item.isCorrect ? '✓' : '✗' }} #{{ idx + 1 }}</span>
              <span class="q-ch-pill">{{ getChapterShort(item.question.chapter) }}</span>
              <span class="q-lo-pill">{{ item.question.lo }}</span>
              <span class="q-k-pill" :class="`k-${item.question.kLevel.toLowerCase()}`">{{ item.question.kLevel }}</span>
              <a :href="sessionLink(item.question.session)" class="ri-session-link">
                {{ isEn ? `Study ${item.question.session} →` : `Recapitulează ${item.question.session} →` }}
              </a>
            </div>

            <pre v-if="item.question.code" class="q-code-block"><code>{{ item.question.code }}</code></pre>
            <p class="ri-prompt">{{ item.question.prompt }}</p>

            <div class="ri-options">
              <div
                v-for="(opt, oIdx) in item.question.options"
                :key="oIdx"
                class="ri-opt"
                :class="{
                  'ro-correct': item.expected.includes(oIdx),
                  'ro-wrong-pick': item.given.includes(oIdx) && !item.expected.includes(oIdx)
                }"
              >
                <strong>{{ LETTERS[oIdx] }}.</strong>
                <span>{{ opt }}</span>
                <em v-if="item.expected.includes(oIdx)" class="ro-tag">{{ isEn ? 'Correct' : 'Corect' }}</em>
                <em v-else-if="item.given.includes(oIdx)" class="ro-tag ro-tag-err">{{ isEn ? 'Your pick' : 'Ales de tine' }}</em>
              </div>
            </div>

            <div class="ri-explanation">
              <strong>{{ isEn ? 'Explanation:' : 'Explicație:' }}</strong> {{ item.question.explanation }}
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vitepress'
import {
  ISTQB_CHAPTERS,
  getTotalPoolStats,
  generateExamSet,
  evaluateExamSession
} from '../istqb/istqbEngine.mjs'
import BuyMeACoffeeCard from './BuyMeACoffeeCard.vue'
import SignupNudge from './SignupNudge.vue'
import { BUY_ME_A_COFFEE_URL, BUY_ME_A_COFFEE_SHOP_URL } from '../supportConfig.mjs'
import { getSyncState, scheduleCloudSync } from '../cloudProgressSync.mjs'

const STORAGE_KEY = 'qualiadept_istqb_simulator_v1'
const LETTERS = ['A', 'B', 'C', 'D', 'E']

const props = defineProps({
  lang: { type: String, default: 'ro' }
})

const router = useRouter()
const isEn = computed(() => props.lang === 'en')
const poolStats = getTotalPoolStats()
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })

// Lobby State
const view = ref('lobby') // 'lobby' | 'exam' | 'results'
const selectedMode = ref('official')
const nonNativeTime = ref(false)
const practiceCount = ref(20)
const selectedChapters = ref([1, 2, 3, 4, 5, 6])
const selectedKLevels = ref([])

// Persisted History & Stats
const history = ref([])
const chapterLifetime = ref({}) // { [chId]: { correct, total } }

// Active Exam State
const activeMode = ref('official')
const questions = ref([])
const currentIndex = ref(0)
const userAnswers = ref({}) // { [qId]: number[] }
const flaggedMap = ref({}) // { [qId]: boolean }
const struckMap = ref({}) // { [qId]: { [optIdx]: boolean } }
const revealedMap = ref({}) // { [qId]: boolean }
const mapFilter = ref('all')
const showSubmitConfirm = ref(false)

// Timer State
const timeLimitSec = ref(0)
const timeRemainingSec = ref(0)
const elapsedSec = ref(0)
const lastElapsedSec = ref(0)
const isPaused = ref(false)
let timerHandle = null

// Results State
const results = ref(null)
const reviewFilter = ref('all')

// Computed Helpers
const currentQuestion = computed(() => questions.value[currentIndex.value] || null)
const isTutorMode = computed(() => activeMode.value === 'practice' || activeMode.value === 'drill')
const isTutorRevealed = computed(() =>
  Boolean(isTutorMode.value && currentQuestion.value && revealedMap.value[currentQuestion.value.id])
)

const answeredCount = computed(() =>
  questions.value.filter((q) => isAnswered(q.id)).length
)

const unansweredCount = computed(() => questions.value.length - answeredCount.value)

const flaggedCount = computed(() =>
  Object.values(flaggedMap.value).filter(Boolean).length
)

const hasCurrentSelection = computed(() => {
  if (!currentQuestion.value) return false
  const sel = userAnswers.value[currentQuestion.value.id] || []
  return currentQuestion.value.multi ? sel.length === 2 : sel.length === 1
})

const isCurrentCorrect = computed(() => {
  if (!currentQuestion.value) return false
  return checkSingleCorrect(currentQuestion.value)
})

const stats = computed(() => {
  const h = history.value
  const totalSolved = h.reduce((s, r) => s + r.total, 0)
  const officialRuns = h.filter((r) => r.mode === 'official')
  const bestOfficial = officialRuns.length
    ? Math.max(...officialRuns.map((r) => r.pct))
    : (h.length ? Math.max(...h.map((r) => r.pct)) : null)
  const examsTaken = h.length
  const examsPassed = h.filter((r) => r.passed).length

  // Compute unique study day streak
  const days = Array.from(new Set(h.map((r) => new Date(r.ts).toISOString().slice(0, 10)))).sort().reverse()
  let streak = 0
  if (days.length > 0) {
    streak = 1
    for (let i = 1; i < days.length; i++) {
      const prev = new Date(days[i - 1])
      const curr = new Date(days[i])
      const diffDays = Math.round((prev - curr) / 86400000)
      if (diffDays === 1) streak++
      else break
    }
  }

  return { totalSolved, bestOfficial, examsTaken, examsPassed, streak }
})

const weakestChapterRecord = computed(() => {
  const entries = Object.entries(chapterLifetime.value)
    .filter(([, v]) => v && v.total >= 2)
    .map(([id, v]) => ({ id: Number(id), pct: Math.round((v.correct / v.total) * 100), total: v.total }))
    .sort((a, b) => a.pct - b.pct)
  if (!entries.length || entries[0].pct >= 78) return null
  return entries[0]
})

const filteredReviewItems = computed(() => {
  if (!results.value) return []
  if (reviewFilter.value === 'wrong') return results.value.details.filter((d) => !d.isCorrect)
  if (reviewFilter.value === 'flagged') return results.value.details.filter((d) => flaggedMap.value[d.question.id])
  return results.value.details
})

// Labels & Formatting
function getChapterLabel(id) {
  const ch = ISTQB_CHAPTERS.find((c) => c.id === id)
  return ch ? (isEn.value ? ch.en : ch.ro) : `Ch. ${id}`
}

function getChapterShort(id) {
  const ch = ISTQB_CHAPTERS.find((c) => c.id === id)
  return ch ? (isEn.value ? ch.shortEn : ch.shortRo) : `Ch. ${id}`
}

function kLabel(k) {
  if (k === 'K1') return isEn.value ? 'Remember' : 'Memorare'
  if (k === 'K2') return isEn.value ? 'Understand' : 'Înțelegere'
  return isEn.value ? 'Apply' : 'Aplicare'
}

function modeDisplayName(mode) {
  if (mode === 'official') return isEn.value ? 'Official Exam (40 Q)' : 'Examen Oficial (40 Q)'
  if (mode === 'blitz') return isEn.value ? 'Speed Blitz (5m)' : 'Speed Blitz (5m)'
  if (mode === 'drill') return isEn.value ? 'Precision Drill' : 'Drill Personalizat'
  return isEn.value ? 'Guided Practice' : 'Antrenament Tutor'
}

function sessionLink(slug) {
  const prefix = isEn.value ? '/en' : '/ro'
  return `${prefix}/sessions/masterclass-qa-manual/${slug}`
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function formatDuration(sec) {
  const s = Math.max(1, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return m > 0 ? `${m}m ${r}s` : `${r}s`
}

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(isEn.value ? 'en-US' : 'ro-RO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return ''
  }
}

// Lobby Controls
function toggleChapter(id) {
  if (selectedChapters.value.includes(id)) {
    if (selectedChapters.value.length > 1) {
      selectedChapters.value = selectedChapters.value.filter((c) => c !== id)
    }
  } else {
    selectedChapters.value = [...selectedChapters.value, id].sort((a, b) => a - b)
  }
}

function toggleAllChapters() {
  if (selectedChapters.value.length === 6) {
    selectedChapters.value = [4]
  } else {
    selectedChapters.value = [1, 2, 3, 4, 5, 6]
  }
}

function toggleKLevel(k) {
  if (selectedKLevels.value.includes(k)) {
    selectedKLevels.value = selectedKLevels.value.filter((x) => x !== k)
  } else {
    selectedKLevels.value = [...selectedKLevels.value, k]
  }
}

function launchK3Only() {
  selectedChapters.value = [4, 5]
  selectedKLevels.value = ['K3']
  launchExam('drill')
}

function startChapterDrill(chId) {
  selectedChapters.value = [chId]
  selectedKLevels.value = []
  practiceCount.value = 15
  launchExam('drill')
}

// Exam Lifecycle
function stopTimer() {
  if (timerHandle) {
    clearInterval(timerHandle)
    timerHandle = null
  }
}

function startTimer(limitSec) {
  stopTimer()
  timeLimitSec.value = limitSec
  timeRemainingSec.value = limitSec
  elapsedSec.value = 0
  isPaused.value = false

  timerHandle = setInterval(() => {
    if (isPaused.value || view.value !== 'exam') return
    elapsedSec.value++
    if (timeLimitSec.value > 0) {
      timeRemainingSec.value = Math.max(0, timeLimitSec.value - elapsedSec.value)
      if (timeRemainingSec.value === 0) {
        finalizeExam()
      }
    }
  }, 1000)
}

function launchExam(mode) {
  activeMode.value = mode
  const engineMode = mode === 'drill' ? 'practice' : mode
  const count = mode === 'official' ? 40 : mode === 'blitz' ? 10 : practiceCount.value
  const chapters = mode === 'official' || mode === 'blitz' ? [1, 2, 3, 4, 5, 6] : selectedChapters.value
  const kLevels = mode === 'official' || mode === 'blitz' ? [] : selectedKLevels.value

  questions.value = generateExamSet({
    mode: engineMode,
    count,
    chapters,
    kLevels,
    lang: isEn.value ? 'en' : 'ro',
    seed: Date.now() + Math.floor(Math.random() * 100000)
  })

  currentIndex.value = 0
  userAnswers.value = {}
  flaggedMap.value = {}
  struckMap.value = {}
  revealedMap.value = {}
  mapFilter.value = 'all'
  showSubmitConfirm.value = false
  results.value = null
  view.value = 'exam'

  const limit = mode === 'official' ? (nonNativeTime.value ? 75 * 60 : 60 * 60) : mode === 'blitz' ? 5 * 60 : 0
  startTimer(limit)
}

function isAnswered(qId) {
  const arr = userAnswers.value[qId]
  return Array.isArray(arr) && arr.length > 0
}

function checkSingleCorrect(q) {
  const given = [...(userAnswers.value[q.id] || [])].sort((a, b) => a - b)
  const expected = [...q.correct].sort((a, b) => a - b)
  return given.length === expected.length && given.every((v, i) => v === expected[i])
}

function toggleOption(q, idx) {
  if (isTutorRevealed.value) return
  const prev = [...(userAnswers.value[q.id] || [])]
  if (q.multi) {
    if (prev.includes(idx)) {
      userAnswers.value = { ...userAnswers.value, [q.id]: prev.filter((x) => x !== idx) }
    } else if (prev.length < 2) {
      userAnswers.value = { ...userAnswers.value, [q.id]: [...prev, idx] }
    } else {
      // Replace oldest selection so student can smoothly change mind
      userAnswers.value = { ...userAnswers.value, [q.id]: [prev[1], idx] }
    }
  } else {
    userAnswers.value = { ...userAnswers.value, [q.id]: [idx] }
  }
}

function toggleFlag(qId) {
  flaggedMap.value = { ...flaggedMap.value, [qId]: !flaggedMap.value[qId] }
}

function isStruck(qId, idx) {
  return Boolean(struckMap.value[qId]?.[idx])
}

function toggleStrike(qId, idx) {
  const existing = { ...(struckMap.value[qId] || {}) }
  existing[idx] = !existing[idx]
  struckMap.value = { ...struckMap.value, [qId]: existing }
}

function revealCurrentAnswer() {
  if (!currentQuestion.value) return
  revealedMap.value = { ...revealedMap.value, [currentQuestion.value.id]: true }
}

function optionClasses(q, idx) {
  const picked = (userAnswers.value[q.id] || []).includes(idx)
  const revealed = isTutorMode.value && Boolean(revealedMap.value[q.id])
  return {
    'is-picked': picked,
    'is-correct': revealed && q.correct.includes(idx),
    'is-wrong': revealed && picked && !q.correct.includes(idx)
  }
}

function matchesMapFilter(q) {
  if (mapFilter.value === 'unanswered') return !isAnswered(q.id)
  if (mapFilter.value === 'flagged') return Boolean(flaggedMap.value[q.id])
  return true
}

function confirmExitToLobby() {
  stopTimer()
  view.value = 'lobby'
}

function requestFinishExam() {
  showSubmitConfirm.value = true
}

function finalizeExam() {
  showSubmitConfirm.value = false
  stopTimer()
  lastElapsedSec.value = Math.max(1, elapsedSec.value)
  const evaluation = evaluateExamSession(questions.value, userAnswers.value)
  results.value = evaluation
  reviewFilter.value = 'all'
  view.value = 'results'

  // Persist history & chapter lifetime accuracy
  const nextHist = [
    {
      ts: Date.now(),
      mode: activeMode.value,
      correct: evaluation.correctCount,
      total: evaluation.total,
      pct: evaluation.percentage,
      passed: evaluation.passed,
      elapsedSec: lastElapsedSec.value
    },
    ...history.value
  ].slice(0, 30)
  history.value = nextHist

  const nextCh = { ...chapterLifetime.value }
  for (const ch of evaluation.chapterBreakdown) {
    const prev = nextCh[ch.id] || { correct: 0, total: 0 }
    nextCh[ch.id] = { correct: prev.correct + ch.correct, total: prev.total + ch.total }
  }
  chapterLifetime.value = nextCh
  saveStorage()
}

// Storage
function loadStorage() {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed.history)) history.value = parsed.history
    if (parsed.chapterLifetime && typeof parsed.chapterLifetime === 'object') {
      chapterLifetime.value = parsed.chapterLifetime
    }
  } catch {
    // ignore corrupted storage
  }
}

function saveStorage() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ history: history.value, chapterLifetime: chapterLifetime.value })
    )
  } catch {
    // ignore storage quota
  }
  scheduleCloudSync()
}

function clearHistory() {
  history.value = []
  chapterLifetime.value = {}
  saveStorage()
}

function refreshSyncState() {
  syncState.value = getSyncState()
}

function triggerFreeAccountSync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'istqb_simulator' } }))
  }
}

function handleCloudSynced() {
  loadStorage()
  refreshSyncState()
}

onMounted(() => {
  loadStorage()
  refreshSyncState()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.addEventListener('qualiadept-sync-status', refreshSyncState)
  }
})

onUnmounted(() => {
  stopTimer()
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-cloud-synced', handleCloudSynced)
    window.removeEventListener('qualiadept-sync-status', refreshSyncState)
  }
})
</script>

<style scoped>
.istqb-app {
  margin: 1rem 0 3rem;
  color: var(--vp-c-text-1);
}

/* ============================================================
   LOBBY HERO
   ============================================================ */
.sim-hero {
  position: relative;
  border-radius: 18px;
  padding: 28px;
  background: linear-gradient(135deg, #09203A 0%, #0D3668 58%, #146EF5 100%);
  color: #ffffff;
  overflow: hidden;
  box-shadow: 0 24px 54px -24px rgba(10, 37, 64, 0.55);
  margin-bottom: 22px;
}

.sim-hero-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.055) 1px, transparent 1px);
  background-size: 30px 30px;
  pointer-events: none;
}

.sim-hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: center;
}

@media (min-width: 900px) {
  .sim-hero-inner {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
  }
}

.sim-hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 14px;
}

.sim-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 4px 9px;
  border-radius: 6px;
}

.badge-solid { background: #ffffff; color: #09203A; }
.badge-outline { background: rgba(255, 255, 255, 0.14); border: 1px solid rgba(255, 255, 255, 0.25); color: #ffffff; }
.badge-emerald { background: rgba(16, 185, 129, 0.24); border: 1px solid rgba(52, 211, 153, 0.5); color: #6ee7b7; }

.sim-hero-title {
  margin: 0 0 10px !important;
  padding: 0 !important;
  border: none !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.65rem, 2.8vw, 2.25rem) !important;
  font-weight: 800 !important;
  line-height: 1.12 !important;
  color: #ffffff !important;
}

.sim-hero-desc {
  margin: 0;
  font-size: 14.2px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.86);
}

.sim-cloud-row {
  margin-top: 12px;
  display: flex;
  align-items: center;
}

.sim-cloud-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  color: #a7f3d0;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(52, 211, 153, 0.35);
}

.sim-cloud-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
}

.sim-cloud-dot.dot-syncing { background: #fbbf24; }
.sim-cloud-dot.dot-offline { background: #94a3b8; }

.sim-cloud-cta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(6, 15, 28, 0.32);
  color: rgba(255, 255, 255, 0.92);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease, color 0.16s ease;
}

.sim-cloud-cta:hover {
  border-color: #6ee7b7;
  background: rgba(16, 185, 129, 0.18);
  color: #ffffff;
}

.sim-stats-panel {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.stat-box {
  background: rgba(6, 15, 28, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 12px;
  padding: 14px;
  backdrop-filter: blur(8px);
}

.stat-val {
  display: block;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.1;
  color: #ffffff;
}

.val-green { color: #34d399; }
.val-amber { color: #fbbf24; }

.stat-lbl {
  display: block;
  margin-top: 4px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.72);
}

/* Weakness Smart Banner */
.weakness-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 20px;
  border-radius: 14px;
  background: var(--qa-amber-soft);
  border: 1px solid rgba(217, 119, 6, 0.35);
  margin-bottom: 22px;
}

.weakness-kicker {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  color: var(--qa-amber);
  letter-spacing: 0.08em;
}

.weakness-copy p {
  margin: 4px 0 0;
  font-size: 13.8px;
  color: var(--vp-c-text-1);
}

.btn-weakness {
  padding: 9px 16px;
  border-radius: 9px;
  border: none;
  background: #D97706;
  color: #ffffff;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

/* Modes Grid */
.modes-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-bottom: 22px;
}

@media (min-width: 780px) {
  .modes-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.mode-card {
  display: flex;
  flex-direction: column;
  padding: 22px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.mode-card:hover {
  transform: translateY(-2px);
  border-color: #146EF5;
}

.mode-card.mode-featured {
  border-color: rgba(20, 110, 245, 0.45);
  box-shadow: 0 12px 28px -18px rgba(20, 110, 245, 0.35);
}

.mode-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.mode-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
}

.tag-blue { background: rgba(20, 110, 245, 0.14); color: #146EF5; }
.dark .tag-blue { color: #60a5fa; }
.tag-green { background: var(--qa-emerald-soft); color: var(--qa-emerald); }
.tag-amber { background: var(--qa-amber-soft); color: var(--qa-amber); }
.tag-cyan { background: rgba(8, 145, 178, 0.14); color: #0891B2; }
.dark .tag-cyan { color: #38bdf8; }

.mode-meta {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.mode-card h3 {
  margin: 0 0 8px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.2rem !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.mode-card p {
  margin: 0 0 18px;
  font-size: 13.6px;
  line-height: 1.56;
  color: var(--vp-c-text-2);
  flex: 1;
}

.mode-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--qa-border-subtle);
}

.toggle-inline {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.mode-hint {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.count-pills {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 8px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
}

.count-pills button {
  padding: 4px 9px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-2);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.count-pills button.active {
  background: #146EF5;
  color: #ffffff;
}

.btn-start-primary {
  padding: 9px 18px;
  border-radius: 9px;
  border: none;
  background: #146EF5;
  color: #ffffff;
  font-weight: 700;
  font-size: 13.5px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.btn-start-primary:hover { background: #0F5CD1; transform: translateY(-1px); }

.btn-start-alt {
  padding: 8px 15px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.btn-start-alt:hover { border-color: #146EF5; color: #146EF5; }

.btn-k3-quick {
  padding: 7px 11px;
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.35);
  background: var(--qa-emerald-soft);
  color: var(--qa-emerald);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* Customizer Panel */
.customizer-panel {
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-bottom: 22px;
}

.cust-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.cust-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.cust-toggle-all {
  background: none;
  border: none;
  color: var(--qa-cobalt);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.chapter-pills,
.k-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cust-k-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--qa-border-subtle);
}

.ch-pill,
.k-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.ch-pill.is-on,
.k-pill.is-on {
  background: var(--qa-cobalt-soft);
  border-color: #146EF5;
  color: var(--vp-c-text-1);
}

.ch-pill-quota {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--qa-cobalt);
}

/* History Panel */
.history-panel {
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
}

.hist-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.hist-head h4 {
  margin: 0;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.05rem;
}

.btn-clear-hist {
  background: none;
  border: none;
  color: var(--vp-c-text-3);
  font-size: 12px;
  cursor: pointer;
}

.btn-clear-hist:hover { color: var(--qa-crimson); }

.hist-table-wrap { overflow-x: auto; }
.hist-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  margin: 0 !important;
  border: none !important;
}

.hist-table th,
.hist-table td {
  padding: 9px 10px !important;
  text-align: left;
  border-bottom: 1px solid var(--qa-border-subtle) !important;
}

.verdict-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
}

.vp-pass { background: var(--qa-emerald-soft); color: var(--qa-emerald); }
.vp-fail { background: var(--qa-crimson-soft); color: var(--qa-crimson); }

/* ============================================================
   EXAM ARENA
   ============================================================ */
.arena-topbar {
  position: sticky;
  top: calc(var(--vp-nav-height) + 8px);
  z-index: 30;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px 15px;
  border-radius: 14px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  box-shadow: 0 12px 28px -14px rgba(0, 0, 0, 0.25);
  margin-bottom: 18px;
  overflow: hidden;
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.btn-exit {
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.arena-mode-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.arena-answered {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.timer-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 800;
}

.timer-pill.is-warn { border-color: var(--qa-amber); color: var(--qa-amber); background: var(--qa-amber-soft); }
.timer-pill.is-danger { border-color: var(--qa-crimson); color: var(--qa-crimson); background: var(--qa-crimson-soft); }

.timer-pause-btn {
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-1);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.btn-finish-exam {
  padding: 8px 15px;
  border-radius: 9px;
  border: none;
  background: #0E9F6E;
  color: #ffffff;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.btn-finish-exam:hover { background: #0B8159; }

.arena-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--qa-border-subtle);
}

.arena-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #146EF5, #10B981);
  transition: width 0.25s ease;
}

.pause-overlay {
  padding: 64px 20px;
  display: flex;
  justify-content: center;
}

.pause-card {
  max-width: 420px;
  text-align: center;
  padding: 32px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
}

.arena-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

@media (min-width: 920px) {
  .arena-grid {
    grid-template-columns: minmax(0, 1fr) 248px;
  }
}

.question-stage {
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
}

.q-meta-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--qa-border-subtle);
}

.q-meta-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.q-index {
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.q-ch-pill,
.q-lo-pill,
.q-k-pill,
.q-multi-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
}

.q-ch-pill { background: var(--qa-surface-recessed); border: 1px solid var(--qa-border-subtle); color: var(--vp-c-text-2); }
.q-lo-pill { background: var(--qa-cobalt-soft); color: var(--qa-cobalt); }
.k-k1 { background: rgba(14, 159, 110, 0.14); color: var(--qa-emerald); }
.k-k2 { background: rgba(20, 110, 245, 0.14); color: #146EF5; }
.dark .k-k2 { color: #60a5fa; }
.k-k3 { background: var(--qa-amber-soft); color: var(--qa-amber); }
.q-multi-pill { background: #D97706; color: #ffffff; }

.btn-flag {
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.btn-flag.is-flagged {
  background: var(--qa-amber-soft);
  border-color: var(--qa-amber);
  color: var(--qa-amber);
}

.q-code-block {
  margin: 0 0 16px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--vp-code-block-bg);
  border: 1px solid var(--qa-border-strong);
  color: var(--vp-c-text-1);
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
}

.q-prompt-text {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.62;
  color: var(--vp-c-text-1);
  white-space: pre-line;
  margin-bottom: 18px;
}

.q-multi-note {
  margin: -8px 0 16px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--qa-amber);
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-row {
  display: flex;
  align-items: stretch;
  border-radius: 12px;
  border: 1.5px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  overflow: hidden;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.option-row:hover { border-color: #146EF5; }
.option-row.is-picked { border-color: #146EF5; background: var(--qa-cobalt-soft); }
.option-row.is-correct { border-color: var(--qa-emerald) !important; background: var(--qa-emerald-soft) !important; }
.option-row.is-wrong { border-color: var(--qa-crimson) !important; background: var(--qa-crimson-soft) !important; }

.option-main-btn {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px 14px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 14.5px;
  line-height: 1.5;
  text-align: left;
  cursor: pointer;
}

.opt-letter {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-strong);
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.option-row.is-picked .opt-letter { background: #146EF5; border-color: #146EF5; color: #ffffff; }
.option-row.is-correct .opt-letter { background: var(--qa-emerald); border-color: var(--qa-emerald); color: #ffffff; }
.option-row.is-wrong .opt-letter { background: var(--qa-crimson); border-color: var(--qa-crimson); color: #ffffff; }

.opt-copy.is-struck {
  text-decoration: line-through;
  opacity: 0.45;
}

.opt-strike-btn {
  width: 38px;
  border: none;
  border-left: 1px solid var(--qa-border-subtle);
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}

.opt-strike-btn:hover,
.opt-strike-btn.is-active {
  background: var(--qa-crimson-soft);
  color: var(--qa-crimson);
}

/* Tutor Bar */
.tutor-bar {
  margin-top: 18px;
}

.btn-check-answer {
  padding: 10px 18px;
  border-radius: 9px;
  border: none;
  background: #146EF5;
  color: #ffffff;
  font-weight: 700;
  font-size: 13.5px;
  cursor: pointer;
}

.btn-check-answer:disabled { opacity: 0.45; cursor: not-allowed; }

.tutor-explanation {
  padding: 15px 17px;
  border-radius: 12px;
  border-left: 4px solid var(--qa-emerald);
  background: var(--qa-emerald-soft);
  font-size: 13.8px;
  line-height: 1.6;
}

.tutor-explanation.exp-err {
  border-left-color: var(--qa-crimson);
  background: var(--qa-crimson-soft);
}

.exp-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.exp-lesson-link {
  font-weight: 700;
  color: var(--qa-cobalt) !important;
  text-decoration: none !important;
}

.tutor-explanation p { margin: 0; color: var(--vp-c-text-1); }

/* Stage Nav Footer */
.stage-nav-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--qa-border-subtle);
}

.nav-shortcuts {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.btn-nav {
  padding: 9px 15px;
  border-radius: 9px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.btn-nav:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-nav-next { background: #146EF5; border-color: #146EF5; color: #ffffff; }
.btn-nav-finish { background: #0E9F6E; border-color: #0E9F6E; color: #ffffff; }

/* Question Map Panel */
.question-map-panel {
  padding: 16px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
}

.map-head {
  display: flex;
  justify-content: space-between;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-weight: 700;
  font-size: 14px;
  margin-bottom: 10px;
}

.map-flagged-count { color: var(--qa-amber); font-family: 'JetBrains Mono', monospace; font-size: 12px; }

.map-filter-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  margin-bottom: 12px;
}

.map-filter-row button {
  padding: 5px 4px;
  border-radius: 6px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.map-filter-row button.active {
  background: #146EF5;
  border-color: #146EF5;
  color: #ffffff;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
  margin-bottom: 14px;
}

.map-tile {
  position: relative;
  height: 34px;
  border-radius: 7px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}

.map-tile.is-answered { background: var(--qa-cobalt-soft); border-color: rgba(20, 110, 245, 0.4); color: var(--qa-cobalt); }
.map-tile.is-tutor-ok { background: var(--qa-emerald-soft); border-color: var(--qa-emerald); color: var(--qa-emerald); }
.map-tile.is-tutor-err { background: var(--qa-crimson-soft); border-color: var(--qa-crimson); color: var(--qa-crimson); }
.map-tile.is-current { border: 2px solid #146EF5; color: var(--vp-c-text-1); transform: scale(1.04); }

.tile-flag {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--qa-amber);
}

.map-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.lg-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  margin-right: 4px;
}
.lg-ans { background: var(--qa-cobalt); }
.lg-flg { background: var(--qa-amber); }
.lg-cur { border: 2px solid #146EF5; }

/* Confirm Modal */
.confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.confirm-box {
  max-width: 440px;
  width: 100%;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.confirm-box h3 { margin: 0 0 8px !important; font-family: 'Bricolage Grotesque', sans-serif !important; }
.confirm-box p { margin: 0 0 20px; font-size: 14px; color: var(--vp-c-text-2); line-height: 1.55; }
.confirm-actions { display: flex; justify-content: flex-end; gap: 10px; }

/* ============================================================
   RESULTS VIEW
   ============================================================ */
.verdict-banner {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: center;
  padding: 28px;
  border-radius: 18px;
  color: #ffffff;
  margin-bottom: 22px;
}

@media (min-width: 720px) {
  .verdict-banner {
    grid-template-columns: 140px minmax(0, 1fr);
  }
}

.vb-pass { background: linear-gradient(135deg, #052E24 0%, #065F46 58%, #0E9F6E 100%); }
.vb-fail { background: linear-gradient(135deg, #2E1018 0%, #7F1D1D 58%, #B91C1C 100%); }

.verdict-ring {
  position: relative;
  width: 132px;
  height: 132px;
  margin: 0 auto;
}

.ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.ring-track { fill: none; stroke: rgba(255, 255, 255, 0.2); stroke-width: 10; }
.ring-fill { fill: none; stroke: #ffffff; stroke-width: 10; stroke-linecap: round; transition: stroke-dashoffset 0.8s ease; }

.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ring-center strong { font-family: 'Bricolage Grotesque', sans-serif; font-size: 1.6rem; font-weight: 800; line-height: 1; }
.ring-center span { font-family: 'JetBrains Mono', monospace; font-size: 12px; opacity: 0.85; margin-top: 3px; }

.verdict-kicker {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  opacity: 0.9;
}

.verdict-copy h2 {
  margin: 6px 0 10px !important;
  padding: 0 !important;
  border: none !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.55rem !important;
  color: #ffffff !important;
}

.verdict-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  opacity: 0.88;
  margin-bottom: 18px;
}

.verdict-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.analytics-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  margin-bottom: 24px;
}

@media (min-width: 860px) {
  .analytics-grid {
    grid-template-columns: 1.35fr 0.85fr;
  }
}

.analytics-card {
  padding: 22px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
}

.analytics-card h3 {
  margin: 0 0 16px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.1rem !important;
}

.chapter-bars { display: flex; flex-direction: column; gap: 12px; }
.ch-bar-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; }
.ch-bar-score { font-family: 'JetBrains Mono', monospace; font-weight: 700; }
.sc-ok { color: var(--qa-emerald); }
.sc-low { color: var(--qa-crimson); }
.ch-bar-track { height: 8px; border-radius: 99px; background: var(--qa-surface-recessed); overflow: hidden; }
.ch-bar-fill { height: 100%; border-radius: 99px; }
.bf-high { background: #10B981; }
.bf-mid { background: #146EF5; }
.bf-low { background: #EF4444; }

.k-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.k-stat-card {
  padding: 14px 12px;
  border-radius: 12px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.k-stat-top { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.k-stat-desc { font-size: 11px; color: var(--vp-c-text-3); }
.k-stat-pct { font-family: 'Bricolage Grotesque', sans-serif; font-size: 1.5rem; line-height: 1; }
.k-stat-sub { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--vp-c-text-2); }

/* Review List */
.review-section {
  padding: 22px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
}

.review-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.review-head h3 { margin: 0 !important; font-family: 'Bricolage Grotesque', sans-serif !important; }

.review-filters { display: flex; gap: 6px; }
.review-filters button {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.review-filters button.active { background: #146EF5; border-color: #146EF5; color: #ffffff; }

.review-list { display: flex; flex-direction: column; gap: 14px; }

.review-item {
  padding: 18px;
  border-radius: 12px;
  border: 1px solid var(--qa-border-subtle);
  border-left-width: 4px;
  background: var(--qa-surface-recessed);
}

.ri-ok { border-left-color: var(--qa-emerald); }
.ri-err { border-left-color: var(--qa-crimson); }

.ri-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
}

.ri-status { font-family: 'JetBrains Mono', monospace; font-weight: 800; font-size: 12.5px; }
.ri-ok .ri-status { color: var(--qa-emerald); }
.ri-err .ri-status { color: var(--qa-crimson); }
.ri-session-link { margin-left: auto; font-size: 12px; font-weight: 700; color: var(--qa-cobalt) !important; text-decoration: none !important; }

.ri-prompt { margin: 0 0 12px; font-weight: 600; font-size: 14.5px; white-space: pre-line; }

.ri-options { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.ri-opt {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  font-size: 13.2px;
}

.ro-correct { border-color: var(--qa-emerald); background: var(--qa-emerald-soft); }
.ro-wrong-pick { border-color: var(--qa-crimson); background: var(--qa-crimson-soft); }
.ro-tag { margin-left: auto; font-style: normal; font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 800; color: var(--qa-emerald); }
.ro-tag-err { color: var(--qa-crimson); }

.ri-explanation {
  font-size: 13.2px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
  padding-top: 10px;
  border-top: 1px dashed var(--qa-border-strong);
}

/* Lobby Printable Workbook & Support Bar */
.lobby-resource-strip {
  margin-top: 24px;
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid rgba(16, 185, 129, 0.3);
  background:
    radial-gradient(ellipse 48% 90% at 100% 0%, rgba(245, 158, 11, 0.11), transparent 70%),
    radial-gradient(ellipse 45% 90% at 0% 100%, rgba(16, 185, 129, 0.08), transparent 70%),
    var(--qa-surface-card);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (min-width: 820px) {
  .lobby-resource-strip {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }
}

.lrs-copy { flex: 1; min-width: 0; }
.lrs-kicker {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  color: var(--qa-emerald);
}

.lrs-copy h4 {
  margin: 4px 0 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.08rem !important;
  font-weight: 800 !important;
  color: var(--vp-c-text-1) !important;
}

.lrs-copy p {
  margin: 5px 0 0 !important;
  font-size: 13.2px !important;
  line-height: 1.52 !important;
  color: var(--vp-c-text-2) !important;
}

.lrs-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.lrs-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  background: #10B981;
  color: #052E1E !important;
  font-weight: 800;
  font-size: 13.2px;
  text-decoration: none !important;
  white-space: nowrap;
  transition: transform 0.15s ease, background 0.15s ease;
}

.lrs-btn-primary:hover {
  background: #34D399;
  transform: translateY(-1px);
}

.lrs-btn-coffee {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 15px;
  border-radius: 10px;
  border: 1px solid rgba(217, 119, 6, 0.38);
  background: rgba(245, 158, 11, 0.12);
  color: #B45309 !important;
  font-weight: 800;
  font-size: 13.2px;
  text-decoration: none !important;
  white-space: nowrap;
  transition: transform 0.15s ease, background 0.15s ease;
}

.dark .lrs-btn-coffee {
  color: #FBBF24 !important;
}

.lrs-btn-coffee:hover {
  background: rgba(245, 158, 11, 0.2);
  transform: translateY(-1px);
}
</style>
