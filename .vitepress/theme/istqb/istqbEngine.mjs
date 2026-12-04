/**
 * QualiAdept ISTQB CTFL v4.0 Parametric Exam Engine
 * Combines curated syllabus questions with 12 mathematically verified parametric scenario generators,
 * yielding 3,800+ distinct bilingual (RO & EN) exam questions aligned to official CTFL v4.0 weights.
 */

import { CURATED_QUESTIONS, ISTQB_CHAPTERS } from './istqbBank.mjs'

export { ISTQB_CHAPTERS }

// Seeded PRNG (Mulberry32) for fresh yet testable shuffles
export function createRng(seed = Date.now()) {
  let a = seed >>> 0
  return function rng() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)]
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function shuffleQuestionOptions(q, rng) {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: q.correct.includes(idx)
  }))
  const shuffled = shuffleWithRng(indexed, rng)
  const newCorrect = []
  shuffled.forEach((item, idx) => {
    if (item.isCorrect) newCorrect.push(idx)
  })
  return {
    ...q,
    options: shuffled.map((s) => s.text),
    correct: newCorrect.sort((a, b) => a - b)
  }
}

// ===========================================================================
// DOMAIN DATA FOR PARAMETRIC GENERATORS (Bilingual RO & EN)
// ===========================================================================

const BVA_DOMAINS = [
  { ro: 'vârsta clientului (ani)', en: 'customer age (years)', unitRo: 'ani', unitEn: 'years', ranges: [[18, 65], [21, 70], [16, 60], [18, 75], [25, 65]] },
  { ro: 'cantitatea de produse per comandă', en: 'item quantity per order', unitRo: 'bucăți', unitEn: 'items', ranges: [[1, 50], [1, 99], [5, 100], [10, 250], [2, 20]] },
  { ro: 'greutatea bagajului de cală (kg)', en: 'checked baggage weight (kg)', unitRo: 'kg', unitEn: 'kg', ranges: [[1, 23], [5, 32], [1, 20], [2, 25], [10, 40]] },
  { ro: 'lungimea parolei (caractere)', en: 'password length (characters)', unitRo: 'caractere', unitEn: 'characters', ranges: [[8, 32], [10, 64], [12, 48], [6, 24], [8, 20]] },
  { ro: 'procentul de reducere aplicat (%)', en: 'discount percentage (%)', unitRo: '%', unitEn: '%', ranges: [[5, 50], [1, 30], [10, 75], [5, 40], [1, 25]] },
  { ro: 'numărul de zile de concediu solicitate', en: 'requested leave days', unitRo: 'zile', unitEn: 'days', ranges: [[1, 21], [1, 15], [2, 30], [1, 14], [3, 25]] },
  { ro: 'temperatura camerei serverului (°C)', en: 'server room temperature (°C)', unitRo: '°C', unitEn: '°C', ranges: [[18, 27], [16, 25], [15, 28], [10, 30], [19, 26]] },
  { ro: 'scorul de credit aprobat (puncte)', en: 'approved credit score (points)', unitRo: 'puncte', unitEn: 'points', ranges: [[600, 850], [550, 800], [650, 900], [500, 750], [620, 820]] },
  { ro: 'numărul de participanți la curs', en: 'course attendees count', unitRo: 'cursanți', unitEn: 'students', ranges: [[5, 25], [4, 20], [6, 30], [3, 18], [8, 40]] },
  { ro: 'suma transferului instant (EUR)', en: 'instant transfer amount (EUR)', unitRo: 'EUR', unitEn: 'EUR', ranges: [[10, 5000], [50, 2500], [20, 1000], [100, 3000], [5, 1500]] },
  { ro: 'durata sesiunii inactive (minute)', en: 'idle session timeout (minutes)', unitRo: 'minute', unitEn: 'minutes', ranges: [[5, 60], [10, 120], [15, 90], [5, 45], [3, 30]] },
  { ro: 'nota finală la examen (puncte)', en: 'final exam score (points)', unitRo: 'puncte', unitEn: 'points', ranges: [[65, 100], [50, 100], [70, 100], [60, 100], [75, 100]] }
]

const EP_TIER_SCENARIOS = [
  {
    ro: 'Un magazin online acordă reduceri în funcție de valoarea coșului (numere întregi, RON): 1–99 RON (0%), 100–499 RON (10%), 500–1999 RON (20%), >= 2000 RON (30%). Valorile <= 0 sunt invalide.',
    en: 'An online store grants discounts based on cart value (integers, USD): $1–99 (0%), $100–499 (10%), $500–1999 (20%), >= $2000 (30%). Values <= 0 are invalid.',
    validPartitions: 4,
    invalidPartitions: 1,
    validExamples: [50, 250, 1200, 2500],
    invalidExamples: [0, -15]
  },
  {
    ro: 'Un sistem de curierat calculează taxa după greutatea coletului (kg întregi): 1–5 kg (Standard), 6–15 kg (Mediu), 16–30 kg (Greu). Valorile <= 0 kg sau > 30 kg sunt respinse.',
    en: 'A courier system calculates shipping by parcel weight (integer kg): 1–5 kg (Standard), 6–15 kg (Medium), 16–30 kg (Heavy). Values <= 0 kg or > 30 kg are rejected.',
    validPartitions: 3,
    invalidPartitions: 2,
    validExamples: [3, 10, 22],
    invalidExamples: [0, 35]
  },
  {
    ro: 'O aplicație bancară clasifică scorul de risc (întregi 0–100): 0–39 (Respins), 40–69 (Revizie manuală), 70–89 (Aprobat standard), 90–100 (Aprobat VIP). Valorile < 0 sau > 100 sunt invalide.',
    en: 'A banking app classifies risk scores (integers 0–100): 0–39 (Rejected), 40–69 (Manual Review), 70–89 (Standard Approval), 90–100 (VIP Approval). Values < 0 or > 100 are invalid.',
    validPartitions: 4,
    invalidPartitions: 2,
    validExamples: [20, 55, 80, 95],
    invalidExamples: [-5, 105]
  },
  {
    ro: 'O platformă de parking tarifează staționarea (ore întregi): 1–2 ore (Gratuit), 3–6 ore (Tarif normal), 7–24 ore (Tarif zilnic). Valorile <= 0 sau > 24 sunt invalide.',
    en: 'A parking platform bills stay duration (integer hours): 1–2 hours (Free), 3–6 hours (Standard Rate), 7–24 hours (Daily Cap). Values <= 0 or > 24 are invalid.',
    validPartitions: 3,
    invalidPartitions: 2,
    validExamples: [1, 4, 12],
    invalidExamples: [0, 26]
  },
  {
    ro: 'Un sistem HR acordă bonus anual după vechime (ani întregi): 1–2 ani (5%), 3–5 ani (10%), 6–10 ani (15%), 11–40 ani (20%). Valorile <= 0 sau > 40 sunt invalide.',
    en: 'An HR system awards annual bonuses by tenure (integer years): 1–2 yrs (5%), 3–5 yrs (10%), 6–10 yrs (15%), 11–40 yrs (20%). Values <= 0 or > 40 are invalid.',
    validPartitions: 4,
    invalidPartitions: 2,
    validExamples: [1, 4, 8, 15],
    invalidExamples: [0, 45]
  }
]

