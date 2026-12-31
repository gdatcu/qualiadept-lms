<template>
  <div class="articles-hub">
    <!-- Controls Toolbar: Search, Filters & Sorting -->
    <div class="hub-controls">
      <!-- Search Input & Sort Selector Row -->
      <div class="hub-top-row">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t.searchPlaceholder"
            class="hub-search-input"
            aria-label="Search articles"
          />
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="clear-search-btn"
            aria-label="Clear search"
            type="button"
          >
            ✕
          </button>
        </div>

        <div class="sort-box">
          <label for="article-sort" class="sort-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="6" y1="12" x2="18" y2="12"></line>
              <line x1="10" y1="18" x2="14" y2="18"></line>
            </svg>
            <span>{{ t.sortLabel }}:</span>
          </label>
          <div class="select-wrapper">
            <select
              id="article-sort"
              v-model="selectedSort"
              class="sort-select"
            >
              <option value="newest">{{ t.sortNewest }}</option>
              <option value="oldest">{{ t.sortOldest }}</option>
              <option value="readTime">{{ t.sortReadTime }}</option>
              <option value="title">{{ t.sortTitle }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Tag Filter Chips -->
      <div class="tag-filters">
        <button
          type="button"
          class="tag-chip"
          :class="{ active: selectedTag === 'all' }"
          @click="selectedTag = 'all'"
        >
          {{ t.allTags }}
          <span class="chip-count">{{ currentArticles.length }}</span>
        </button>

        <button
          v-for="tag in availableTags"
          :key="tag.name"
          type="button"
          class="tag-chip"
          :class="{ active: selectedTag === tag.name }"
          @click="selectedTag = tag.name"
        >
          {{ tag.name }}
          <span class="chip-count">{{ tag.count }}</span>
        </button>
      </div>

      <!-- Active Filters Status Bar -->
      <div v-if="selectedTag !== 'all' || searchQuery.trim()" class="filter-status-bar">
        <span>
          {{ t.showing }} <strong>{{ filteredArticles.length }}</strong> {{ t.of }} <strong>{{ currentArticles.length }}</strong> {{ t.articles }}
        </span>
        <button @click="resetFilters" class="reset-filters-btn" type="button">
          {{ t.resetFilters }}
        </button>
      </div>
    </div>

    <!-- Articles Grid -->
    <div v-if="filteredArticles.length > 0" class="articles-grid">
      <a
        v-for="article in filteredArticles"
        :key="article.link"
        :href="article.link"
        class="article-card"
      >
        <div class="card-tags">
          <span v-for="tag in article.tags" :key="tag" class="card-tag">
            {{ tag }}
          </span>
        </div>
        <h2 class="card-title">{{ article.title }}</h2>
        <p class="card-excerpt">{{ article.excerpt }}</p>
        <div class="card-footer">
          <span class="meta-item">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
            {{ article.readTime }}
          </span>
          <span class="meta-item">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {{ article.displayDate }}
          </span>
        </div>
      </a>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-articles">
      <div class="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>
      <p class="empty-text">{{ t.noArticles }}</p>
      <button @click="resetFilters" class="reset-filters-btn large" type="button">
        {{ t.resetFilters }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ArticlesHub',
  props: {
    lang: {
      type: String,
      default: 'ro'
    }
  },
  data() {
    return {
      searchQuery: '',
      selectedTag: 'all',
      selectedSort: 'newest', // Default sort: latest articles first
      articlesRo: [
        {
          title: 'Anul Nou în producție: cum testezi un release pe care nu-l poți amâna?',
          excerpt: 'Fereastra de release de 25 de ore, secunde intercalare, capcana YYYY din ultima săptămână din 2026, ziua sărită de Samoa, un test de spike cu k6 și un raport de teste cu buguri de dată care au ajuns deja în producție.',
          link: '/ro/articles/anul-nou-in-productie-testare-qa',
          tags: ['Test Design', 'Performance Testing', 'QA Fundamentals'],
          date: '2026-12-31',
          displayDate: '31 Decembrie 2026',
          readTime: '20 min lectură',
          readMinutes: 20
        },
        {
          title: 'O singură proprietate pornește virtual threads. Interviul începe după aceea.',
          excerpt: 'Ce se schimbă după o singură proprietate Spring Boot: pinning pe Java 21 față de 25, un benchmark din lab pe JDK 25 (37,8 s față de 5,1 s), capcane cu ScopedValue, cinci verificări QA și întrebările pe care le pun la interviu.',
          link: '/ro/articles/virtual-threads-java-interviu',
          tags: ['Tech Interview', 'Performance Testing', 'Career'],
          date: '2026-12-29',
          displayDate: '29 Decembrie 2026',
          readTime: '9 min lectură',
          readMinutes: 9
        },
        {
          title: 'Moș Crăciun în producție: cum testezi o livrare de 347 de milioane de case într-o singură noapte',
          excerpt: 'Analiza cerințelor, fizica drept oracol de test, scenarii Gherkin, valori limită, un test de load cu k6 și un raport de bug pentru o noapte și 347 de milioane de case, plus ce faci când testele pică, dar producția merge.',
          link: '/ro/articles/mos-craciun-in-productie-testare-qa',
          tags: ['Test Design', 'Performance Testing', 'QA Fundamentals'],
          date: '2026-12-25',
          displayDate: '25 Decembrie 2026',
          readTime: '16 min lectură',
          readMinutes: 16
        },
        {
          title: 'Career Radar #01: Ce crește și ce se răcește pentru inginerii QA, Java și AI',
          excerpt: 'Angajările nu s-au oprit, s-au îngustat: ce crește (AI Engineer, Playwright, testarea AI, Java 25 / Spring Boot 4), ce se răcește (QA doar de execuție, generaliștii, nivelul entry) și ce înseamnă pentru inginerii QA, Java și AI, cu fiecare sursă etichetată.',
          link: '/ro/articles/career-radar-01-piata-qa-java-ai',
          tags: ['Career', 'QA Strategy', 'AI & LLM'],
          date: '2026-12-12',
          displayDate: '12 Decembrie 2026',
          readTime: '8 min lectură',
          readMinutes: 8
        },
        {
          title: '10 scenarii reale de interviu QA (și cum răspunde un senior, nu un manual)',
          excerpt: 'De la bug-uri doar în producție și dublu-click pe Plătește, la API 200 OK mincinos, IDOR, SQL și decizii de release — diferența concretă dintre răspunsul de manual și gândirea de senior.',
          link: '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior',
          tags: ['Tech Interview', 'QA Fundamentals', 'QA Strategy'],
          date: '2026-12-07',
          displayDate: '7 Decembrie 2026',
          readTime: '12 min lectură',
          readMinutes: 12
        },
        {
          title: 'Cum treci examenul ISTQB CTFL v4.0 din prima: plan de studiu pe 30 de zile',
          excerpt: 'Un plan concret, zi cu zi, pentru certificarea ISTQB Foundation Level (CTFL v4.0): unde sunt cele 40 de puncte, cum lucrezi problemele K3, cum folosești simulările și ce scor trebuie să ai înainte de examen.',
          link: '/ro/articles/plan-studiu-istqb-ctfl-30-zile',
          tags: ['ISTQB', 'QA Fundamentals', 'Test Design'],
          date: '2026-12-04',
          displayDate: '4 Decembrie 2026',
          readTime: '10 min lectură',
          readMinutes: 10
        },
        {
          title: 'AI-ul nu a micșorat QA-ul. L-a făcut mai mare.',
          excerpt: 'AI-ul scrie cod tot mai bun, dar mult mai mult decât putem verifica. Descoperă de ce a crescut munca de verificare, cum un test generat din cod poate fixa un bug și ce înseamnă asta pentru rolul de QA.',
          link: '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare',
          tags: ['QA Strategy', 'AI & LLM', 'Mutation Testing'],
          date: '2026-11-27',
          displayDate: '27 Noiembrie 2026',
          readTime: '8 min lectură',
          readMinutes: 8
        },
        {
          title: 'Nu mai contează dacă știi să scrii testul. Contează dacă vezi de ce testul scris de agent nu verifică nimic.',
          excerpt: 'Când un agent AI scrie un test Playwright în 30 de secunde, interviul tehnic de QA nu mai poate măsura sintaxa. Din perspectiva de interviewer, articolul arată ce întrebări au dispărut, ce exerciții le-au luat locul și cum se pot pregăti candidații și echipele de hiring.',
          link: '/ro/articles/interviu-qa-automation-era-agentilor-ai',
          tags: ['QA Automation', 'AI & LLM', 'Tech Interview'],
          date: '2026-11-21',
          displayDate: '21 Noiembrie 2026',
          readTime: '7 min lectură',
          readMinutes: 7
        },
        {
          title: 'QA Automation în 2029: ce dispare, ce rămâne și ce devine mai valoros',
          excerpt: 'Agenții AI scriu și repară deja teste, iar asta schimbă ce înseamnă să fii QA Automation. Articolul arată ce se automatizează, ce crește în valoare și cum se schimbă interviurile, cu date recente, un exemplu de cod și trei pași pe care îi poți face de luni.',
          link: '/ro/articles/qa-automation-2029-viitor',
          tags: ['QA Automation', 'AI & LLM', 'QA Strategy'],
          date: '2026-11-17',
          displayDate: '17 Noiembrie 2026',
          readTime: '7 min lectură',
          readMinutes: 7
        },
        {
          title: 'Ghidul Complet și Extins pentru Testarea QA a Modelelor LLM și AI',
          excerpt: 'Descoperă tranziția de la testarea deterministă la cea probabilistică: dimensiuni de evaluare, cadrul în 6 etape, metrici ROUGE/BLEU/Semantic Match, LLM-as-a-Judge și Red Teaming.',
          link: '/ro/articles/ghid-testare-qa-llm-ai',
          tags: ['AI & LLM', 'QA Strategy'],
          date: '2026-09-27',
          displayDate: '27 Septembrie 2026',
          readTime: '8 min lectură',
          readMinutes: 8
        },
        {
          title: 'CNP-ul din Perspectiva unui Software QA: Tot Ce Trebuie Să Știi',
          excerpt: 'Cum testăm exhaustiv un câmp de CNP: de la structura S AA LL ZZ JJ NNN C și calculul cifrei de control, la clase de echivalență, valori limită și conformitate GDPR.',
          link: '/ro/articles/cnp-din-perspectiva-qa',
          tags: ['Test Design', 'QA Fundamentals'],
          date: '2026-09-12',
          displayDate: '12 Septembrie 2026',
          readTime: '7 min lectură',
          readMinutes: 7
        },
        {
          title: 'Ghid Complet: Cum să alegi cele mai robuste selectoare în Playwright',
          excerpt: 'Descoperă filosofia locatoarelor moderne în Playwright: de ce XPath-urile lungi sunt fragile, cum să folosești getByRole, getByTestId și cum să scrii teste care rezistă la refactorizări.',
          link: '/ro/articles/ghid-selectoare-playwright',
          tags: ['Playwright', 'Bune Practici'],
          date: '2026-09-12',
          displayDate: '12 Septembrie 2026',
          readTime: '6 min lectură',
          readMinutes: 6
        }
      ],
      articlesEn: [
        {
          title: 'New Year in Production: How Do You Test a Release You Can\'t Postpone?',
          excerpt: 'A 25-hour release window, leap seconds, the YYYY trap in the last week of 2026, Samoa\'s skipped day, a k6 spike test and a test report of date bugs that already shipped.',
          link: '/en/articles/new-year-in-production-qa-testing',
          tags: ['Test Design', 'Performance Testing', 'QA Fundamentals'],
          date: '2026-12-31',
          displayDate: 'December 31, 2026',
          readTime: '19 min read',
          readMinutes: 19
        },
        {
          title: 'One Property Turns On Virtual Threads. The Interview Starts After That.',
          excerpt: 'What changes after one Spring Boot property: pinning on Java 21 vs 25, a JDK 25 lab benchmark (37.8 s vs 5.1 s), ScopedValue traps, five QA checks and the interview questions I ask.',
          link: '/en/articles/java-virtual-threads-interview',
          tags: ['Tech Interview', 'Performance Testing', 'Career'],
          date: '2026-12-29',
          displayDate: 'December 29, 2026',
          readTime: '9 min read',
          readMinutes: 9
        },
        {
          title: 'Santa in Production: How Do You Test Delivering to 347 Million Homes in One Night?',
          excerpt: 'Requirements analysis, physics as the test oracle, Gherkin scenarios, boundary values, a k6 load test and a bug report for one night and 347 million homes, plus what to do when the tests fail but production works.',
          link: '/en/articles/santa-in-production-qa-testing',
          tags: ['Test Design', 'Performance Testing', 'QA Fundamentals'],
          date: '2026-12-25',
          displayDate: 'December 25, 2026',
          readTime: '16 min read',
          readMinutes: 16
        },
        {
          title: 'Career Radar #01: What\'s Rising and What\'s Cooling for QA, Java and AI Engineers',
          excerpt: 'Hiring hasn\'t stopped, it has narrowed: what\'s rising (AI Engineer, Playwright, AI testing, Java 25 / Spring Boot 4), what\'s cooling (execution-only QA, generalists, entry level) and what it means for QA, Java and AI engineers, with every source labeled.',
          link: '/en/articles/career-radar-01-qa-java-ai-market',
          tags: ['Career', 'QA Strategy', 'AI & LLM'],
          date: '2026-12-12',
          displayDate: 'December 12, 2026',
          readTime: '8 min read',
          readMinutes: 8
        },
        {
          title: '10 Real-World QA Interview Scenarios (And How a Senior Answers, Not a Textbook)',
          excerpt: 'From prod-only bugs and double-clicking Pay to lying HTTP 200 OKs, IDOR, SQL mismatches, and release decisions — textbook vs. senior diagnostic answers.',
          link: '/en/articles/10-real-world-qa-interview-scenarios',
          tags: ['Tech Interview', 'QA Fundamentals', 'QA Strategy'],
          date: '2026-12-07',
          displayDate: 'December 7, 2026',
          readTime: '12 min read',
          readMinutes: 12
        },
        {
          title: 'How to Pass the ISTQB CTFL v4.0 Exam on Your First Try: A 30-Day Study Plan',
          excerpt: 'A concrete day-by-day study plan for the ISTQB Foundation Level (CTFL v4.0) exam: where the 40 points come from, how to drill K3 calculations, how to use mock exams, and the target score before booking.',
          link: '/en/articles/istqb-ctfl-30-day-study-plan',
          tags: ['ISTQB', 'QA Fundamentals', 'Test Design'],
          date: '2026-12-04',
          displayDate: 'December 4, 2026',
          readTime: '10 min read',
          readMinutes: 10
        },
        {
          title: 'AI Didn\'t Shrink QA. It Made It Bigger.',
          excerpt: 'AI writes better code every year, but far more of it than we can verify. Discover why verification work has grown, why a test generated from the code can lock a bug in instead of catching it, and what this means for QA roles.',
          link: '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger',
          tags: ['QA Strategy', 'AI & LLM', 'Mutation Testing'],
          date: '2026-11-27',
          displayDate: 'November 27, 2026',
          readTime: '8 min read',
          readMinutes: 8
        },
        {
          title: 'Knowing How to Write the Test No Longer Matters. Seeing Why the Agent\'s Test Checks Nothing Does.',
          excerpt: 'When an AI agent can write a Playwright test in 30 seconds, the QA technical interview can\'t keep measuring syntax. Written from an interviewer\'s point of view, this article covers which questions have gone, which exercises replaced them, and how candidates and hiring teams can prepare.',
          link: '/en/articles/qa-automation-interview-ai-agents',
          tags: ['QA Automation', 'AI & LLM', 'Tech Interview'],
          date: '2026-11-21',
          displayDate: 'November 21, 2026',
          readTime: '7 min read',
          readMinutes: 7
        },
        {
          title: 'QA Automation in 2029: What Disappears, What Remains, and What Becomes More Valuable',
          excerpt: 'AI agents already write and heal tests, transforming what it means to be a QA Automation engineer. Discover what gets automated, what grows in value, and how technical interviews are changing, backed by recent data, a code example, and three actionable steps.',
          link: '/en/articles/qa-automation-in-2029',
          tags: ['QA Automation', 'AI & LLM', 'QA Strategy'],
          date: '2026-11-17',
          displayDate: 'November 17, 2026',
          readTime: '7 min read',
          readMinutes: 7
        },
        {
          title: 'The Complete Guide to QA Testing for LLMs and AI',
          excerpt: 'Master the shift from deterministic to probabilistic testing: core evaluation dimensions, 6-stage testing framework, key metrics (ROUGE, BLEU, semantic match), LLM-as-a-Judge, and Red Teaming.',
          link: '/en/articles/qa-testing-for-llms-and-ai',
          tags: ['AI & LLM', 'QA Strategy'],
          date: '2026-09-27',
          displayDate: 'September 27, 2026',
          readTime: '8 min read',
          readMinutes: 8
        },
        {
          title: 'Romanian National ID (CNP) from a QA Perspective: Everything You Need to Know',
          excerpt: 'Exhaustive testing strategies for national ID fields: S YY MM DD CC NNN K structure, checksum verification, equivalence partitioning, boundary value analysis, and GDPR compliance.',
          link: '/en/articles/romanian-cnp-qa-perspective',
          tags: ['Test Design', 'QA Fundamentals'],
          date: '2026-09-12',
          displayDate: 'September 12, 2026',
          readTime: '7 min read',
          readMinutes: 7
        },
        {
          title: 'Complete Guide: Writing Resilient Selectors in Playwright',
          excerpt: 'Discover the modern locator philosophy in Playwright: why long XPaths are fragile, how to leverage getByRole, getByTestId, and how to write tests that survive UI refactoring.',
          link: '/en/articles/playwright-selector-guide',
          tags: ['Playwright', 'Best Practices'],
          date: '2026-09-12',
          displayDate: 'September 12, 2026',
          readTime: '6 min read',
          readMinutes: 6
        }
      ],
      translations: {
        ro: {
          searchPlaceholder: 'Caută articole după titlu, tag sau cuvinte cheie...',
          sortLabel: 'Sortează',
          sortNewest: 'Cele mai noi (Implicit)',
          sortOldest: 'Cele mai vechi',
          sortReadTime: 'Timp de lectură',
          sortTitle: 'Titlu (A-Z)',
          allTags: 'Toate',
          showing: 'Afișare',
          of: 'din',
          articles: 'articole',
          resetFilters: 'Resetează filtrele',
          noArticles: 'Niciun articol nu corespunde căutării sau filtrelor selectate.'
        },
        en: {
          searchPlaceholder: 'Search articles by title, tags, or keywords...',
          sortLabel: 'Sort by',
          sortNewest: 'Newest first (Default)',
          sortOldest: 'Oldest first',
          sortReadTime: 'Reading time',
          sortTitle: 'Title (A-Z)',
          allTags: 'All',
          showing: 'Showing',
          of: 'of',
          articles: 'articles',
          resetFilters: 'Reset filters',
          noArticles: 'No articles match your search or selected filter.'
        }
      }
    }
  },
  computed: {
    isEn() {
      return this.lang === 'en'
    },
    t() {
      return this.translations[this.isEn ? 'en' : 'ro']
    },
    currentArticles() {
      return this.isEn ? this.articlesEn : this.articlesRo
    },
    availableTags() {
      const tagCounts = {}
      this.currentArticles.forEach(article => {
        article.tags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1
        })
      })
      return Object.entries(tagCounts).map(([name, count]) => ({ name, count }))
    },
    filteredArticles() {
      let list = [...this.currentArticles]

      // Filter by Search Query
      const query = this.searchQuery.trim().toLowerCase()
      if (query) {
        list = list.filter(article => {
          const matchTitle = article.title.toLowerCase().includes(query)
          const matchExcerpt = article.excerpt.toLowerCase().includes(query)
          const matchTags = article.tags.some(t => t.toLowerCase().includes(query))
          return matchTitle || matchExcerpt || matchTags
        })
      }

      // Filter by Selected Tag
      if (this.selectedTag !== 'all') {
        list = list.filter(article => article.tags.includes(this.selectedTag))
      }

      // Sort Articles
      list.sort((a, b) => {
        if (this.selectedSort === 'newest') {
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        }
        if (this.selectedSort === 'oldest') {
          return new Date(a.date).getTime() - new Date(b.date).getTime()
        }
        if (this.selectedSort === 'readTime') {
          return a.readMinutes - b.readMinutes
        }
        if (this.selectedSort === 'title') {
          return a.title.localeCompare(b.title)
        }
        return 0
      })

      return list
    }
  },
  methods: {
    resetFilters() {
      this.searchQuery = ''
      this.selectedTag = 'all'
      this.selectedSort = 'newest'
    }
  }
}
</script>

