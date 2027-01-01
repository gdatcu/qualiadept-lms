import { defineConfig } from 'vitepress'
import { publicImageSize, EARLY_PAGE_CLASS_SCRIPT, PRELOAD_FONTS, lessonReadingStats } from './buildHelpers.mjs'

const SITE_URL = 'https://qualiadept.eu'
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-preview-v3.jpg`
const ANDROID_APP_OG_IMAGE = `${SITE_URL}/images/og-android-app.jpg`
const ISTQB_SIM_OG_IMAGE = `${SITE_URL}/images/og-istqb-simulator.jpg`

const COURSE_META = {
  'it-made-easy': {
    ro: 'IT-ul pe Înțelesul Tuturor — De la cod la impulsuri electrice, procesoare, sisteme de operare, rețele, Cloud și AI în laboratoare interactive QualiAdept.',
    en: 'IT Made Easy for Everyone — From code to electrical impulses, CPUs, operating systems, networks, Cloud, and AI with interactive QualiAdept labs.'
  },
  'masterclass-qa-manual': {
    ro: 'Masterclass QA Manual (ISTQB Certified) — Fundamentele testării software, Test Design, Jira, Postman API Testing, SQL și simulări pe proiecte reale.',
    en: 'Masterclass Manual QA (ISTQB Certified) — Software testing fundamentals, Test Design, Jira, Postman API Testing, SQL, and real project simulations.'
  },
  'n8n-openai-rag': {
    ro: 'AI-Powered Automation (n8n & OpenAI RAG) — Automatizare avansată de workflow-uri, integrare LLM, baze de date vectoriale și agenți autonomi RAG.',
    en: 'AI-Powered Automation (n8n & OpenAI RAG) — Advanced workflow automation, OpenAI integration, vector databases, and autonomous RAG agents.'
  },
  'agentic-product-engineering': {
    ro: 'Agentic Product Engineering Kit (Ediția 2027) — Lucrul cu agenți AI sub control: AGENTS.md, Agentic Harness, EU AI Act & GDPR, PR Risk Classifier. 3 module gratuite + PRO.',
    en: 'Agentic Product Engineering Kit (2027 Edition) — Working with AI agents under control: AGENTS.md, Agentic Harness, EU AI Act & GDPR, PR Risk Classifier. 3 free modules + PRO.'
  },
  'typescript-playwright': {
    ro: 'TypeScript & Playwright Automation — Curs Premium de testare automată End-to-End modernă: DOM, CSS, JavaScript asincron, TypeScript și arhitecturi Playwright.',
    en: 'TypeScript & Playwright Automation — Premium modern End-to-End automated testing course: DOM, CSS, async JavaScript, TypeScript, and Playwright frameworks.'
  },
  'python-for-testing': {
    ro: 'Python for Test Automation 🐍 — Învață Python, OOP, pytest, requests și Selenium/Selene cu compilator interactiv direct în browser pe QualiAdept.',
    en: 'Python for Test Automation 🐍 — Master Python, OOP, pytest, requests, and Selenium/Selene with an interactive in-browser compiler on QualiAdept.'
  },
  'embedded-hil': {
    ro: 'Laboratorul Embedded & HIL 🔬 — Multimetrul, letconul, ESP32-S3, convertorul de nivel, MOSFET-ul și analizorul logic, apoi un banc HIL testat cu pytest. Toată matematica și fizica, de la zero.',
    en: 'Embedded & HIL Lab 🔬 — The multimeter, soldering iron, ESP32-S3, level shifter, MOSFET and logic analyser, then a HIL bench tested with pytest. All the maths and physics from scratch.'
  },
  'linux-for-testing': {
    ro: 'Linux pentru Testare 🐧 — Navigare în linia de comandă, analiză de log-uri cu grep, permisiuni, Bash scripting și CI/CD cu terminal virtual în browser.',
    en: 'Linux for Testing 🐧 — Command-line navigation, server log analysis with grep, permissions, Bash scripting, and CI/CD with an in-browser virtual terminal.'
  },
  'java-kotlin-for-testing': {
    ro: 'Java vs. Kotlin pentru Testare ☕ vs 🟣 — Paralelă practică între Java 21 și Kotlin 2.0 pentru QA Automation, cu compilator JVM integrat în browser.',
    en: 'Java vs. Kotlin for Testing ☕ vs 🟣 — Hands-on comparison of Java 21 and Kotlin 2.0 for QA Automation, featuring an in-browser JVM compiler.'
  },
  'seminar-selenium-webdriver-vs-selenide': {
    ro: 'Seminar Selenide vs. Selenium WebDriver — Așteptări inteligente, selectoare concise și arhitectură stabilă pentru teste automate UI în Java.',
    en: 'Seminar Selenide vs. Selenium WebDriver — Smart waits, concise selectors, and resilient architecture for automated UI tests in Java.'
  },
  'security-testing-owasp': {
    ro: 'Security Testing Aplicat pentru QA (OWASP Top 10) 🛡️ — STRIDE-lite, HTTP forensics, autentificare & JWT, BOLA/BFLA multi-tenant, SQLi/NoSQLi, XSS/CSRF/File Uploads, race conditions, SSRF și Security Gates în CI/CD.',
    en: 'Applied Security Testing for QA (OWASP Top 10) 🛡️ — STRIDE-lite, HTTP forensics, auth & JWT, multi-tenant BOLA/BFLA, SQLi/NoSQLi, XSS/CSRF/File Uploads, race conditions, SSRF, and CI/CD Security Gates.'
  }
}

const ARTICLE_FALLBACK_META = {
  'anul-nou-in-productie-testare-qa': {
    title: 'Anul Nou în producție: cum testezi un release pe care nu-l poți amâna?',
    description: 'Un plan de test de Revelion pentru testeri: 25 de ore de miezuri ale nopții, secunde intercalare, capcana YYYY din ultima săptămână din 2026, ziua sărită de Samoa, un test de spike cu k6 și un raport cu buguri de dată ajunse deja în producție.',
    image: `${SITE_URL}/images/articles/new-year-in-production-og-ro.jpg`
  },
  'new-year-in-production-qa-testing': {
    title: 'New Year in Production: How Do You Test a Release You Can\'t Postpone?',
    description: 'A New Year\'s Eve test plan for testers: 25 hours of midnights, leap seconds, the YYYY week-year trap in the last week of 2026, Samoa\'s skipped day, a k6 spike test and a test report of date bugs that already shipped.',
    image: `${SITE_URL}/images/articles/new-year-in-production-og-en.jpg`
  },
  'virtual-threads-java-interviu': {
    title: 'O singură proprietate pornește virtual threads. Interviul începe după aceea.',
    description: 'Ce se schimbă după spring.threads.virtual.enabled=true: pinning pe Java 21 față de 25, un benchmark pe JDK 25 (37,8 s față de 5,1 s), capcane cu ScopedValue și întrebările pe care le pun la interviu.',
    image: `${SITE_URL}/images/articles/java-virtual-threads-og-ro.jpg`
  },
  'java-virtual-threads-interview': {
    title: 'One Property Turns On Virtual Threads. The Interview Starts After That.',
    description: 'What changes after spring.threads.virtual.enabled=true: pinning on Java 21 vs 25, a JDK 25 benchmark (37.8 s vs 5.1 s), ScopedValue traps and the interview questions I ask.',
    image: `${SITE_URL}/images/articles/java-virtual-threads-og-en.jpg`
  },
  'mos-craciun-in-productie-testare-qa': {
    title: 'Moș Crăciun în producție: cum testezi o livrare de 347 de milioane de case într-o singură noapte',
    description: 'Un plan de test de Crăciun pentru Polul Nord: analiza cerințelor, fizica drept oracol de test, scenarii Gherkin, valori limită, un test de load cu k6 și un raport de bug, plus lecția de QA pentru când testele pică, dar producția merge.',
    image: `${SITE_URL}/images/articles/santa-in-production-og-ro.jpg`
  },
  'santa-in-production-qa-testing': {
    title: 'Santa in Production: How Do You Test Delivering to 347 Million Homes in One Night?',
    description: 'A Christmas test plan for the North Pole: requirements analysis, physics as the test oracle, Gherkin scenarios, boundary values, a k6 load test and a bug report, plus the QA lesson for when the tests fail but production works.',
    image: `${SITE_URL}/images/articles/santa-in-production-og-en.jpg`
  },
  'career-radar-01-piata-qa-java-ai': {
    title: 'Career Radar #01: Ce crește și ce se răcește pentru inginerii QA, Java și AI',
    description: 'Angajările nu s-au oprit. S-au îngustat spre roluri senior, AI, Playwright și Java modern. Cum citește un interviewer tehnic piața din decembrie 2026 pentru inginerii QA, Java și AI, cu fiecare sursă etichetată ca date, vendor, opinie sau predicție.',
    image: `${SITE_URL}/images/articles/career-radar-01-og-ro.jpg`
  },
  'career-radar-01-qa-java-ai-market': {
    title: 'Career Radar #01: What\'s Rising and What\'s Cooling for QA, Java and AI Engineers',
    description: 'Hiring hasn\'t stopped. It has narrowed toward senior roles, AI, Playwright and modern Java. A technical interviewer\'s read on the December 2026 market for QA, Java and AI engineers, with every source labeled as data, vendor, opinion or prediction.',
    image: `${SITE_URL}/images/articles/career-radar-01-og-en.jpg`
  },
  '10-scenarii-interviu-qa-raspunsuri-senior': {
    title: '10 scenarii reale de interviu QA (și cum răspunde un senior, nu un manual)',
    description: 'Nu te întreabă nimeni definiția Smoke Testing. Iată 10 scenarii reale de interviu QA — de la bug-uri doar în producție și plăți duble, la IDOR, SQL și decizii de release — cu diferența dintre răspunsul de manual și gândirea de senior.',
    image: `${SITE_URL}/images/articles/qa-interview-scenarios-og-ro.jpg`
  },
  '10-real-world-qa-interview-scenarios': {
    title: '10 Real-World QA Interview Scenarios (And How a Senior Answers, Not a Textbook)',
    description: 'Nobody gets hired for defining Smoke Testing anymore. Here are 10 real-world QA interview scenarios — from prod-only bugs and double payments to IDOR, SQL mismatches, and release decisions — with textbook vs. senior answers.',
    image: `${SITE_URL}/images/articles/qa-interview-scenarios-og-en.jpg`
  },
  'plan-studiu-istqb-ctfl-30-zile': {
    title: 'Cum treci examenul ISTQB CTFL v4.0 din prima: plan de studiu pe 30 de zile',
    description: 'Un plan concret, zi cu zi, pentru examenul ISTQB Foundation Level (CTFL v4.0): unde sunt cele 40 de puncte, cum lucrezi problemele K3, cum folosești simulările și ce scor trebuie să ai înainte de a te prezenta.',
    image: `${SITE_URL}/images/articles/istqb-30-days-og-ro.jpg`
  },
  'istqb-ctfl-30-day-study-plan': {
    title: 'How to Pass the ISTQB CTFL v4.0 Exam on Your First Try: A 30-Day Study Plan',
    description: 'A concrete day-by-day study plan for the ISTQB Foundation Level (CTFL v4.0) exam: where the 40 points come from, how to drill K3 calculations, how to use mock exams, and the target score before booking.',
    image: `${SITE_URL}/images/articles/istqb-30-days-og-en.jpg`
  },
  'ai-nu-a-micsorat-qa-l-a-facut-mai-mare': {
    title: 'AI-ul nu a micșorat QA-ul. L-a făcut mai mare.',
    description: 'AI-ul scrie cod tot mai bun, dar mult mai mult decât putem verifica. Descoperă de ce a crescut munca de verificare, cum un test generat din cod poate fixa un bug și ce înseamnă asta pentru rolul de QA.',
    image: `${SITE_URL}/images/articles/ai-didnt-shrink-qa-og.jpg`
  },
  'ai-didnt-shrink-qa-it-made-it-bigger': {
    title: 'AI Didn\'t Shrink QA. It Made It Bigger.',
    description: 'AI writes better code every year, but far more of it than we can verify. Discover why verification work has grown, why a test generated from the code can lock a bug in instead of catching it, and what this means for QA roles.',
    image: `${SITE_URL}/images/articles/ai-didnt-shrink-qa-og.jpg`
  },
  'interviu-qa-automation-era-agentilor-ai': {
    title: 'Nu mai contează dacă știi să scrii testul. Contează dacă vezi de ce testul scris de agent nu verifică nimic.',
    description: 'Când un agent AI scrie un test Playwright în 30 de secunde, interviul tehnic de QA nu mai poate măsura sintaxa. Din perspectiva de interviewer, articolul arată ce întrebări au dispărut, ce exerciții le-au luat locul și cum se pot pregăti candidații și echipele de hiring.',
    image: `${SITE_URL}/images/articles/qa-interview-ai-agents-og.jpg`
  },
  'qa-automation-interview-ai-agents': {
    title: 'Knowing How to Write the Test No Longer Matters. Seeing Why the Agent\'s Test Checks Nothing Does.',
    description: 'When an AI agent can write a Playwright test in 30 seconds, the QA technical interview can\'t keep measuring syntax. Written from an interviewer\'s point of view, this article covers which questions have gone, which exercises replaced them, and how candidates and hiring teams can prepare.',
    image: `${SITE_URL}/images/articles/qa-interview-ai-agents-og.jpg`
  },
  'qa-automation-2029-viitor': {
    title: 'QA Automation în 2029: ce dispare, ce rămâne și ce devine mai valoros',
    description: 'Agenții AI scriu și repară deja teste, iar asta schimbă ce înseamnă să fii QA Automation. Descoperă ce se automatizează, ce crește în valoare și cum se schimbă interviurile.',
    image: `${SITE_URL}/images/articles/qa-automation-2029-hero.jpg`
  },
  'qa-automation-in-2029': {
    title: 'QA Automation in 2029: What Disappears, What Remains, and What Becomes More Valuable',
    description: 'AI agents already write and heal tests, transforming what it means to be a QA Automation engineer. Discover what gets automated, what grows in value, and how technical interviews are changing.',
    image: `${SITE_URL}/images/articles/qa-automation-2029-hero.jpg`
  },
  'cnp-din-perspectiva-qa': {
    title: 'CNP-ul din Perspectiva unui Software QA: Tot Ce Trebuie Să Știi',
    description: 'Află cum să testezi riguros un câmp de CNP folosind tehnici de test design, validare pe 3 niveluri și calculul cifrei de control.',
    image: `${SITE_URL}/images/articles/cnp-validation-flow.jpg`
  },
  'romanian-cnp-qa-perspective': {
    title: 'Romanian National ID (CNP) from a QA Perspective: Everything You Need to Know',
    description: 'Exhaustive testing strategies for national ID fields: structure validation, checksum verification, equivalence partitioning, boundary value analysis, and GDPR.',
    image: `${SITE_URL}/images/articles/cnp-validation-flow-en.jpg`
  },
  'ghid-testare-qa-llm-ai': {
    title: 'Ghidul Complet și Extins pentru Testarea QA a Modelelor LLM și AI',
    description: 'Descoperă dimensiunile cheie de evaluare, cadrul de testare în 6 etape, metricile esențiale și strategiile QA pentru modele de limbaj și inteligență artificială.',
    image: DEFAULT_OG_IMAGE
  },
  'qa-testing-for-llms-and-ai': {
    title: 'The Complete Guide to QA Testing for LLMs and AI',
    description: 'Explore essential QA testing dimensions, frameworks, metrics, and evaluation strategies for Large Language Models and AI systems.',
    image: DEFAULT_OG_IMAGE
  },
  'ghid-selectoare-playwright': {
    title: 'Ghid Complet: Cum să alegi cele mai robuste selectoare în Playwright',
    description: 'Învață cum să scrii locatoare rezistente la schimbări de UI în Playwright (getByRole, getByTestId) și cum să eviți selectoarele fragile.',
    image: DEFAULT_OG_IMAGE
  },
  'playwright-selector-guide': {
    title: 'Complete Guide: Writing Resilient Selectors in Playwright',
    description: 'Learn how to write UI-change resilient locators in Playwright (getByRole, getByTestId) and avoid brittle XPath or CSS selectors.',
    image: DEFAULT_OG_IMAGE
  }
}

function cleanText(str = '') {
  return String(str)
    .replace(/\*\*/g, '')
    .replace(/\\-/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

function resolvePageSeo(pageData) {
  const rel = (pageData.relativePath || '').replace(/\\/g, '/')
  const isEn = rel.startsWith('en/')
  const slug = rel.split('/').pop()?.replace(/\.md$/, '') || ''

  const articleMeta = ARTICLE_FALLBACK_META[slug]
  const rawTitle = cleanText(pageData.frontmatter?.title || pageData.title || articleMeta?.title || '')

  let title = rawTitle
    ? (rawTitle.includes('QualiAdept') ? rawTitle : `${rawTitle} | QualiAdept`)
    : (isEn
        ? 'QualiAdept — Interactive QA Automation, Playwright, Python, Linux & AI Platform'
        : 'QualiAdept — Platforma Interactivă de QA Automation, Playwright, Python, Linux & AI')

  let description = cleanText(pageData.frontmatter?.description || pageData.description || articleMeta?.description || '')

  if (!description) {
    for (const [courseKey, meta] of Object.entries(COURSE_META)) {
      if (rel.includes(courseKey)) {
        const prefix = rawTitle ? `${rawTitle} • ` : ''
        description = prefix + (isEn ? meta.en : meta.ro)
        break
      }
    }
  }

  if (!description) {
    description = isEn
      ? 'Transform your career alongside Mr. QA Wizard 🧙‍♂️ and Nova 🤖. Master Software Testing, Playwright, Python, Java/Kotlin, Linux, and AI Automation with interactive in-browser labs.'
      : 'Transformă-ți cariera alături de Mr. QA Wizard 🧙‍♂️ și Nova 🤖. Devino specialist în Testare Software, Playwright, Python, Java/Kotlin, Linux și Automatizări AI cu laboratoare direct în browser.'
  }

  let ogImage = DEFAULT_OG_IMAGE
  if (pageData.frontmatter?.ogImage) {
    ogImage = pageData.frontmatter.ogImage.startsWith('http')
      ? pageData.frontmatter.ogImage
      : `${SITE_URL}${pageData.frontmatter.ogImage}`
  } else if (rel.includes('android-app')) {
    ogImage = ANDROID_APP_OG_IMAGE
  } else if (rel.includes('istqb-simulator')) {
    ogImage = ISTQB_SIM_OG_IMAGE
  } else if (articleMeta?.image) {
    ogImage = articleMeta.image
  }

  const urlPath = '/' + rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const canonicalUrl = `${SITE_URL}${urlPath === '//' ? '/' : urlPath}`
  const ogType = (rel.includes('/articles/') || rel.includes('/sessions/')) && !rel.endsWith('index.md')
    ? 'article'
    : 'website'

  return {
    title,
    description,
    ogImage,
    canonicalUrl,
    ogType,
    locale: isEn ? 'en_US' : 'ro_RO'
  }
}


export default defineConfig({
  appearance: true, // P1-2: follow the device setting (light for most visitors); theme toggle kept
  ignoreDeadLinks: true,
  srcExclude: ['AGENTS.md', '**/.agents/**', '**/playwright-report/**', '**/test-results/**', '**/coverage/**', '**/backups/**', '**/android/**', '**/artifacts/**', '**/.vitepress/mobile-dist/**', '**/public/**'],  // public/ = fișiere statice (ex. .md de descărcat), nu pagini
  markdown: {
    config(md) {
      const defaultCodeInline = md.renderer.rules.code_inline
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        tokens[idx].attrSet('v-pre', '')
        return defaultCodeInline(tokens, idx, options, env, self)
      }
      // P1-8: width/height from the file in public/, lazy loading for every lesson image
      const defaultImage = md.renderer.rules.image
      md.renderer.rules.image = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const size = publicImageSize(token.attrGet('src'))
        if (size && !token.attrGet('width') && !token.attrGet('height')) {
          token.attrSet('width', String(size.w))
          token.attrSet('height', String(size.h))
        }
        if (!token.attrGet('loading')) token.attrSet('loading', 'lazy')
        if (!token.attrGet('decoding')) token.attrSet('decoding', 'async')
        return defaultImage ? defaultImage(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options)
      }
    }
  },
  head: [
    // P1-8: page-type classes before the first paint (no layout shift on lessons and course pages)
    ['script', {}, EARLY_PAGE_CLASS_SCRIPT],
    // P1-2b logo "QA": SVG favicon, ICO fallback, Apple touch icon
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/manifest.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#1262DC' }],
    ['meta', { property: 'og:site_name', content: 'QualiAdept' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],
  // P1-8: reading time of course pages, counted from the markdown at build time (CoursePageHeader shows it)
  transformPageData(pageData, { siteConfig }) {
    if (!/(^|\/)sessions\//.test(pageData.relativePath || '')) return
    // Faza 1: premium shells carry the reading stats of the full lesson in their front matter
    const stats = pageData.frontmatter?.qaReading || lessonReadingStats(siteConfig.srcDir, pageData.relativePath)
    if (stats) pageData.qaReading = stats
  },
  transformHead({ pageData, assets }) {
    const seo = resolvePageSeo(pageData)
    const fontPreloads = (assets || [])
      .filter((file) => PRELOAD_FONTS.test(file))
      .map((href) => ['link', { rel: 'preload', href, as: 'font', type: 'font/woff2', crossorigin: '' }])
    return [
      ...fontPreloads,
      ['link', { rel: 'canonical', href: seo.canonicalUrl }],
      ['meta', { property: 'og:type', content: seo.ogType }],
      ['meta', { property: 'og:locale', content: seo.locale }],
      ['meta', { property: 'og:title', content: seo.title }],
      ['meta', { property: 'og:description', content: seo.description }],
      ['meta', { property: 'og:url', content: seo.canonicalUrl }],
      ['meta', { property: 'og:image', content: seo.ogImage }],
      ['meta', { property: 'og:image:secure_url', content: seo.ogImage }],
      ['meta', { property: 'og:image:type', content: 'image/jpeg' }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: seo.title }],
      ['meta', { name: 'twitter:title', content: seo.title }],
      ['meta', { name: 'twitter:description', content: seo.description }],
      ['meta', { name: 'twitter:image', content: seo.ogImage }]
    ]
  },
  locales: {
    root: {
      label: 'Română',
      lang: 'ro',
      link: '/ro/',
      title: "QualiAdept",
      description: "Platforma oficială de cursuri QA",
      themeConfig: {
        darkModeSwitchTitle: 'Comută pe tema întunecată',
        lightModeSwitchTitle: 'Comută pe tema luminoasă',
        outline: { level: [2, 3], label: 'În această sesiune' },
        docFooter: { prev: 'Înapoi', next: 'Înainte' },
        // P3-3: VitePress labels in Romanian (default is English)
        sidebarMenuLabel: 'Meniu',
        returnToTopLabel: 'Înapoi sus',
        langMenuLabel: 'Schimbă limba',
        darkModeSwitchLabel: 'Aspect',
        skipToContentLabel: 'Sari la conținut',
        notFound: {
          title: 'PAGINA NU A FOST GĂSITĂ',
          quote: 'Linkul poate fi greșit sau pagina a fost mutată. Toate cursurile și articolele sunt pe pagina principală.',
          linkLabel: 'Mergi la pagina principală',
          linkText: 'Înapoi la pagina principală'
        },
        nav: [
          { text: 'Acasă', link: '/ro/' },
          {
            text: 'Cursuri',
            items: [
              { text: 'Masterclass QA Manual <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/masterclass-qa-manual/syllabus' },
              { text: 'IT-ul pe Înțelesul Tuturor <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/it-made-easy/syllabus' },
              { text: 'TypeScript & Playwright <span class="nav-tier-badge nav-tier-premium">PRO</span>', link: '/ro/sessions/premium/typescript-playwright/syllabus' },
              { text: 'Python for Testing <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/python-for-testing/syllabus' },
              { text: 'Linux pentru Testare <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/linux-for-testing/syllabus' },
              { text: 'Java vs. Kotlin pentru Testare <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/java-kotlin-for-testing/syllabus' },
              { text: 'AI Automation (n8n & RAG) <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/n8n-openai-rag/syllabus' },
              { text: 'Security Testing (OWASP Top 10) <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/security-testing-owasp/syllabus' },
              { text: 'Agentic Product Engineering Kit <span class="nav-tier-badge nav-tier-free">3 gratuite</span> <span class="nav-tier-badge nav-tier-premium">PRO</span>', link: '/ro/sessions/agentic-product-engineering/syllabus' },
              { text: 'Seminar Selenide vs. Selenium <span class="nav-tier-badge nav-tier-free">Gratuit</span>', link: '/ro/sessions/seminar-selenium-webdriver-vs-selenide/seminar' },
              { text: 'Laboratorul Embedded & HIL <span class="nav-tier-badge nav-tier-free">Gratuit</span> <span class="nav-tier-badge nav-tier-free">Beta</span>', link: '/ro/sessions/embedded-hil/syllabus' }
            ]
          },
          { text: 'Simulator ISTQB', link: '/ro/sessions/masterclass-qa-manual/istqb-simulator' },
          { text: 'Aplicație Android', link: '/ro/android-app' },
          { text: 'Articole', link: '/ro/articles/' },
          {
            text: 'Susține',
            items: [
              { text: 'Oferă o cafea ☕', link: 'https://buymeacoffee.com/qualiadept' },
              { text: 'Shop (Caiet ISTQB & Mentorat)', link: 'https://buymeacoffee.com/qualiadept/extras' },
              { text: 'Suport Email', link: 'mailto:george@qualiadept.eu' }
            ]
          },
          { text: 'Autentificare', link: '/ro/auth' },
          { text: 'Cont gratuit', link: '/ro/auth?mode=register&src=header' }
        ],
        sidebar: {
          '/ro/sessions/it-made-easy/': [
            {
              text: 'Introducere',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/it-made-easy/syllabus' }]
            },
            {
              text: 'Modulul 1: Hardware',
              items: [
                { text: 'Sesiunea 1: Procesorul (CPU) - Arhitectură și Execuție', link: '/ro/sessions/it-made-easy/session-1' },
                { text: 'Sesiunea 2: Ierarhia Memoriei și Magistralele', link: '/ro/sessions/it-made-easy/session-2' }
              ]
            },
            {
              text: 'Modulul 2: Logică Digitală și Software de Bază',
              items: [
                { text: 'Sesiunea 3: Universul Binar și Porțile Logice', link: '/ro/sessions/it-made-easy/session-3' },
                { text: 'Sesiunea 4: Sistemul de Operare - Managementul Caosului', link: '/ro/sessions/it-made-easy/session-4' }
              ]
            },
            {
              text: 'Modulul 3: De la Cod la Imagine',
              items: [
                { text: 'Sesiunea 5: Limbaje de Programare, Compilare și Execuție', link: '/ro/sessions/it-made-easy/session-5' },
                { text: 'Sesiunea 6: Grafică, Periferice și Interfață', link: '/ro/sessions/it-made-easy/session-6' }
              ]
            },
            {
              text: 'Modulul 4: Lumea Interconectată & Tehnologii Moderne',
              items: [
                { text: 'Sesiunea 7: Rețele, Internet și Protocoale', link: '/ro/sessions/it-made-easy/session-7' },
                { text: 'Sesiunea 8: Cloud, Criptografie și Inteligență Artificială', link: '/ro/sessions/it-made-easy/session-8' }
              ]
            }
          ],
          '/ro/sessions/n8n-openai-rag/': [
            {
              text: 'AI Automation',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/n8n-openai-rag/syllabus' }]
            },
            {
              text: 'Module de Studiu',
              items: [
                { text: 'Sesiunea 1: Introducere în n8n', link: '/ro/sessions/n8n-openai-rag/session-1' },
                { text: 'Sesiunea 2: Integrarea API-urilor OpenAI în n8n', link: '/ro/sessions/n8n-openai-rag/session-2' },
                { text: 'Sesiunea 3: Bazele Vectoriale și Embeddings', link: '/ro/sessions/n8n-openai-rag/session-3' },
                { text: 'Sesiunea 4: Construirea Agentului AI Autonom (Arhitectura RAG)', link: '/ro/sessions/n8n-openai-rag/session-4' },
                { text: 'Sesiunea 5: Notificări, Alerte și Proiectul Capstone', link: '/ro/sessions/n8n-openai-rag/session-5' },
                { text: 'Sesiunea 6: Prezentări, Code Review și Scalare', link: '/ro/sessions/n8n-openai-rag/session-6' }
              ]
            }
          ],
          '/ro/sessions/masterclass-qa-manual/': [
            {
              text: 'Introducere',
              items: [
                { text: 'Syllabus Curs', link: '/ro/sessions/masterclass-qa-manual/syllabus' },
                { text: 'Simulator Examen ISTQB (3.800+ Q)', link: '/ro/sessions/masterclass-qa-manual/istqb-simulator' }
              ]
            },
            {
              text: 'Modulul 1: Fundamentele și Mindset-ul de Tester',
              items: [
                { text: 'Sesiunea 1: Concepte de Bază și Psihologia Testării', link: '/ro/sessions/masterclass-qa-manual/session-1' },
                { text: 'Sesiunea 1.2: Cele 7 Principii ale Testării (Studiu Individual)', link: '/ro/sessions/masterclass-qa-manual/session-1-2' },
                { text: 'Sesiunea 2: Planificarea Testării (Test Plan)', link: '/ro/sessions/masterclass-qa-manual/session-2' },
                { text: 'Sesiunea 3: Testarea Statică (Static Testing)', link: '/ro/sessions/masterclass-qa-manual/session-3' }
              ]
            },
            {
              text: 'Modulul 2: Tehnici de Design și Management',
              items: [
                { text: 'Sesiunea 4: Introducere în Jira & Test Management', link: '/ro/sessions/masterclass-qa-manual/session-4' },
                { text: 'Sesiunea 5: Tehnici Blackbox (Design-ul Testelor)', link: '/ro/sessions/masterclass-qa-manual/session-5' },
                { text: 'Sesiunea 6: Introducere în Whitebox Testing', link: '/ro/sessions/masterclass-qa-manual/session-6' }
              ]
            },
            {
              text: 'Modulul 3: Testare Web și API',
              items: [
                { text: 'Sesiunea 7: GUI Testing – Testarea Interfeței Grafice', link: '/ro/sessions/masterclass-qa-manual/session-7' },
                { text: 'Sesiunea 8: Bazele API Testing și Postman', link: '/ro/sessions/masterclass-qa-manual/session-8' },
                { text: 'Sesiunea 9: Testare Avansată în Postman', link: '/ro/sessions/masterclass-qa-manual/session-9' },
                { text: 'Sesiunea 10: Rulare Colecții cu Newman', link: '/ro/sessions/masterclass-qa-manual/session-10' }
              ]
            },
            {
              text: 'Modulul 4: Testarea Bazelor de Date (SQL)',
              items: [
                { text: 'Sesiunea 11: Teoria Bazelor de Date Relaționale', link: '/ro/sessions/masterclass-qa-manual/session-11' },
                { text: 'Sesiunea 12: Practică DDL – Structura Bazei de Date', link: '/ro/sessions/masterclass-qa-manual/session-12' },
                { text: 'Sesiunea 13: Practică DML – Popularea și Modificarea Datelor', link: '/ro/sessions/masterclass-qa-manual/session-13' },
                { text: 'Sesiunea 14: Practică DQL – Interogarea Datelor cu SELECT', link: '/ro/sessions/masterclass-qa-manual/session-14' }
              ]
            },
            {
              text: 'Modulul 5: Pregătire Carieră și Certificare',
              items: [
                { text: 'Sesiunea 15: Pregătire ISTQB Foundation Level (CTFL v4.0)', link: '/ro/sessions/masterclass-qa-manual/session-15' },
                { text: 'Simulator Examen ISTQB CTFL v4.0 (Live)', link: '/ro/sessions/masterclass-qa-manual/istqb-simulator' },
                { text: 'Proiectul Final: Testarea cap-la-cap a unei aplicații reale', link: '/ro/sessions/masterclass-qa-manual/final-project' }
              ]
            }
          ],
          '/ro/sessions/agentic-product-engineering/': [
            {
              text: 'Agentic Product Engineering Kit',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/agentic-product-engineering/syllabus' }]
            },
            {
              text: 'Sesiunile gratuite',
              items: [
                { text: "Sesiunea 1: Resetarea & Economia Tokenilor", link: '/ro/sessions/agentic-product-engineering/session-1' },
                { text: "Sesiunea 2: „Psihologia” LLM-urilor, Contextul & Securitatea Enterprise", link: '/ro/sessions/agentic-product-engineering/session-2' },
                { text: "Sesiunea 3: Agentic Harness — primul tău AGENTS.md (3-Lite)", link: '/ro/sessions/agentic-product-engineering/session-3-lite' }
              ]
            },
            {
              text: 'Modulele PRO',
              items: [
                { text: "Modulul 3 PRO · Sesiunea 3.1: Harness-ul complet pe toate uneltele 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-3' },
                { text: "Modulul 3 PRO · Sesiunea 3.2: Spec-Driven Development și 5 Skills 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-3-2' },
                { text: "Modulul 4: Controlul calității la viteză 5x — Adversarial Review & PR Risk Classifier 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-4' },
                { text: "Modulul 5: Vibe Fixing, Sandbox pentru non-tehnici & Migrări „la firul ierbii” 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-5' },
                { text: "Modulul 6: Pod-ul de 3, Coherence Engineering & Human Skills 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-6' },
                { text: "Modulul 7: Învățare 10x, System Design & Provocarea „Primii 500 RON” 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-7' }
              ]
            }
          ],
          '/ro/sessions/premium/agentic-product-engineering/': [
            {
              text: 'Agentic Product Engineering Kit',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/agentic-product-engineering/syllabus' }]
            },
            {
              text: 'Sesiunile gratuite',
              items: [
                { text: "Sesiunea 1: Resetarea & Economia Tokenilor", link: '/ro/sessions/agentic-product-engineering/session-1' },
                { text: "Sesiunea 2: „Psihologia” LLM-urilor, Contextul & Securitatea Enterprise", link: '/ro/sessions/agentic-product-engineering/session-2' },
                { text: "Sesiunea 3: Agentic Harness — primul tău AGENTS.md (3-Lite)", link: '/ro/sessions/agentic-product-engineering/session-3-lite' }
              ]
            },
            {
              text: 'Modulele PRO',
              items: [
                { text: "Modulul 3 PRO · Sesiunea 3.1: Harness-ul complet pe toate uneltele 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-3' },
                { text: "Modulul 3 PRO · Sesiunea 3.2: Spec-Driven Development și 5 Skills 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-3-2' },
                { text: "Modulul 4: Controlul calității la viteză 5x — Adversarial Review & PR Risk Classifier 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-4' },
                { text: "Modulul 5: Vibe Fixing, Sandbox pentru non-tehnici & Migrări „la firul ierbii” 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-5' },
                { text: "Modulul 6: Pod-ul de 3, Coherence Engineering & Human Skills 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-6' },
                { text: "Modulul 7: Învățare 10x, System Design & Provocarea „Primii 500 RON” 🔒", link: '/ro/sessions/premium/agentic-product-engineering/session-7' }
              ]
            }
          ],
          '/ro/sessions/premium/typescript-playwright/': [
            {
              text: 'TypeScript & Playwright (Premium)',
              items: [
                { text: 'Syllabus Curs', link: '/ro/sessions/premium/typescript-playwright/syllabus' },
                { text: '🗓️ Calendar & Agenda Sesiunilor', link: '/ro/sessions/premium/typescript-playwright/schedule' },
                { text: 'Sesiunea 1: Arhitectura web, structura DOM-ului și fundamente HTML', link: '/ro/sessions/premium/typescript-playwright/session-1' },
                { text: 'Sesiunea 2: CSS modern și selectoare DOM', link: '/ro/sessions/premium/typescript-playwright/session-2' },
                { text: 'Sesiunea 3: JavaScript pentru QA Automation', link: '/ro/sessions/premium/typescript-playwright/session-3' },
                { text: 'Sesiunea 4: Manipularea DOM-ului', link: '/ro/sessions/premium/typescript-playwright/session-4' },
                { text: 'Sesiunea 5: JavaScript Asincron', link: '/ro/sessions/premium/typescript-playwright/session-5' },
                { text: 'Sesiunea 6: Workshop Practic — Finalizarea Aplicației "Task Tracker"', link: '/ro/sessions/premium/typescript-playwright/session-6' },
                { text: 'Sesiunea 7: Tipizarea Statică (TypeScript)', link: '/ro/sessions/premium/typescript-playwright/session-7' },
                { text: 'Sesiunea 8: Structuri Avansate în TS și OOP (Pregătirea pentru POM)', link: '/ro/sessions/premium/typescript-playwright/session-8' },
                { text: 'Sesiunea 9: Setup și Arhitectură Playwright', link: '/ro/sessions/premium/typescript-playwright/session-9' },
                { text: 'Sesiunea 10: Navigare și Acțiuni de Bază', link: '/ro/sessions/premium/typescript-playwright/session-10' },
                { text: 'Sesiunea 11: Filosofia Localizatorilor (Locators)', link: '/ro/sessions/premium/typescript-playwright/session-11' },
                { text: 'Sesiunea 12: Web-First Assertions (expect)', link: '/ro/sessions/premium/typescript-playwright/session-12' }
              ]
            }
          ],
          '/ro/sessions/python-for-testing/': [
            {
              text: 'Python for Testing',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/python-for-testing/syllabus' }]
            },
            {
              text: 'Modulul 1: Fundamente Python pentru QA',
              items: [
                { text: 'Sesiunea 1: Primii Pași în Python & Tipuri de Date', link: '/ro/sessions/python-for-testing/session-1' },
                { text: 'Sesiunea 2: Structuri de Date & Controlul Fluxului', link: '/ro/sessions/python-for-testing/session-2' },
                { text: 'Sesiunea 3: Funcții, Gestionarea Erorilor & Fișiere (I/O)', link: '/ro/sessions/python-for-testing/session-3' }
              ]
            },
            {
              text: 'Modulul 2: Programare Orientată pe Obiecte (OOP) pentru Testare',
              items: [
                { text: 'Sesiunea 4: Clase, Obiecte și Relații între Ele', link: '/ro/sessions/python-for-testing/session-4' }
              ]
            },
            {
              text: 'Modulul 3: Motorul de Testare (pytest) & Testare API',
              items: [
                { text: 'Sesiunea 5: Pytest Fundamentals & Aserțiuni Native', link: '/ro/sessions/python-for-testing/session-5' },
                { text: 'Sesiunea 6: Fixtures, Parametrizare & Configurare', link: '/ro/sessions/python-for-testing/session-6' },
                { text: 'Sesiunea 7: Testarea Automată a API-urilor REST', link: '/ro/sessions/python-for-testing/session-7' }
              ]
            },
            {
              text: 'Modulul 4: Testare Web UI (Selenium & Selene)',
              items: [
                { text: 'Sesiunea 8: Selenium WebDriver & Strategii de Localizare', link: '/ro/sessions/python-for-testing/session-8' },
                { text: 'Sesiunea 9: Așteptări Explicite & Interacțiuni Avansate', link: '/ro/sessions/python-for-testing/session-9' },
                { text: 'Sesiunea 10: Selene, POM, Allure & GitHub Actions', link: '/ro/sessions/python-for-testing/session-10' }
              ]
            }
          ],
          '/ro/sessions/embedded-hil/': [
            {
              text: 'Laboratorul Embedded & HIL',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/embedded-hil/syllabus' }]
            },
            {
              text: 'Modulul 0: Fundamente',
              items: [
                { text: 'Sesiunea 1: Trusa de matematică', link: '/ro/sessions/embedded-hil/session-1' },
                { text: 'Sesiunea 2: Sarcină, curent, tensiune & Ohm', link: '/ro/sessions/embedded-hil/session-2' },
                { text: 'Sesiunea 3: Scheme, Kirchhoff & divizorul', link: '/ro/sessions/embedded-hil/session-3' },
                { text: 'Sesiunea 4: Unități, prefixe, logaritmi & dB', link: '/ro/sessions/embedded-hil/session-4' },
                { text: 'Sesiunea 5: Semnale, RMS & True RMS', link: '/ro/sessions/embedded-hil/session-5' },
                { text: 'Sesiunea 6: ESD și siguranța la banc', link: '/ro/sessions/embedded-hil/session-6' }
              ]
            },
            {
              text: 'Modulul 1: Multimetrul UNI-T UT139C',
              items: [
                { text: 'Sesiunea 7: Arhitectura, bornele & siguranța', link: '/ro/sessions/embedded-hil/session-7' },
                { text: 'Sesiunea 8: Tensiune: DCV, ACV & impedanța', link: '/ro/sessions/embedded-hil/session-8' },
                { text: 'Sesiunea 9: Curent: șunt, burden & ESP32', link: '/ro/sessions/embedded-hil/session-9' },
                { text: 'Sesiunea 10: Rezistență, continuitate & diode', link: '/ro/sessions/embedded-hil/session-10' },
                { text: 'Sesiunea 11: Capacitate, Hz, REL/HOLD/MINMAX', link: '/ro/sessions/embedded-hil/session-11' },
                { text: 'Sesiunea 12: Incertitudine, CAT & mentenanță', link: '/ro/sessions/embedded-hil/session-12' }
              ]
            },
            {
              text: 'Modulul 2: Lipirea',
              items: [
                { text: 'Sesiunea 13: Letconul smart FNIRSI HS-02A', link: '/ro/sessions/embedded-hil/session-13' },
                { text: 'Sesiunea 14: Fizica lipiturii: aliaj, umezire & flux', link: '/ro/sessions/embedded-hil/session-14' },
                { text: 'Sesiunea 15: Vârfuri, temperatură & masă termică', link: '/ro/sessions/embedded-hil/session-15' },
                { text: 'Sesiunea 16: Dezlipirea cu tresă & reparații', link: '/ro/sessions/embedded-hil/session-16' },
                { text: 'Sesiunea 17: Bancul, sculele & igiena', link: '/ro/sessions/embedded-hil/session-17' },
                { text: 'Sesiunea 18: Practic: barele de pini & inspecția', link: '/ro/sessions/embedded-hil/session-18' }
              ]
            },
            {
              text: 'Modulul 3: Prototipare și pasive',
              items: [
                { text: 'Sesiunea 19: Breadboard, DuPont & crocodili', link: '/ro/sessions/embedded-hil/session-19' },
                { text: 'Sesiunea 20: Rezistorul ca piesă', link: '/ro/sessions/embedded-hil/session-20' },
                { text: 'Sesiunea 21: Limitare, pull-up & divizor', link: '/ro/sessions/embedded-hil/session-21' },
                { text: 'Sesiunea 22: Parazitii: decuplare, masă & bucle', link: '/ro/sessions/embedded-hil/session-22' },
                { text: 'Sesiunea 23: Practic: ESP32-S3 pe breadboard', link: '/ro/sessions/embedded-hil/session-23' }
              ]
            },
            {
              text: 'Modulul 4: ESP32-S3 N16R8',
              items: [
                { text: 'Sesiunea 24: Cipul, modulul și placa', link: '/ro/sessions/embedded-hil/session-24' },
                { text: 'Sesiunea 25: ESP-IDF și primul program', link: '/ro/sessions/embedded-hil/session-25' },
                { text: 'Sesiunea 26: GPIO: butonul și întreruperile', link: '/ro/sessions/embedded-hil/session-26' },
                { text: 'Sesiunea 27: ADC: zgomot, mediere, calibrare', link: '/ro/sessions/embedded-hil/session-27' },
                { text: 'Sesiunea 28: Serial și primul test pytest', link: '/ro/sessions/embedded-hil/session-28' },
                { text: 'Sesiunea 29: Practic: montaj verificat automat', link: '/ro/sessions/embedded-hil/session-29' }
              ]
            },
            {
              text: 'Modulul 5: Convertorul de nivel',
              items: [
                { text: 'Sesiunea 30: Nivelurile și canalul cu MOSFET', link: '/ro/sessions/embedded-hil/session-30' },
                { text: 'Sesiunea 31: Dinamica și limitele convertorului', link: '/ro/sessions/embedded-hil/session-31' },
                { text: 'Sesiunea 32: Practic: bucla verificată automat', link: '/ro/sessions/embedded-hil/session-32' }
              ]
            }
          ],
          '/ro/sessions/linux-for-testing/': [
            {
              text: 'Linux pentru Testare',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/linux-for-testing/syllabus' }]
            },
            {
              text: 'Modulul 1: Fundamente & Inspectare Log-uri',
              items: [
                { text: 'Sesiunea 1: Primii Pași & Navigarea în Fișiere', link: '/ro/sessions/linux-for-testing/session-1' },
                { text: 'Sesiunea 2: Inspectarea & Filtrarea Log-urilor', link: '/ro/sessions/linux-for-testing/session-2' }
              ]
            },
            {
              text: 'Modulul 2: Pipeline-uri & Permisiuni',
              items: [
                { text: 'Sesiunea 3: Pipeline-uri, Redirecționări & awk/sed', link: '/ro/sessions/linux-for-testing/session-3' },
                { text: 'Sesiunea 4: Permisiuni, Utilizatori & Securitate', link: '/ro/sessions/linux-for-testing/session-4' }
              ]
            },
            {
              text: 'Modulul 3: Procese, Rețea & Bash CI/CD',
              items: [
                { text: 'Sesiunea 5: Procese, Porturi & curl/jq', link: '/ro/sessions/linux-for-testing/session-5' },
                { text: 'Sesiunea 6: Bash Scripting QA & CI/CD', link: '/ro/sessions/linux-for-testing/session-6' }
              ]
            }
          ],
          '/ro/sessions/java-kotlin-for-testing/': [
            {
              text: 'Java vs. Kotlin pentru Testare',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/java-kotlin-for-testing/syllabus' }]
            },
            {
              text: 'Modulul 1: Fundamentele Limbajelor & Sintaxă Comparată',
              items: [
                { text: 'Sesiunea 1: Primii Pași în JVM — Sintaxă & Variabile', link: '/ro/sessions/java-kotlin-for-testing/session-1' },
                { text: 'Sesiunea 2: Structuri de Date & Colecții în Testare', link: '/ro/sessions/java-kotlin-for-testing/session-2' },
                { text: 'Sesiunea 3: Funcții, Metode & Gestiunea Erorilor', link: '/ro/sessions/java-kotlin-for-testing/session-3' },
                { text: 'Sesiunea 4: OOP & Data Classes în Testare', link: '/ro/sessions/java-kotlin-for-testing/session-4' }
              ]
            },
            {
              text: 'Modulul 2: Arhitectură de Testare & Framework-uri Moderne',
              items: [
                { text: 'Sesiunea 5: Unit Testing & Aserțiuni (JUnit 5 & Kotest)', link: '/ro/sessions/java-kotlin-for-testing/session-5' },
                { text: 'Sesiunea 6: Testarea API-urilor REST cu RestAssured', link: '/ro/sessions/java-kotlin-for-testing/session-6' },
                { text: 'Sesiunea 7: Page Object Model (Selenium & Playwright)', link: '/ro/sessions/java-kotlin-for-testing/session-7' },
                { text: 'Sesiunea 8: Proiect Final Capstone & Integrare CI/CD', link: '/ro/sessions/java-kotlin-for-testing/session-8' }
              ]
            }
          ],
          '/ro/sessions/seminar-selenium-webdriver-vs-selenide/': [
            {
              text: 'Ghid Seminar',
              items: [
                { text: 'Selenide vs. Selenium WebDriver', link: '/ro/sessions/seminar-selenium-webdriver-vs-selenide/seminar' }
              ]
            }
          ],
          '/ro/sessions/security-testing-owasp/': [
            {
              text: 'Security Testing Aplicat (OWASP)',
              items: [{ text: 'Syllabus Curs', link: '/ro/sessions/security-testing-owasp/syllabus' }]
            },
            {
              text: 'Modulul 1: Threat Modeling & HTTP Forensics',
              items: [
                { text: 'Sesiunea 1: Threat Modeling & Suprafața de Atac', link: '/ro/sessions/security-testing-owasp/session-1' },
                { text: 'Sesiunea 2: HTTP Forensics, Header-e & Hardening', link: '/ro/sessions/security-testing-owasp/session-2' }
              ]
            },
            {
              text: 'Modulul 2: Identitate, Sesiuni & Multi-Tenant RBAC',
              items: [
                { text: 'Sesiunea 3: Autentificare, Sesiuni & JWT', link: '/ro/sessions/security-testing-owasp/session-3' },
                { text: 'Sesiunea 4: Multi-Tenant RBAC, BOLA & BFLA', link: '/ro/sessions/security-testing-owasp/session-4' }
              ]
            },
            {
              text: 'Modulul 3: Injecții & Securitate Client-Side',
              items: [
                { text: 'Sesiunea 5: Injecții Server-Side (SQLi, NoSQLi, OS)', link: '/ro/sessions/security-testing-owasp/session-5' },
                { text: 'Sesiunea 6: XSS, CSRF, Clickjacking & File Uploads', link: '/ro/sessions/security-testing-owasp/session-6' }
              ]
            },
            {
              text: 'Modulul 4: Date, Business Logic & Security CI/CD',
              items: [
                { text: 'Sesiunea 7: Criptografie, PII, Race Conditions & SSRF', link: '/ro/sessions/security-testing-owasp/session-7' },
                { text: 'Sesiunea 8: SCA, Playwright Security Gates & Playbook', link: '/ro/sessions/security-testing-owasp/session-8' },
                { text: '🎓 Examen de Certificare & Diplomă Verificabilă', link: '/ro/sessions/security-testing-owasp/certification' }
              ]
            }
          ],
          '/ro/articles/': [
            {
              text: 'Articole & Ghiduri',
              items: [
                { text: 'Toate Articolele', link: '/ro/articles/' },
                { text: 'Anul Nou în producție', link: '/ro/articles/anul-nou-in-productie-testare-qa' },
                { text: 'Virtual threads la interviu', link: '/ro/articles/virtual-threads-java-interviu' },
                { text: 'Moș Crăciun în producție', link: '/ro/articles/mos-craciun-in-productie-testare-qa' },
                { text: 'Career Radar #01: piața QA, Java și AI', link: '/ro/articles/career-radar-01-piata-qa-java-ai' },
                { text: '10 scenarii de interviu QA', link: '/ro/articles/10-scenarii-interviu-qa-raspunsuri-senior' },
                { text: 'Plan de studiu ISTQB (30 zile)', link: '/ro/articles/plan-studiu-istqb-ctfl-30-zile' },
                { text: 'AI-ul nu a micșorat QA-ul', link: '/ro/articles/ai-nu-a-micsorat-qa-l-a-facut-mai-mare' },
                { text: 'Interviul QA în Era Agenților AI', link: '/ro/articles/interviu-qa-automation-era-agentilor-ai' },
                { text: 'QA Automation în 2029', link: '/ro/articles/qa-automation-2029-viitor' },
                { text: 'CNP-ul din Perspectiva QA', link: '/ro/articles/cnp-din-perspectiva-qa' },
                { text: 'Ghid Selectoare Playwright', link: '/ro/articles/ghid-selectoare-playwright' },
                { text: 'Testarea QA pentru LLM & AI', link: '/ro/articles/ghid-testare-qa-llm-ai' }
              ]
            }
          ]
        },
        footer: {
          message: 'Educație creată cu pasiune pentru excelență. · <a href="/ro/certificates.html">Certificatele mele</a> · <a href="/ro/verify.html">Verificare certificat</a> · <a href="/ro/privacy.html">Confidențialitate</a> · <a href="/ro/terms.html">Termeni și condiții</a> · <a href="/ro/delete-account.html">Ștergerea contului</a> · <a href="https://www.linkedin.com/company/qualiadept/" target="_blank" rel="noopener">LinkedIn</a>',
          copyright: '© 2026 QualiAdept · DATCU GEORGE-CRISTIAN PFA · CUI 53430793. Toate drepturile rezervate.'
        }
      }
    },
    en: {
      label: 'English',
      lang: 'en',
      link: '/en/',
      title: "QualiAdept",
      description: "Official QA training platform",
      themeConfig: {
        darkModeSwitchTitle: 'Switch to dark theme',
        lightModeSwitchTitle: 'Switch to light theme',
        outline: { level: [2, 3], label: 'In this session' },
        docFooter: { prev: 'Previous', next: 'Next' },
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Back to top',
        langMenuLabel: 'Change language',
        darkModeSwitchLabel: 'Appearance',
        skipToContentLabel: 'Skip to content',
        notFound: {
          title: 'PAGE NOT FOUND',
          quote: 'The link may be wrong or the page has moved. All courses and articles are on the home page.',
          linkLabel: 'Go to the home page',
          linkText: 'Back to the home page'
        },
        nav: [
          { text: 'Home', link: '/en/' },
          {
            text: 'Courses',
            items: [
              { text: 'Masterclass QA Manual <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/masterclass-qa-manual/syllabus' },
              { text: 'IT Made Easy for Everyone <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/it-made-easy/syllabus' },
              { text: 'TypeScript & Playwright <span class="nav-tier-badge nav-tier-premium">PRO</span>', link: '/en/sessions/premium/typescript-playwright/syllabus' },
              { text: 'Python for Testing <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/python-for-testing/syllabus' },
              { text: 'Linux for Testing <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/linux-for-testing/syllabus' },
              { text: 'Java vs. Kotlin for Testing <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/java-kotlin-for-testing/syllabus' },
              { text: 'AI Automation (n8n & RAG) <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/n8n-openai-rag/syllabus' },
              { text: 'Security Testing (OWASP Top 10) <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/security-testing-owasp/syllabus' },
              { text: 'Agentic Product Engineering Kit <span class="nav-tier-badge nav-tier-free">3 free</span> <span class="nav-tier-badge nav-tier-premium">PRO</span>', link: '/en/sessions/agentic-product-engineering/syllabus' },
              { text: 'Seminar Selenide vs. Selenium <span class="nav-tier-badge nav-tier-free">Free</span>', link: '/en/sessions/seminar-selenium-webdriver-vs-selenide/seminar' },
              { text: 'Embedded & HIL Lab <span class="nav-tier-badge nav-tier-free">Free</span> <span class="nav-tier-badge nav-tier-free">Beta</span>', link: '/en/sessions/embedded-hil/syllabus' }
            ]
          },
          { text: 'ISTQB Simulator', link: '/en/sessions/masterclass-qa-manual/istqb-simulator' },
          { text: 'Android App', link: '/en/android-app' },
          { text: 'Articles', link: '/en/articles/' },
          {
            text: 'Support',
            items: [
              { text: 'Buy Me a Coffee ☕', link: 'https://buymeacoffee.com/qualiadept' },
              { text: 'Shop (ISTQB Book & Mentoring)', link: 'https://buymeacoffee.com/qualiadept/extras' },
              { text: 'Email Support', link: 'mailto:george@qualiadept.eu' }
            ]
          },
          { text: 'Login', link: '/en/auth' },
          { text: 'Sign up', link: '/en/auth?mode=register&src=header' }
        ],
        sidebar: {
          '/en/sessions/it-made-easy/': [
            {
              text: 'Introduction',
              items: [{ text: 'Syllabus', link: '/en/sessions/it-made-easy/syllabus' }]
            },
            {
              text: 'Module 1: Hardware',
              items: [
                { text: 'Session 1: The Processor (CPU) - Architecture and Execution', link: '/en/sessions/it-made-easy/session-1' },
                { text: 'Session 2: Memory Hierarchy and Buses', link: '/en/sessions/it-made-easy/session-2' }
              ]
            },
            {
              text: 'Module 2: Digital Logic and Basic Software',
              items: [
                { text: 'Session 3: The Binary Universe and Logic Gates', link: '/en/sessions/it-made-easy/session-3' },
                { text: 'Session 4: The Operating System - Chaos Management', link: '/en/sessions/it-made-easy/session-4' }
              ]
            },
            {
              text: 'Module 3: From Code to Image',
              items: [
                { text: 'Session 5: Programming Languages, Compilation and Execution', link: '/en/sessions/it-made-easy/session-5' },
                { text: 'Session 6: Graphics, Peripherals and Interface', link: '/en/sessions/it-made-easy/session-6' }
              ]
            },
            {
              text: 'Module 4: Interconnected World & Modern Tech',
              items: [
                { text: 'Session 7: Networks, Internet and Protocols', link: '/en/sessions/it-made-easy/session-7' },
                { text: 'Session 8: Cloud, Cryptography and Artificial Intelligence', link: '/en/sessions/it-made-easy/session-8' }
              ]
            }
          ],
          '/en/sessions/n8n-openai-rag/': [
            {
              text: 'AI Automation',
              items: [{ text: 'Syllabus', link: '/en/sessions/n8n-openai-rag/syllabus' }]
            },
            {
              text: 'Study Modules',
              items: [
                { text: 'Session 1: Introduction to n8n', link: '/en/sessions/n8n-openai-rag/session-1' },
                { text: 'Session 2: Integrating OpenAI APIs into n8n', link: '/en/sessions/n8n-openai-rag/session-2' },
                { text: 'Session 3: Vector Basis and Embeddings', link: '/en/sessions/n8n-openai-rag/session-3' },
                { text: 'Session 4: Building the Autonomous AI Agent (RAG Architecture)', link: '/en/sessions/n8n-openai-rag/session-4' },
                { text: 'Session 5: Notifications, Alerts, and the Capstone Project', link: '/en/sessions/n8n-openai-rag/session-5' },
                { text: 'Session 6: Presentations, Code Review and Scaling', link: '/en/sessions/n8n-openai-rag/session-6' }
              ]
            }
          ],
          '/en/sessions/masterclass-qa-manual/': [
            {
              text: 'Introduction',
              items: [
                { text: 'Syllabus', link: '/en/sessions/masterclass-qa-manual/syllabus' },
                { text: 'ISTQB Exam Simulator (3,800+ Q)', link: '/en/sessions/masterclass-qa-manual/istqb-simulator' }
              ]
            },
            {
              text: 'Module 1: Fundamentals and Tester Mindset',
              items: [
                { text: 'Session 1: Core Concepts and the Psychology of Testing', link: '/en/sessions/masterclass-qa-manual/session-1' },
                { text: 'Session 1.2: The 7 Principles of Testing (Self-Study)', link: '/en/sessions/masterclass-qa-manual/session-1-2' },
                { text: 'Session 2: Test Planning (Test Plan)', link: '/en/sessions/masterclass-qa-manual/session-2' },
                { text: 'Session 3: Static Testing', link: '/en/sessions/masterclass-qa-manual/session-3' }
              ]
            },
            {
              text: 'Module 2: Test Design and Management',
              items: [
                { text: 'Session 4: Introduction to Jira & Test Management', link: '/en/sessions/masterclass-qa-manual/session-4' },
                { text: 'Session 5: Black-box Techniques (Test Design)', link: '/en/sessions/masterclass-qa-manual/session-5' },
                { text: 'Session 6: Introduction to White-box Testing', link: '/en/sessions/masterclass-qa-manual/session-6' }
              ]
            },
            {
              text: 'Module 3: Web and API Testing',
              items: [
                { text: 'Session 7: GUI Testing – Testing the Graphical User Interface', link: '/en/sessions/masterclass-qa-manual/session-7' },
                { text: 'Session 8: API Testing Fundamentals and Postman', link: '/en/sessions/masterclass-qa-manual/session-8' },
                { text: 'Session 9: Advanced Testing in Postman', link: '/en/sessions/masterclass-qa-manual/session-9' },
                { text: 'Session 10: Running Collections with Newman', link: '/en/sessions/masterclass-qa-manual/session-10' }
              ]
            },
            {
              text: 'Module 4: Database Testing (SQL)',
              items: [
                { text: 'Session 11: Relational Database Theory', link: '/en/sessions/masterclass-qa-manual/session-11' },
                { text: 'Session 12: DDL Practice – Building the Database Structure', link: '/en/sessions/masterclass-qa-manual/session-12' },
                { text: 'Session 13: DML Practice – Populating and Modifying Data', link: '/en/sessions/masterclass-qa-manual/session-13' },
                { text: 'Session 14: DQL in Practice – Querying Data with SELECT', link: '/en/sessions/masterclass-qa-manual/session-14' }
              ]
            },
            {
              text: 'Module 5: Career Preparation and Certification',
              items: [
                { text: 'Session 15: ISTQB Foundation Level Preparation (CTFL v4.0)', link: '/en/sessions/masterclass-qa-manual/session-15' },
                { text: 'ISTQB CTFL v4.0 Exam Simulator (Live)', link: '/en/sessions/masterclass-qa-manual/istqb-simulator' },
                { text: 'Final Project: End-to-End Testing of a Real Application', link: '/en/sessions/masterclass-qa-manual/final-project' }
              ]
            }
          ],
          '/en/sessions/agentic-product-engineering/': [
            {
              text: 'Agentic Product Engineering Kit',
              items: [{ text: 'Syllabus', link: '/en/sessions/agentic-product-engineering/syllabus' }]
            },
            {
              text: 'Free sessions',
              items: [
                { text: "Session 1: The Reset & Token Economics", link: '/en/sessions/agentic-product-engineering/session-1' },
                { text: "Session 2: LLM “Psychology”, Context & Enterprise Security", link: '/en/sessions/agentic-product-engineering/session-2' },
                { text: "Session 3: Agentic Harness — Your First AGENTS.md (3-Lite)", link: '/en/sessions/agentic-product-engineering/session-3-lite' }
              ]
            },
            {
              text: 'PRO modules',
              items: [
                { text: "Module 3 PRO · Session 3.1: The Full Harness Across Every Tool 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-3' },
                { text: "Module 3 PRO · Session 3.2: Spec-Driven Development and 5 Skills 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-3-2' },
                { text: "Module 4: Quality Control at 5x Speed — Adversarial Review & PR Risk Classifier 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-4' },
                { text: "Module 5: Vibe Fixing, Sandboxes for Non-Technical Teams & Ground-Level Migrations 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-5' },
                { text: "Module 6: The Pod of 3, Coherence Engineering & Human Skills 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-6' },
                { text: "Module 7: 10x Learning, System Design & the “First 500 RON” Challenge 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-7' }
              ]
            }
          ],
          '/en/sessions/premium/agentic-product-engineering/': [
            {
              text: 'Agentic Product Engineering Kit',
              items: [{ text: 'Syllabus', link: '/en/sessions/agentic-product-engineering/syllabus' }]
            },
            {
              text: 'Free sessions',
              items: [
                { text: "Session 1: The Reset & Token Economics", link: '/en/sessions/agentic-product-engineering/session-1' },
                { text: "Session 2: LLM “Psychology”, Context & Enterprise Security", link: '/en/sessions/agentic-product-engineering/session-2' },
                { text: "Session 3: Agentic Harness — Your First AGENTS.md (3-Lite)", link: '/en/sessions/agentic-product-engineering/session-3-lite' }
              ]
            },
            {
              text: 'PRO modules',
              items: [
                { text: "Module 3 PRO · Session 3.1: The Full Harness Across Every Tool 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-3' },
                { text: "Module 3 PRO · Session 3.2: Spec-Driven Development and 5 Skills 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-3-2' },
                { text: "Module 4: Quality Control at 5x Speed — Adversarial Review & PR Risk Classifier 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-4' },
                { text: "Module 5: Vibe Fixing, Sandboxes for Non-Technical Teams & Ground-Level Migrations 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-5' },
                { text: "Module 6: The Pod of 3, Coherence Engineering & Human Skills 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-6' },
                { text: "Module 7: 10x Learning, System Design & the “First 500 RON” Challenge 🔒", link: '/en/sessions/premium/agentic-product-engineering/session-7' }
              ]
            }
          ],
          '/en/sessions/premium/typescript-playwright/': [
            {
              text: 'TypeScript & Playwright (Premium)',
              items: [
                { text: 'Syllabus', link: '/en/sessions/premium/typescript-playwright/syllabus' },
                { text: '🗓️ Course Schedule & Agenda', link: '/en/sessions/premium/typescript-playwright/schedule' },
                { text: 'Session 1: Web architecture, DOM structure and HTML fundamentals', link: '/en/sessions/premium/typescript-playwright/session-1' },
                { text: 'Session 2: Modern CSS and DOM Selectors', link: '/en/sessions/premium/typescript-playwright/session-2' },
                { text: 'Session 3: JavaScript for QA Automation', link: '/en/sessions/premium/typescript-playwright/session-3' },
                { text: 'Session 4: DOM Manipulation with JavaScript', link: '/en/sessions/premium/typescript-playwright/session-4' },
                { text: 'Session 5: Asynchronous JavaScript', link: '/en/sessions/premium/typescript-playwright/session-5' },
                { text: 'Session 6: Practical Workshop — Finalizing the "Task Tracker" Application', link: '/en/sessions/premium/typescript-playwright/session-6' },
                { text: 'Session 7: Static Typing (TypeScript)', link: '/en/sessions/premium/typescript-playwright/session-7' },
                { text: 'Session 8: Advanced TS Structures and OOP (Preparing for POM)', link: '/en/sessions/premium/typescript-playwright/session-8' },
                { text: 'Session 9: Playwright Setup and Architecture', link: '/en/sessions/premium/typescript-playwright/session-9' },
                { text: 'Session 10: Navigation and Basic Actions', link: '/en/sessions/premium/typescript-playwright/session-10' },
                { text: 'Session 11: Locator Philosophy (Locators)', link: '/en/sessions/premium/typescript-playwright/session-11' },
                { text: 'Session 12: Web-First Assertions (expect)', link: '/en/sessions/premium/typescript-playwright/session-12' }
              ]
            }
          ],
          '/en/sessions/python-for-testing/': [
            {
              text: 'Python for Testing',
              items: [{ text: 'Syllabus', link: '/en/sessions/python-for-testing/syllabus' }]
            },
            {
              text: 'Module 1: Python Core Essentials for QA',
              items: [
                { text: 'Session 1: First Steps in Python & Data Types', link: '/en/sessions/python-for-testing/session-1' },
                { text: 'Session 2: Data Structures & Control Flow', link: '/en/sessions/python-for-testing/session-2' },
                { text: 'Session 3: Functions, Error Handling & File I/O', link: '/en/sessions/python-for-testing/session-3' }
              ]
            },
            {
              text: 'Module 2: Object-Oriented Programming (OOP) for Testing',
              items: [
                { text: 'Session 4: Classes, Objects, and Relationships', link: '/en/sessions/python-for-testing/session-4' }
              ]
            },
            {
              text: 'Module 3: Test Engine (pytest) & REST API Testing',
              items: [
                { text: 'Session 5: Pytest Fundamentals & Native Assertions', link: '/en/sessions/python-for-testing/session-5' },
                { text: 'Session 6: Fixtures, Parametrization & Configuration', link: '/en/sessions/python-for-testing/session-6' },
                { text: 'Session 7: Automated REST API Testing', link: '/en/sessions/python-for-testing/session-7' }
              ]
            },
            {
              text: 'Module 4: Web UI Automation (Selenium & Selene)',
              items: [
                { text: 'Session 8: Selenium WebDriver & Locator Strategies', link: '/en/sessions/python-for-testing/session-8' },
                { text: 'Session 9: Explicit Waits & Advanced Interactions', link: '/en/sessions/python-for-testing/session-9' },
                { text: 'Session 10: Selene, POM, Allure & GitHub Actions', link: '/en/sessions/python-for-testing/session-10' }
              ]
            }
          ],
          '/en/sessions/embedded-hil/': [
            {
              text: 'Embedded & HIL Lab',
              items: [{ text: 'Syllabus', link: '/en/sessions/embedded-hil/syllabus' }]
            },
            {
              text: 'Module 0: Foundations',
              items: [
                { text: 'Session 1: The maths toolkit', link: '/en/sessions/embedded-hil/session-1' },
                { text: 'Session 2: Charge, current, voltage & Ohm', link: '/en/sessions/embedded-hil/session-2' },
                { text: 'Session 3: Schematics, Kirchhoff & dividers', link: '/en/sessions/embedded-hil/session-3' },
                { text: 'Session 4: Units, prefixes, logs & dB', link: '/en/sessions/embedded-hil/session-4' },
                { text: 'Session 5: Signals, RMS & True RMS', link: '/en/sessions/embedded-hil/session-5' },
                { text: 'Session 6: ESD and bench safety', link: '/en/sessions/embedded-hil/session-6' }
              ]
            },
            {
              text: 'Module 1: The UNI-T UT139C multimeter',
              items: [
                { text: 'Session 7: Architecture, jacks & safety', link: '/en/sessions/embedded-hil/session-7' },
                { text: 'Session 8: Voltage: DCV, ACV & impedance', link: '/en/sessions/embedded-hil/session-8' },
                { text: 'Session 9: Current: shunt, burden & ESP32', link: '/en/sessions/embedded-hil/session-9' },
                { text: 'Session 10: Resistance, continuity & diodes', link: '/en/sessions/embedded-hil/session-10' },
                { text: 'Session 11: Capacitance, Hz, REL/HOLD/MINMAX', link: '/en/sessions/embedded-hil/session-11' },
                { text: 'Session 12: Uncertainty, CAT & maintenance', link: '/en/sessions/embedded-hil/session-12' }
              ]
            },
            {
              text: 'Module 2: Soldering',
              items: [
                { text: 'Session 13: The FNIRSI HS-02A smart iron', link: '/en/sessions/embedded-hil/session-13' },
                { text: 'Session 14: Joint physics: alloy, wetting & flux', link: '/en/sessions/embedded-hil/session-14' },
                { text: 'Session 15: Tips, temperature & thermal mass', link: '/en/sessions/embedded-hil/session-15' },
                { text: 'Session 16: Desoldering with wick & repairs', link: '/en/sessions/embedded-hil/session-16' },
                { text: 'Session 17: Bench, tools & hygiene', link: '/en/sessions/embedded-hil/session-17' },
                { text: 'Session 18: Hands-on: pin headers & inspection', link: '/en/sessions/embedded-hil/session-18' }
              ]
            },
            {
              text: 'Module 3: Prototyping and passives',
              items: [
                { text: 'Session 19: Breadboard, DuPont & clips', link: '/en/sessions/embedded-hil/session-19' },
                { text: 'Session 20: The resistor as a component', link: '/en/sessions/embedded-hil/session-20' },
                { text: 'Session 21: Current limiting, pull-ups & dividers', link: '/en/sessions/embedded-hil/session-21' },
                { text: 'Session 22: Parasitics: decoupling, ground & loops', link: '/en/sessions/embedded-hil/session-22' },
                { text: 'Session 23: Hands-on: ESP32-S3 on a breadboard', link: '/en/sessions/embedded-hil/session-23' }
              ]
            },
            {
              text: 'Module 4: ESP32-S3 N16R8',
              items: [
                { text: 'Session 24: Chip, module and board', link: '/en/sessions/embedded-hil/session-24' },
                { text: 'Session 25: ESP-IDF and the first program', link: '/en/sessions/embedded-hil/session-25' },
                { text: 'Session 26: GPIO: button and interrupts', link: '/en/sessions/embedded-hil/session-26' },
                { text: 'Session 27: ADC: noise, averaging, calibration', link: '/en/sessions/embedded-hil/session-27' },
                { text: 'Session 28: Serial and the first pytest', link: '/en/sessions/embedded-hil/session-28' },
                { text: 'Session 29: Hands-on: automated fixture', link: '/en/sessions/embedded-hil/session-29' }
              ]
            },
            {
              text: 'Module 5: The level shifter',
              items: [
                { text: 'Session 30: Levels and the MOSFET channel', link: '/en/sessions/embedded-hil/session-30' },
                { text: 'Session 31: Shifter dynamics and limits', link: '/en/sessions/embedded-hil/session-31' },
                { text: 'Session 32: Hands-on: automated loop', link: '/en/sessions/embedded-hil/session-32' }
              ]
            }
          ],
          '/en/sessions/linux-for-testing/': [
            {
              text: 'Linux for Testing',
              items: [{ text: 'Syllabus', link: '/en/sessions/linux-for-testing/syllabus' }]
            },
            {
              text: 'Module 1: Foundations & Log Inspection',
              items: [
                { text: 'Session 1: First Steps & Filesystem Navigation', link: '/en/sessions/linux-for-testing/session-1' },
                { text: 'Session 2: Inspecting & Filtering Server Logs', link: '/en/sessions/linux-for-testing/session-2' }
              ]
            },
            {
              text: 'Module 2: Pipelines & Permissions',
              items: [
                { text: 'Session 3: Pipelines, Redirection & awk/sed', link: '/en/sessions/linux-for-testing/session-3' },
                { text: 'Session 4: Permissions, Users & Security', link: '/en/sessions/linux-for-testing/session-4' }
              ]
            },
            {
              text: 'Module 3: Processes, Networking & Bash CI/CD',
              items: [
                { text: 'Session 5: Processes, Ports & curl/jq', link: '/en/sessions/linux-for-testing/session-5' },
                { text: 'Session 6: Bash Scripting for QA & CI/CD', link: '/en/sessions/linux-for-testing/session-6' }
              ]
            }
          ],
          '/en/sessions/java-kotlin-for-testing/': [
            {
              text: 'Java vs. Kotlin for Testing',
              items: [{ text: 'Syllabus', link: '/en/sessions/java-kotlin-for-testing/syllabus' }]
            },
            {
              text: 'Module 1: Language Foundations & Syntax Comparison',
              items: [
                { text: 'Session 1: First Steps in the JVM — Syntax & Variables', link: '/en/sessions/java-kotlin-for-testing/session-1' },
                { text: 'Session 2: Data Structures & Collections in Testing', link: '/en/sessions/java-kotlin-for-testing/session-2' },
                { text: 'Session 3: Functions, Methods & Error Handling', link: '/en/sessions/java-kotlin-for-testing/session-3' },
                { text: 'Session 4: OOP & Data Classes in Testing', link: '/en/sessions/java-kotlin-for-testing/session-4' }
              ]
            },
            {
              text: 'Module 2: Test Architecture & Modern Frameworks',
              items: [
                { text: 'Session 5: Unit Testing & Assertions (JUnit 5 & Kotest)', link: '/en/sessions/java-kotlin-for-testing/session-5' },
                { text: 'Session 6: REST API Testing with RestAssured', link: '/en/sessions/java-kotlin-for-testing/session-6' },
                { text: 'Session 7: Page Object Model (Selenium & Playwright)', link: '/en/sessions/java-kotlin-for-testing/session-7' },
                { text: 'Session 8: Final Capstone Project & CI/CD Integration', link: '/en/sessions/java-kotlin-for-testing/session-8' }
              ]
            }
          ],
          '/en/sessions/seminar-selenium-webdriver-vs-selenide/': [
            {
              text: 'Seminar Guide',
              items: [
                { text: 'Selenide vs. Selenium WebDriver', link: '/en/sessions/seminar-selenium-webdriver-vs-selenide/seminar' }
              ]
            }
          ],
          '/en/sessions/security-testing-owasp/': [
            {
              text: 'Applied Security Testing (OWASP)',
              items: [{ text: 'Syllabus', link: '/en/sessions/security-testing-owasp/syllabus' }]
            },
            {
              text: 'Module 1: Threat Modeling & HTTP Forensics',
              items: [
                { text: 'Session 1: Threat Modeling & Attack Surface', link: '/en/sessions/security-testing-owasp/session-1' },
                { text: 'Session 2: HTTP Forensics, Headers & Hardening', link: '/en/sessions/security-testing-owasp/session-2' }
              ]
            },
            {
              text: 'Module 2: Identity, Sessions & Multi-Tenant RBAC',
              items: [
                { text: 'Session 3: Auth Resilience, Sessions & JWT', link: '/en/sessions/security-testing-owasp/session-3' },
                { text: 'Session 4: Multi-Tenant RBAC, BOLA & BFLA', link: '/en/sessions/security-testing-owasp/session-4' }
              ]
            },
            {
              text: 'Module 3: Injections & Client-Side Security',
              items: [
                { text: 'Session 5: Server-Side Injections (SQLi, NoSQLi, OS)', link: '/en/sessions/security-testing-owasp/session-5' },
                { text: 'Session 6: XSS, CSRF, Clickjacking & File Uploads', link: '/en/sessions/security-testing-owasp/session-6' }
              ]
            },
            {
              text: 'Module 4: Data, Business Logic & Security CI/CD',
              items: [
                { text: 'Session 7: Crypto, PII, Race Conditions & SSRF', link: '/en/sessions/security-testing-owasp/session-7' },
                { text: 'Session 8: SCA, Playwright Security Gates & Playbook', link: '/en/sessions/security-testing-owasp/session-8' },
                { text: '🎓 Certification Exam & Verifiable Certificate', link: '/en/sessions/security-testing-owasp/certification' }
              ]
            }
          ],
          '/en/articles/': [
            {
              text: 'Articles & Guides',
              items: [
                { text: 'All Articles', link: '/en/articles/' },
                { text: 'New Year in Production', link: '/en/articles/new-year-in-production-qa-testing' },
                { text: 'Virtual Threads in the Interview', link: '/en/articles/java-virtual-threads-interview' },
                { text: 'Santa in Production', link: '/en/articles/santa-in-production-qa-testing' },
                { text: 'Career Radar #01: QA, Java & AI Market', link: '/en/articles/career-radar-01-qa-java-ai-market' },
                { text: '10 QA Interview Scenarios', link: '/en/articles/10-real-world-qa-interview-scenarios' },
                { text: 'ISTQB 30-Day Study Plan', link: '/en/articles/istqb-ctfl-30-day-study-plan' },
                { text: 'AI Didn\'t Shrink QA', link: '/en/articles/ai-didnt-shrink-qa-it-made-it-bigger' },
                { text: 'QA Interview in the Age of Agents', link: '/en/articles/qa-automation-interview-ai-agents' },
                { text: 'QA Automation in 2029', link: '/en/articles/qa-automation-in-2029' },
                { text: 'Romanian CNP QA Guide', link: '/en/articles/romanian-cnp-qa-perspective' },
                { text: 'Playwright Selectors Guide', link: '/en/articles/playwright-selector-guide' },
                { text: 'QA Testing for LLMs and AI', link: '/en/articles/qa-testing-for-llms-and-ai' }
              ]
            }
          ]
        },
        footer: {
          message: 'Education created with passion for excellence. · <a href="/en/certificates.html">My certificates</a> · <a href="/en/verify.html">Verify a certificate</a> · <a href="/en/privacy.html">Privacy</a> · <a href="/en/terms.html">Terms</a> · <a href="/en/delete-account.html">Delete account</a> · <a href="https://www.linkedin.com/company/qualiadept/" target="_blank" rel="noopener">LinkedIn</a>',
          copyright: '© 2026 QualiAdept · DATCU GEORGE-CRISTIAN PFA · CUI 53430793. All rights reserved.'
        }
      }
    }
  },

  themeConfig: {
    // P1-2b: the logo is the wordmark "QualiAdept" with Q and A in blue
    logo: { light: '/logo-wordmark.svg', dark: '/logo-wordmark-dark.svg', alt: 'QualiAdept' },
    siteTitle: false,
    search: {
      provider: 'local',
      // P3-3: search box in Romanian on the Romanian pages (root locale); English stays the default
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: 'Caută', buttonAriaLabel: 'Caută' },
              modal: {
                displayDetails: 'Arată lista detaliată',
                resetButtonTitle: 'Șterge căutarea',
                backButtonTitle: 'Închide căutarea',
                noResultsText: 'Niciun rezultat pentru',
                footer: {
                  selectText: 'deschide',
                  selectKeyAriaLabel: 'Enter',
                  navigateText: 'navighează',
                  navigateUpKeyAriaLabel: 'săgeată sus',
                  navigateDownKeyAriaLabel: 'săgeată jos',
                  closeText: 'închide',
                  closeKeyAriaLabel: 'Escape'
                }
              }
            }
          }
        }
      }
    },
    outline: { level: [2, 3], label: 'În această sesiune' },
    docFooter: { prev: 'Înapoi', next: 'Înainte' },
  }
})