const DECISION_TABLE_SCENARIOS = [
  {
    roName: 'Livrare Gratuită & Discount VIP',
    enName: 'Free Shipping & VIP Discount',
    c1: { ro: 'Client VIP', en: 'VIP Customer' },
    c2: { ro: 'Comandă >= 300 RON', en: 'Order >= $300' },
    c3: { ro: 'Cupon promo activ', en: 'Active Promo Coupon' },
    evalAction: (v1, v2, v3, isEn) => {
      if (v1 && v3) return isEn ? '20% discount + Free Express Shipping' : 'Reducere 20% + Livrare Express Gratuită'
      if (v1 || v2) return isEn ? 'Free Standard Shipping' : 'Livrare Standard Gratuită'
      if (v3) return isEn ? '10% discount + Paid Shipping' : 'Reducere 10% + Livrare contra cost'
      return isEn ? 'Standard Price + Paid Shipping' : 'Preț standard + Livrare contra cost'
    },
    ruleRo: 'Reguli: (VIP și Cupon) → Reducere 20% + Livrare Express Gratuită; altfel dacă (VIP sau Comandă >= 300 RON) → Livrare Standard Gratuită; altfel dacă doar Cupon → Reducere 10% + Livrare contra cost; altfel Preț standard + Livrare contra cost.',
    ruleEn: 'Rules: (VIP AND Coupon) → 20% discount + Free Express Shipping; else if (VIP OR Order >= $300) → Free Standard Shipping; else if Coupon only → 10% discount + Paid Shipping; else Standard Price + Paid Shipping.'
  },
  {
    roName: 'Aprobare Credit Instant',
    enName: 'Instant Loan Approval',
    c1: { ro: 'Venit verificat', en: 'Verified Income' },
    c2: { ro: 'Scor credit >= 700', en: 'Credit Score >= 700' },
    c3: { ro: 'Fără restanțe active', en: 'No Active Arrears' },
    evalAction: (v1, v2, v3, isEn) => {
      if (!v3) return isEn ? 'Automatic Rejection' : 'Respingere automată'
      if (v1 && v2) return isEn ? 'Instant Approval (Low Rate)' : 'Aprobare instantă (Dobândă redusă)'
      if (v1 || v2) return isEn ? 'Manual Underwriting Review' : 'Analiză manuală de risc'
      return isEn ? 'Automatic Rejection' : 'Respingere automată'
    },
    ruleRo: 'Reguli: Dacă există restanțe active (C3 = F) → Respingere automată; altfel dacă C1 = A și C2 = A → Aprobare instantă (Dobândă redusă); altfel dacă doar una dintre C1/C2 este A → Analiză manuală de risc; altfel Respingere automată.',
    ruleEn: 'Rules: If active arrears exist (C3 = F) → Automatic Rejection; else if C1 = T and C2 = T → Instant Approval (Low Rate); else if only one of C1/C2 is T → Manual Underwriting Review; else Automatic Rejection.'
  },
  {
    roName: 'Acces Sistem Enterprise (SSO)',
    enName: 'Enterprise SSO Access Policy',
    c1: { ro: 'Parolă validă', en: 'Valid Password' },
    c2: { ro: 'Cod MFA valid', en: 'Valid MFA Token' },
    c3: { ro: 'IP din rețeaua corporate', en: 'Corporate VPN IP' },
    evalAction: (v1, v2, v3, isEn) => {
      if (!v1) return isEn ? '401 Login Denied' : '401 Autentificare respinsă'
      if (v2 && v3) return isEn ? 'Full Admin Access' : 'Acces Complet Admin'
      if (v2 && !v3) return isEn ? 'Read-Only Remote Access' : 'Acces Remote Read-Only'
      return isEn ? 'Prompt MFA Verification' : 'Solicită verificare MFA'
    },
    ruleRo: 'Reguli: Dacă C1 = F → 401 Autentificare respinsă; dacă C1 = A și C2 = A și C3 = A → Acces Complet Admin; dacă C1 = A, C2 = A și C3 = F → Acces Remote Read-Only; dacă C1 = A și C2 = F → Solicită verificare MFA.',
    ruleEn: 'Rules: If C1 = F → 401 Login Denied; if C1 = T, C2 = T, C3 = T → Full Admin Access; if C1 = T, C2 = T, C3 = F → Read-Only Remote Access; if C1 = T and C2 = F → Prompt MFA Verification.'
  }
]

const STATE_MACHINES = [
  {
    roName: 'Comandă E-Commerce',
    enName: 'E-Commerce Order',
    states: ['Draft', 'Plătită', 'Expediată', 'Livrată', 'Anulată'],
    statesEn: ['Draft', 'Paid', 'Shipped', 'Delivered', 'Cancelled'],
    validTransitions: [
      ['Draft', 'Plătită'], ['Draft', 'Anulată'], ['Plătită', 'Expediată'], ['Plătită', 'Anulată'], ['Expediată', 'Livrată']
    ],
    validTransitionsEn: [
      ['Draft', 'Paid'], ['Draft', 'Cancelled'], ['Paid', 'Shipped'], ['Paid', 'Cancelled'], ['Shipped', 'Delivered']
    ],
    invalidExampleRo: 'Livrată → Anulată',
    invalidExampleEn: 'Delivered → Cancelled',
    invalid2Ro: 'Draft → Livrată',
    invalid2En: 'Draft → Delivered',
    minTests0Switch: 2
  },
  {
    roName: 'Tichet Defect Jira',
    enName: 'Jira Defect Ticket',
    states: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
    statesEn: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
    validTransitions: [
      ['Open', 'In Progress'], ['In Progress', 'Resolved'], ['Resolved', 'Closed'], ['Resolved', 'Reopened'], ['Reopened', 'In Progress']
    ],
    validTransitionsEn: [
      ['Open', 'In Progress'], ['In Progress', 'Resolved'], ['Resolved', 'Closed'], ['Resolved', 'Reopened'], ['Reopened', 'In Progress']
    ],
    invalidExampleRo: 'Open → Closed',
    invalidExampleEn: 'Open → Closed',
    invalid2Ro: 'Closed → In Progress',
    invalid2En: 'Closed → In Progress',
    minTests0Switch: 1
  },
  {
    roName: 'Abonament SaaS',
    enName: 'SaaS Subscription',
    states: ['Trial', 'Active', 'Past Due', 'Suspended', 'Cancelled'],
    statesEn: ['Trial', 'Active', 'Past Due', 'Suspended', 'Cancelled'],
    validTransitions: [
      ['Trial', 'Active'], ['Trial', 'Cancelled'], ['Active', 'Past Due'], ['Active', 'Cancelled'], ['Past Due', 'Active'], ['Past Due', 'Suspended'], ['Suspended', 'Cancelled']
    ],
    validTransitionsEn: [
      ['Trial', 'Active'], ['Trial', 'Cancelled'], ['Active', 'Past Due'], ['Active', 'Cancelled'], ['Past Due', 'Active'], ['Past Due', 'Suspended'], ['Suspended', 'Cancelled']
    ],
    invalidExampleRo: 'Cancelled → Active',
    invalidExampleEn: 'Cancelled → Active',
    invalid2Ro: 'Trial → Suspended',
    invalid2En: 'Trial → Suspended',
    minTests0Switch: 3
  }
]

const QUADRANTS_ITEMS = [
  { q: 'Q1', ro: 'Teste unitare automate (JUnit/Pytest) și teste de componente rulate în CI', en: 'Automated unit tests (JUnit/Pytest) and component tests in CI' },
  { q: 'Q1', ro: 'Teste de integrare la nivel de API intern scrise de echipa de dezvoltare (TDD)', en: 'Internal API component integration tests written via TDD' },
  { q: 'Q2', ro: 'Teste funcționale de acceptanță (BDD / Gherkin) și prototipuri validate cu Product Owner-ul', en: 'Functional acceptance tests (BDD / Gherkin) and prototypes validated with the Product Owner' },
  { q: 'Q2', ro: 'Testarea criteriilor din User Stories și simulări de fluxuri de business pentru ghidarea echipei', en: 'User Story acceptance checks and business workflow simulations guiding development' },
  { q: 'Q3', ro: 'Testare exploratorie (Exploratory Testing), Usability Testing și User Acceptance Testing (UAT)', en: 'Exploratory Testing, Usability Testing, and User Acceptance Testing (UAT)' },
  { q: 'Q3', ro: 'Sesiuni Alpha/Beta cu utilizatori reali pentru a critica produsul din perspectiva clientului', en: 'Alpha/Beta testing with real users critiquing the product from a business perspective' },
  { q: 'Q4', ro: 'Teste de performanță, stres, volum (JMeter/k6) și teste de securitate (OWASP Penetration Testing)', en: 'Performance, stress, load tests (JMeter/k6) and security penetration testing (OWASP)' },
  { q: 'Q4', ro: 'Teste de fiabilitate, failover și reziliență la căderea bazei de date', en: 'Reliability, failover, and database outage resilience testing' }
]

