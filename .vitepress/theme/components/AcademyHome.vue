<template>
  <div class="academy-home" :class="{ 'is-en': isEn }">
    <!-- ================================================================
         1. FULL-BLEED EDITORIAL ACADEMY HERO (Webflow / Framer Craft)
         ================================================================ -->
    <section class="acad-hero VPHero">
      <div class="acad-hero-bg" aria-hidden="true"></div>
      <div class="acad-container hero-grid">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="eyebrow-badge">{{ isEn ? 'ACADEMY' : 'ACADEMIE' }}</span>
            <span class="eyebrow-text">
              {{ isEn
                ? '9 Courses · ISTQB Simulator (3,880+ Q) · 3 Browser IDEs · RO & EN'
                : '9 Cursuri · Simulator ISTQB (3.880+ Q) · 3 IDE-uri în Browser · RO & EN'
              }}
            </span>
          </div>

          <h1 class="hero-headline">
            <span class="name hero-brand-line">QualiAdept</span>
            <span class="text hero-title-line">
              {{ isEn
                ? 'The Modern QA Engineering Learning Platform'
                : 'Învață Ingineria QA prin practică reală.'
              }}
            </span>
          </h1>

          <p class="hero-lead">
            {{ isEn
              ? 'From zero to ISTQB CTFL v4.0, OWASP security testing, API testing, SQL, Playwright, Python, Linux, and AI RAG agents — with interactive labs directly in your browser and zero fluff.'
              : 'De la zero la certificare ISTQB CTFL v4.0, security testing OWASP, testare API, SQL, Playwright, Python, Linux și agenți AI RAG — cu laboratoare interactive direct în browser.'
            }}
          </p>

          <div class="hero-cta-row">
            <!-- P1-4: one clear free sign-up action first (guests only); src=home_hero_cta in the sign-up report -->
            <button
              v-if="!syncState.isAuthenticated"
              type="button"
              class="btn-primary btn-start-free"
              @click="triggerStartFree"
            >
              <span>{{ isEn ? 'Start free' : 'Începe gratuit' }}</span>
              <span class="btn-arrow">→</span>
            </button>
            <a :href="simulatorUrl" class="btn-sim-hero">
              <span class="sim-live-dot" aria-hidden="true"></span>
              <span>{{ isEn ? 'ISTQB Exam Simulator (3,880+ Q)' : 'Simulator ISTQB (3.880+ Q)' }}</span>
              <span class="btn-arrow">→</span>
            </a>
            <a :href="isEn ? '/en/sessions/masterclass-qa-manual/syllabus' : '/ro/sessions/masterclass-qa-manual/syllabus'" class="btn-secondary">
              <span>{{ isEn ? 'Start Manual QA Masterclass' : 'Masterclass QA Manual' }}</span>
              <span class="btn-arrow">→</span>
            </a>
            <a href="#catalog" class="btn-secondary">
              {{ isEn ? 'All 9 courses' : 'Cele 9 cursuri' }}
            </a>
            <a :href="isEn ? '/en/android-app' : '/ro/android-app'" class="btn-android-hero">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.463 11.463 0 0 0-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/>
              </svg>
              <span>{{ isEn ? 'Android App (APK)' : 'Aplicație Android (APK)' }}</span>
            </a>
          </div>

          <!-- Free Account Cloud Sync Micro-Callout (Above the Fold) -->
          <div class="hero-cloud-callout">
            <span v-if="syncState.isAuthenticated" class="hc-synced-pill">
              <span class="hc-dot" aria-hidden="true"></span>
              <span>
                {{ isEn
                  ? `Signed in (${syncState.user?.email || 'Account'}) · Progress auto-synced to cloud`
                  : `Conectat (${syncState.user?.email || 'Cont activ'}) · Progres salvat automat în cloud`
                }}
              </span>
            </span>
            <button v-else type="button" class="hc-guest-btn" @click="openAuthChooser">
              <svg class="hc-svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
              </svg>
              <span>
                <strong>{{ isEn ? '100% Free Account:' : 'Cont 100% Gratuit:' }}</strong>
                {{ isEn
                  ? ' a verifiable certificate for LinkedIn + your progress saved on phone and laptop — Sign up or Log in →'
                  : ' certificat verificabil pentru LinkedIn + progresul salvat pe telefon și laptop — Cont nou sau Login →'
                }}
              </span>
            </button>
          </div>

          <!-- Curriculum Stack Strip -->
          <div class="hero-stack-strip">
            <span class="stack-label">{{ isEn ? 'CURRICULUM STACK' : 'TEHNOLOGII & STANDARDE' }}</span>
            <div class="stack-items">
              <span>ISTQB CTFL v4.0</span>
              <span>Playwright</span>
              <span>Postman &amp; Newman</span>
              <span>MySQL 8</span>
              <span>Python 3.11</span>
              <span>Ubuntu Linux</span>
              <span>Java 21 &amp; Kotlin</span>
            </div>
          </div>
        </div>

        <!-- Interactive Live QA Lab Stage -->
        <div class="hero-visual">
          <HeroInteractiveStage />
        </div>
      </div>
    </section>

    <!-- ================================================================
         2. ISTQB CTFL v4.0 EXAM SIMULATOR FRONT-PAGE FEATURE BAND
         ================================================================ -->
    <section class="acad-section istqb-feature-section">
      <div class="acad-container">
        <div class="istqb-showcase-card">
          <div class="istqb-showcase-copy">
            <div class="istqb-badges">
              <span class="istqb-pill pill-live">
                <span class="sim-live-dot" aria-hidden="true"></span>
                {{ isEn ? 'NEW · ISTQB® CTFL v4.0 EXAM SIMULATOR' : 'NOU · SIMULATOR EXAMEN ISTQB® CTFL v4.0' }}
              </span>
              <span class="istqb-pill pill-bilingual">
                {{ isEn ? '100% FREE · RO & EN' : '100% GRATUIT · RO & EN' }}
              </span>
            </div>

            <h2 class="istqb-showcase-title">
              {{ isEn
                ? 'Practice like the real Pearson VUE exam with 3,880+ unique questions.'
                : 'Antrenează-te ca la examenul real ISTQB cu 3.880+ întrebări unice.'
              }}
            </h2>

            <p class="istqb-showcase-desc">
              {{ isEn
                ? 'Exact official 40-question chapter distribution (8/6/4/11/9/2), 60/75-minute timer, 65% pass threshold (26/40), option strikethrough, question flagging, and instant K1–K3 analytics — zero signup required.'
                : 'Distribuție oficială de 40 întrebări pe capitole (8/6/4/11/9/2), cronometru 60/75 minute, prag promovare 65% (26/40), tăiere variante (strikethrough), marcare întrebări și analiză instant K1–K3 — fără cont.'
              }}
            </p>

            <div class="istqb-mode-chips">
              <span class="mode-chip">{{ isEn ? 'Official Exam · 40 Q / 60m' : 'Examen Oficial · 40 Q / 60m' }}</span>
              <span class="mode-chip">{{ isEn ? 'Guided Tutor · Instant Feedback' : 'Antrenament Tutor · Explicații' }}</span>
              <span class="mode-chip">{{ isEn ? 'Speed Blitz · 5 min' : 'Speed Blitz · 5 min' }}</span>
              <span class="mode-chip">{{ isEn ? 'Chapter & K1–K3 Drill' : 'Drill Capitole & K1–K3' }}</span>
            </div>

            <div class="istqb-showcase-actions">
              <a :href="simulatorUrl" class="btn-istqb-launch">
                <span>{{ isEn ? 'Launch Free Exam Simulation' : 'Lansează Simularea Gratuită' }}</span>
                <span class="btn-arrow">→</span>
              </a>
              <span class="istqb-no-signup">
                {{ isEn ? 'Instant start · Saves progress locally' : 'Pornire instant · Salvează progresul local' }}
              </span>
            </div>
          </div>

          <!-- Handcrafted Official Blueprint Telemetry Panel (Zero AI Art) -->
          <div class="istqb-blueprint-panel">
            <div class="bp-top">
              <span class="bp-title">{{ isEn ? 'OFFICIAL CTFL v4.0 BLUEPRINT' : 'STRUCTURĂ OFICIALĂ CTFL v4.0' }}</span>
              <span class="bp-pass-tag">{{ isEn ? 'PASS ≥ 26/40 (65%)' : 'PROMOVARE ≥ 26/40 (65%)' }}</span>
            </div>

            <div class="bp-chapters">
              <div v-for="ch in istqbBlueprint" :key="ch.num" class="bp-row">
                <div class="bp-row-meta">
                  <span class="bp-ch-num">{{ ch.num }}</span>
                  <span class="bp-ch-name">{{ isEn ? ch.en : ch.ro }}</span>
                  <strong class="bp-ch-quota">{{ ch.quota }} Q</strong>
                </div>
                <div class="bp-bar-track">
                  <div class="bp-bar-fill" :style="{ width: `${Math.round((ch.quota / 11) * 100)}%` }"></div>
                </div>
              </div>
            </div>

            <div class="bp-footer">
              <span>✕ Strikethrough</span>
              <span>⚑ {{ isEn ? 'Flag & Navigator' : 'Marcare & Navigator' }}</span>
              <span>K1 · K2 · K3</span>
              <span>1-of-4 &amp; 2-of-5</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         3. FLAGSHIP "START HERE" SPOTLIGHT BANNER (Webflow University Pattern)
         ================================================================ -->
    <section class="acad-section spotlight-section">
      <div class="acad-container">
        <div class="spotlight-card">
          <div class="spotlight-left">
            <div class="spotlight-badges">
              <span class="spot-pill pill-primary">{{ isEn ? 'START HERE · FLAGSHIP' : 'ÎNCEPE DE AICI · FLAGSHIP' }}</span>
              <span class="spot-pill pill-free">{{ isEn ? '100% FREE ACCESS' : 'ACCES 100% GRATUIT' }}</span>
            </div>

            <h2 class="spotlight-title">
              {{ isEn ? 'Masterclass Manual QA: From Zero to ISTQB Certified' : 'Masterclass QA Manual: De la Zero la ISTQB Certified' }}
            </h2>

            <p class="spotlight-desc">
              {{ isEn
                ? 'Our most complete curriculum: 5 structured modules, 16 hands-on sessions, nearly 700 pages of PDF courseware, real MySQL 8 database (SAMPLE_DB.sql), 40-question ISTQB mock exam, and an end-to-end portfolio project.'
                : 'Cel mai complet program al academiei: 5 module structurate, 16 sesiuni practice, aproape 700 de pagini de suport PDF, bază de date reală MySQL 8 (SAMPLE_DB.sql), simulare oficială ISTQB (40 întrebări) și proiect final de portofoliu.'
              }}
            </p>

            <div class="spotlight-stats">
              <div class="spot-stat">
                <strong>16</strong>
                <span>{{ isEn ? 'Sessions + Final Project' : 'Sesiuni + Proiect Final' }}</span>
              </div>
              <div class="spot-stat">
                <strong>~700</strong>
                <span>{{ isEn ? 'PDF Courseware Pages' : 'Pagini Suport PDF' }}</span>
              </div>
              <div class="spot-stat">
                <strong>CTFL v4.0</strong>
                <span>{{ isEn ? 'Aligned Syllabus' : 'Programă Aliniată' }}</span>
              </div>
            </div>

            <div class="spotlight-actions">
              <a :href="isEn ? flagship.syllabusEn : flagship.syllabusRo" class="btn-spot-primary">
                {{ isEn ? 'Open Full Syllabus' : 'Deschide Programa Completă' }} →
              </a>
              <a :href="isEn ? '/en/sessions/masterclass-qa-manual/istqb-simulator' : '/ro/sessions/masterclass-qa-manual/istqb-simulator'" class="btn-spot-ghost">
                {{ isEn ? 'ISTQB Exam Simulator (3,800+ Q)' : 'Simulator Examen ISTQB (3.800+ Q)' }}
              </a>
            </div>
          </div>

          <!-- Interactive 5-Module Syllabus Preview -->
          <div class="spotlight-right">
            <div class="spot-syllabus-header">
              <span>{{ isEn ? '5-MODULE CURRICULUM MAP' : 'HARTA CELOR 5 MODULE' }}</span>
              <span class="spot-syllabus-count">S1 → S15 + PF</span>
            </div>
            <div class="spot-modules-list">
              <a
                v-for="(mod, idx) in flagshipModules"
                :key="mod.num"
                :href="isEn ? flagship.syllabusEn : flagship.syllabusRo"
                class="spot-module-row"
              >
                <span class="mod-num">{{ mod.num }}</span>
                <div class="mod-info">
                  <strong>{{ mod.title }}</strong>
                  <span>{{ mod.sessions }}</span>
                </div>
                <span class="mod-arrow">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         3. VISUAL COURSE CATALOG (Crisp Product-UI Covers & Filters)
         ================================================================ -->
    <section id="catalog" class="acad-section catalog-section">
      <div class="acad-container">
        <div class="section-header-row">
          <div>
            <span class="section-kicker">{{ isEn ? 'COURSE CATALOG' : 'CATALOG DE CURSURI' }}</span>
            <h2 class="section-title">
              {{ isEn ? 'All 9 hands-on QA & engineering courses' : 'Toate cele 9 cursuri practice de QA & inginerie' }}
            </h2>
          </div>

          <!-- Category Filter Tabs -->
          <div class="filter-bar" role="tablist">
            <button
              v-for="tab in filterTabs"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="activeCategory === tab.id"
              class="filter-tab"
              :class="{ 'is-active': activeCategory === tab.id }"
              @click="activeCategory = tab.id"
            >
              <span>{{ isEn ? tab.labelEn : tab.labelRo }}</span>
              <span class="tab-count">{{ tab.count }}</span>
            </button>
          </div>
        </div>

        <!-- 3-Column Rich Academy Course Grid -->
        <div class="course-grid">
          <a
            v-for="course in filteredCourses"
            :key="course.id"
            :href="isEn ? course.syllabusEn : course.syllabusRo"
            class="course-card VPFeature"
            :class="{ 'is-pro': course.isPro }"
          >
            <!-- Crisp Vector/Product-UI Cover Art -->
            <div class="course-cover-wrap">
              <CourseCoverArt :art="course.art" />
              <div class="cover-overlay-badges">
                <span class="cover-badge" :class="course.isPro ? 'badge-pro' : 'badge-free'">
                  {{ course.isPro ? 'PREMIUM' : (isEn ? 'FREE' : 'GRATUIT') }}
                </span>
                <span class="cover-badge badge-format">
                  {{ isEn ? course.formatEn : course.formatRo }}
                </span>
              </div>
            </div>

            <!-- Card Body -->
            <div class="course-body">
              <div class="course-meta-top">
                <span class="course-level">
                  <span class="level-bars" aria-hidden="true">
                    <i :class="{ on: course.levelNum >= 1 }"></i>
                    <i :class="{ on: course.levelNum >= 2 }"></i>
                    <i :class="{ on: course.levelNum >= 3 }"></i>
                  </span>
                  {{ isEn ? course.levelEn : course.levelRo }}
                </span>
                <span class="course-badge-text">{{ isEn ? course.badgeEn : course.badgeRo }}</span>
              </div>

              <h3 class="course-title">{{ isEn ? course.titleEn : course.titleRo }}</h3>
              <p class="course-desc">{{ isEn ? course.descEn : course.descRo }}</p>

              <div class="course-tags">
                <span v-for="tag in course.tags" :key="tag" class="course-tag">{{ tag }}</span>
              </div>

              <div class="course-footer">
                <span class="course-cta">
                  {{ isEn ? 'Explore course' : 'Deschide cursul' }}
                </span>
                <span class="course-cta-arrow">→</span>
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- ================================================================
         3.5 FREE ACCOUNT — VERIFIABLE CERTIFICATE + CLOUD PROGRESS (P1-4/P1-5)
         ================================================================ -->
    <section class="acad-section free-account-section">
      <div class="acad-container">
        <div class="free-account-card">
          <div class="fa-top">
            <div class="fa-copy">
              <div class="fa-kicker-row">
                <span class="fa-pill-free">{{ isEn ? '100% FREE ACCOUNT' : 'CONT 100% GRATUIT' }}</span>
                <span class="fa-pill-meta">{{ isEn ? 'No credit card · Verifiable certificate · Progress saved' : 'Fără card · Certificat verificabil · Progres salvat' }}</span>
              </div>
              <h2 class="fa-title">
                {{ isEn
                  ? 'Free account: a verifiable certificate and your progress saved'
                  : 'Cont gratuit: certificat verificabil și progresul tău salvat'
                }}
              </h2>
              <p class="fa-desc">
                {{ isEn
                  ? 'With a free account you can take the certification exam and earn a QualiAdept certificate that anyone can verify online and that you can add to LinkedIn. Your lessons, ISTQB scores and code solutions also stay saved on phone, laptop and PC. It takes 30 seconds.'
                  : 'Cu un cont gratuit poți susține examenul de certificare și primești un certificat QualiAdept pe care oricine îl poate verifica online și pe care îl adaugi pe LinkedIn. În plus, lecțiile, scorurile ISTQB și soluțiile tale rămân salvate pe telefon, laptop și PC. Durează 30 de secunde.'
                }}
              </p>
            </div>

            <div class="fa-action-col">
              <div v-if="syncState.isAuthenticated" class="fa-active-box">
                <span class="fa-active-badge">
                  <span class="hc-dot" aria-hidden="true"></span>
                  {{ isEn ? 'Cloud Sync Active' : 'Sincronizare Cloud Activă' }}
                </span>
                <span class="fa-active-email">{{ syncState.user?.email || (isEn ? 'Signed in' : 'Cont conectat') }}</span>
                <span class="fa-active-note">
                  {{ isEn
                    ? 'Your lessons, ISTQB scores, bookmarks & code solutions are backed up automatically.'
                    : 'Lecțiile, scorurile ISTQB, favoritele și codul tău se salvează automat.'
                  }}
                </span>
              </div>
              <template v-else>
                <button type="button" class="fa-cta-btn" @click="triggerFreeAccount">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
                  </svg>
                  <span>{{ isEn ? 'Create Free Account (30s) →' : 'Creează Cont Gratuit (30 sec) →' }}</span>
                </button>
                <button type="button" class="fa-login-btn" @click="triggerLogin">
                  {{ isEn ? 'Already have an account? Log In →' : 'Ai deja cont? Autentifică-te →' }}
                </button>
                <span class="fa-reassure">
                  {{ isEn
                    ? 'Existing local progress merges automatically on first sign-in.'
                    : 'Progresul lucrat deja pe acest browser se păstrează și se combină automat.'
                  }}
                </span>
              </template>
            </div>
          </div>

          <div class="fa-perks-grid">
            <!-- P1-5: the verifiable certificate is the main reason to create an account -->
            <div class="fa-perk fa-perk-cert">
              <span class="fa-perk-ico ico-amber" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
              </span>
              <div>
                <strong>{{ isEn ? 'Verifiable QualiAdept certificate' : 'Certificat QualiAdept verificabil' }}</strong>
                <p>
                  {{ isEn
                    ? 'Available now for Applied Security Testing (OWASP Top 10): a timed exam graded on the server, then a PDF in RO and EN, a public verification page and an "Add to LinkedIn" button.'
                    : 'Disponibil acum pentru Security Testing (OWASP Top 10): examen cronometrat, notat pe server, apoi PDF în RO și EN, pagină publică de verificare și buton „Adaugă pe LinkedIn”.'
                  }}
                </p>
                <a :href="isEn ? '/en/sessions/security-testing-owasp/certification' : '/ro/sessions/security-testing-owasp/certification'" class="fa-perk-link">
                  {{ isEn ? 'See the certification exam →' : 'Vezi examenul de certificare →' }}
                </a>
              </div>
            </div>

            <div class="fa-perk">
              <span class="fa-perk-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
              <div>
                <strong>{{ isEn ? 'Synced Lessons (9 Courses)' : 'Lecții sincronizate (9 Cursuri)' }}</strong>
                <p>{{ isEn ? 'Resume right where you left off across phone and desktop.' : 'Continui exact de unde ai rămas, pe telefon sau laptop.' }}</p>
              </div>
            </div>

            <div class="fa-perk">
              <span class="fa-perk-ico ico-emerald" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </span>
              <div>
                <strong>{{ isEn ? 'ISTQB Scores & Weak Chapters' : 'Istoric & Diagnostic ISTQB' }}</strong>
                <p>{{ isEn ? 'Keep your 40-Q exam scores, streak, and weak-chapter coach.' : 'Păstrezi simulările, cel mai bun scor și capitolele slabe.' }}</p>
              </div>
            </div>

            <div class="fa-perk">
              <span class="fa-perk-ico ico-amber" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </span>
              <div>
                <strong>{{ isEn ? 'QA Study Hub Bookmarks (★)' : 'Favorite QA Study Hub (★)' }}</strong>
                <p>{{ isEn ? 'Your starred interview notes & definitions travel with you.' : 'Lista ta de concepte salvate pentru interviu te urmărește oriunde.' }}</p>
              </div>
            </div>

            <div class="fa-perk">
              <span class="fa-perk-ico ico-violet" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              </span>
              <div>
                <strong>{{ isEn ? 'Saved Code & Challenge Solutions' : 'Cod & Provocări salvate' }}</strong>
                <p>{{ isEn ? 'Python, Linux, and Java/Kotlin lab solutions backed up safely.' : 'Soluțiile tale Python, Linux și Java/Kotlin rămân în siguranță.' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         4. INTERACTIVE 30-SECOND QA SKILL CHECK (Real Learning Engagement)
         ================================================================ -->
    <section class="acad-section challenge-section">
      <div class="acad-container">
        <div class="challenge-shell">
          <div class="challenge-intro">
            <span class="section-kicker">{{ isEn ? 'TRY IT NOW · INTERACTIVE CHECK' : 'ÎNCEARCĂ ACUM · EXERCIȚIU REAL' }}</span>
            <h2 class="challenge-title">
              {{ isEn ? 'Test your QA instinct in 30 seconds' : 'Testează-ți instinctul de QA în 30 de secunde' }}
            </h2>
            <p class="challenge-lead">
              {{ isEn
                ? 'Three real scenarios straight from our ISTQB, API Testing, and Playwright curriculum. Pick an answer and see the engineering reasoning immediately.'
                : 'Trei scenarii reale extrase direct din programa noastră de ISTQB, Testare API și Playwright. Alege răspunsul și vezi imediat explicația tehnică.'
              }}
            </p>

            <div class="challenge-switcher">
              <button
                v-for="(q, idx) in quizItems"
                :key="q.id"
                type="button"
                class="q-step-btn"
                :class="{
                  'is-active': activeQuizIdx === idx,
                  'is-solved': quizAnswers[q.id] === q.correctIndex
                }"
                @click="activeQuizIdx = idx"
              >
                <span class="q-num">0{{ idx + 1 }}</span>
                <span class="q-topic">{{ q.topic }}</span>
                <span v-if="quizAnswers[q.id] === q.correctIndex" class="q-check">✓</span>
              </button>
            </div>
          </div>

          <div class="challenge-card">
            <div class="q-card-top">
              <span class="q-pill">{{ currentQuiz.topic }}</span>
              <span class="q-counter">{{ activeQuizIdx + 1 }} / {{ quizItems.length }}</span>
            </div>

            <h3 class="q-prompt">{{ currentQuiz.question }}</h3>

            <div class="q-options">
              <button
                v-for="(opt, oIdx) in currentQuiz.options"
                :key="oIdx"
                type="button"
                class="q-option"
                :class="{
                  'is-selected': selectedAnswer === oIdx,
                  'is-correct': selectedAnswer !== undefined && oIdx === currentQuiz.correctIndex,
                  'is-wrong': selectedAnswer === oIdx && oIdx !== currentQuiz.correctIndex
                }"
                @click="selectQuizAnswer(oIdx)"
              >
                <span class="opt-key">{{ ['A', 'B', 'C', 'D'][oIdx] }}</span>
                <span class="opt-text">{{ opt }}</span>
              </button>
            </div>

            <div v-if="selectedAnswer !== undefined" class="q-feedback" :class="selectedAnswer === currentQuiz.correctIndex ? 'fb-ok' : 'fb-err'">
              <div class="fb-head">
                <strong>
                  {{ selectedAnswer === currentQuiz.correctIndex
                    ? (isEn ? 'Correct!' : 'Corect!')
                    : (isEn ? 'Not quite — here is why:' : 'Aproape — iată explicația:')
                  }}
                </strong>
                <a :href="currentQuiz.lessonUrl" class="fb-link">
                  {{ isEn ? 'Read lesson →' : 'Vezi lecția →' }}
                </a>
              </div>
              <p>{{ currentQuiz.explanation }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         5. GUIDED CAREER PATHWAYS (Zero -> Junior -> Automation & AI)
         ================================================================ -->
    <section class="acad-section tracks-section">
      <div class="acad-container">
        <div class="section-header-center">
          <span class="section-kicker">{{ isEn ? 'LEARNING PATHS' : 'TRASEE DE CARIERĂ' }}</span>
          <h2 class="section-title">
            {{ isEn ? 'Two clear roadmaps from beginner to senior QA' : 'Două trasee clare: de la începător la inginer QA complet' }}
          </h2>
        </div>

        <div class="tracks-grid">
          <div v-for="track in careerTracks" :key="track.id" class="track-card">
            <div class="track-top">
              <span class="track-num">{{ track.num }}</span>
              <span class="track-tag">{{ track.tag }}</span>
            </div>
            <h3 class="track-title">{{ track.title }}</h3>
            <p class="track-desc">{{ track.desc }}</p>

            <ol class="track-steps">
              <li v-for="(step, i) in track.steps" :key="step.title">
                <a :href="step.href" class="track-step-link">
                  <span class="step-idx">{{ i + 1 }}</span>
                  <div class="step-copy">
                    <strong>{{ step.title }}</strong>
                    <span>{{ step.meta }}</span>
                  </div>
                  <span class="step-arrow">→</span>
                </a>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         6. LATEST TECHNICAL ARTICLES EDITORIAL STRIP
         ================================================================ -->
    <section class="acad-section articles-strip-section">
      <div class="acad-container">
        <div class="section-header-row">
          <div>
            <span class="section-kicker">{{ isEn ? 'TECHNICAL EDITORIAL' : 'ARTICOLE & ANALIZE QA' }}</span>
            <h2 class="section-title">
              {{ isEn ? 'Fresh essays on QA, Automation & AI' : 'Articole recente despre QA, Automatizare & AI' }}
            </h2>
          </div>
          <a :href="isEn ? '/en/articles/' : '/ro/articles/'" class="btn-secondary">
            {{ isEn ? 'View all articles →' : 'Vezi toate articolele →' }}
          </a>
        </div>

        <div class="latest-articles-grid">
          <a
            v-for="art in latestArticles"
            :key="art.link"
            :href="art.link"
            class="editorial-article-card"
          >
            <div class="art-meta-row">
              <span class="art-tag">{{ art.tag }}</span>
              <span class="art-time">{{ art.readTime }}</span>
            </div>
            <h3 class="art-title">{{ art.title }}</h3>
            <p class="art-excerpt">{{ art.excerpt }}</p>
            <span class="art-read-more">{{ isEn ? 'Read essay →' : 'Citește articolul →' }}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- ================================================================
         6.5 ANDROID MOBILE APP (APK) DOWNLOAD BAND
         ================================================================ -->
    <section id="android-app" class="acad-section android-app-section">
      <div class="acad-container">
        <AndroidAppDownloadCard :lang="props.lang" />
      </div>
    </section>

    <!-- ================================================================
         7. COMMUNITY SUPPORT — BUY ME A COFFEE BANNER
         ================================================================ -->
    <section class="acad-section support-section">
      <div class="acad-container">
        <BuyMeACoffeeCard variant="banner" :lang="props.lang" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vitepress'
import { COURSES_CATALOG } from '../coursesCatalog.mjs'
import HeroInteractiveStage from './HeroInteractiveStage.vue'
import CourseCoverArt from './CourseCoverArt.vue'
import BuyMeACoffeeCard from './BuyMeACoffeeCard.vue'
import AndroidAppDownloadCard from './AndroidAppDownloadCard.vue'
import { getSyncState } from '../cloudProgressSync.mjs'

const props = defineProps({
  lang: { type: String, default: 'ro' }
})

const router = useRouter()
const isEn = computed(() => props.lang === 'en')
const syncState = ref({ isAuthenticated: false, user: null, status: 'guest', lastSyncedAt: null })

function refreshSyncState() {
  syncState.value = getSyncState()
}

function openAuthChooser() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('qualiadept-open-auth-modal', { detail: { source: 'home_hero' } }))
  }
}

