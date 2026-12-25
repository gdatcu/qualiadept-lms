// Central configuration for community support, Buy Me a Coffee & Shop integration
import { COURSES_CATALOG } from './coursesCatalog.mjs'

// Course counts come from the catalog so the support copy never drifts (25 Dec 2026).
const COURSE_COUNT = COURSES_CATALOG.length
const FREE_COURSE_COUNT = COURSES_CATALOG.filter((c) => !c.isPro && !c.freemium).length

// QualiAdept company page on LinkedIn (footer, lesson end, articles, certificate "Add to profile").
export const LINKEDIN_PAGE_URL = 'https://www.linkedin.com/company/qualiadept/'
export const LINKEDIN_ORGANIZATION_ID = '106321763'
export const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/qualiadept'
export const BUY_ME_A_COFFEE_SHOP_URL = 'https://buymeacoffee.com/qualiadept/extras'

export const SUPPORT_COPY = {
  ro: {
    kicker: 'PROIECT INDEPENDENT · FĂRĂ RECLAME',
    bannerTitle: 'Susține educația QA gratuită cu o cafea',
    bannerDesc:
      `${FREE_COURSE_COUNT} din ${COURSE_COUNT} cursuri, compilatoarele interactive din browser și Simulatorul ISTQB CTFL v4.0 (3.880+ întrebări) sunt 100% gratuite. Dacă QualiAdept ți-a economisit timp sau te-a ajutat la interviu, o cafea ne ajută să ținem serverele live și să adăugăm lecții noi.`,
    bannerCta: 'Oferă o cafea pe Buy Me a Coffee',
    bannerShopCta: 'Vezi Shop: Caiet ISTQB 120 Q & Mentorat →',
    bannerNote: '100% opțional · Card, Apple Pay & Google Pay prin Stripe',
    simPassKicker: 'AI PROMOVAT SIMULAREA ISTQB 🎉',
    simPassTitle: 'Te-a ajutat simulatorul să te pregătești de examen?',
    simPassDesc:
      'Peste 3.880 de întrebări ISTQB CTFL v4.0 bilingve, gratuite și fără reclame. Ne poți susține cu o cafea sau poți lua Caietul Printabil cu 120 de întrebări unice (74 pagini EN+RO) pentru studiul offline.',
    simStudyKicker: 'ANTRENAMENT 100% GRATUIT',
    simStudyTitle: 'Îți place simulatorul ISTQB CTFL v4.0?',
    simStudyDesc:
      'Menținem simulatorul cu 3.880+ întrebări deschis gratuit pentru comunitatea QA. Dacă vrei să ne susții, ne poți oferi o cafea sau poți descărca Caietul Printabil cu 3 examene complete (120 Q · EN+RO).',
    simWorkbookCta: 'Caiet Printabil 120 Q (€19)',
    docKicker: 'RESURSĂ 100% GRATUITĂ',
    docTitle: 'Ți-a fost utilă această lecție?',
    docDesc:
      'QualiAdept rămâne independentă și fără reclame cu sprijinul comunității. O cafea ne ajută să publicăm noi cursuri, exerciții și simulări.',
    asideTitle: 'Susține QualiAdept',
    asideDesc: '100% gratuit și fără reclame datorită comunității.',
    asideCta: 'Oferă o cafea ☕',
    asideShopCta: 'Shop: Caiet ISTQB & Mentorat →',
    compactCta: 'Susține cu o cafea',
    trustPills: ['Fără reclame', `${FREE_COURSE_COUNT} cursuri gratuite`, '3.880+ întrebări ISTQB']
  },
  en: {
    kicker: 'INDEPENDENT PROJECT · AD-FREE',
    bannerTitle: 'Fuel free QA education with a coffee',
    bannerDesc:
      `${FREE_COURSE_COUNT} of ${COURSE_COUNT} courses, in-browser interactive labs, and the ISTQB CTFL v4.0 Exam Simulator (3,880+ questions) are 100% free. If QualiAdept saved you time or helped you land a QA role, buying a coffee keeps the servers running and new lessons shipping.`,
    bannerCta: 'Support on Buy Me a Coffee',
    bannerShopCta: 'Explore Shop: 120Q ISTQB Book & Mentoring →',
    bannerNote: '100% optional · Card, Apple Pay & Google Pay via Stripe',
    simPassKicker: 'YOU PASSED THE ISTQB SIMULATION 🎉',
    simPassTitle: 'Did this simulator help you get exam-ready?',
    simPassDesc:
      'Over 3,880 bilingual ISTQB CTFL v4.0 questions, completely free and ad-free. Support us with a coffee or grab the 74-page Printable 120-Question Workbook (EN + RO) for offline exam prep.',
    simStudyKicker: '100% FREE EXAM PREP',
    simStudyTitle: 'Finding the ISTQB CTFL v4.0 Simulator useful?',
    simStudyDesc:
      'We keep the 3,880+ question simulator open and ad-free for the QA community. Support us with a coffee or download the 3-Exam Printable Workbook (120 unique Q · EN + RO).',
    simWorkbookCta: '120-Q Printable Book (€19)',
    docKicker: '100% FREE RESOURCE',
    docTitle: 'Found this lesson helpful?',
    docDesc:
      'QualiAdept stays independent and ad-free thanks to community support. A coffee helps us build new labs, articles, and exam simulations.',
    asideTitle: 'Support QualiAdept',
    asideDesc: '100% free & ad-free thanks to community support.',
    asideCta: 'Buy a coffee ☕',
    asideShopCta: 'Shop: ISTQB Book & Mentoring →',
    compactCta: 'Buy us a coffee',
    trustPills: ['Zero ads', `${FREE_COURSE_COUNT} free courses`, '3,880+ ISTQB questions']
  }
}