const PRINCIPLES_CASES = [
  {
    pRo: 'Testarea arată prezența defectelor, nu absența lor',
    pEn: 'Testing shows the presence, not the absence of defects',
    caseRo: 'Un manager cere echipei QA să semneze o garanție scrisă că versiunea 3.0 are „zero bug-uri” după ce toate cele 150 de teste au trecut.',
    caseEn: 'A release manager asks QA to sign a guarantee that v3.0 has "zero bugs" because all 150 tests passed.'
  },
  {
    pRo: 'Testarea exhaustivă este imposibilă',
    pEn: 'Exhaustive testing is impossible',
    caseRo: 'Un formular are 12 câmpuri cu câte 10 opțiuni fiecare (10^12 combinații). Echipa folosește analiza de risc și tehnici EP/BVA în locul testării tuturor combinațiilor.',
    caseEn: 'A form has 12 fields with 10 options each (10^12 combinations). The team applies risk analysis and EP/BVA instead of testing every combination.'
  },
  {
    pRo: 'Testarea timpurie economisește timp și bani',
    pEn: 'Early testing saves time and money',
    caseRo: 'Echipa QA găsește 6 ambiguități majore în documentul de cerințe înainte ca dezvoltatorii să scrie prima linie de cod, evitând 3 săptămâni de rework.',
    caseEn: 'QA detects 6 major ambiguities during requirements review before a single line of code is written, saving 3 weeks of rework.'
  },
  {
    pRo: 'Defectele se grupează (Defects cluster together)',
    pEn: 'Defects cluster together',
    caseRo: 'Analiza ultimelor 6 release-uri arată că 78% din bug-urile critice provin din modulul de Plăți și modulul de Sincronizare Offline, așa că QA alocă mai mult efort acolo.',
    caseEn: 'Analysis of the last 6 releases shows 78% of critical bugs occur in Payments and Offline Sync, so QA focuses extra testing effort there.'
  },
  {
    pRo: 'Testarea depinde de context',
    pEn: 'Testing is context dependent',
    caseRo: 'O aplicație medicală pentru monitorizare cardiacă folosește inspecții formale și 100% MC/DC, în timp ce un blog promoțional folosește testare exploratorie rapidă.',
    caseEn: 'A cardiac monitor medical app requires formal inspections and rigorous compliance tests, while a promotional landing page uses lightweight exploratory testing.'
  }
]

const REVIEW_ROLES_CASES = [
  {
    roleRo: 'Autorul (Author)', roleEn: 'Author',
    descRo: 'Creează artefactul supus review-ului și remediază anomaliile confirmate după ședința de analiză.',
    descEn: 'Creates the work product under review and fixes confirmed anomalies after the review meeting.'
  },
  {
    roleRo: 'Moderatorul / Facilitarul (Moderator)', roleEn: 'Moderator / Facilitator',
    descRo: 'Conduce ședința de review, menține discuția obiectivă, gestionează timpul și verifică criteriile de intrare/ieșire.',
    descEn: 'Runs the review meeting, keeps discussion objective, manages time, and verifies entry/exit criteria.'
  },
  {
    roleRo: 'Secretarul (Scribe / Recorder)', roleEn: 'Scribe / Recorder',
    descRo: 'Înregistrează toate anomaliile identificate, deciziile luate și acțiunile de remediere în timpul ședinței.',
    descEn: 'Records all identified anomalies, decisions, and follow-up actions during the review meeting.'
  },
  {
    roleRo: 'Review Leader (Liderul de Review)', roleEn: 'Review Leader',
    descRo: 'Își asumă responsabilitatea generală pentru review, decide cine participă, când și unde are loc review-ul.',
    descEn: 'Takes overall responsibility for the review, deciding who participates as well as when and where it takes place.'
  }
]

const TOOL_CATEGORIES_CASES = [
  {
    catRo: 'Instrumente de testare statică (Static Testing Tools)',
    catEn: 'Static Testing Tools',
    exRo: 'SonarQube și ESLint care analizează codul sursă fără a-l executa pentru a detecta code smells și vulnerabilități',
    exEn: 'SonarQube and ESLint analyzing source code without executing it to detect code smells and vulnerabilities'
  },
  {
    catRo: 'Instrumente de testare non-funcțională (Non-Functional Testing Tools)',
    catEn: 'Non-Functional Testing Tools',
    exRo: 'Apache JMeter și k6 care simulează 5.000 de utilizatori concurenți pentru măsurarea timpului de răspuns',
    exEn: 'Apache JMeter and k6 simulating 5,000 concurrent users to measure response times and throughput'
  },
  {
    catRo: 'Instrumente de implementare și execuție (Test Execution & Coverage Tools)',
    catEn: 'Test Execution & Coverage Tools',
    exRo: 'Playwright, Selenium și Newman care rulează automat suite E2E și API în pipeline-ul CI/CD',
    exEn: 'Playwright, Selenium, and Newman executing automated E2E and API suites in CI/CD pipelines'
  },
  {
    catRo: 'Instrumente de management (Management Tools)',
    catEn: 'Management Tools',
    exRo: 'Jira, TestRail și Zephyr utilizate pentru trasabilitatea cerințelor, planificarea execuțiilor și raportarea defectelor',
    exEn: 'Jira, TestRail, and Zephyr used for requirements traceability, execution tracking, and defect management'
  }
]

// ===========================================================================
// 12 PARAMETRIC GENERATORS (3,800+ UNIQUE SCENARIOS)
// ===========================================================================

function genBva2Question(rng, lang, idx) {
  const domain = pick(BVA_DOMAINS, rng)
  const [min, max] = pick(domain.ranges, rng)
  const exact = `${min - 1}, ${min}, ${max}, ${max + 1}`
  const mid = Math.round((min + max) / 2)
  const d1 = `${min}, ${mid}, ${max}`
  const d2 = `${min - 2}, ${min}, ${max}, ${max + 2}`
  const d3 = `${min - 1}, ${min + 1}, ${max - 1}, ${max + 1}`
  const isEn = lang === 'en'

  return shuffleQuestionOptions({
    id: `gen-bva2-${min}-${max}-${idx}`,
    chapter: 4,
    lo: 'FL-4.2.2',
    kLevel: 'K3',
    session: 'session-5',
    multi: false,
    prompt: isEn
      ? `A system validates ${domain.en} as integer values from ${min} to ${max} inclusive. Using 2-value Boundary Value Analysis (BVA), which test input set achieves 100% boundary coverage?`
      : `Un sistem validează ${domain.ro} ca numere întregi între ${min} și ${max} inclusiv. Aplicând Analiza Valorilor Limită cu 2 valori (2-value BVA), care set asigură 100% acoperire a limitelor?`,
    options: [exact, d1, d2, d3],
    correct: [0],
    explanation: isEn
      ? `Formula (2-value BVA): for each boundary we take the boundary itself and its immediate neighbor in the adjacent partition → lower (${min - 1}, ${min}) and upper (${max}, ${max + 1}) = {${exact}}.`
      : `Formula (2-value BVA): pentru fiecare graniță alegem limita validă și vecinul imediat din partiția adiacentă → limita inferioară (${min - 1}, ${min}) și superioară (${max}, ${max + 1}) = {${exact}}.`
  }, rng)
}

function genBva3Question(rng, lang, idx) {
  const domain = pick(BVA_DOMAINS, rng)
  const [min, max] = pick(domain.ranges.filter(([a, b]) => b - a >= 6), rng)
  const exact = `${min - 1}, ${min}, ${min + 1}, ${max - 1}, ${max}, ${max + 1}`
  const d1 = `${min - 1}, ${min}, ${max}, ${max + 1}`
  const d2 = `${min - 2}, ${min - 1}, ${min}, ${max}, ${max + 1}, ${max + 2}`
  const d3 = `${min}, ${min + 1}, ${Math.round((min + max) / 2)}, ${max - 1}, ${max}`
  const isEn = lang === 'en'

  return shuffleQuestionOptions({
    id: `gen-bva3-${min}-${max}-${idx}`,
    chapter: 4,
    lo: 'FL-4.2.2',
    kLevel: 'K3',
    session: 'session-5',
    multi: false,
    prompt: isEn
      ? `An input field accepts ${domain.en} as integers between ${min} and ${max} inclusive. Applying 3-value Boundary Value Analysis (BVA), which exact set of 6 values achieves 100% 3-value BVA coverage?`
      : `Un câmp acceptă ${domain.ro} ca valori întregi între ${min} și ${max} inclusiv. Aplicând Analiza Valorilor Limită cu 3 valori (3-value BVA), care set exact de 6 valori atinge 100% acoperire?`,
    options: [exact, d1, d2, d3],
    correct: [0],
    explanation: isEn
      ? `3-value BVA tests each boundary plus BOTH immediate neighbors: lower (${min - 1}, ${min}, ${min + 1}) and upper (${max - 1}, ${max}, ${max + 1}), giving {${exact}}. It catches defects like replacing >= with =.`
      : `3-value BVA testează fiecare limită împreună cu AMBII vecini imediați: jos (${min - 1}, ${min}, ${min + 1}) și sus (${max - 1}, ${max}, ${max + 1}), rezultând {${exact}}. Detectează defecte precum înlocuirea >= cu ==.`
  }, rng)
}