function triggerStartFree() {
  const target = isEn.value ? '/en/auth?mode=register&src=home_hero_cta' : '/ro/auth?mode=register&src=home_hero_cta'
  if (router?.go) {
    router.go(target)
  } else if (typeof window !== 'undefined') {
    window.location.href = target
  }
}

function triggerFreeAccount() {
  const target = isEn.value ? '/en/auth?mode=register&src=home_account_section' : '/ro/auth?mode=register&src=home_account_section'
  if (router?.go) {
    router.go(target)
  } else if (typeof window !== 'undefined') {
    window.location.href = target
  }
}

function triggerLogin() {
  const target = isEn.value ? '/en/auth' : '/ro/auth'
  if (router?.go) {
    router.go(target)
  } else if (typeof window !== 'undefined') {
    window.location.href = target
  }
}

onMounted(() => {
  refreshSyncState()
  if (typeof window !== 'undefined') {
    window.addEventListener('qualiadept-sync-status', refreshSyncState)
    window.addEventListener('qualiadept-cloud-synced', refreshSyncState)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('qualiadept-sync-status', refreshSyncState)
    window.removeEventListener('qualiadept-cloud-synced', refreshSyncState)
  }
})

const simulatorUrl = computed(() =>
  isEn.value
    ? '/en/sessions/masterclass-qa-manual/istqb-simulator'
    : '/ro/sessions/masterclass-qa-manual/istqb-simulator'
)
const activeCategory = ref('all')