<style scoped>
.articles-hub {
  margin: 1.5rem 0 3rem 0;
}

.hub-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.75rem;
  background: var(--qa-surface-card);
  padding: 1.25rem;
  border-radius: 14px;
  border: 1px solid var(--qa-border-subtle);
}

.hub-top-row {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1 1 280px;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.hub-search-input {
  width: 100%;
  padding: 10px 36px 10px 38px;
  border-radius: 10px;
  border: 1px solid var(--qa-border-strong);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 0.94rem;
  font-family: inherit;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.hub-search-input:focus {
  outline: none;
  border-color: var(--qa-cobalt);
  box-shadow: 0 0 0 3px var(--qa-cobalt-soft);
}

.clear-search-btn {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  color: var(--vp-c-text-3);
  font-size: 0.85rem;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.clear-search-btn:hover {
  color: var(--vp-c-text-1);
}

.sort-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.sort-label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.select-wrapper {
  position: relative;
}

.sort-select {
  appearance: none;
  -webkit-appearance: none;
  padding: 8px 32px 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--qa-border-strong);
  background-color: var(--qa-surface-recessed);
  color: var(--vp-c-text-1);
  font-size: 0.88rem;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.sort-select:focus {
  outline: none;
  border-color: var(--qa-cobalt);
  box-shadow: 0 0 0 3px var(--qa-cobalt-soft);
}

.tag-filters {
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
  align-items: center;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--qa-border-subtle);
  background: var(--qa-surface-recessed);
  color: var(--vp-c-text-2);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
  user-select: none;
}

.tag-chip:hover {
  border-color: var(--qa-cobalt);
  color: var(--qa-cobalt);
}

.tag-chip.active {
  background: #0B6BB8;
  border-color: #0B6BB8;
  color: #ffffff;
}

.chip-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--qa-surface-card);
  font-family: var(--vp-font-family-mono);
  font-size: 0.7rem;
  color: inherit;
}

.tag-chip.active .chip-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.filter-status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.84rem;
  color: var(--vp-c-text-2);
  padding-top: 0.6rem;
  border-top: 1px dashed var(--qa-border-subtle);
}

.reset-filters-btn {
  background: none;
  border: 1px solid var(--qa-border-strong);
  color: var(--qa-cobalt);
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.reset-filters-btn:hover {
  background: var(--qa-cobalt-soft);
  border-color: var(--qa-cobalt);
}

.reset-filters-btn.large {
  padding: 8px 16px;
  font-size: 0.9rem;
  margin-top: 0.75rem;
}

.empty-articles {
  text-align: center;
  padding: 3.5rem 1rem;
  background: var(--qa-surface-card);
  border: 1px dashed var(--qa-border-strong);
  border-radius: 14px;
  margin: 2rem 0;
}

.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: var(--qa-cobalt-soft);
  color: var(--qa-cobalt);
  margin-bottom: 0.85rem;
}

.empty-text {
  color: var(--vp-c-text-2);
  font-size: 0.98rem;
}
</style>