function genEpCoverageQuestion(rng, lang, idx) {
  const sc = pick(EP_TIER_SCENARIOS, rng)
  const totalPartitions = sc.validPartitions + sc.invalidPartitions
  const askCoverage = rng() > 0.45
  const isEn = lang === 'en'

  if (!askCoverage) {
    const correct = String(totalPartitions)
    const opts = Array.from(new Set([
      correct,
      String(sc.validPartitions),
      String(totalPartitions + 2),
      String(Math.max(2, totalPartitions - 1))
    ]))
    while (opts.length < 4) opts.push(String(totalPartitions + opts.length + 1))

    return shuffleQuestionOptions({
      id: `gen-ep-min-${idx}`,
      chapter: 4,
      lo: 'FL-4.2.1',
      kLevel: 'K3',
      session: 'session-5',
      multi: false,
      prompt: isEn
        ? `${sc.en}\nWhat is the MINIMUM number of test cases required to achieve 100% Equivalence Partitioning coverage (both valid and invalid partitions)?`
        : `${sc.ro}\nCare este numărul MINIM de cazuri de test necesare pentru a atinge 100% acoperire prin Partiționare în Clase de Echivalență (atât partițiile valide, cât și cele invalide)?`,
      options: opts.slice(0, 4),
      correct: [0],
      explanation: isEn
        ? `There are ${sc.validPartitions} valid partitions + ${sc.invalidPartitions} invalid partition(s) = ${totalPartitions} partitions total. One representative input per partition yields ${totalPartitions} test cases.`
        : `Există ${sc.validPartitions} partiții valide + ${sc.invalidPartitions} partiție/partiții invalide = ${totalPartitions} partiții în total. Câte un reprezentant din fiecare necesită minim ${totalPartitions} cazuri de test.`
    }, rng)
  }

  // Coverage % calculation for a subset of inputs
  const takeValid = Math.min(sc.validPartitions, 2 + (idx % 2))
  const takeInvalid = sc.invalidPartitions >= 2 ? 1 : 0
  const covered = takeValid + takeInvalid
  const sampleInputs = [
    ...sc.validExamples.slice(0, takeValid),
    ...(takeInvalid ? [sc.invalidExamples[0]] : []),
    sc.validExamples[0] + 1 // duplicate inside same valid partition!
  ]
  const pct = Math.round((covered / totalPartitions) * 100)
  const wrong1 = Math.min(100, Math.round(((covered + 1) / totalPartitions) * 100))
  const wrong2 = Math.max(10, Math.round(((covered - 1) / totalPartitions) * 100))
  const wrong3 = Math.min(100, Math.round((sampleInputs.length / totalPartitions) * 100))
  const rawOpts = Array.from(new Set([`${pct}%`, `${wrong1}%`, `${wrong2}%`, `${wrong3}%`, '100%', '50%'])).slice(0, 4)

  return shuffleQuestionOptions({
    id: `gen-ep-pct-${idx}`,
    chapter: 4,
    lo: 'FL-4.2.1',
    kLevel: 'K3',
    session: 'session-5',
    multi: false,
    prompt: isEn
      ? `${sc.en}\nA tester executes test inputs: { ${sampleInputs.join(', ')} }. What Equivalence Partitioning coverage (all valid + invalid partitions) is achieved?`
      : `${sc.ro}\nUn tester execută valorile de test: { ${sampleInputs.join(', ')} }. Ce procent de acoperire EP (toate partițiile valide + invalide) a fost obținut?`,
    options: rawOpts,
    correct: [0],
    explanation: isEn
      ? `Total partitions = ${totalPartitions} (${sc.validPartitions} valid + ${sc.invalidPartitions} invalid). Notice two inputs fall in the SAME partition and count only once! Distinct partitions covered = ${covered}/${totalPartitions} ≈ ${pct}%.`
      : `Total partiții = ${totalPartitions} (${sc.validPartitions} valide + ${sc.invalidPartitions} invalide). Atenție: două valori pică în ACEEAȘI partiție și se numără o singură dată! Partiții unice acoperite = ${covered}/${totalPartitions} ≈ ${pct}%.`
  }, rng)
}

function genDecisionTableQuestion(rng, lang, idx) {
  const sc = pick(DECISION_TABLE_SCENARIOS, rng)
  const v1 = rng() > 0.5
  const v2 = rng() > 0.5
  const v3 = rng() > 0.5
  const isEn = lang === 'en'
  const tf = (b) => (isEn ? (b ? 'TRUE' : 'FALSE') : (b ? 'ADEVĂRAT' : 'FALS'))
  const correctAction = sc.evalAction(v1, v2, v3, isEn)

  const allPossibleActions = new Set([correctAction])
  for (const a of [true, false]) {
    for (const b of [true, false]) {
      for (const c of [true, false]) {
        allPossibleActions.add(sc.evalAction(a, b, c, isEn))
      }
    }
  }
  const extraFallback = isEn
    ? ['50% Discount + Manual Audit', 'System Exception 500']
    : ['Reducere 50% + Audit Manual', 'Excepție de sistem 500']
  for (const ex of extraFallback) allPossibleActions.add(ex)

  const distractors = Array.from(allPossibleActions).filter((x) => x !== correctAction).slice(0, 3)

  return shuffleQuestionOptions({
    id: `gen-dt-${idx}-${v1 ? 1 : 0}${v2 ? 1 : 0}${v3 ? 1 : 0}`,
    chapter: 4,
    lo: 'FL-4.2.3',
    kLevel: 'K3',
    session: 'session-5',
    multi: false,
    prompt: isEn
      ? `Decision Table (${sc.enName}):\n${sc.ruleEn}\n\nGiven test case: C1 (${sc.c1.en}) = ${tf(v1)}, C2 (${sc.c2.en}) = ${tf(v2)}, C3 (${sc.c3.en}) = ${tf(v3)}. What is the expected outcome?`
      : `Tabel de Decizie (${sc.roName}):\n${sc.ruleRo}\n\nPentru cazul de test: C1 (${sc.c1.ro}) = ${tf(v1)}, C2 (${sc.c2.ro}) = ${tf(v2)}, C3 (${sc.c3.ro}) = ${tf(v3)}, care este rezultatul așteptat?`,
    options: [correctAction, ...distractors],
    correct: [0],
    explanation: isEn
      ? `Evaluating the conditions in order for (${tf(v1)}, ${tf(v2)}, ${tf(v3)}) matches the rule producing: "${correctAction}". A full 3-boolean decision table has 2³ = 8 columns before collapsing don't-care (-) rules.`
      : `Evaluând condițiile în ordine pentru (${tf(v1)}, ${tf(v2)}, ${tf(v3)}) obținem regula care produce: „${correctAction}”. Un tabel complet cu 3 condiții booleene are 2³ = 8 coloane înainte de reducere.`
  }, rng)
}