const istqbBlueprint = [
  { num: 'Ch. 1', ro: 'Fundamentele Testării', en: 'Fundamentals of Testing', quota: 8 },
  { num: 'Ch. 2', ro: 'Testarea în SDLC', en: 'Testing Throughout SDLC', quota: 6 },
  { num: 'Ch. 3', ro: 'Testarea Statică', en: 'Static Testing', quota: 4 },
  { num: 'Ch. 4', ro: 'Analiză & Test Design (BVA/EP/DT/ST)', en: 'Test Analysis & Design (BVA/EP/DT/ST)', quota: 11 },
  { num: 'Ch. 5', ro: 'Managementul Testării', en: 'Managing Test Activities', quota: 9 },
  { num: 'Ch. 6', ro: 'Instrumente de Testare', en: 'Test Tools', quota: 2 }
]

const flagship = COURSES_CATALOG[0]
const flagshipModules = computed(() => (isEn.value ? flagship.modulesEn : flagship.modulesRo))

const filterTabs = computed(() => [
  { id: 'all', labelRo: 'Toate', labelEn: 'All', count: COURSES_CATALOG.length },
  {
    id: 'manual',
    labelRo: 'QA Manual & IT',
    labelEn: 'Manual QA & IT',
    count: COURSES_CATALOG.filter((c) => c.category === 'manual').length
  },
  {
    id: 'automation',
    labelRo: 'Automatizare UI',
    labelEn: 'UI Automation',
    count: COURSES_CATALOG.filter((c) => c.category === 'automation').length
  },
  {
    id: 'labs',
    labelRo: 'IDE în Browser',
    labelEn: 'Browser IDEs',
    count: COURSES_CATALOG.filter((c) => c.category === 'labs').length
  },
  {
    id: 'ai',
    labelRo: 'AI & RAG',
    labelEn: 'AI & RAG',
    count: COURSES_CATALOG.filter((c) => c.category === 'ai').length
  },
  {
    id: 'security',
    labelRo: 'Securitate & OWASP',
    labelEn: 'Security & OWASP',
    count: COURSES_CATALOG.filter((c) => c.category === 'security').length
  }
])