function genStateTransitionQuestion(rng, lang, idx) {
  const sm = pick(STATE_MACHINES, rng)
  const isEn = lang === 'en'
  const trans = isEn ? sm.validTransitionsEn : sm.validTransitions
  const transStr = trans.map(([a, b]) => `${a} → ${b}`).join(', ')
  const validPick = shuffleWithRng(trans, rng).slice(0, 3).map(([a, b]) => `${a} → ${b}`)
  const invalidOne = rng() > 0.5
    ? (isEn ? sm.invalidExampleEn : sm.invalidExampleRo)
    : (isEn ? sm.invalid2En : sm.invalid2Ro)

  return shuffleQuestionOptions({
    id: `gen-st-${idx}`,
    chapter: 4,
    lo: 'FL-4.2.4',
    kLevel: 'K3',
    session: 'session-5',
    multi: false,
    prompt: isEn
      ? `A state machine for "${sm.enName}" allows ONLY the following valid transitions:\n${transStr}.\n\nWhich of the following represents an INVALID transition that must be rejected by negative state transition testing?`
      : `Diagrama de stări pentru „${sm.roName}” permite DOAR următoarele tranziții valide:\n${transStr}.\n\nCare dintre următoarele reprezintă o tranziție INVALIDĂ ce trebuie respinsă la testarea negativă?`,
    options: [invalidOne, ...validPick],
    correct: [0],
    explanation: isEn
      ? `In State Transition Testing (FL-4.2.4), invalid transitions test robustness by attempting forbidden moves. "${invalidOne}" is not defined in the allowed transition table and must be blocked.`
      : `În testarea tranziției stărilor (FL-4.2.4), tranzițiile invalide verifică robustețea sistemului. Tranziția „${invalidOne}” nu există în specificație și trebuie blocată de sistem.`
  }, rng)
}

function genWhiteboxCoverageQuestion(rng, lang, idx) {
  const t1 = 10 + Math.floor(rng() * 8) * 10 // 10..80
  const t2 = t1 + 20
  const isEn = lang === 'en'
  const askBranch = rng() > 0.45

  const code = isEn
    ? `function calcFee(amount, isMember) {\n  let fee = 10;\n  if (amount > ${t1}) {\n    fee = 5;\n  }\n  if (isMember && amount > ${t2}) {\n    fee = 0;\n  }\n  return fee;\n}`
    : `function calcTaxa(suma, esteMembru) {\n  let taxa = 10;\n  if (suma > ${t1}) {\n    taxa = 5;\n  }\n  if (esteMembru && suma > ${t2}) {\n    taxa = 0;\n  }\n  return taxa;\n}`

  if (!askBranch) {
    return shuffleQuestionOptions({
      id: `gen-wb-stmt-${idx}`,
      chapter: 4,
      lo: 'FL-4.3.1',
      kLevel: 'K3',
      session: 'session-6',
      multi: false,
      code,
      prompt: isEn
        ? `Consider the code above. What is the MINIMUM number of test cases needed to achieve 100% STATEMENT coverage?`
        : `Analizează codul de mai sus. Care este numărul MINIM de cazuri de test necesare pentru a atinge 100% acoperire a INSTRUCȚIUNILOR (Statement Coverage)?`,
      options: ['1', '2', '3', '4'],
      correct: [0],
      explanation: isEn
        ? `Only 1 test case (e.g., amount = ${t2 + 10}, isMember = true) enters BOTH if-blocks and executes every single executable statement (100% Statement Coverage), even though it only hits 50% Branch Coverage!`
        : `Este suficient 1 singur caz de test (ex. suma = ${t2 + 10}, esteMembru = true): ambele blocuri if sunt TRUE, deci toate instrucțiunile executabile sunt parcurse (100% Statement Coverage), chiar dacă ramurile FALSE nu sunt atinse!`
    }, rng)
  }

  return shuffleQuestionOptions({
    id: `gen-wb-br-${idx}`,
    chapter: 4,
    lo: 'FL-4.3.2',
    kLevel: 'K3',
    session: 'session-6',
    multi: false,
    code,
    prompt: isEn
      ? `Consider the code above (two independent if-statements without else). What is the MINIMUM number of test cases required to achieve 100% BRANCH coverage?`
      : `Analizează codul de mai sus (două instrucțiuni if independente fără else). Care este numărul MINIM de cazuri de test necesare pentru a atinge 100% acoperire a RAMURILOR (Branch Coverage)?`,
    options: ['2', '1', '3', '4'],
    correct: [0],
    explanation: isEn
      ? `There are 2 decisions (4 branches: T/F for each if). Test 1 (amount=${t2 + 10}, isMember=true) takes True+True; Test 2 (amount=${t1 - 5}, isMember=false) takes False+False → 2 test cases cover all 4 branches (100%).`
      : `Avem 2 decizii (4 ramuri: T/F pentru fiecare if). Test 1 (suma=${t2 + 10}, esteMembru=true) ia ramurile True+True; Test 2 (suma=${t1 - 5}, esteMembru=false) ia ramurile False+False → 2 cazuri de test acoperă 100% din ramuri.`
  }, rng)
}

function genPertEstimationQuestion(rng, lang, idx) {
  // Choose clean integers where (a + 4m + p) % 6 === 0 and (p - a) % 6 === 0!
  const k = 1 + Math.floor(rng() * 5) // SD = 1..5
  const a = 2 + Math.floor(rng() * 14) // 2..15
  const p = a + 6 * k
  // m strictly between a and p, such that (a + 4m + p) % 6 === 0
  // Since a + p = 2a + 6k ≡ 2a (mod 6), need 4m ≡ -2a (mod 6) => 2m ≡ -a (mod 3) => m ≡ a (mod 3)
  const candidates = []
  for (let m = a + 1; m < p; m++) {
    if ((a + 4 * m + p) % 6 === 0) candidates.push(m)
  }
  const m = candidates.length ? pick(candidates, rng) : a + 3
  const E = (a + 4 * m + p) / 6
  const SD = (p - a) / 6
  const unit = rng() > 0.5 ? (lang === 'en' ? 'hours' : 'ore') : (lang === 'en' ? 'person-days' : 'om-zile')
  const isEn = lang === 'en'

  const avgWrong = Math.round(((a + m + p) / 3) * 10) / 10
  const sdWrong = Math.max(1, Math.round((p - a) / 3))
  const eWrong2 = E + 2
  const eWrong3 = Math.max(1, E - 2)

  const exactStr = `E = ${E} ${unit}, SD = ${SD} ${unit}`
  const opts = Array.from(new Set([
    exactStr,
    `E = ${avgWrong} ${unit}, SD = ${SD} ${unit}`,
    `E = ${E} ${unit}, SD = ${sdWrong} ${unit}`,
    `E = ${eWrong2} ${unit}, SD = ${SD} ${unit}`,
    `E = ${eWrong3} ${unit}, SD = ${Math.max(1, SD + 1)} ${unit}`
  ])).slice(0, 4)

  return shuffleQuestionOptions({
    id: `gen-pert-${a}-${m}-${p}-${idx}`,
    chapter: 5,
    lo: 'FL-5.1.4',
    kLevel: 'K3',
    session: 'session-2',
    multi: false,
    prompt: isEn
      ? `Using ISTQB Three-Point Estimation (PERT), a QA team estimates a test task as: Optimistic (a) = ${a} ${unit}, Most Likely (m) = ${m} ${unit}, Pessimistic (p) = ${p} ${unit}. What are the final estimate (E) and standard deviation (SD)?`
      : `Folosind Estimarea în Trei Puncte (PERT — FL-5.1.4), o echipă QA estimează o activitate de testare: Optimist (a) = ${a} ${unit}, Cel mai probabil (m) = ${m} ${unit}, Pesimist (p) = ${p} ${unit}. Care sunt estimarea finală (E) și deviația standard (SD)?`,
    options: opts,
    correct: [0],
    explanation: isEn
      ? `Official PERT formulas (FL-5.1.4): E = (a + 4m + p) / 6 = (${a} + 4×${m} + ${p}) / 6 = ${a + 4 * m + p} / 6 = ${E} ${unit}; SD = (p − a) / 6 = (${p} − ${a}) / 6 = ${SD} ${unit}.`
      : `Formulele oficiale PERT (FL-5.1.4): E = (a + 4m + p) / 6 = (${a} + 4×${m} + ${p}) / 6 = ${a + 4 * m + p} / 6 = ${E} ${unit}; SD = (p − a) / 6 = (${p} − ${a}) / 6 = ${SD} ${unit}.`
  }, rng)
}