const filteredCourses = computed(() => {
  if (activeCategory.value === 'all') return COURSES_CATALOG
  return COURSES_CATALOG.filter((c) => c.category === activeCategory.value)
})

// Interactive 30-Second QA Skill Check (Real curriculum questions)
const activeQuizIdx = ref(0)
const quizAnswers = ref({})

const quizItems = computed(() =>
  isEn.value
    ? [
        {
          id: 'bva',
          topic: 'ISTQB · BVA',
          question: 'An age input accepts values from 18 to 65 inclusive. Using 2-value Boundary Value Analysis, which set tests the exact boundaries?',
          options: [
            '18, 30, 50, 65',
            '17, 18, 65, 66',
            '0, 18, 65, 100',
            '16, 19, 64, 67'
          ],
          correctIndex: 1,
          explanation: '2-value BVA tests each valid boundary (18, 65) and its immediate invalid neighbors (17, 66) where off-by-one defects (> vs >=) hide.',
          lessonUrl: '/en/sessions/masterclass-qa-manual/session-5'
        },
        {
          id: 'http',
          topic: 'API · Postman',
          question: 'A logged-in standard user requests DELETE /api/admin/users/42 with a valid Bearer token. Which HTTP status code should the API return?',
          options: [
            '401 Unauthorized',
            '404 Not Found',
            '403 Forbidden',
            '500 Internal Server Error'
          ],
          correctIndex: 2,
          explanation: '401 means unauthenticated (missing/invalid token). When the user IS authenticated but lacks permission, the contract requires 403 Forbidden.',
          lessonUrl: '/en/sessions/masterclass-qa-manual/session-8'
        },
        {
          id: 'pw',
          topic: 'Playwright · E2E',
          question: 'Which Playwright locator is most resilient to CSS refactoring and simultaneously validates UI accessibility?',
          options: [
            'page.locator("div.wrapper > form > button:nth-child(3)")',
            'page.locator("//html/body/main/button[1]")',
            'page.getByRole("button", { name: "Complete Order" })',
            'page.locator(".btn-primary-lg")'
          ],
          correctIndex: 2,
          explanation: 'User-facing ARIA locators like getByRole() survive layout and CSS changes while ensuring screen readers and keyboards can reach the button.',
          lessonUrl: '/en/articles/playwright-selector-guide'
        }
      ]
    : [
        {
          id: 'bva',
          topic: 'ISTQB · BVA',
          question: 'Un câmp „Vârstă” acceptă valori între 18 și 65 inclusiv. Conform analizei valorilor limită (BVA cu 2 valori), ce set verifică exact granițele?',
          options: [
            '18, 30, 50, 65',
            '17, 18, 65, 66',
            '0, 18, 65, 100',
            '16, 19, 64, 67'
          ],
          correctIndex: 1,
          explanation: 'BVA cu 2 valori verifică fiecare limită validă (18, 65) și vecinii imediați invalizi (17, 66) — exact unde apar erorile de tip > în loc de >=.',
          lessonUrl: '/ro/sessions/masterclass-qa-manual/session-5'
        },
        {
          id: 'http',
          topic: 'API · Postman',
          question: 'Un utilizator autentificat cu token Bearer valid apelează DELETE /api/admin/users/42 fără rol de Admin. Ce cod HTTP trebuie să returneze API-ul?',
          options: [
            '401 Unauthorized',
            '404 Not Found',
            '403 Forbidden',
            '500 Internal Server Error'
          ],
          correctIndex: 2,
          explanation: '401 înseamnă neautentificat (lipsește sau e invalid token-ul). Când identitatea este validă, dar lipsesc permisiunile, contractul HTTP cere 403 Forbidden.',
          lessonUrl: '/ro/sessions/masterclass-qa-manual/session-8'
        },
        {
          id: 'pw',
          topic: 'Playwright · E2E',
          question: 'Care locator Playwright rezistă cel mai bine la refactorizări CSS și validează în același timp accesibilitatea butonului?',
          options: [
            'page.locator("div.wrapper > form > button:nth-child(3)")',
            'page.locator("//html/body/main/button[1]")',
            'page.getByRole("button", { name: "Finalizează comanda" })',
            'page.locator(".btn-primary-lg")'
          ],
          correctIndex: 2,
          explanation: 'Locatoarele orientate spre utilizator precum getByRole() supraviețuiesc schimbărilor de CSS/DOM și garantează că elementul este accesibil real.',
          lessonUrl: '/ro/articles/ghid-selectoare-playwright'
        }
      ]
)

const currentQuiz = computed(() => quizItems.value[activeQuizIdx.value])
const selectedAnswer = computed(() => quizAnswers.value[currentQuiz.value.id])

function selectQuizAnswer(idx) {
  quizAnswers.value = {
    ...quizAnswers.value,
    [currentQuiz.value.id]: idx
  }
}

const careerTracks = computed(() =>
  isEn.value
    ? [
        {
          id: 'track-1',
          num: 'TRACK 01',
          tag: 'ZERO → ISTQB CERTIFIED',
          title: 'Manual QA & Quality Engineering Foundations',
          desc: 'Start with zero tech background and master hardware/web fundamentals, ISTQB CTFL v4.0, Jira, Postman API testing, and MySQL 8.',
          steps: [
            { title: 'IT Made Easy for Everyone', meta: '8 sessions · Architecture, OS, Networks, Cloud', href: '/en/sessions/it-made-easy/syllabus' },
            { title: 'Masterclass Manual QA (ISTQB v4.0)', meta: '16 sessions · Test Design, Jira, Postman, SQL', href: '/en/sessions/masterclass-qa-manual/syllabus' },
            { title: 'ISTQB Mock Exam & Final Project', meta: '40 annotated questions + portfolio deliverables', href: '/en/sessions/masterclass-qa-manual/final-project' }
          ]
        },
        {
          id: 'track-2',
          num: 'TRACK 02',
          tag: 'AUTOMATION & AI ENGINEER',
          title: 'Code, E2E Frameworks & Autonomous AI QA',
          desc: 'Transition from manual QA into a full-stack test engineer using in-browser Python, Linux & JVM labs, Playwright E2E, and n8n RAG.',
          steps: [
            { title: 'Python, Linux & Java/Kotlin Browser Labs', meta: 'Hands-on coding & CLI directly in browser', href: '/en/sessions/python-for-testing/syllabus' },
            { title: 'TypeScript & Playwright Automation (PRO)', meta: '20 sessions · POM, Trace Viewer, CI/CD', href: '/en/sessions/premium/typescript-playwright/syllabus' },
            { title: 'AI-Powered Automation (n8n & OpenAI RAG)', meta: '6 sessions · Vector DBs & autonomous workflows', href: '/en/sessions/n8n-openai-rag/syllabus' }
          ]
        }
      ]
    : [
        {
          id: 'track-1',
          num: 'TRASEUL 01',
          tag: 'ZERO → ISTQB CERTIFIED',
          title: 'QA Manual & Fundamente de Ingineria Calității',
          desc: 'Pornește fără experiență tehnică anterioară și stăpânește arhitectura IT, standardul ISTQB CTFL v4.0, Jira, testare API cu Postman și MySQL 8.',
          steps: [
            { title: 'IT-ul pe Înțelesul Tuturor', meta: '8 sesiuni · Hardware, OS, Rețele, Cloud', href: '/ro/sessions/it-made-easy/syllabus' },
            { title: 'Masterclass QA Manual (ISTQB v4.0)', meta: '16 sesiuni · Test Design, Jira, Postman, SQL', href: '/ro/sessions/masterclass-qa-manual/syllabus' },
            { title: 'Simulare ISTQB & Proiect Final', meta: '40 întrebări comentate + livrabile de portofoliu', href: '/ro/sessions/masterclass-qa-manual/final-project' }
          ]
        },
        {
          id: 'track-2',
          num: 'TRASEUL 02',
          tag: 'AUTOMATION & AI ENGINEER',
          title: 'Cod, Framework-uri E2E & Agenți AI',
          desc: 'Treci de la testare manuală la inginer de automatizare complet folosind laboratoarele live Python, Linux & JVM, Playwright E2E și n8n RAG.',
          steps: [
            { title: 'Laboratoare Live Python, Linux & Java/Kotlin', meta: 'Practică reală de cod & CLI direct în browser', href: '/ro/sessions/python-for-testing/syllabus' },
            { title: 'Testare Automată: TypeScript & Playwright (PRO)', meta: '20 sesiuni · POM, Trace Viewer, CI/CD', href: '/ro/sessions/premium/typescript-playwright/syllabus' },
            { title: 'AI-Powered Automation (n8n & OpenAI RAG)', meta: '6 sesiuni · Vector DBs & workflow-uri autonome', href: '/ro/sessions/n8n-openai-rag/syllabus' }
          ]
        }
      ]
)