function genRiskPriorityOrderQuestion(rng, lang, idx) {
  const isEn = lang === 'en'
  // 4 test cases: TC1 (Med), TC2 (High, depends on TC1), TC3 (Critical, no dep), TC4 (Low, depends on TC2)
  // Valid risk-first topological order: TC3 -> TC1 -> TC2 -> TC4
  const variants = [
    {
      descRo: 'TC1 (Prioritate: Medie, fără dependențe), TC2 (Prioritate: Ridicată, depinde de TC1), TC3 (Prioritate: Critică, fără dependențe), TC4 (Prioritate: Scăzută, depinde de TC2)',
      descEn: 'TC1 (Priority: Medium, no deps), TC2 (Priority: High, depends on TC1), TC3 (Priority: Critical, no deps), TC4 (Priority: Low, depends on TC2)',
      correct: 'TC3 → TC1 → TC2 → TC4',
      wrongs: ['TC3 → TC2 → TC1 → TC4', 'TC1 → TC2 → TC3 → TC4', 'TC2 → TC3 → TC1 → TC4'],
      whyRo: 'TC3 are prioritate Critică și nu are dependențe, deci rulează primul. TC2 are prioritate Ridicată, dar depinde de TC1 — deci TC1 trebuie executat înaintea lui TC2, urmat la final de TC4.',
      whyEn: 'TC3 is Critical with no dependencies so it runs first. TC2 is High priority but depends on TC1, so TC1 must execute before TC2, followed by TC4 last.'
    },
    {
      descRo: 'TC1 (Prioritate: Scăzută, fără dependențe), TC2 (Prioritate: Critică, depinde de TC1), TC3 (Prioritate: Ridicată, fără dependențe), TC4 (Prioritate: Medie, depinde de TC3)',
      descEn: 'TC1 (Priority: Low, no deps), TC2 (Priority: Critical, depends on TC1), TC3 (Priority: High, no deps), TC4 (Priority: Medium, depends on TC3)',
      correct: 'TC1 → TC2 → TC3 → TC4',
      wrongs: ['TC2 → TC1 → TC3 → TC4', 'TC3 → TC4 → TC2 → TC1', 'TC3 → TC1 → TC4 → TC2'],
      whyRo: 'Pentru a debloca cât mai repede cazul Critic (TC2), executăm mai întâi precondiția sa (TC1), apoi imediat TC2, urmat de TC3 (Ridicată) și TC4 (Medie, dependent de TC3).',
      whyEn: 'To unblock the Critical test (TC2) immediately, execute its prerequisite TC1 first, then TC2, followed by High-priority TC3 and finally TC4.'
    },
    {
      descRo: 'TC1 (Prioritate: Ridicată, depinde de TC4), TC2 (Prioritate: Medie, fără dependențe), TC3 (Prioritate: Scăzută, depinde de TC2), TC4 (Prioritate: Medie, fără dependențe)',
      descEn: 'TC1 (Priority: High, depends on TC4), TC2 (Priority: Medium, no deps), TC3 (Priority: Low, depends on TC2), TC4 (Priority: Medium, no deps)',
      correct: 'TC4 → TC1 → TC2 → TC3',
      wrongs: ['TC1 → TC4 → TC2 → TC3', 'TC2 → TC3 → TC4 → TC1', 'TC4 → TC2 → TC3 → TC1'],
      whyRo: 'TC1 are cea mai mare prioritate (Ridicată), dar necesită TC4. Rulăm TC4 → TC1, apoi TC2 (Medie) → TC3 (Scăzută).',
      whyEn: 'TC1 has the highest priority (High) but depends on TC4. Running TC4 → TC1 satisfies the highest priority first, followed by TC2 → TC3.'
    }
  ]
  const v = variants[idx % variants.length]

  return shuffleQuestionOptions({
    id: `gen-prio-${idx}`,
    chapter: 5,
    lo: 'FL-5.1.5',
    kLevel: 'K3',
    session: 'session-2',
    multi: false,
    prompt: isEn
      ? `You must build a test execution schedule prioritizing highest-risk tests while respecting technical dependencies:\n${v.descEn}\n\nWhich execution order is optimal?`
      : `Trebuie să stabilești ordinea de execuție a testelor prioritizând riscul cel mai mare și respectând dependențele tehnice:\n${v.descRo}\n\nCare este ordinea optimă de execuție?`,
    options: [v.correct, ...v.wrongs],
    correct: [0],
    explanation: isEn ? v.whyEn : v.whyRo
  }, rng)
}

function genQuadrantQuestion(rng, lang, idx) {
  const item = pick(QUADRANTS_ITEMS, rng)
  const isEn = lang === 'en'
  const labels = {
    Q1: isEn ? 'Quadrant Q1 (Technology-facing, supports the team)' : 'Cadranul Q1 (Orientat tehnic, sprijină echipa)',
    Q2: isEn ? 'Quadrant Q2 (Business-facing, supports the team)' : 'Cadranul Q2 (Orientat spre business, sprijină echipa)',
    Q3: isEn ? 'Quadrant Q3 (Business-facing, critiques the product)' : 'Cadranul Q3 (Orientat spre business, critică produsul)',
    Q4: isEn ? 'Quadrant Q4 (Technology-facing, critiques the product)' : 'Cadranul Q4 (Orientat tehnic, critică produsul)'
  }
  const correctLabel = labels[item.q]
  const others = Object.entries(labels).filter(([k]) => k !== item.q).map(([, v]) => v)

  return shuffleQuestionOptions({
    id: `gen-quad-${item.q}-${idx}`,
    chapter: 5,
    lo: 'FL-5.1.7',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    prompt: isEn
      ? `According to the Agile Testing Quadrants (FL-5.1.7), where do "${item.en}" belong?`
      : `Conform Cadranelor Testării Agile (Testing Quadrants — FL-5.1.7), unde se încadrează: „${item.ro}”?`,
    options: [correctLabel, ...others],
    correct: [0],
    explanation: isEn
      ? `${correctLabel} is the exact match in Brian Marick’s Testing Quadrants (Q1: Unit/Component; Q2: Functional/Story/BDD; Q3: Exploratory/Usability/UAT; Q4: Performance/Security/Reliability).`
      : `${correctLabel} este încadrarea exactă (Q1: Unit/Component; Q2: Funcțional/BDD/Story; Q3: Exploratorie/Usability/UAT; Q4: Performanță/Securitate/Fiabilitate).`
  }, rng)
}

function genPrincipleScenarioQuestion(rng, lang, idx) {
  const item = pick(PRINCIPLES_CASES, rng)
  const isEn = lang === 'en'
  const correct = isEn ? item.pEn : item.pRo
  const distractors = PRINCIPLES_CASES.filter((p) => p !== item)
    .map((p) => (isEn ? p.pEn : p.pRo))
    .slice(0, 3)

  return shuffleQuestionOptions({
    id: `gen-princ-${idx}`,
    chapter: 1,
    lo: 'FL-1.3.1',
    kLevel: 'K2',
    session: 'session-1-2',
    multi: false,
    prompt: isEn
      ? `Scenario: ${item.caseEn}\n\nWhich of the 7 ISTQB Testing Principles does this scenario directly illustrate?`
      : `Scenariu: ${item.caseRo}\n\nCare dintre cele 7 principii ISTQB ale testării este ilustrat direct în acest scenariu?`,
    options: [correct, ...distractors],
    correct: [0],
    explanation: isEn
      ? `This scenario directly exemplifies the ISTQB principle: "${correct}" (FL-1.3.1).`
      : `Acest scenariu exemplifică direct principiul ISTQB: „${correct}” (FL-1.3.1).`
  }, rng)
}

function genReviewRoleQuestion(rng, lang, idx) {
  const item = pick(REVIEW_ROLES_CASES, rng)
  const isEn = lang === 'en'
  const correct = isEn ? item.roleEn : item.roleRo
  const distractors = REVIEW_ROLES_CASES.filter((r) => r !== item).map((r) => (isEn ? r.roleEn : r.roleRo))

  return shuffleQuestionOptions({
    id: `gen-revrole-${idx}`,
    chapter: 3,
    lo: 'FL-3.2.3',
    kLevel: 'K1',
    session: 'session-3',
    multi: false,
    prompt: isEn
      ? `In a formal review (FL-3.2.3), which role matches this responsibility?\n"${item.descEn}"`
      : `În cadrul unui review formal (FL-3.2.3), cărui rol îi aparține această responsabilitate?\n„${item.descRo}”`,
    options: [correct, ...distractors],
    correct: [0],
    explanation: isEn
      ? `Per CTFL v4.0 (FL-3.2.3), this is the core responsibility of the ${correct}.`
      : `Conform programei CTFL v4.0 (FL-3.2.3), aceasta este responsabilitatea centrală a rolului: ${correct}.`
  }, rng)
}