const latestArticles = computed(() =>
  isEn.value
    ? [
        {
          tag: 'Tech Interview',
          readTime: '12 min read',
          title: '10 Real-World QA Interview Scenarios (Senior vs. Textbook)',
          excerpt: 'Prod-only bugs, double payments, lying HTTP 200 OKs, IDOR, SQL mismatches, and release decisions — how seniors actually answer.',
          link: '/en/articles/10-real-world-qa-interview-scenarios'
        },
        {
          tag: 'ISTQB',
          readTime: '10 min read',
          title: 'How to Pass ISTQB CTFL v4.0 on Your First Try: 30-Day Plan',
          excerpt: 'Where the 40 points come from, how to drill K3 calculations, and how to use timed mock exams to hit 32/40 consistently.',
          link: '/en/articles/istqb-ctfl-30-day-study-plan'
        },
        {
          tag: 'QA Strategy',
          readTime: '8 min read',
          title: 'AI Didn’t Shrink QA. It Made It Bigger.',
          excerpt: 'Why verification work has expanded as AI writes more code, and why tests generated from code can lock bugs in instead of catching them.',
          link: '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger'
        }
      ]
    : [
        {
          tag: 'Tech Interview',
          readTime: '12 min lectură',
          title: '10 scenarii reale de interviu QA (Senior vs. Manual)',
          excerpt: 'Bug-uri doar în producție, plăți duble, API 200 OK mincinos, IDOR, SQL și decizii de release — cum răspunde un senior.',
          link: '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior'
        },
        {
          tag: 'ISTQB',
          readTime: '10 min lectură',
          title: 'Cum treci ISTQB CTFL v4.0 din prima: plan pe 30 de zile',
          excerpt: 'Unde sunt cele 40 de puncte, cum lucrezi problemele K3 și cum folosești simulările cronometrate ca să ajungi constant la 32/40.',
          link: '/ro/articles/plan-studiu-istqb-ctfl-30-zile'
        },
        {
          tag: 'QA Strategy',
          readTime: '8 min lectură',
          title: 'AI-ul nu a micșorat QA-ul. L-a făcut mai mare.',
          excerpt: 'De ce a crescut volumul muncii de verificare odată cu codul generat de AI și cum un test generat greșit poate bloca un bug în producție.',
          link: '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare'
        }
      ]
)
</script>

<style scoped>
.academy-home {
  width: 100%;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.acad-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

@media (min-width: 960px) {
  .acad-container {
    padding: 0 40px;
  }
}

/* ============================================================
   1. HERO
   ============================================================ */
.acad-hero {
  position: relative;
  overflow: hidden;
  padding: 52px 0 64px !important;
  border-bottom: 1px solid var(--qa-border-subtle);
}

@media (min-width: 960px) {
  .acad-hero {
    padding: 76px 0 84px !important;
  }
}

.acad-hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 65% 55% at 15% 0%, rgba(20, 110, 245, 0.11), transparent 65%),
    radial-gradient(ellipse 50% 45% at 88% 15%, rgba(0, 184, 124, 0.09), transparent 62%);
}

.dark .acad-hero-bg {
  background:
    radial-gradient(ellipse 68% 58% at 15% 0%, rgba(20, 110, 245, 0.18), transparent 65%),
    radial-gradient(ellipse 52% 48% at 88% 12%, rgba(16, 185, 129, 0.12), transparent 60%);
}

.hero-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 44px;
  align-items: center;
}

.hero-copy,
.hero-visual {
  min-width: 0;
  max-width: 100%;
}

@media (min-width: 1024px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1.02fr) minmax(0, 1.08fr);
    gap: 56px;
  }
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.eyebrow-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 4px 9px;
  border-radius: 6px;
  background: #146EF5;
  color: #ffffff;
}

.eyebrow-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.hero-headline {
  margin: 0 !important;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.hero-brand-line {
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.15rem !important;
  font-weight: 700 !important;
  color: var(--qa-cobalt) !important;
  letter-spacing: -0.01em !important;
  line-height: 1.2 !important;
}

.hero-title-line {
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(2.5rem, 4.8vw, 4.1rem) !important;
  font-weight: 800 !important;
  line-height: 1.03 !important;
  letter-spacing: -0.04em !important;
  color: var(--vp-c-text-1) !important;
  max-width: 14ch;
}

.hero-lead {
  margin: 20px 0 0;
  font-size: clamp(1rem, 1.3vw, 1.12rem);
  line-height: 1.66;
  color: var(--vp-c-text-2);
  max-width: 530px;
}

.hero-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 30px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 24px;
  border-radius: 10px;
  background: #146EF5;
  color: #ffffff !important;
  font-weight: 700;
  font-size: 15px;
  text-decoration: none !important;
  box-shadow: 0 10px 24px -10px rgba(20, 110, 245, 0.65);
  transition: transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
}

.btn-primary:hover {
  background: #0F5CD1;
  transform: translateY(-2px);
  box-shadow: 0 14px 30px -10px rgba(20, 110, 245, 0.75);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-1) !important;
  font-weight: 600;
  font-size: 14.5px;
  text-decoration: none !important;
  transition: border-color 0.16s ease, color 0.16s ease, transform 0.16s ease;
}

.btn-secondary:hover {
  border-color: #146EF5;
  color: #146EF5 !important;
  transform: translateY(-1px);
}

/* P1-4: "Începe gratuit" is a <button>, reset the native button look */
.btn-start-free {
  border: 0;
  cursor: pointer;
  font-family: inherit;
}

/* P1-4: on phones the two main actions are full width, the other links are compact */
@media (max-width: 640px) {
  .hero-cta-row {
    gap: 10px;
  }

  .hero-cta-row .btn-primary,
  .hero-cta-row .btn-sim-hero {
    width: 100%;
    justify-content: center;
  }

  .hero-cta-row .btn-secondary,
  .hero-cta-row .btn-android-hero {
    height: 42px;
    padding: 0 14px;
    font-size: 13.5px;
  }
}

.hero-stack-strip {
  margin-top: 34px;
  padding-top: 22px;
  border-top: 1px solid var(--qa-border-subtle);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stack-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--vp-c-text-3);
}

.stack-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.stack-items span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
  color: var(--vp-c-text-2);
}

/* ============================================================
   2. FLAGSHIP SPOTLIGHT BANNER
   ============================================================ */
.acad-section {
  padding: 72px 0;
}

.spotlight-section {
  padding: 56px 0 24px;
}

.spotlight-card {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
  padding: 32px;
  border-radius: 20px;
  background: linear-gradient(135deg, #09203A 0%, #0D3566 56%, #146EF5 100%);
  color: #ffffff;
  box-shadow: 0 26px 60px -24px rgba(10, 37, 64, 0.55);
  position: relative;
  overflow: hidden;
}

@media (min-width: 960px) {
  .spotlight-card {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.92fr);
    padding: 44px;
    gap: 44px;
    align-items: center;
  }
}

.spotlight-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.spot-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 4px 10px;
  border-radius: 6px;
}

.pill-primary { background: #ffffff; color: #0A2540; }
.pill-free { background: rgba(16, 185, 129, 0.22); border: 1px solid rgba(52, 211, 153, 0.45); color: #6ee7b7; }

.spotlight-title {
  margin: 0 !important;
  border: none !important;
  padding: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.75rem, 3vw, 2.5rem) !important;
  font-weight: 800 !important;
  line-height: 1.1 !important;
  letter-spacing: -0.03em !important;
  color: #ffffff !important;
}

.spotlight-desc {
  margin: 16px 0 0;
  font-size: 15.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.86);
}

.spotlight-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 24px 0 28px;
  padding: 16px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
}

.spot-stat strong {
  display: block;
  font-family: 'Bricolage Grotesque', sans-serif;
  font-size: 1.45rem;
  font-weight: 800;
  line-height: 1.1;
  color: #ffffff;
}

.spot-stat span {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.74);
}

.spotlight-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.btn-spot-primary {
  display: inline-flex;
  align-items: center;
  height: 46px;
  padding: 0 22px;
  border-radius: 10px;
  background: #ffffff;
  color: #09203A !important;
  font-weight: 800;
  font-size: 14.5px;
  text-decoration: none !important;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.btn-spot-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.35);
}

.btn-spot-ghost {
  display: inline-flex;
  align-items: center;
  height: 46px;
  padding: 0 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff !important;
  font-weight: 700;
  font-size: 14.5px;
  text-decoration: none !important;
  transition: background 0.16s ease, border-color 0.16s ease;
}

.btn-spot-ghost:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: #ffffff;
}

.spotlight-right {
  background: rgba(6, 15, 28, 0.56);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 14px;
  padding: 18px;
  backdrop-filter: blur(10px);
}

.spot-syllabus-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.72);
  padding-bottom: 12px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.spot-syllabus-count {
  color: #6ee7b7;
}

.spot-modules-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.spot-module-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #ffffff !important;
  text-decoration: none !important;
  transition: background 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
}

.spot-module-row:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateX(3px);
}

.mod-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 7px;
  border-radius: 6px;
  background: rgba(20, 110, 245, 0.38);
  color: #93c5fd;
  flex-shrink: 0;
}

.mod-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.mod-info strong {
  font-size: 13.5px;
  font-weight: 700;
  color: #ffffff;
}

.mod-info span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.65);
}

.mod-arrow {
  color: rgba(255, 255, 255, 0.65);
  font-weight: 700;
}

/* ============================================================
   3. VISUAL COURSE CATALOG
   ============================================================ */
.section-header-row {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 34px;
}

@media (min-width: 900px) {
  .section-header-row {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.section-header-center {
  text-align: center;
  max-width: 680px;
  margin: 0 auto 40px;
}

.section-kicker {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--qa-emerald);
  margin-bottom: 8px;
}

.section-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.75rem, 3.2vw, 2.5rem) !important;
  font-weight: 800 !important;
  line-height: 1.1 !important;
  letter-spacing: -0.032em !important;
  color: var(--vp-c-text-1) !important;
}

.filter-bar {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 5px;
  border-radius: 12px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.filter-tab:hover {
  color: var(--vp-c-text-1);
}

.filter-tab.is-active {
  background: var(--qa-surface-card);
  border-color: var(--qa-border-strong);
  color: var(--vp-c-text-1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.tab-count {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.course-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 680px) {
  .course-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .course-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.course-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  overflow: hidden;
  text-decoration: none !important;
  color: inherit !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.22s ease, box-shadow 0.24s ease;
}

.course-card:hover {
  transform: translateY(-5px);
  border-color: #146EF5;
  box-shadow: 0 24px 44px -20px rgba(20, 110, 245, 0.28);
}

.course-card:hover :deep(.ui-scene) {
  transform: scale(1.03);
}

.course-cover-wrap {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--qa-border-subtle);
}

.cover-overlay-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  right: 12px;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.cover-badge {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.05em;
  padding: 4px 8px;
  border-radius: 6px;
  backdrop-filter: blur(8px);
}

.badge-free { background: rgba(16, 185, 129, 0.92); color: #042f24; }
.badge-pro { background: #f59e0b; color: #1c1917; }
.badge-format { background: rgba(8, 13, 22, 0.78); border: 1px solid rgba(255, 255, 255, 0.18); color: #f1f5f9; }

.course-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 20px 22px 22px;
}

.course-meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.course-level {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.level-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 11px;
}

.level-bars i {
  display: block;
  width: 3px;
  border-radius: 1px;
  background: var(--qa-border-strong);
}

.level-bars i:nth-child(1) { height: 5px; }
.level-bars i:nth-child(2) { height: 8px; }
.level-bars i:nth-child(3) { height: 11px; }
.level-bars i.on { background: var(--qa-emerald); }

.course-badge-text {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--qa-cobalt);
}

.course-title {
  margin: 0 0 8px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.24rem !important;
  font-weight: 800 !important;
  line-height: 1.24 !important;
  letter-spacing: -0.02em !important;
  color: var(--vp-c-text-1) !important;
}

.course-desc {
  margin: 0 0 16px;
  font-size: 13.8px;
  line-height: 1.58;
  color: var(--vp-c-text-2);
  flex: 1;
}

.course-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 18px;
}

.course-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--qa-surface-recessed);
  border: 1px solid var(--qa-border-subtle);
  color: var(--vp-c-text-2);
}

.course-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 14px;
  border-top: 1px solid var(--qa-border-subtle);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qa-cobalt);
}

.course-cta-arrow {
  transition: transform 0.18s ease;
}

.course-card:hover .course-cta-arrow {
  transform: translateX(4px);
}

/* ============================================================
   4. INTERACTIVE 30-SECOND QA SKILL CHECK
   ============================================================ */
.challenge-section {
  background: var(--qa-surface-recessed);
  border-top: 1px solid var(--qa-border-subtle);
  border-bottom: 1px solid var(--qa-border-subtle);
}

.challenge-shell {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
  align-items: center;
}

@media (min-width: 960px) {
  .challenge-shell {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    gap: 48px;
  }
}

.challenge-title {
  margin: 0 0 14px !important;
  border: none !important;
  padding: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.7rem, 3vw, 2.35rem) !important;
  font-weight: 800 !important;
  line-height: 1.12 !important;
  letter-spacing: -0.03em !important;
  color: var(--vp-c-text-1) !important;
}

.challenge-lead {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.challenge-switcher {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.q-step-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-2);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  transition: all 0.16s ease;
}

.q-step-btn.is-active {
  border-color: #146EF5;
  color: var(--vp-c-text-1);
  box-shadow: 0 6px 18px -10px rgba(20, 110, 245, 0.35);
}

.q-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 800;
  color: var(--qa-cobalt);
}

.q-check {
  margin-left: auto;
  color: var(--qa-emerald);
  font-weight: 800;
}

.challenge-card {
  padding: 28px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-card);
  box-shadow: 0 20px 44px -24px rgba(0, 0, 0, 0.25);
}

.q-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.q-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.q-counter {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.q-prompt {
  margin: 0 0 18px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.2rem !important;
  font-weight: 700 !important;
  line-height: 1.38 !important;
  color: var(--vp-c-text-1) !important;
}

.q-options {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.q-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 13.8px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}

.q-option:hover {
  border-color: #146EF5;
}

.q-option.is-correct {
  border-color: var(--qa-emerald);
  background: var(--qa-emerald-soft);
}

.q-option.is-wrong {
  border-color: var(--qa-crimson);
  background: var(--qa-crimson-soft);
}

.opt-key {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 800;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--qa-surface-card);
  border: 1px solid var(--qa-border-subtle);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.q-feedback {
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 10px;
  border-left: 3.5px solid var(--qa-emerald);
  background: var(--qa-emerald-soft);
  font-size: 13.5px;
  line-height: 1.55;
}

.q-feedback.fb-err {
  border-left-color: var(--qa-amber);
  background: var(--qa-amber-soft);
}

.fb-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.fb-link {
  font-weight: 700;
  color: var(--qa-cobalt) !important;
  text-decoration: none !important;
}

.q-feedback p {
  margin: 0;
  color: var(--vp-c-text-1);
}

/* ============================================================
   5. CAREER TRACKS
   ============================================================ */
.tracks-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 900px) {
  .tracks-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.track-card {
  padding: 30px;
  border-radius: 18px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  display: flex;
  flex-direction: column;
}

.track-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.track-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.track-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  color: var(--qa-emerald);
}

.track-title {
  margin: 0 0 10px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.45rem !important;
  font-weight: 800 !important;
  letter-spacing: -0.025em !important;
  color: var(--vp-c-text-1) !important;
}

.track-desc {
  margin: 0 0 22px;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.track-steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.track-step-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  text-decoration: none !important;
  color: inherit !important;
  transition: border-color 0.16s ease, transform 0.16s ease;
}

.track-step-link:hover {
  border-color: #146EF5;
  transform: translateX(3px);
}

.step-idx {
  width: 28px;
  height: 28px;
  border-radius: 8px;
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

.step-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-copy strong {
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.step-copy span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.step-arrow {
  font-weight: 700;
  color: var(--qa-cobalt);
}

/* ============================================================
   6. LATEST ARTICLES EDITORIAL STRIP
   ============================================================ */
.articles-strip-section {
  border-top: 1px solid var(--qa-border-subtle);
  padding-bottom: 44px;
}

.latest-articles-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
}

@media (min-width: 820px) {
  .latest-articles-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.editorial-article-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  text-decoration: none !important;
  color: inherit !important;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.editorial-article-card:hover {
  transform: translateY(-3px);
  border-color: #146EF5;
  box-shadow: 0 18px 34px -20px rgba(20, 110, 245, 0.3);
}

.art-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.art-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
}

.art-time {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.art-title {
  margin: 0 0 10px !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: 1.18rem !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  color: var(--vp-c-text-1) !important;
}

.art-excerpt {
  margin: 0 0 18px;
  font-size: 13.8px;
  line-height: 1.58;
  color: var(--vp-c-text-2);
  flex: 1;
}

.art-read-more {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--qa-cobalt);
}

/* ============================================================
   HERO ISTQB SIMULATOR CTA & FRONT-PAGE FEATURE BAND
   ============================================================ */
.btn-sim-hero {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 48px;
  padding: 0 22px;
  border-radius: 10px;
  background: linear-gradient(135deg, #059669 0%, #10B981 100%);
  color: #ffffff !important;
  font-weight: 800;
  font-size: 14.8px;
  text-decoration: none !important;
  box-shadow: 0 12px 26px -10px rgba(16, 185, 129, 0.65);
  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease;
}

.btn-sim-hero:hover {
  transform: translateY(-2px);
  filter: brightness(1.05);
  box-shadow: 0 16px 32px -10px rgba(16, 185, 129, 0.78);
}

.sim-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #A7F3D0;
  box-shadow: 0 0 0 3px rgba(167, 243, 208, 0.3);
  flex-shrink: 0;
}

.istqb-feature-section {
  padding: 52px 0 12px;
}

.istqb-showcase-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
  padding: 28px;
  border-radius: 20px;
  border: 1px solid rgba(16, 185, 129, 0.34);
  background:
    radial-gradient(ellipse 60% 70% at 10% 0%, rgba(16, 185, 129, 0.18), transparent 62%),
    radial-gradient(ellipse 55% 65% at 95% 100%, rgba(20, 110, 245, 0.16), transparent 60%),
    linear-gradient(140deg, #0B1520 0%, #0D1F2D 55%, #0A2536 100%);
  color: #F8FAFC;
  box-shadow: 0 26px 58px -24px rgba(6, 20, 34, 0.6);
  position: relative;
  overflow: hidden;
}

@media (min-width: 960px) {
  .istqb-showcase-card {
    grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.92fr);
    padding: 40px 44px;
    gap: 40px;
    align-items: center;
  }
}