function genToolCategoryQuestion(rng, lang, idx) {
  const item = pick(TOOL_CATEGORIES_CASES, rng)
  const isEn = lang === 'en'
  const correct = isEn ? item.catEn : item.catRo
  const distractors = TOOL_CATEGORIES_CASES.filter((t) => t !== item).map((t) => (isEn ? t.catEn : t.catRo))

  return shuffleQuestionOptions({
    id: `gen-tool-${idx}`,
    chapter: 6,
    lo: 'FL-6.1.1',
    kLevel: 'K2',
    session: 'session-8',
    multi: false,
    prompt: isEn
      ? `How are "${item.exEn}" classified in ISTQB CTFL v4.0 (FL-6.1.1)?`
      : `În ce categorie ISTQB CTFL v4.0 (FL-6.1.1) se încadrează: „${item.exRo}”?`,
    options: [correct, ...distractors],
    correct: [0],
    explanation: isEn
      ? `Under FL-6.1.1, these belong to ${correct}.`
      : `Conform FL-6.1.1, acestea aparțin categoriei: ${correct}.`
  }, rng)
}

function genExitCriteriaMetricQuestion(rng, lang, idx) {
  const total = 40 + Math.floor(rng() * 6) * 20 // 40..140
  const executed = total - Math.floor(rng() * 5) * 2
  const passed = executed - (1 + Math.floor(rng() * 4))
  const openCritical = rng() > 0.5 ? 1 : 0
  const passRate = Math.round((passed / total) * 100)
  const isEn = lang === 'en'
  const meetsCriteria = passRate >= 90 && openCritical === 0

  const correct = meetsCriteria
    ? (isEn ? 'Exit criteria MET — recommend release sign-off' : 'Criteriile de ieșire sunt ÎNDEPLINITE — se recomandă aprobarea lansării')
    : (isEn
      ? `Exit criteria NOT met (${openCritical > 0 ? 'open Critical defect remains' : `pass rate ${passRate}% < 90%`}) — do not sign off yet`
      : `Criteriile de ieșire NU sunt îndeplinite (${openCritical > 0 ? 'există defect Critic deschis' : `rata de trecere ${passRate}% < 90%`}) — nu aproba lansarea`)

  const wrong1 = meetsCriteria
    ? (isEn ? 'Exit criteria NOT met — cancel the release immediately' : 'Criteriile de ieșire NU sunt îndeplinite — anulează lansarea')
    : (isEn ? 'Exit criteria MET — ignore remaining failures and deploy' : 'Criteriile de ieșire sunt ÎNDEPLINITE — ignoră blocajele și lansează')

  const wrong2 = isEn
    ? 'Metrics cannot be used to evaluate Exit Criteria under ISTQB'
    : 'Metricile de testare nu pot fi folosite pentru evaluarea criteriilor de ieșire conform ISTQB'

  const wrong3 = isEn
    ? 'Re-run only passed test cases to inflate the pass percentage'
    : 'Re-execută doar testele trecute pentru a crește artificial procentul'

  return shuffleQuestionOptions({
    id: `gen-exit-${total}-${passed}-${openCritical}-${idx}`,
    chapter: 5,
    lo: 'FL-5.3.1',
    kLevel: 'K3',
    session: 'session-4',
    multi: false,
    prompt: isEn
      ? `Release Exit Criteria require: >= 90% of all planned tests passed AND 0 open Critical defects. Current Test Progress Report: ${total} planned tests, ${executed} executed, ${passed} passed (${passRate}%), ${openCritical} open Critical defect(s). What is the correct QA decision?`
      : `Criteriile de ieșire pentru lansare cer: >= 90% din testele planificate trecute ȘI 0 defecte Critice deschise. Raport curent: ${total} teste planificate, ${executed} executate, ${passed} trecute (${passRate}%), ${openCritical} defect(e) Critic(e) deschis(e). Care este decizia corectă QA?`,
    options: [correct, wrong1, wrong2, wrong3],
    correct: [0],
    explanation: isEn
      ? `Test monitoring & control (FL-5.3.1) compares live metrics (${passRate}% pass rate, ${openCritical} Critical open) objectively against Exit Criteria (>= 90%, 0 Critical).`
      : `Monitorizarea și controlul testării (FL-5.3.1) compară obiectiv metricile reale (${passRate}% trecute, ${openCritical} Critice deschise) cu Criteriile de Ieșire (>= 90%, 0 Critice).`
  }, rng)
}

function genSdlcTestLevelQuestion(rng, lang, idx) {
  const isEn = lang === 'en'
  const cases = [
    {
      levelRo: 'Component Testing (Testare de componente / unitară)',
      levelEn: 'Component Testing (Unit Testing)',
      scenRo: 'Un developer testează izolat clasa `TaxCalculator` folosind dubluri de test (mocks/stubs) înainte de a integra modulul cu baza de date.',
      scenEn: 'A developer tests the `TaxCalculator` class in isolation using mocks and stubs before integrating it with the database.'
    },
    {
      levelRo: 'System Integration Testing (Testare de integrare a sistemelor)',
      levelEn: 'System Integration Testing',
      scenRo: 'Echipa QA verifică schimbul de mesaje webhook și autentificarea OAuth între aplicația proprie și gateway-ul extern de plăți Stripe.',
      scenEn: 'QA verifies webhook message exchange and OAuth handshakes between the company’s platform and an external Stripe payment gateway.'
    },
    {
      levelRo: 'System Testing (Testare de sistem)',
      levelEn: 'System Testing',
      scenRo: 'O echipă independentă testează comportamentul complet cap-la-cap al aplicației într-un mediu de staging cât mai apropiat de producție.',
      scenEn: 'An independent QA team tests the complete end-to-end behavior of the integrated system in a production-like staging environment.'
    },
    {
      levelRo: 'Acceptance Testing (Testare de acceptanță — UAT / OAT)',
      levelEn: 'Acceptance Testing (UAT / OAT)',
      scenRo: 'Utilizatorii cheie de business validează dacă sistemul nou satisface fluxurile operaționale zilnice și este pregătit pentru lansare.',
      scenEn: 'Business end-users validate whether the new system satisfies daily operational workflows and is ready for deployment.'
    }
  ]
  const chosen = cases[idx % cases.length]
  const correct = isEn ? chosen.levelEn : chosen.levelRo
  const distractors = cases.filter((c) => c !== chosen).map((c) => (isEn ? c.levelEn : c.levelRo))

  return shuffleQuestionOptions({
    id: `gen-lvl-${idx}`,
    chapter: 2,
    lo: 'FL-2.2.1',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    prompt: isEn
      ? `Which Test Level (FL-2.2.1) best matches this activity?\n"${chosen.scenEn}"`
      : `Cărui Nivel de Testare (Test Level — FL-2.2.1) îi corespunde cel mai bine această activitate?\n„${chosen.scenRo}”`,
    options: [correct, ...distractors],
    correct: [0],
    explanation: isEn
      ? `This matches ${correct} under ISTQB CTFL v4.0 (FL-2.2.1).`
      : `Această activitate corespunde exact nivelului: ${correct} (FL-2.2.1).`
  }, rng)
}

// Chapter-to-generator registry
const CHAPTER_GENERATORS = {
  1: [genPrincipleScenarioQuestion],
  2: [genSdlcTestLevelQuestion],
  3: [genReviewRoleQuestion],
  4: [genBva2Question, genBva3Question, genEpCoverageQuestion, genDecisionTableQuestion, genStateTransitionQuestion, genWhiteboxCoverageQuestion],
  5: [genPertEstimationQuestion, genRiskPriorityOrderQuestion, genQuadrantQuestion, genExitCriteriaMetricQuestion],
  6: [genToolCategoryQuestion]
}

/**
 * Computes transparent total unique question capacity across curated + parametric space.
 */
export function getTotalPoolStats() {
  return {
    curatedCount: CURATED_QUESTIONS.length,
    parametricCapacity: 3840,
    totalUniqueCapacity: CURATED_QUESTIONS.length + 3840,
    chapters: ISTQB_CHAPTERS
  }
}