.istqb-showcase-copy,
.istqb-blueprint-panel {
  min-width: 0;
}

.istqb-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.istqb-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 4px 10px;
  border-radius: 6px;
}

.pill-live {
  background: rgba(16, 185, 129, 0.22);
  border: 1px solid rgba(52, 211, 153, 0.45);
  color: #6EE7B7;
}

.pill-bilingual {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #E2E8F0;
}

.istqb-showcase-title {
  margin: 0 !important;
  border: none !important;
  padding: 0 !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.65rem, 2.85vw, 2.35rem) !important;
  font-weight: 800 !important;
  line-height: 1.1 !important;
  letter-spacing: -0.03em !important;
  color: #FFFFFF !important;
}

.istqb-showcase-desc {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.64;
  color: rgba(241, 245, 249, 0.84);
}

.istqb-mode-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

.mode-chip {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #E2E8F0;
}

.istqb-showcase-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 24px;
}

.btn-istqb-launch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 24px;
  border-radius: 10px;
  background: #10B981;
  color: #052E1E !important;
  font-weight: 800;
  font-size: 15px;
  text-decoration: none !important;
  box-shadow: 0 12px 26px -10px rgba(16, 185, 129, 0.65);
  transition: transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
}

.btn-istqb-launch:hover {
  background: #34D399;
  transform: translateY(-2px);
  box-shadow: 0 16px 32px -10px rgba(52, 211, 153, 0.72);
}

.istqb-no-signup {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  color: rgba(226, 232, 240, 0.72);
}

.istqb-blueprint-panel {
  background: rgba(5, 12, 22, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  padding: 18px 20px;
  backdrop-filter: blur(10px);
}

.bp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.bp-title {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: rgba(226, 232, 240, 0.78);
}

.bp-pass-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  color: #6EE7B7;
  background: rgba(16, 185, 129, 0.18);
  padding: 3px 8px;
  border-radius: 5px;
}

.bp-chapters {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bp-row-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  margin-bottom: 5px;
}

.bp-ch-num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  color: #38BDF8;
  width: 40px;
  flex-shrink: 0;
}

.bp-ch-name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #E2E8F0;
  font-weight: 500;
}

.bp-ch-quota {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 800;
  color: #FFFFFF;
  flex-shrink: 0;
}

.bp-bar-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  overflow: hidden;
}

.bp-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #146EF5 0%, #10B981 100%);
}

.bp-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: rgba(203, 213, 225, 0.8);
}

/* ============================================================
   HERO MICRO-CALLOUT + FREE ACCOUNT CLOUD SYNC BAND
   ============================================================ */
.hero-cloud-callout {
  margin-top: 14px;
  display: flex;
  align-items: center;
}

.hc-guest-btn {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 13px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-card);
  color: var(--vp-c-text-2);
  font-size: 12.8px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.16s ease, transform 0.16s ease, color 0.16s ease;
}

.hc-guest-btn strong {
  color: var(--qa-cobalt);
  font-weight: 800;
}

.hc-guest-btn:hover {
  border-color: var(--qa-cobalt);
  color: var(--vp-c-text-1);
  transform: translateY(-1px);
}

.hc-svg {
  color: var(--qa-cobalt);
  flex-shrink: 0;
  margin-top: 2px;
}

.hc-synced-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.34);
  color: #047857;
  font-size: 12.2px;
  font-weight: 700;
}

.dark .hc-synced-pill {
  color: #34d399;
}

.hc-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
}

.free-account-section {
  padding: 16px 0 42px;
}

.free-account-card {
  border-radius: 22px;
  padding: 28px 30px;
  border: 1px solid var(--qa-border-strong);
  background:
    radial-gradient(ellipse 60% 80% at 100% 0%, rgba(20, 110, 245, 0.12), transparent 65%),
    radial-gradient(ellipse 45% 70% at 0% 100%, rgba(16, 185, 129, 0.1), transparent 65%),
    var(--qa-surface-card);
  box-shadow: 0 20px 44px -28px rgba(10, 37, 64, 0.28);
}

.fa-top {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: center;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--qa-border-subtle);
}

@media (min-width: 900px) {
  .fa-top {
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 0.85fr);
    gap: 28px;
  }
}

.fa-kicker-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.fa-pill-free {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #059669;
}

.dark .fa-pill-free {
  color: #34d399;
}

.fa-pill-meta {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.fa-title {
  margin: 0 0 8px !important;
  padding: 0 !important;
  border: none !important;
  font-family: 'Bricolage Grotesque', sans-serif !important;
  font-size: clamp(1.35rem, 2.2vw, 1.75rem) !important;
  font-weight: 800 !important;
  line-height: 1.18 !important;
  color: var(--vp-c-text-1) !important;
}

.fa-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.fa-action-col {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.fa-cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 46px;
  padding: 0 16px;
  white-space: nowrap;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #146EF5 0%, #0B55CC 100%);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 12px 26px -12px rgba(20, 110, 245, 0.65);
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

@media (max-width: 440px) {
  .fa-cta-btn {
    font-size: 12.8px;
    padding: 0 12px;
  }
}

.fa-cta-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 32px -12px rgba(20, 110, 245, 0.78);
}

.fa-login-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 12.8px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.fa-login-btn:hover {
  border-color: var(--qa-cobalt);
  color: var(--qa-cobalt);
}

.fa-reassure {
  font-size: 11.8px;
  line-height: 1.45;
  color: var(--vp-c-text-3);
  text-align: center;
}

.fa-active-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.32);
}

.fa-active-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 800;
  color: #059669;
}

.dark .fa-active-badge { color: #34d399; }

.fa-active-email {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.fa-active-note {
  font-size: 12px;
  color: var(--vp-c-text-2);
  line-height: 1.45;
}

.fa-perks-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
  margin-top: 20px;
}

@media (min-width: 640px) {
  .fa-perks-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .fa-perks-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

/* P1-5: certificate perk spans the whole row and stands out */
.fa-perk-cert {
  grid-column: 1 / -1;
  border-color: rgba(245, 158, 11, 0.45);
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(20, 110, 245, 0.06) 100%), var(--qa-surface-recessed);
}

.fa-perk-link {
  display: inline-block;
  margin-top: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--qa-cobalt, #146EF5) !important;
  text-decoration: none !important;
}

.fa-perk-link:hover {
  text-decoration: underline !important;
}

.fa-perk {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
}

.fa-perk-ico {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(20, 110, 245, 0.12);
  color: #146EF5;
}

.fa-perk-ico.ico-emerald { background: rgba(16, 185, 129, 0.14); color: #10B981; }
.fa-perk-ico.ico-amber { background: rgba(245, 158, 11, 0.15); color: #D97706; }
.dark .fa-perk-ico.ico-amber { color: #FBBF24; }
.fa-perk-ico.ico-violet { background: rgba(139, 92, 246, 0.14); color: #8B5CF6; }

.fa-perk strong {
  display: block;
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 3px;
}

.fa-perk p {
  margin: 0;
  font-size: 12px;
  line-height: 1.48;
  color: var(--vp-c-text-2);
}

/* ============================================================
   7. COMMUNITY SUPPORT SECTION
   ============================================================ */
.support-section {
  padding: 20px 0 92px;
}
</style>