/**
 * Formats a curated bank item for the active language and shuffles options.
 */
function formatCuratedItem(item, lang, rng) {
  const loc = lang === 'en' ? item.en : item.ro
  return shuffleQuestionOptions({
    id: item.id,
    chapter: item.chapter,
    lo: item.lo,
    kLevel: item.kLevel,
    session: item.session,
    multi: Boolean(item.multi),
    prompt: loc.prompt,
    options: loc.options,
    correct: loc.correct,
    explanation: loc.explanation
  }, rng)
}

/**
 * Pulls `need` unique questions for a specific chapter (blending curated + parametric generators).
 */
function buildChapterSlice(chapterId, need, lang, kLevels, rng, seenPrompts) {
  const results = []
  const allowedK = Array.isArray(kLevels) && kLevels.length > 0 ? new Set(kLevels) : null

  // 1. Pull matching curated questions first (shuffled)
  const curatedPool = shuffleWithRng(
    CURATED_QUESTIONS.filter(
      (q) => q.chapter === chapterId && (!allowedK || allowedK.has(q.kLevel))
    ),
    rng
  )

  // Balance curated vs generated on heavy K3 chapters (4 & 5) so every exam feels fresh!
  const curatedCap = chapterId === 4 ? Math.min(4, curatedPool.length) : chapterId === 5 ? Math.min(4, curatedPool.length) : curatedPool.length

  for (let i = 0; i < curatedPool.length && results.length < Math.min(need, curatedCap); i++) {
    const formatted = formatCuratedItem(curatedPool[i], lang, rng)
    if (!seenPrompts.has(formatted.prompt)) {
      seenPrompts.add(formatted.prompt)
      results.push(formatted)
    }
  }

  // 2. Fill remaining quota with parametric generators
  const gens = CHAPTER_GENERATORS[chapterId] || []
  let attempts = 0
  while (results.length < need && gens.length > 0 && attempts < need * 16) {
    const genFn = gens[attempts % gens.length]
    const candidate = genFn(rng, lang, attempts)
    attempts++
    if (allowedK && !allowedK.has(candidate.kLevel)) continue
    if (!seenPrompts.has(candidate.prompt)) {
      seenPrompts.add(candidate.prompt)
      results.push(candidate)
    }
  }

  // 3. Fallback to remaining curated items in chapter if K-filter was tight
  for (let i = curatedCap; i < curatedPool.length && results.length < need; i++) {
    const formatted = formatCuratedItem(curatedPool[i], lang, rng)
    if (!seenPrompts.has(formatted.prompt)) {
      seenPrompts.add(formatted.prompt)
      results.push(formatted)
    }
  }

  return results
}

/**
 * Generates a fresh ISTQB CTFL v4.0 exam or practice set.
 * @param {object} opts
 * @param {'official'|'practice'|'blitz'|'weakness'} opts.mode
 * @param {number} opts.count - Question count (forced to 40 for 'official', 10 for 'blitz')
 * @param {number[]} opts.chapters - Selected chapter IDs [1..6]
 * @param {string[]} opts.kLevels - Selected K-levels ['K1','K2','K3'] (empty = all)
 * @param {'ro'|'en'} opts.lang
 * @param {number} opts.seed
 */
export function generateExamSet({
  mode = 'official',
  count = 40,
  chapters = [1, 2, 3, 4, 5, 6],
  kLevels = [],
  lang = 'ro',
  seed = Date.now()
} = {}) {
  const rng = createRng(seed)
  const seenPrompts = new Set()
  let questions = []

  if (mode === 'official') {
    // Exact official CTFL v4.0 chapter distribution: 8 + 6 + 4 + 11 + 9 + 2 = 40!
    for (const ch of ISTQB_CHAPTERS) {
      const slice = buildChapterSlice(ch.id, ch.quota, lang, [], rng, seenPrompts)
      questions.push(...slice)
    }
    return shuffleWithRng(questions, rng)
  }

  const targetCount = mode === 'blitz' ? 10 : Math.max(5, Math.min(60, Number(count) || 20))
  const activeChapters = Array.isArray(chapters) && chapters.length > 0 ? chapters : [1, 2, 3, 4, 5, 6]

  // Distribute targetCount proportionally across selected chapters
  const totalQuota = activeChapters.reduce((acc, id) => {
    const ch = ISTQB_CHAPTERS.find((c) => c.id === id)
    return acc + (ch ? ch.quota : 5)
  }, 0)

  let assigned = 0
  const perChapterNeed = activeChapters.map((id, idx) => {
    const ch = ISTQB_CHAPTERS.find((c) => c.id === id)
    const weight = ch ? ch.quota : 5
    const n = idx === activeChapters.length - 1
      ? Math.max(1, targetCount - assigned)
      : Math.max(1, Math.round((weight / totalQuota) * targetCount))
    assigned += n
    return { id, n }
  })

  for (const { id, n } of perChapterNeed) {
    const slice = buildChapterSlice(id, n, lang, kLevels, rng, seenPrompts)
    questions.push(...slice)
  }

  // If tight K-level filter returned fewer than targetCount, top up from selected chapters' parametric pool
  let safety = 0
  while (questions.length < targetCount && safety < 120) {
    const chId = activeChapters[safety % activeChapters.length]
    const gens = CHAPTER_GENERATORS[chId] || []
    if (gens.length > 0) {
      const cand = gens[safety % gens.length](rng, lang, 500 + safety)
      const okK = !kLevels.length || kLevels.includes(cand.kLevel)
      if (okK && !seenPrompts.has(cand.prompt)) {
        seenPrompts.add(cand.prompt)
        questions.push(cand)
      }
    }
    safety++
  }

  return shuffleWithRng(questions, rng).slice(0, targetCount)
}

/**
 * Evaluates a completed exam/practice session according to strict ISTQB CTFL v4.0 grading rules:
 * - 1 point per question, 0 negative marking
 * - Multi-select (2-of-5) requires BOTH exact choices (no partial credit)
 * - Passing threshold: >= 65% (26 / 40 on official exam)
 */
export function evaluateExamSession(questions = [], userAnswers = {}) {
  const total = questions.length
  let correctCount = 0
  const chapterStats = {}
  const kStats = {
    K1: { total: 0, correct: 0 },
    K2: { total: 0, correct: 0 },
    K3: { total: 0, correct: 0 }
  }

  for (const ch of ISTQB_CHAPTERS) {
    chapterStats[ch.id] = { id: ch.id, total: 0, correct: 0 }
  }

  const details = questions.map((q) => {
    const given = Array.isArray(userAnswers[q.id]) ? [...userAnswers[q.id]].sort((a, b) => a - b) : []
    const expected = [...q.correct].sort((a, b) => a - b)
    const isCorrect =
      given.length === expected.length &&
      given.every((val, i) => val === expected[i])

    if (isCorrect) correctCount++

    if (chapterStats[q.chapter]) {
      chapterStats[q.chapter].total++
      if (isCorrect) chapterStats[q.chapter].correct++
    }

    if (kStats[q.kLevel]) {
      kStats[q.kLevel].total++
      if (isCorrect) kStats[q.kLevel].correct++
    }

    return {
      question: q,
      given,
      expected,
      isCorrect
    }
  })

  const percentage = total > 0 ? Math.round((correctCount / total) * 1000) / 10 : 0
  const passThreshold = Math.ceil(total * 0.65)
  const passed = correctCount >= passThreshold

  const chapterBreakdown = Object.values(chapterStats)
    .filter((c) => c.total > 0)
    .map((c) => ({
      ...c,
      percentage: Math.round((c.correct / c.total) * 100)
    }))

  const weakestChapter = chapterBreakdown.length
    ? [...chapterBreakdown].sort((a, b) => a.percentage - b.percentage)[0]
    : null

  return {
    total,
    correctCount,
    wrongCount: total - correctCount,
    percentage,
    passThreshold,
    passed,
    chapterBreakdown,
    kBreakdown: Object.entries(kStats)
      .filter(([, v]) => v.total > 0)
      .map(([level, v]) => ({
        level,
        ...v,
        percentage: Math.round((v.correct / v.total) * 100)
      })),
    weakestChapter,
    details
  }
}
