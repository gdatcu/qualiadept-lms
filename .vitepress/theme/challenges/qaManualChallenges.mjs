/**
 * Masterclass QA Manual — 51 Interleaved Interactive Challenges (3 per lesson × 17 lessons, RO & EN)
 * Modes: 'choice' | 'multi' | 'spot' | 'input' | 'order'
 */
export const QA_MANUAL_CHALLENGES = {
  // ================= SESSION 1: FUNDAMENTALS & PSYCHOLOGY =================
  'qa-s1-1': {
    mode: 'order',
    tag: 'ISTQB · Lanțul Calității',
    ro: {
      title: 'Lanțul Cauzal al Defectelor (Error → Defect → Failure)',
      prompt: 'Pune în ordinea cronologică exactă cele 3 verigi care duc la un incident în producție:',
      steps: ['Error (Greșeala umană a programatorului)', 'Defect / Bug (Cod greșit scris în aplicație)', 'Failure (Eșec observabil de utilizator la rulare)'],
      hint: 'Totul începe în mintea omului, ajunge în cod și abia la execuție se manifestă vizibil.',
      explanation: 'Conform ISTQB: o greșeală umană (Error) introduce un Defect (Bug) în cod, care la execuție poate produce un Failure observabil.'
    },
    en: {
      title: 'The Defect Causal Chain (Error → Defect → Failure)',
      prompt: 'Place the 3 links leading to a production incident in exact chronological order:',
      steps: ['Error (Human mistake by developer)', 'Defect / Bug (Faulty code written in software)', 'Failure (Observable misbehavior at runtime)'],
      hint: 'It starts in a human mind, enters the code, and manifests when executed.',
      explanation: 'Per ISTQB: a human Error introduces a Defect (Bug) into the code, which when executed may cause an observable Failure.'
    }
  },
  'qa-s1-2': {
    mode: 'choice',
    tag: 'ISTQB · Verificare vs Validare',
    answer: 1,
    ro: {
      title: 'Verificare vs. Validare în practică',
      prompt: 'Ai testat un formular de checkout și respectă 100% specificația Jira, dar clienții reali abandonează coșul pentru că nu găsesc butonul „Plătește”. Ce a eșuat?',
      options: ['Verificarea (nu am construit produsul conform specificației)', 'Validarea (nu am construit produsul potrivit pentru nevoia reală a utilizatorului)', 'Testarea de performanță', 'Compilarea aplicației'],
      hint: 'Verificare = „Construim corect produsul?”; Validare = „Construim produsul potrivit?”',
      explanation: 'Verificarea a trecut (respectă specificația), dar Validarea a eșuat — produsul nu rezolvă intuitiv nevoia reală a clientului.'
    },
    en: {
      title: 'Verification vs. Validation in Practice',
      prompt: 'A checkout form matches the Jira spec 100%, yet real shoppers abandon carts because they cannot find the "Pay" button. What failed?',
      options: ['Verification (building the product right)', 'Validation (building the right product for real user needs)', 'Performance testing', 'Code compilation'],
      hint: 'Verification = "Are we building the product right?"; Validation = "Are we building the right product?"',
      explanation: 'Verification passed (matches the spec), but Validation failed because the product fails real-world user expectations.'
    }
  },
  'qa-s1-3': {
    mode: 'choice',
    tag: 'Psihologia Testării · Comunicare',
    answer: 2,
    ro: {
      title: 'Cum raportezi un bug critic fără să creezi conflict cu un developer?',
      prompt: 'Ai găsit un bug grav în codul colegului tău. Care formulare este cea mai profesionistă?',
      options: [
        '„Iar ai stricat checkout-ul, nu ai testat deloc!”',
        '„Codul tău are un bug evident, repară-l urgent.”',
        '„Pe staging, la aplicarea voucherului QA20 pe un coș de 100 RON, totalul afișat este 120 RON în loc de 80 RON. Am atașat pașii și log-ul API.”',
        'Nu raportez bug-ul ca să nu îl supăr.'
      ],
      hint: 'Atacă defectul cu fapte obiective, nu persoana.',
      explanation: 'Comunicarea QA eficientă este obiectivă, factuală și constructivă: mediu, pași, rezultat actual vs. așteptat, dovezi.'
    },
    en: {
      title: 'Reporting a Critical Bug Without Triggering Conflict',
      prompt: 'You found a serious defect in a teammate’s code. Which phrasing is most professional?',
      options: [
        '"You broke checkout again, didn’t you test at all?"',
        '"Your code has an obvious bug, fix it ASAP."',
        '"On staging, applying voucher QA20 to a 100 RON cart displays 120 RON instead of 80 RON. Steps and API log attached."',
        'Skip reporting it to avoid tension.'
      ],
      hint: 'Focus objectively on facts and behavior, never on the person.',
      explanation: 'Effective QA communication is factual, neutral, and actionable: environment, repro steps, actual vs. expected, and evidence.'
    }
  },

  // ================= SESSION 1.2: 7 TESTING PRINCIPLES =================
  'qa-s1p2-1': {
    mode: 'choice',
    tag: 'ISTQB · Cele 7 Principii',
    answer: 0,
    ro: {
      title: 'Principiul „Testarea Exhaustivă este Imposibilă”',
      prompt: 'Un formular are 10 câmpuri, fiecare cu 20 de valori posibile (20¹⁰ combinații). Ce abordare aplică un QA profesionist?',
      options: [
        'Prioritizare bazată pe risc + tehnici de design (EP, BVA, Pairwise)',
        'Încearcă să testeze manual toate cele 20¹⁰ combinații',
        'Testează un singur caz happy-path și închide sprint-ul',
        'Renunță la testare pentru că nu poate acoperi 100%'
      ],
      hint: 'Nu poți testa totul — alegi inteligent cazurile cu cel mai mare risc.',
      explanation: 'Testarea exhaustivă este imposibilă (cu excepția cazurilor triviale); folosim analiza riscului și tehnici de test design.'
    },
    en: {
      title: '"Exhaustive Testing is Impossible"',
      prompt: 'A form has 10 fields with 20 values each (20¹⁰ combinations). What does a professional QA engineer do?',
      options: [
        'Use risk-based prioritization + test design techniques (EP, BVA, Pairwise)',
        'Attempt to manually test all 20¹⁰ combinations',
        'Run a single happy-path test and sign off',
        'Skip testing because 100% coverage is impossible'
      ],
      hint: 'You cannot test everything — select high-risk subsets smartly.',
      explanation: 'Exhaustive testing is impossible except for trivial cases; we rely on risk analysis and test design techniques.'
    }
  },
  'qa-s1p2-2': {
    mode: 'choice',
    tag: 'ISTQB · Paradoxul Pesticidelor',
    answer: 2,
    ro: {
      title: 'Paradoxul Pesticidelor (Tests Wear Out)',
      prompt: 'Suita ta de 200 de teste de regresie rulează de 8 luni cu 100% PASS, dar clienții raportează tot mai multe bug-uri noi în producție. Ce principiu explică asta?',
      options: ['Absența erorilor este o iluzie', 'Testarea este dependentă de context', 'Uzura testelor (Paradoxul Pesticidelor)', 'Gruparea defectelor'],
      hint: 'Dacă repeți mereu aceleași teste neschimbate, ele nu mai prind defecte noi.',
      explanation: 'Principiul 5 (Tests wear out / Pesticide Paradox): testele trebuie revizuite, actualizate și completate cu scenarii și date noi.'
    },
    en: {
      title: 'Tests Wear Out (Pesticide Paradox)',
      prompt: 'Your 200 regression tests have passed 100% for 8 months, yet customers keep finding new production bugs. Which principle explains this?',
      options: ['Absence-of-defects fallacy', 'Testing is context dependent', 'Tests wear out (Pesticide Paradox)', 'Defects cluster together'],
      hint: 'Repeating the exact same unchanged tests stops finding new defects.',
      explanation: 'Principle 5 (Tests wear out): test suites must be regularly reviewed, refreshed, and expanded with new scenarios and data.'
    }
  },
  'qa-s1p2-3': {
    mode: 'spot',
    tag: 'ISTQB · Mituri QA',
    answer: 1,
    ro: {
      title: 'Găsește afirmația FALSĂ despre principiile testării',
      prompt: 'Apasă pe singura afirmație care contrazice cele 7 principii ISTQB:',
      artifactTitle: 'istqb_principles_check.txt',
      lines: [
        'Testarea timpurie (Shift-Left) economisește timp și bani.',
        'Dacă o suită de teste trece 100%, am demonstrat absența totală a defectelor.',
        'Defectele tind să se grupeze într-un număr mic de module complexe (Pareto 80/20).',
        'Testarea unei aplicații medicale diferă radical de testarea unui blog personal.'
      ],
      hint: 'Principiul 1 spune exact invers despre „demonstrarea absenței defectelor”!',
      explanation: 'Principiul 1: Testarea arată prezența defectelor, NU absența lor. 100% PASS nu garantează zero bug-uri.'
    },
    en: {
      title: 'Spot the FALSE Statement About Testing Principles',
      prompt: 'Click the single statement that contradicts the 7 ISTQB principles:',
      artifactTitle: 'istqb_principles_check.txt',
      lines: [
        'Early testing (Shift-Left) saves time and money.',
        'If a test suite passes 100%, we have proven the complete absence of defects.',
        'Defects tend to cluster in a small number of complex modules (Pareto 80/20).',
        'Testing a medical device differs radically from testing a personal blog.'
      ],
      hint: 'Principle 1 states the exact opposite about "proving absence of defects"!',
      explanation: 'Principle 1: Testing shows the presence of defects, NOT their absence. 100% PASS never proves zero bugs.'
    }
  },

  // ================= SESSION 2: TEST PLANNING =================
  'qa-s2-1': {
    mode: 'multi',
    tag: 'Test Plan · Entry vs Exit Criteria',
    answer: [0, 2],
    ro: {
      title: 'Identifică Criteriile de Ieșire (Exit Criteria / DoD)',
      prompt: 'Selectează TOATE elementele care reprezintă criterii de ieșire (Exit Criteria) înainte de lansarea în producție:',
      options: [
        'Zero defecte Blocker / Critical deschise',
        'Mediul de staging a fost instalat și e accesibil',
        'Cel puțin 95% din testele de regresie critice au trecut (PASS)',
        'Specificațiile de business au fost aprobate de Product Owner'
      ],
      hint: 'Entry Criteria = ca să ÎNCEPI testarea; Exit Criteria = ca să ÎNCHEI testarea și să livrezi.',
      explanation: '0 bug-uri critice și ≥95% regresie trecută sunt Exit Criteria. Mediul pregătit și specificațiile aprobate sunt Entry Criteria.'
    },
    en: {
      title: 'Identify Exit Criteria (Definition of Done)',
      prompt: 'Select ALL items that are Exit Criteria before releasing to production:',
      options: [
        'Zero open Blocker / Critical defects',
        'Staging environment is provisioned and reachable',
        'At least 95% of critical regression tests passed',
        'Business requirements are signed off by the Product Owner'
      ],
      hint: 'Entry Criteria = to START testing; Exit Criteria = to FINISH and ship.',
      explanation: 'Zero critical bugs and ≥95% regression pass rate are Exit Criteria. Ready environment and approved specs are Entry Criteria.'
    }
  },
  'qa-s2-2': {
    mode: 'choice',
    tag: 'Risk Management · Produs vs Proiect',
    answer: 1,
    ro: {
      title: 'Risc de Produs vs. Risc de Proiect',
      prompt: 'Care dintre următoarele este un RISC DE PROIECT (Project Risk) și NU un risc de produs?',
      options: [
        'Aplicația calculează greșit TVA-ul la facturare',
        'Mediul de staging este livrat cu 5 zile întârziere din lipsă de resurse DevOps',
        'Checkout-ul se blochează la plata cu Apple Pay',
        'Datele cardului sunt expuse în log-uri'
      ],
      hint: 'Riscul de proiect afectează planificarea, bugetul, oamenii sau mediile; riscul de produs afectează calitatea software-ului.',
      explanation: 'Întârzierea livrării mediului de test afectează calendarul și livrarea (Risc de Proiect). Celelalte 3 afectează direct software-ul (Riscuri de Produs).'
    },
    en: {
      title: 'Product Risk vs. Project Risk',
      prompt: 'Which of the following is a PROJECT Risk rather than a Product Risk?',
      options: [
        'The app miscalculates VAT on invoices',
        'The staging environment is delivered 5 days late due to DevOps capacity',
        'Checkout freezes on Apple Pay transactions',
        'Card numbers leak into server logs'
      ],
      hint: 'Project risks affect schedule, budget, staffing, or environments; Product risks affect software quality.',
      explanation: 'A delayed test environment threatens schedule/delivery (Project Risk). The other three directly affect software quality (Product Risks).'
    }
  },
  'qa-s2-3': {
    mode: 'order',
    tag: 'ISTQB · Procesul de Testare',
    ro: {
      title: 'Ordinea Activităților din Procesul de Testare (STLC)',
      prompt: 'Aranjează în ordinea logică cele 4 activități principale din procesul de testare:',
      steps: ['Test Planning (Planificare & Scope)', 'Test Analysis & Design (Analiză & Scenarii)', 'Test Execution (Rulare & Raportare Bug-uri)', 'Test Completion (Raport final & Lecții învățate)'],
      hint: 'Planifici → Proiectezi testele → Execuți → Închizi și raportezi.',
      explanation: 'Fluxul clasic ISTQB: Planning → Analysis & Design → Implementation & Execution → Completion.'
    },
    en: {
      title: 'Test Process Activity Order (STLC)',
      prompt: 'Order the 4 major activities of the ISTQB test process:',
      steps: ['Test Planning (Scope & Strategy)', 'Test Analysis & Design (Conditions & Cases)', 'Test Execution (Running & Defect Logging)', 'Test Completion (Summary Report & Lessons Learned)'],
      hint: 'Plan → Design → Execute → Close & Report.',
      explanation: 'The ISTQB test process flows: Planning → Analysis & Design → Implementation & Execution → Completion.'
    }
  },

  // ================= SESSION 3: STATIC TESTING =================
  'qa-s3-1': {
    mode: 'spot',
    tag: 'Testare Statică · Spec Review',
    answer: 2,
    ro: {
      title: 'Găsește cerința AMBIGUĂ (netestabilă) într-un User Story',
      prompt: 'Ești în ședința de Refinement (testare statică). Apasă pe cerința care NU poate fi testată obiectiv fără clarificări:',
      artifactTitle: 'US-104_checkout_spec.md',
      lines: [
        'AC1: Utilizatorul poate aplica maxim 1 voucher per comandă.',
        'AC2: Codul de voucher nu este case-sensitive (qa20 == QA20).',
        'AC3: Pagina de plată trebuie să se încarce foarte rapid și să arate modern.',
        'AC4: Dacă voucherul a expirat, se afișează mesajul „Cod expirat”.'
      ],
      hint: 'Caută adjective subiective fără prag măsurabil (câte secunde înseamnă „foarte rapid”?).',
      explanation: 'AC3 este ambiguă: „foarte rapid” și „modern” sunt subiective. O cerință testabilă spune „Timp de încărcare < 2s pe 4G”.'
    },
    en: {
      title: 'Spot the AMBIGUOUS (Untestable) Requirement',
      prompt: 'During Backlog Refinement (static testing), click the requirement that CANNOT be objectively tested as written:',
      artifactTitle: 'US-104_checkout_spec.md',
      lines: [
        'AC1: A user may apply at most 1 voucher per order.',
        'AC2: Voucher codes are case-insensitive (qa20 == QA20).',
        'AC3: The payment page must load very fast and look modern.',
        'AC4: Expired vouchers display the message "Code expired".'
      ],
      hint: 'Look for subjective adjectives without measurable thresholds (how many seconds is "very fast"?).',
      explanation: 'AC3 is ambiguous: "very fast" and "modern" are unmeasurable. Replace with concrete metrics like "LCP < 2.0s on 4G".'
    }
  },
  'qa-s3-2': {
    mode: 'choice',
    tag: 'Testare Statică · Review-uri',
    answer: 0,
    ro: {
      title: 'Ce NU necesită rularea codului?',
      prompt: 'Care dintre următoarele activități este o formă de Testare Statică?',
      options: [
        'Review-ul unui Pull Request și analiza statică cu ESLint / SonarQube',
        'Rularea unui test E2E în Playwright',
        'Trimiterea unui POST în Postman către API',
        'Testarea exploratorie pe un telefon Android'
      ],
      hint: 'Testarea statică analizează artefacte (cod, cerințe, diagrame) FĂRĂ a executa aplicația.',
      explanation: 'Code review-ul și linters (ESLint/SonarQube) găsesc defecte direct în sursă fără execuție — adică Testare Statică.'
    },
    en: {
      title: 'Which activity does NOT execute the code?',
      prompt: 'Which of the following is an example of Static Testing?',
      options: [
        'Pull Request review and static analysis with ESLint / SonarQube',
        'Running an E2E test in Playwright',
        'Sending a POST request in Postman',
        'Exploratory testing on an Android device'
      ],
      hint: 'Static testing inspects artifacts (specs, code, diagrams) WITHOUT running the software.',
      explanation: 'PR reviews and static analyzers (ESLint/SonarQube) detect defects without executing code — pure Static Testing.'
    }
  },
  'qa-s3-3': {
    mode: 'order',
    tag: 'Testare Statică · Formalitate',
    ro: {
      title: 'Tipuri de Review: de la cel mai informal la cel mai formal',
      prompt: 'Ordonează tipurile de review ISTQB crescător, după nivelul de formalitate:',
      steps: ['Informal Review (Buddy Check)', 'Walkthrough (condus de autor)', 'Technical Review (colegi experți)', 'Inspection (cel mai formal, cu metrici și Moderator)'],
      hint: 'Începe cu Buddy Check și se termină cu Inspection.',
      explanation: 'Scara formalității ISTQB: Informal Review → Walkthrough → Technical Review → Inspection.'
    },
    en: {
      title: 'Review Types: Least Formal to Most Formal',
      prompt: 'Order the ISTQB review types from least formal to most formal:',
      steps: ['Informal Review (Buddy Check)', 'Walkthrough (author-led)', 'Technical Review (peer experts)', 'Inspection (most formal, with metrics & Moderator)'],
      hint: 'Starts with Buddy Check and ends with Inspection.',
      explanation: 'ISTQB formality ladder: Informal Review → Walkthrough → Technical Review → Inspection.'
    }
  },

  // ================= SESSION 4: JIRA & BUG MANAGEMENT =================
  'qa-s4-1': {
    mode: 'spot',
    tag: 'Jira · Bug Report Audit',
    answer: 3,
    ro: {
      title: 'Găsește eroarea din acest Bug Report Jira',
      prompt: 'Inspectează ticket-ul de mai jos. Apasă pe linia care încalcă regulile unui Bug Report profesionist:',
      artifactTitle: 'JIRA-402_checkout_bug.txt',
      lines: [
        'Title: [Checkout] Eroare 500 la plata cu card Visa expirat',
        'Environment: Staging v2.4.1 · Chrome 128 · macOS',
        'Expected: Mesaj de validare „Card expirat” și HTTP 400.',
        'Steps: „Nu merge plata, am încercat de câteva ori și a crăpat, reparați vă rog.”'
      ],
      hint: 'Poate un developer să reproducă bug-ul pe baza liniei de pași?',
      explanation: 'Linia 4 nu conține pași numerotați și reproductibili (date de intrare, acțiuni exacte, rezultat actual).'
    },
    en: {
      title: 'Spot the Flaw in This Jira Bug Report',
      prompt: 'Inspect this ticket. Click the line that violates professional bug-reporting standards:',
      artifactTitle: 'JIRA-402_checkout_bug.txt',
      lines: [
        'Title: [Checkout] HTTP 500 when paying with expired Visa card',
        'Environment: Staging v2.4.1 · Chrome 128 · macOS',
        'Expected: Validation message "Card expired" and HTTP 400.',
        'Steps: "Payment does not work, tried a few times and it crashed, please fix."'
      ],
      hint: 'Could a developer reproduce this defect from the Steps line?',
      explanation: 'Line 4 lacks numbered, deterministic reproduction steps, test data, and the exact actual result.'
    }
  },
  'qa-s4-2': {
    mode: 'choice',
    tag: 'Jira · Severity vs Priority',
    answer: 1,
    ro: {
      title: 'Logo-ul companiei scris greșit pe Homepage',
      prompt: 'Pe prima pagină a unui magazin mare, numele brandului este scris greșit („QualiAdepp”). Cum clasifici corect acest bug?',
      options: [
        'High Severity / Low Priority',
        'Low Severity / High Priority',
        'High Severity / High Priority',
        'Low Severity / Low Priority'
      ],
      hint: 'Funcționalitatea nu pică (Low Severity), dar impactul de imagine cere reparare imediată (High Priority).',
      explanation: 'Exemplul clasic de interviu QA: Low Severity (aplicația funcționează tehnic) + High Priority (afectează brandul, trebuie reparat urgent).'
    },
    en: {
      title: 'Misspelled Company Logo on Homepage',
      prompt: 'On a major e-commerce homepage, the brand name is misspelled ("QualiAdepp"). How should you classify it?',
      options: [
        'High Severity / Low Priority',
        'Low Severity / High Priority',
        'High Severity / High Priority',
        'Low Severity / Low Priority'
      ],
      hint: 'No functionality crashes (Low Severity), but brand damage demands immediate fix (High Priority).',
      explanation: 'Classic QA interview scenario: Low Severity (technically harmless) + High Priority (urgent business/brand impact).'
    }
  },
  'qa-s4-3': {
    mode: 'order',
    tag: 'Jira · Bug Lifecycle',
    ro: {
      title: 'Ciclul de Viață Standard al unui Bug în Jira',
      prompt: 'Ordonează stările prin care trece un bug valid până la închidere:',
      steps: ['New / Open (raportat de QA)', 'In Progress (preluat de Developer)', 'Ready for QA / Fixed (rezolvat pe Staging)', 'Verified & Closed (retestat de QA cu PASS)'],
      hint: 'De la raportare → fix → retestare → închidere.',
      explanation: 'Un bug nu se închide niciodată direct de developer — QA îl retestează (Confirmation Testing) înainte de Closed.'
    },
    en: {
      title: 'Standard Jira Bug Lifecycle',
      prompt: 'Order the workflow states of a valid defect until closure:',
      steps: ['New / Open (logged by QA)', 'In Progress (picked up by Developer)', 'Ready for QA / Fixed (deployed to Staging)', 'Verified & Closed (retested PASS by QA)'],
      hint: 'From logging → fix → retest → closure.',
      explanation: 'Developers never close bugs directly — QA performs Confirmation Testing before transitioning to Closed.'
    }
  },

  // ================= SESSION 5: BLACK-BOX TECHNIQUES =================
  'qa-s5-1': {
    mode: 'input',
    tag: 'Black-Box · BVA (2-value)',
    accepted: ['17,18,65,66', '17 18 65 66'],
    ro: {
      title: 'Calculator BVA (2-value) pentru Câmpul Vârstă',
      prompt: 'Un câmp „Vârstă” acceptă numere întregi între 18 și 65 inclusiv. Scrie cele 4 valori limită (2-value BVA) în ordine crescătoare, separate prin virgulă:',
      placeholder: 'Ex: 17, 18, 65, 66',
      hint: 'La 2-value BVA iei fiecare graniță validă și vecinul ei imediat invalid (min-1, min, max, max+1).',
      explanation: 'Granița inferioară: 17 (invalid), 18 (valid). Granița superioară: 65 (valid), 66 (invalid) → 17, 18, 65, 66.'
    },
    en: {
      title: '2-Value BVA Calculator for Age Field',
      prompt: 'An "Age" field accepts integers from 18 to 65 inclusive. Enter the 4 boundary values (2-value BVA) in ascending order, comma-separated:',
      placeholder: 'e.g. 17, 18, 65, 66',
      hint: '2-value BVA picks each valid boundary plus its adjacent invalid neighbor (min-1, min, max, max+1).',
      explanation: 'Lower boundary: 17 (invalid), 18 (valid). Upper boundary: 65 (valid), 66 (invalid) → 17, 18, 65, 66.'
    }
  },
  'qa-s5-2': {
    mode: 'input',
    tag: 'Black-Box · Decision Tables',
    accepted: ['8'],
    ro: {
      title: 'Câte reguli are o Tabelă de Decizie completă?',
      prompt: 'O regulă de discount depinde de 3 condiții booleene (DA/NU): Client VIP, Coș > 300 RON, Cupon Activ. Câte coloane/reguli are tabela completă (2ⁿ)?',
      placeholder: 'Scrie numărul...',
      hint: 'Calculează 2 la puterea numărului de condiții booleene (2³).',
      explanation: 'Pentru 3 condiții binare (True/False), tabela completă are 2³ = 8 combinații/reguli distincte.'
    },
    en: {
      title: 'How Many Rules in a Full Decision Table?',
      prompt: 'A discount rule depends on 3 boolean (Yes/No) conditions: VIP Customer, Cart > 300 RON, Active Coupon. How many columns/rules are in the full table (2ⁿ)?',
      placeholder: 'Type the number...',
      hint: 'Compute 2 to the power of the number of boolean conditions (2³).',
      explanation: 'With 3 binary conditions (True/False), a complete decision table has 2³ = 8 distinct rules.'
    }
  },
  'qa-s5-3': {
    mode: 'choice',
    tag: 'Black-Box · Equivalence Partitioning',
    answer: 2,
    ro: {
      title: 'Număr minim de teste pentru Partiții de Echivalență (EP)',
      prompt: 'Un serviciu de livrare taxează: 0–100 RON (20 RON transport), 101–300 RON (10 RON), >300 RON (Gratuit). Câte partiții VALIDE există?',
      options: ['1 partiție validă', '2 partiții valide', '3 partiții valide', '5 partiții valide'],
      hint: 'Numără intervalele de preț cu comportament diferit de tarifare.',
      explanation: 'Sunt exact 3 partiții valide: [0..100], [101..300] și [>300] (+ 1 partiție invalidă < 0).'
    },
    en: {
      title: 'Counting Valid Equivalence Partitions (EP)',
      prompt: 'Shipping costs: 0–100 RON (20 RON fee), 101–300 RON (10 RON), >300 RON (Free). How many VALID partitions exist?',
      options: ['1 valid partition', '2 valid partitions', '3 valid partitions', '5 valid partitions'],
      hint: 'Count the distinct pricing intervals.',
      explanation: 'There are 3 valid partitions: [0..100], [101..300], and [>300] (plus 1 invalid partition < 0).'
    }
  },

  // ================= SESSION 6: WHITE-BOX TESTING =================
  'qa-s6-1': {
    mode: 'input',
    tag: 'White-Box · Statement vs Branch',
    accepted: ['2'],
    ro: {
      title: 'Câte teste trebuie pentru 100% Branch Coverage?',
      prompt: 'Analizează codul de mai jos. Care este numărul MINIM de cazuri de test necesare pentru 100% Branch Coverage?',
      snippet: 'if (age >= 18) {\n    allowAccess();\n}\nprint("Done");',
      placeholder: 'Scrie numărul...',
      hint: 'O ramură if fără else are totuși 2 ramuri (True și False)!',
      explanation: '100% Statement Coverage ar cere 1 test (age=20), dar 100% Branch Coverage cere 2 teste: unul pentru ramura True (age=20) și unul pentru ramura False (age=15).'
    },
    en: {
      title: 'Minimum Tests for 100% Branch Coverage',
      prompt: 'Analyze the snippet below. What is the MINIMUM number of test cases required for 100% Branch Coverage?',
      snippet: 'if (age >= 18) {\n    allowAccess();\n}\nprint("Done");',
      placeholder: 'Type the number...',
      hint: 'An if without an explicit else still has 2 branches (True and False)!',
      explanation: '100% Statement Coverage needs 1 test (age=20), but 100% Branch Coverage requires 2 tests: True branch (age=20) and False branch (age=15).'
    }
  },
  'qa-s6-2': {
    mode: 'choice',
    tag: 'White-Box · Acoperire',
    answer: 0,
    ro: {
      title: 'Relația dintre Branch Coverage și Statement Coverage',
      prompt: 'Care afirmație este ÎNTOTDEAUNA adevărată conform standardului ISTQB?',
      options: [
        '100% Branch Coverage garantează 100% Statement Coverage',
        '100% Statement Coverage garantează 100% Branch Coverage',
        '100% Branch Coverage garantează 0 bug-uri în aplicație',
        'White-box nu necesită acces la codul sursă'
      ],
      hint: 'Branch Coverage este mai puternic (subsumează) decât Statement Coverage.',
      explanation: 'Dacă ai parcurs fiecare ramură (True/False) a tuturor deciziilor (100% Branch), ai executat implicit toate instrucțiunile (100% Statement).'
    },
    en: {
      title: 'Branch Coverage vs. Statement Coverage',
      prompt: 'Which statement is ALWAYS true according to ISTQB?',
      options: [
        '100% Branch Coverage guarantees 100% Statement Coverage',
        '100% Statement Coverage guarantees 100% Branch Coverage',
        '100% Branch Coverage guarantees zero bugs',
        'White-box testing requires no source code access'
      ],
      hint: 'Branch Coverage is strictly stronger than Statement Coverage.',
      explanation: 'Exercising every True/False outcome (100% Branch) automatically executes every reachable statement (100% Statement).'
    }
  },
  'qa-s6-3': {
    mode: 'spot',
    tag: 'White-Box · Code Review Bug',
    answer: 1,
    ro: {
      title: 'Găsește defectul de logică (Off-by-One) în cod',
      prompt: 'Specificația spune: „Clienții cu minim 18 ani (inclusiv) pot crea cont.” Apasă pe linia cu bug-ul:',
      artifactTitle: 'AgeValidator.js',
      lines: [
        'function canRegister(age) {',
        '  if (age > 18) {',
        '    return true;',
        '  }',
        '  return false;',
        '}'
      ],
      hint: 'Ce se întâmplă când age este exact 18?',
      explanation: 'Linia 2 folosește `>` în loc de `>=`, respingând greșit utilizatorii de exact 18 ani (defect clasic Off-by-One prins cu BVA).'
    },
    en: {
      title: 'Spot the Off-by-One Logic Bug',
      prompt: 'Spec: "Users aged 18 or older (inclusive) may register." Click the buggy line:',
      artifactTitle: 'AgeValidator.js',
      lines: [
        'function canRegister(age) {',
        '  if (age > 18) {',
        '    return true;',
        '  }',
        '  return false;',
        '}'
      ],
      hint: 'What happens when age is exactly 18?',
      explanation: 'Line 2 uses `>` instead of `>=`, wrongly rejecting 18-year-olds (classic Off-by-One bug caught by BVA).'
    }
  },

  // ================= SESSION 7: GUI TESTING =================
  'qa-s7-1': {
    mode: 'multi',
    tag: 'GUI · Testare Formulare & Responsive',
    answer: [0, 1, 3],
    ro: {
      title: 'Checklist complet de GUI Testing pentru un Checkout Web',
      prompt: 'Selectează TOATE verificările specifice GUI Testing-ului pe un formular de plată:',
      options: [
        'Verificarea pe rezoluție Mobile (390px) să nu apară scroll orizontal sau butoane tăiate',
        'Navigare din tastatură (Tab / Enter) și mesaje de eroare clare lângă câmpurile invalide',
        'Verificarea planului de execuție al unui index B-Tree în MySQL',
        'Starea de loading / disable pe butonul „Plătește” la dublu-click rapid'
      ],
      hint: 'Exclude verificarea pură de bază de date (B-Tree).',
      explanation: 'Responsive layout, accesibilitate tastatură/mesaje și protecția la dublu-click pe buton sunt pilonii GUI Testing.'
    },
    en: {
      title: 'Complete GUI Testing Checklist for Web Checkout',
      prompt: 'Select ALL checks that belong to GUI Testing on a payment form:',
      options: [
        'Mobile viewport check (390px) for zero horizontal overflow or clipped buttons',
        'Keyboard navigation (Tab / Enter) and clear inline validation messages',
        'Checking a MySQL B-Tree index execution plan',
        'Button loading / disabled state preventing accidental double-click charges'
      ],
      hint: 'Exclude the pure database-internals check.',
      explanation: 'Responsive layout, keyboard/a11y feedback, and double-click submit guards are core GUI testing checks.'
    }
  },
  'qa-s7-2': {
    mode: 'choice',
    tag: 'GUI · DevTools Debugging',
    answer: 2,
    ro: {
      title: 'Butonul „Salvează” nu face nimic la click — unde te uiți prima dată?',
      prompt: 'Apeși pe „Salvează” într-o aplicație web și nu se întâmplă nimic vizual. Care sunt cele 2 tab-uri esențiale din Chrome DevTools pe care le verifici instant?',
      options: ['Memory & Lighthouse', 'Performance & Sensors', 'Console (erori JS) & Network (request-ul API + status HTTP)', 'Application → WebSQL'],
      hint: 'Vrei să vezi dacă a crăpat JavaScript-ul sau dacă a picat request-ul HTTP către server.',
      explanation: 'Console arată excepțiile JS (Frontend), iar Network arată exact dacă cererea HTTP a plecat și ce cod (400/401/500) a întors Backend-ul.'
    },
    en: {
      title: '"Save" Button Does Nothing on Click — First Place to Look?',
      prompt: 'Clicking "Save" gives zero visual feedback. Which 2 Chrome DevTools tabs do you inspect first?',
      options: ['Memory & Lighthouse', 'Performance & Sensors', 'Console (JS errors) & Network (API request + HTTP status)', 'Application → WebSQL'],
      hint: 'You want to see if Frontend JS threw an error or if the Backend HTTP call failed.',
      explanation: 'Console exposes Frontend JS exceptions, while Network reveals whether the HTTP request fired and its exact status code.'
    }
  },
  'qa-s7-3': {
    mode: 'spot',
    tag: 'GUI · HTML & Accesibilitate',
    answer: 2,
    ro: {
      title: 'Găsește defectul de accesibilitate și testabilitate în HTML',
      prompt: 'Inspectează codul HTML al unui buton de checkout. Apasă pe linia problematică:',
      artifactTitle: 'checkout_button.html',
      lines: [
        '<form id="checkout-form">',
        '  <label for="email">Email</label>',
        '  <div class="btn-34x" onclick="pay()">Plătește</div>',
        '</form>'
      ],
      hint: 'Un <div> cu onclick nu este accesibil din tastatură și are clasă fragilă!',
      explanation: 'Folosirea unui `<div>` în loc de `<button type="submit">` strică navigarea cu Tab/Enter, screen-readerele și locatoarele Playwright `getByRole("button")`.'
    },
    en: {
      title: 'Spot the Accessibility & Testability Defect in HTML',
      prompt: 'Inspect this checkout form snippet. Click the problematic line:',
      artifactTitle: 'checkout_button.html',
      lines: [
        '<form id="checkout-form">',
        '  <label for="email">Email</label>',
        '  <div class="btn-34x" onclick="pay()">Pay Now</div>',
        '</form>'
      ],
      hint: 'A <div> with onclick breaks keyboard access and semantic locators!',
      explanation: 'Using a `<div>` instead of `<button type="submit">` breaks Tab/Enter keyboard navigation, screen readers, and Playwright `getByRole("button")`.'
    }
  },

  // ================= SESSION 8: API TESTING & POSTMAN BASICS =================
  'qa-s8-1': {
    mode: 'input',
    tag: 'API · Coduri HTTP',
    accepted: ['201', '201 created'],
    ro: {
      title: 'Codul HTTP corect pentru crearea unei resurse',
      prompt: 'Trimiți `POST /api/v1/orders` și comanda este creată cu succes în baza de date. Care este codul HTTP cel mai precis conform REST?',
      placeholder: 'Ex: 201',
      hint: 'Este un cod din familia 2xx (Created).',
      explanation: '201 Created confirmă că o resursă nouă a fost creată cu succes (de preferat față de un generic 200 OK la POST).'
    },
    en: {
      title: 'Correct HTTP Status Code for Resource Creation',
      prompt: 'You send `POST /api/v1/orders` and a new order is successfully created in the DB. What is the most accurate REST status code?',
      placeholder: 'e.g. 201',
      hint: 'It is a 2xx code meaning "Created".',
      explanation: '201 Created specifically confirms a new resource was created (more accurate than generic 200 OK on POST).'
    }
  },
  'qa-s8-2': {
    mode: 'choice',
    tag: 'API · 401 vs 403',
    answer: 1,
    ro: {
      title: '401 Unauthorized vs. 403 Forbidden',
      prompt: 'Ești autentificat cu un token JWT valid de rol `student`, dar încerci `DELETE /api/v1/users/99` (permis doar pentru `admin`). Ce status HTTP trebuie să întoarcă API-ul?',
      options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '200 OK'],
      hint: 'Serverul ȘTIE cine ești (ești autentificat), dar NU ai permisiunea (autorizarea) necesară.',
      explanation: '401 = neautentificat (lipsește/a expirat token-ul); 403 = autentificat, dar fără drepturi pentru acea acțiune.'
    },
    en: {
      title: '401 Unauthorized vs. 403 Forbidden',
      prompt: 'You send a valid JWT for role `student`, but call `DELETE /api/v1/users/99` (admin-only). Which HTTP status should the API return?',
      options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '200 OK'],
      hint: 'The server KNOWS who you are (authenticated), but you lack permission (authorization).',
      explanation: '401 = unauthenticated (missing/expired token); 403 = authenticated, but forbidden from performing that action.'
    }
  },
  'qa-s8-3': {
    mode: 'spot',
    tag: 'API · Bug de Securitate & Contract',
    answer: 1,
    ro: {
      title: 'Găsește bug-ul critic în răspunsul API de mai jos',
      prompt: 'Ai trimis `POST /api/v1/login` cu o parolă GREȘITĂ. Inspectează răspunsul serverului și apasă pe linia cu bug-ul major:',
      artifactTitle: 'login_response.http',
      lines: [
        'POST /api/v1/login HTTP/1.1',
        'HTTP/1.1 200 OK',
        'Content-Type: application/json',
        '{ "error": "Invalid password" }'
      ],
      hint: 'Uită-te la status code-ul HTTP returnat pentru o autentificare eșuată!',
      explanation: 'Serverul întoarce 200 OK pentru o eroare de login! Trebuie să returneze 401 Unauthorized (altfel sistemele de monitorizare și testele automate cred că login-ul a reușit).'
    },
    en: {
      title: 'Spot the Critical API Contract Bug',
      prompt: 'You sent `POST /api/v1/login` with a WRONG password. Click the line with the major API bug:',
      artifactTitle: 'login_response.http',
      lines: [
        'POST /api/v1/login HTTP/1.1',
        'HTTP/1.1 200 OK',
        'Content-Type: application/json',
        '{ "error": "Invalid password" }'
      ],
      hint: 'Check the HTTP status code returned for a failed login!',
      explanation: 'Returning 200 OK on a failed login is a classic API bug — it must return 401 Unauthorized.'
    }
  },

  // ================= SESSION 9: ADVANCED POSTMAN =================
  'qa-s9-1': {
    mode: 'spot',
    tag: 'Postman · Test Script Bug',
    answer: 2,
    ro: {
      title: 'Găsește eroarea din scriptul Post-response Postman',
      prompt: 'Un tester a scris un test Postman ca să verifice că `orderId` nu e null și să-l salveze în environment. Apasă pe linia cu eroarea:',
      artifactTitle: 'postman_tests.js',
      lines: [
        'const data = pm.response.json();',
        'pm.test("Status 201", () => pm.response.to.have.status(201));',
        'pm.environment.set("orderId", data.order_id); // API returneaza data.orderId!',
        'pm.expect(data.orderId).to.be.a("number");'
      ],
      hint: 'Compară numele cheii salvate în environment cu cheia verificată pe linia 4.',
      explanation: 'Linia 3 folosește `data.order_id` (snake_case) în loc de `data.orderId` (camelCase), deci salvează `undefined` și strică request-urile următoare!'
    },
    en: {
      title: 'Spot the Bug in This Postman Post-Response Script',
      prompt: 'A tester extracts `orderId` to chain into the next request. Click the buggy line:',
      artifactTitle: 'postman_tests.js',
      lines: [
        'const data = pm.response.json();',
        'pm.test("Status 201", () => pm.response.to.have.status(201));',
        'pm.environment.set("orderId", data.order_id); // API returns data.orderId!',
        'pm.expect(data.orderId).to.be.a("number");'
      ],
      hint: 'Compare the property name saved in environment vs. the property asserted on line 4.',
      explanation: 'Line 3 reads `data.order_id` (snake_case) instead of `data.orderId` (camelCase), storing `undefined` and breaking chained requests!'
    }
  },
  'qa-s9-2': {
    mode: 'order',
    tag: 'Postman · Request Chaining',
    ro: {
      title: 'Fluxul de Request Chaining (E2E API) în Postman',
      prompt: 'Ordonează cele 4 request-uri ale unui flux E2E de comandă autentificată:',
      steps: ['POST /login → salvează {{authToken}}', 'POST /orders (cu Bearer {{authToken}}) → salvează {{orderId}}', 'GET /orders/{{orderId}} → verifică status CREATED', 'DELETE /orders/{{orderId}} → curățare date de test'],
      hint: 'Întâi obții token-ul, apoi creezi resursa, o verifici și la final cureți.',
      explanation: 'Un test API profesionist este autonom: autentificare → creare → verificare → cleanup.'
    },
    en: {
      title: 'Postman E2E API Request Chaining',
      prompt: 'Order the 4 requests of an authenticated E2E order test flow:',
      steps: ['POST /login → save {{authToken}}', 'POST /orders (Bearer {{authToken}}) → save {{orderId}}', 'GET /orders/{{orderId}} → verify status CREATED', 'DELETE /orders/{{orderId}} → clean up test data'],
      hint: 'First authenticate, then create, verify, and finally clean up.',
      explanation: 'Self-contained API suites follow: Auth → Create → Verify → Cleanup.'
    }
  },
  'qa-s9-3': {
    mode: 'choice',
    tag: 'Postman · Scope Variabile',
    answer: 1,
    ro: {
      title: 'Unde păstrezi `baseUrl` pentru Dev, Staging și Prod?',
      prompt: 'Ai aceeași colecție Postman pe care vrei să o rulezi ușor pe 3 medii diferite (Dev, Staging, Prod). Ce tip de variabile folosești?',
      options: ['Hardcodate în fiecare URL', 'Environment Variables (câte un Environment per mediu)', 'Comentarii în descrierea request-ului', 'Header-e statice'],
      hint: 'Schimbi mediul dintr-un singur dropdown în colțul din dreapta sus al Postman.',
      explanation: 'Environment Variables îți permit să rulezi aceeași colecție pe Dev/Staging/Prod schimbând doar mediul activ.'
    },
    en: {
      title: 'Where Should You Store `baseUrl` for Dev, Staging & Prod?',
      prompt: 'You want to run the same Postman collection seamlessly against Dev, Staging, and Prod. Which variable scope should you use?',
      options: ['Hardcoded inside every URL', 'Environment Variables (one Environment per target)', 'Comments in request description', 'Static headers'],
      hint: 'You switch environments from a single dropdown in Postman.',
      explanation: 'Environment Variables let you run one collection across Dev, Staging, and Prod without editing requests.'
    }
  },

  // ================= SESSION 10: NEWMAN & CI/CD =================
  'qa-s10-1': {
    mode: 'input',
    tag: 'Newman · CLI',
    accepted: ['newman run collection.json -e staging.json', 'newman run collection.json --environment staging.json'],
    ro: {
      title: 'Comanda Newman pentru rularea cu Environment',
      prompt: 'Scrie comanda CLI Newman care rulează `collection.json` folosind fișierul de mediu `staging.json` (cu flag-ul `-e`):',
      placeholder: 'Ex: newman run ...',
      hint: 'Format: newman run <colecție> -e <environment>',
      explanation: '`newman run collection.json -e staging.json` execută colecția headless în terminal sau în GitHub Actions CI/CD.'
    },
    en: {
      title: 'Newman CLI Command with Environment',
      prompt: 'Write the Newman CLI command to run `collection.json` using the environment file `staging.json` (with `-e`):',
      placeholder: 'e.g. newman run ...',
      hint: 'Format: newman run <collection> -e <environment>',
      explanation: '`newman run collection.json -e staging.json` executes your Postman suite headless in terminal or CI/CD.'
    }
  },
  'qa-s10-2': {
    mode: 'choice',
    tag: 'Newman · CI/CD Exit Codes',
    answer: 0,
    ro: {
      title: 'Cum știe GitHub Actions că suita Newman a picat?',
      prompt: 'Unul dintre cele 25 de teste API din Newman eșuează în pipeline-ul CI. Ce semnalează pipeline-ului să oprească deploy-ul?',
      options: [
        'Newman iese cu Exit Code non-zero (1), marcând job-ul CI ca FAILED',
        'Newman trimite un SMS manual către QA',
        'GitHub Actions citește culorile din terminal',
        'Nu oprește deploy-ul niciodată'
      ],
      hint: 'În Linux și CI/CD, Exit Code 0 = succes, Exit Code ≠ 0 = eșec.',
      explanation: 'Orice aserțiune eșuată determină Newman să returneze exit code 1, blocând automat merge-ul/deploy-ul defect.'
    },
    en: {
      title: 'How Does GitHub Actions Know a Newman Suite Failed?',
      prompt: 'One of 25 API tests fails during a CI run. What signals the pipeline to block deployment?',
      options: [
        'Newman exits with a non-zero Exit Code (1), failing the CI job',
        'Newman sends a manual SMS to QA',
        'GitHub Actions parses terminal colors',
        'It never blocks deployment'
      ],
      hint: 'In Linux and CI/CD, Exit Code 0 = success, non-zero = failure.',
      explanation: 'Any failed assertion causes Newman to exit with code 1, automatically failing the CI gate and blocking bad deploys.'
    }
  },
  'qa-s10-3': {
    mode: 'multi',
    tag: 'Newman · Raportare & Date',
    answer: [0, 2],
    ro: {
      title: 'Opțiuni reale ale comenzii Newman',
      prompt: 'Selectează TOATE capabilitățile reale ale lui Newman în CI/CD:',
      options: [
        'Rulare Data-Driven cu fișier extern CSV / JSON (`-d data.csv`)',
        'Compilarea aplicațiilor iOS în Xcode',
        'Generare rapoarte HTML / JUnit XML pentru CI (`-r htmlextra,junit`)',
        'Înlocuirea bazei de date MySQL'
      ],
      hint: 'Gândește-te la iterații cu fișiere de date și rapoarte de execuție.',
      explanation: 'Newman suportă rulare data-driven (`-d`) și reportere multiple (`cli`, `junit`, `htmlextra`) pentru vizibilitate în CI.'
    },
    en: {
      title: 'Real Newman CI/CD Capabilities',
      prompt: 'Select ALL real capabilities of Newman in CI/CD pipelines:',
      options: [
        'Data-Driven execution using external CSV / JSON files (`-d data.csv`)',
        'Compiling iOS apps in Xcode',
        'Generating HTML / JUnit XML CI reports (`-r htmlextra,junit`)',
        'Replacing the MySQL database engine'
      ],
      hint: 'Think about external iteration data files and test reporters.',
      explanation: 'Newman natively supports data-driven runs (`-d`) and rich reporters (`cli`, `junit`, `htmlextra`) for CI dashboards.'
    }
  },

  // ================= SESSION 11: RELATIONAL DB THEORY =================
  'qa-s11-1': {
    mode: 'choice',
    tag: 'SQL · Chei (PK vs FK)',
    answer: 1,
    ro: {
      title: 'Rolul Cheii Străine (Foreign Key)',
      prompt: 'Tabela `orders` are coloana `user_id` care referențiază `users(id)`. Ce garantează constrângerea FOREIGN KEY?',
      options: [
        'Că un utilizator poate avea maxim 1 comandă',
        'Integritatea referențială — nu poți crea o comandă pentru un `user_id` inexistent',
        'Că tabela `orders` se șterge zilnic',
        'Criptarea automată a comenzilor'
      ],
      hint: 'Previne înregistrările „orfane” care indică spre un ID inexistent.',
      explanation: 'Foreign Key impune integritatea referențială: fiecare `orders.user_id` trebuie să existe în `users.id`.'
    },
    en: {
      title: 'Purpose of a Foreign Key (FK)',
      prompt: 'Table `orders` has a `user_id` column referencing `users(id)`. What does the FOREIGN KEY constraint guarantee?',
      options: [
        'A user can only place 1 order',
        'Referential integrity — you cannot insert an order for a non-existent `user_id`',
        'The `orders` table resets daily',
        'Automatic encryption of orders'
      ],
      hint: 'It prevents "orphan" rows pointing to missing parent records.',
      explanation: 'A Foreign Key enforces referential integrity: every `orders.user_id` must match an existing `users.id`.'
    }
  },
  'qa-s11-2': {
    mode: 'multi',
    tag: 'SQL · Primary Key',
    answer: [0, 1],
    ro: {
      title: 'Cele 2 reguli obligatorii ale unei Chei Primare (PRIMARY KEY)',
      prompt: 'Selectează AMBELE reguli pe care trebuie să le respecte o coloană PRIMARY KEY:',
      options: ['UNIQUE (fără valori duplicate)', 'NOT NULL (nu poate fi goală/NULL)', 'Trebuie să fie mereu text (VARCHAR)', 'Trebuie să fie sortată descrescător'],
      hint: 'Fiecare rând trebuie identificat unic și fără ambiguitate.',
      explanation: 'O Primary Key este obligatoriu UNIQUE + NOT NULL, identificând unic fiecare înregistrare din tabelă.'
    },
    en: {
      title: 'The 2 Mandatory Rules of a PRIMARY KEY',
      prompt: 'Select BOTH rules that every PRIMARY KEY column must satisfy:',
      options: ['UNIQUE (no duplicate values)', 'NOT NULL (cannot be empty/NULL)', 'Must always be text (VARCHAR)', 'Must be sorted descending'],
      hint: 'Every row must be uniquely and unambiguously identifiable.',
      explanation: 'A Primary Key is strictly UNIQUE + NOT NULL, uniquely identifying every row in a table.'
    }
  },
  'qa-s11-3': {
    mode: 'choice',
    tag: 'SQL · Relații 1:N vs M:N',
    answer: 2,
    ro: {
      title: 'Cum modelezi o relație Many-to-Many (M:N)?',
      prompt: 'Într-un magazin online, o comandă poate avea mai multe produse, iar un produs poate apărea în mai multe comenzi. Cum se reprezintă corect în SQL?',
      options: [
        'Punem toate ID-urile produselor într-un singur string cu virgulă „1,4,9”',
        'Duplicăm tabela `orders` pentru fiecare produs',
        'Folosim o tabelă de legătură (junction table) ex: `order_items(order_id, product_id, qty)`',
        'Nu se poate modela în SQL'
      ],
      hint: 'Relațiile M:N se sparg în două relații 1:N printr-o tabelă intermediară.',
      explanation: 'Tabela de legătură (`order_items`) normalizează relația M:N și permite stocarea cantității și prețului per produs.'
    },
    en: {
      title: 'Modeling a Many-to-Many (M:N) Relationship',
      prompt: 'An order can contain many products, and a product can appear in many orders. How is this modeled in relational SQL?',
      options: [
        'Store comma-separated product IDs like "1,4,9" in one column',
        'Duplicate the `orders` table for each product',
        'Create a junction table such as `order_items(order_id, product_id, qty)`',
        'Impossible in SQL'
      ],
      hint: 'M:N relationships are resolved using an intermediate linking table.',
      explanation: 'A junction table (`order_items`) normalizes M:N cleanly and holds attributes like quantity and unit price.'
    }
  },

  // ================= SESSION 12: SQL DDL =================
  'qa-s12-1': {
    mode: 'choice',
    tag: 'SQL DDL · Tipuri de Date',
    answer: 1,
    ro: {
      title: 'Tipul de date corect pentru prețuri în SQL',
      prompt: 'Creezi tabela `products`. Ce tip de date alegi pentru coloana `price` ca să eviți erorile de rotunjire financiară?',
      options: ['FLOAT', 'DECIMAL(10, 2)', 'VARCHAR(20)', 'BOOLEAN'],
      hint: 'FLOAT are erori de precizie binară (ex: 0.1 + 0.2 = 0.30000000000000004).',
      explanation: 'DECIMAL(10, 2) stochează zecimale exacte — standardul obligatoriu pentru sume financiare și prețuri.'
    },
    en: {
      title: 'Choosing the Right SQL Data Type for Prices',
      prompt: 'When creating the `products` table, which data type should you choose for `price` to prevent financial rounding bugs?',
      options: ['FLOAT', 'DECIMAL(10, 2)', 'VARCHAR(20)', 'BOOLEAN'],
      hint: 'FLOAT suffers from binary floating-point inaccuracies.',
      explanation: 'DECIMAL(10, 2) stores exact decimal values — mandatory for currency and financial totals.'
    }
  },
  'qa-s12-2': {
    mode: 'spot',
    tag: 'SQL DDL · Bug de Constrângere',
    answer: 2,
    ro: {
      title: 'Găsește riscul de calitate din acest `CREATE TABLE`',
      prompt: 'Inspectează structura tabelei `users`. Apasă pe linia care permite crearea a două conturi cu același email:',
      artifactTitle: 'create_users.sql',
      lines: [
        'CREATE TABLE users (',
        '  id INT PRIMARY KEY AUTO_INCREMENT,',
        '  email VARCHAR(120) NOT NULL,',
        '  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ');'
      ],
      hint: 'Ce constrângere lipsește de pe coloana `email`?',
      explanation: 'Liniei 3 îi lipsește `UNIQUE` (`email VARCHAR(120) NOT NULL UNIQUE`), permițând conturi duplicate cu același email!'
    },
    en: {
      title: 'Spot the Missing Constraint in `CREATE TABLE`',
      prompt: 'Inspect this `users` table definition. Click the line that allows duplicate accounts with the same email:',
      artifactTitle: 'create_users.sql',
      lines: [
        'CREATE TABLE users (',
        '  id INT PRIMARY KEY AUTO_INCREMENT,',
        '  email VARCHAR(120) NOT NULL,',
        '  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        ');'
      ],
      hint: 'Which constraint is missing from the `email` column?',
      explanation: 'Line 3 is missing `UNIQUE` (`email VARCHAR(120) NOT NULL UNIQUE`), allowing duplicate user emails!'
    }
  },
  'qa-s12-3': {
    mode: 'choice',
    tag: 'SQL DDL · TRUNCATE vs DROP',
    answer: 2,
    ro: {
      title: 'DROP TABLE vs. TRUNCATE TABLE',
      prompt: 'Vrei să golești rapid toate datele de test din tabela `temp_logs`, dar să păstrezi structura tabelei (coloanele și constrângerile) intactă. Ce folosești?',
      options: ['DROP TABLE temp_logs;', 'ALTER TABLE temp_logs;', 'TRUNCATE TABLE temp_logs;', 'SELECT * FROM temp_logs;'],
      hint: 'DROP distruge și tabela; TRUNCATE șterge doar rândurile.',
      explanation: 'TRUNCATE golește toate rândurile și resetează AUTO_INCREMENT, păstrând structura tabelei. DROP șterge complet tabela din schemă.'
    },
    en: {
      title: 'DROP TABLE vs. TRUNCATE TABLE',
      prompt: 'You want to quickly wipe all test rows from `temp_logs` while keeping its columns and constraints intact. Which statement do you use?',
      options: ['DROP TABLE temp_logs;', 'ALTER TABLE temp_logs;', 'TRUNCATE TABLE temp_logs;', 'SELECT * FROM temp_logs;'],
      hint: 'DROP removes the entire table; TRUNCATE wipes only the rows.',
      explanation: 'TRUNCATE removes all rows and resets AUTO_INCREMENT while keeping the schema. DROP destroys the table completely.'
    }
  },

  // ================= SESSION 13: SQL DML =================
  'qa-s13-1': {
    mode: 'spot',
    tag: 'SQL DML · Incident Critic!',
    answer: 1,
    ro: {
      title: 'Găsește comanda DML care distruge toată baza de date!',
      prompt: 'Un tester vrea să schimbe statusul comenzii 405 în CANCELLED. Apasă pe linia catastrofală:',
      artifactTitle: 'fix_order_405.sql',
      lines: [
        '-- Resetare comanda de test #405',
        "UPDATE orders SET status = 'CANCELLED';",
        'SELECT id, status FROM orders WHERE id = 405;'
      ],
      hint: 'Ce clauză obligatorie lipsește din comanda UPDATE?',
      explanation: 'Lipsește `WHERE id = 405`! Fără `WHERE`, comanda `UPDATE` suprascrie statusul TUTUROR comenzilor din tabelă!'
    },
    en: {
      title: 'Spot the Catastrophic DML Mistake!',
      prompt: 'A tester wants to set order #405 to CANCELLED. Click the dangerous line:',
      artifactTitle: 'fix_order_405.sql',
      lines: [
        '-- Cancel test order #405',
        "UPDATE orders SET status = 'CANCELLED';",
        'SELECT id, status FROM orders WHERE id = 405;'
      ],
      hint: 'Which mandatory clause is missing from UPDATE?',
      explanation: 'Missing `WHERE id = 405`! Without `WHERE`, `UPDATE` overwrites EVERY single row in the `orders` table!'
    }
  },
  'qa-s13-2': {
    mode: 'input',
    tag: 'SQL DML · DELETE Sigur',
    accepted: ['delete from users where id = 99', 'delete from users where id=99'],
    ro: {
      title: 'Scrie un DELETE sigur pentru curățarea unui cont de test',
      prompt: 'Scrie comanda SQL care șterge DOAR utilizatorul cu `id = 99` din tabela `users`:',
      placeholder: 'DELETE FROM ...',
      hint: 'Nu uita clauza WHERE id = 99!',
      explanation: '`DELETE FROM users WHERE id = 99;` șterge chirurgical doar contul de test dorit.'
    },
    en: {
      title: 'Write a Safe DELETE for Test Cleanup',
      prompt: 'Write the SQL statement to delete ONLY the user with `id = 99` from the `users` table:',
      placeholder: 'DELETE FROM ...',
      hint: 'Do not forget WHERE id = 99!',
      explanation: '`DELETE FROM users WHERE id = 99;` safely deletes only the target test account.'
    }
  },
  'qa-s13-3': {
    mode: 'choice',
    tag: 'SQL DML · Tranzacții',
    answer: 0,
    ro: {
      title: 'Cum anulezi un UPDATE greșit în interiorul unei tranzacții?',
      prompt: 'Ai pornit `START TRANSACTION;`, ai rulat un `UPDATE` și îți dai seama că ai greșit filtrul. Ce comandă revine la starea inițială?',
      options: ['ROLLBACK;', 'COMMIT;', 'DROP;', 'FLUSH;'],
      hint: 'COMMIT salvează permanent; cealaltă comandă anulează.',
      explanation: '`ROLLBACK;` anulează toate modificările DML neconfirmate din tranzacția curentă.'
    },
    en: {
      title: 'Undoing a Mistaken UPDATE Inside a Transaction',
      prompt: 'You started `START TRANSACTION;`, ran an `UPDATE`, and spotted a wrong filter. Which command reverts everything?',
      options: ['ROLLBACK;', 'COMMIT;', 'DROP;', 'FLUSH;'],
      hint: 'COMMIT saves permanently; the opposite command reverts.',
      explanation: '`ROLLBACK;` undoes all uncommitted DML changes in the active transaction.'
    }
  },

  // ================= SESSION 14: SQL DQL =================
  'qa-s14-1': {
    mode: 'input',
    tag: 'SQL DQL · SELECT + WHERE',
    accepted: [
      "select * from orders where status = 'failed'",
      "select * from orders where status='failed'",
      'select * from orders where status = "failed"'
    ],
    ro: {
      title: 'Interogare QA: Găsește toate comenzile eșuate',
      prompt: 'Scrie interogarea SQL care selectează toate coloanele (`*`) din tabela `orders` unde `status` este `\'FAILED\'`:',
      placeholder: "SELECT * FROM orders WHERE ...",
      hint: "Folosește SELECT * FROM orders WHERE status = 'FAILED'",
      explanation: "`SELECT * FROM orders WHERE status = 'FAILED';` izolează rapid comenzile cu probleme pentru investigare."
    },
    en: {
      title: 'QA Query: Find All Failed Orders',
      prompt: "Write the SQL query selecting all columns (`*`) from `orders` where `status` equals `'FAILED'`:",
      placeholder: "SELECT * FROM orders WHERE ...",
      hint: "Use SELECT * FROM orders WHERE status = 'FAILED'",
      explanation: "`SELECT * FROM orders WHERE status = 'FAILED';` isolates failed orders for defect verification."
    }
  },
  'qa-s14-2': {
    mode: 'choice',
    tag: 'SQL DQL · INNER vs LEFT JOIN',
    answer: 1,
    ro: {
      title: 'Găsirea utilizatorilor FĂRĂ nicio comandă',
      prompt: 'Vrei să listezi toți utilizatorii din `users` — inclusiv pe cei care nu au plasat nicio comandă în `orders` (unde `orders.id IS NULL`). Ce tip de JOIN folosești?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'UNION'],
      hint: 'INNER JOIN elimină utilizatorii fără comenzi; ai nevoie de JOIN-ul care păstrează toată tabela din stânga.',
      explanation: 'LEFT JOIN păstrează toți utilizatorii din `users` și pune `NULL` la coloanele din `orders` când nu există comandă.'
    },
    en: {
      title: 'Finding Users With ZERO Orders',
      prompt: 'You want to list all users from `users` — including those who have placed no orders in `orders` (`orders.id IS NULL`). Which JOIN do you use?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'UNION'],
      hint: 'INNER JOIN drops users with no orders; you need the JOIN that preserves all rows from the left table.',
      explanation: 'LEFT JOIN keeps every row from `users` and fills `NULL` for `orders` columns when no match exists.'
    }
  },
  'qa-s14-3': {
    mode: 'spot',
    tag: 'SQL DQL · WHERE vs HAVING',
    answer: 2,
    ro: {
      title: 'Găsește eroarea de sintaxă SQL (WHERE vs. HAVING)',
      prompt: 'Vrem să găsim clienții cu mai mult de 5 comenzi. Apasă pe linia invalidă în SQL:',
      artifactTitle: 'top_customers.sql',
      lines: [
        'SELECT user_id, COUNT(*) AS total_orders',
        'FROM orders',
        'WHERE COUNT(*) > 5',
        'GROUP BY user_id;'
      ],
      hint: 'Funcțiile agregate (`COUNT`, `SUM`) nu se filtrează cu `WHERE`!',
      explanation: 'Filtrarea pe funcții agregate se face cu `HAVING COUNT(*) > 5` DUPĂ `GROUP BY`, niciodată în `WHERE`.'
    },
    en: {
      title: 'Spot the SQL Syntax Error (WHERE vs. HAVING)',
      prompt: 'We want customers with more than 5 orders. Click the invalid SQL line:',
      artifactTitle: 'top_customers.sql',
      lines: [
        'SELECT user_id, COUNT(*) AS total_orders',
        'FROM orders',
        'WHERE COUNT(*) > 5',
        'GROUP BY user_id;'
      ],
      hint: 'Aggregate functions (`COUNT`, `SUM`) cannot be filtered inside `WHERE`!',
      explanation: 'Aggregate filtering must use `HAVING COUNT(*) > 5` AFTER `GROUP BY`, never inside `WHERE`.'
    }
  },

  // ================= SESSION 15: ISTQB EXAM PREP =================
  'qa-s15-1': {
    mode: 'input',
    tag: 'ISTQB CTFL v4.0 · Reguli Examen',
    accepted: ['26', '26/40'],
    ro: {
      title: 'Pragul oficial de promovare ISTQB CTFL v4.0',
      prompt: 'Examenul oficial are 40 de întrebări și pragul de promovare este 65%. Câte răspunsuri corecte (număr minim) îți trebuie ca să iei certificarea?',
      placeholder: 'Ex: 26',
      hint: 'Calculează 65% din 40 (0.65 × 40).',
      explanation: '0.65 × 40 = 26 de răspunsuri corecte din 40 (fără penalizare pentru răspuns greșit!).'
    },
    en: {
      title: 'Official ISTQB CTFL v4.0 Pass Threshold',
      prompt: 'The official exam has 40 questions and a 65% pass score. What is the minimum number of correct answers required to pass?',
      placeholder: 'e.g. 26',
      hint: 'Calculate 65% of 40 (0.65 × 40).',
      explanation: '0.65 × 40 = 26 correct answers out of 40 (with zero negative marking for wrong answers!).'
    }
  },
  'qa-s15-2': {
    mode: 'choice',
    tag: 'ISTQB · Estimare 3-Point (PERT)',
    answer: 1,
    ro: {
      title: 'Calcul Rapid PERT (3-Point Estimation)',
      prompt: 'Estimezi testarea unui modul: Optimist (a) = 4h, Cel mai probabil (m) = 7h, Pesimist (b) = 16h. Care este estimarea PERT `E = (a + 4m + b) / 6`?',
      options: ['7 ore', '8 ore', '9 ore', '10 ore'],
      hint: 'Calculează (4 + 4×7 + 16) / 6 = 48 / 6.',
      explanation: 'E = (4 + 28 + 16) / 6 = 48 / 6 = 8 ore (întrebare K3 clasică la examenul CTFL v4.0!).'
    },
    en: {
      title: 'Quick PERT (3-Point Estimation) Calculation',
      prompt: 'You estimate testing a module: Optimistic (a) = 4h, Most Likely (m) = 7h, Pessimistic (b) = 16h. What is the PERT estimate `E = (a + 4m + b) / 6`?',
      options: ['7 hours', '8 hours', '9 hours', '10 hours'],
      hint: 'Compute (4 + 4×7 + 16) / 6 = 48 / 6.',
      explanation: 'E = (4 + 28 + 16) / 6 = 48 / 6 = 8 hours (a classic CTFL v4.0 K3 exam formula!).'
    }
  },
  'qa-s15-3': {
    mode: 'choice',
    tag: 'ISTQB · Confirmation vs Regression',
    answer: 2,
    ro: {
      title: 'Confirmation Testing vs. Regression Testing',
      prompt: 'Developerul a reparat bug-ul din modulul de Discount. Tu rulezi întâi testul care reproducea bug-ul (1), apoi rulezi testele de Coș și Plată să te asiguri că nu a stricat altceva (2). Cum se numesc?',
      options: [
        '(1) Regression, (2) Confirmation',
        '(1) Smoke, (2) Exploratory',
        '(1) Confirmation Testing (Retesting), (2) Regression Testing',
        '(1) Static Testing, (2) Load Testing'
      ],
      hint: 'Confirmarea verifică fix-ul exact; Regresia verifică să nu fi apărut efecte secundare în restul aplicației.',
      explanation: '(1) Confirmation Testing verifică repararea defectului raportat; (2) Regression Testing verifică lipsa efectelor secundare.'
    },
    en: {
      title: 'Confirmation Testing vs. Regression Testing',
      prompt: 'A developer fixed a Discount bug. First you re-run the failing test (1), then you run Cart & Payment tests to ensure nothing else broke (2). What are these called?',
      options: [
        '(1) Regression, (2) Confirmation',
        '(1) Smoke, (2) Exploratory',
        '(1) Confirmation Testing (Retesting), (2) Regression Testing',
        '(1) Static Testing, (2) Load Testing'
      ],
      hint: 'Confirmation verifies the exact fix; Regression checks for unintended side effects elsewhere.',
      explanation: '(1) Confirmation Testing verifies the bug fix itself; (2) Regression Testing ensures no regressions were introduced.'
    }
  },

  // ================= FINAL PROJECT: E2E QA =================
  'qa-fp-1': {
    mode: 'order',
    tag: 'Proiect Final · Strategie E2E',
    ro: {
      title: 'Ordinea Profesională a Testării unui Proiect Real Cap-la-Cap',
      prompt: 'Ordonează cele 4 faze de execuție pe care le aplici în Proiectul Final:',
      steps: ['Analiza cerințelor & Test Plan (riscuri, scope)', 'Design Test Cases (EP/BVA) & Pregătire date', 'Execuție GUI + API (Postman) + Verificare SQL', 'Raportare Bug-uri Jira & Test Summary Report (Go/No-Go)'],
      hint: 'De la înțelegerea cerințelor → design → execuție pe toate straturile → raport final.',
      explanation: 'Un QA complet validează aplicația pe toate cele 3 straturi (UI + API + DB) și livrează o decizie Go/No-Go bazată pe dovezi.'
    },
    en: {
      title: 'Professional End-to-End Testing Workflow',
      prompt: 'Order the 4 execution phases you apply in the Capstone Project:',
      steps: ['Requirements analysis & Test Plan (risks, scope)', 'Test Case Design (EP/BVA) & Test Data Prep', 'GUI + API (Postman) + SQL Database Verification', 'Jira Defect Logging & Test Summary Report (Go/No-Go)'],
      hint: 'From requirements → design → full-stack execution → final report.',
      explanation: 'A full-stack QA validates all 3 layers (UI + API + DB) and delivers an evidence-backed Go/No-Go release recommendation.'
    }
  },
  'qa-fp-2': {
    mode: 'choice',
    tag: 'Proiect Final · Go / No-Go',
    answer: 0,
    ro: {
      title: 'Decizia Go / No-Go înainte de lansare',
      prompt: 'Toate testele UI arată „Comandă plasată cu succes”, dar la verificarea în SQL tabela `orders` nu are nicio înregistrare salvată. Care este recomandarea ta QA?',
      options: [
        'NO-GO (Blocker) — UI-ul minte utilizatorul, datele se pierd silențios',
        'GO — important e că UI-ul arată verde',
        'GO cu un comentariu minor în Jira',
        'Ștergem testul SQL'
      ],
      hint: 'Pierderea silențioasă a comenzilor este un defect Blocker de severitate maximă.',
      explanation: 'Exact de aceea un QA verifică mereu UI + API + Baza de Date: un mesaj fals de succes fără persistare în DB este un Blocker absolut (NO-GO).'
    },
    en: {
      title: 'Go / No-Go Release Decision',
      prompt: 'The UI displays "Order placed successfully", yet your SQL check reveals zero rows saved in the `orders` table. What is your QA recommendation?',
      options: [
        'NO-GO (Blocker) — silent data loss behind a false UI success message',
        'GO — as long as the UI looks green',
        'GO with a minor Jira note',
        'Delete the SQL check'
      ],
      hint: 'Silent loss of customer orders is a top-severity Blocker defect.',
      explanation: 'This is why full-stack QA verifies UI + API + DB together: silent data loss behind a green UI toast is an immediate NO-GO.'
    }
  },
  'qa-fp-3': {
    mode: 'multi',
    tag: 'Proiect Final · Portofoliu QA',
    answer: [0, 1, 2],
    ro: {
      title: 'Ce artefacte incluzi în Portofoliul tău QA de angajare?',
      prompt: 'Selectează TOATE artefactele profesionale care impresionează un Hiring Manager QA la interviu:',
      options: [
        'Test Plan concis + Matrice de Trasabilitate & Cazuri BVA/EP',
        'Colecție Postman exportată cu teste automate + raport Newman',
        'Bug Reports Jira impecabile (cu pași, dovezi Network și interogări SQL)',
        'Screenshot-uri fără descriere și fără context'
      ],
      hint: 'Alege cele 3 artefacte structurate care demonstrează gândire inginerească.',
      explanation: 'Un portofoliu care combină Test Plan, Postman/Newman și Bug Reports cu dovezi API/SQL te diferențiază instant de 90% din candidați.'
    },
    en: {
      title: 'What Artifacts Belong in Your QA Hiring Portfolio?',
      prompt: 'Select ALL professional artifacts that impress a QA Hiring Manager during interviews:',
      options: [
        'Concise Test Plan + Traceability Matrix & BVA/EP Test Cases',
        'Exported Postman Collection with automated assertions + Newman report',
        'Crisp Jira Bug Reports (repro steps, Network evidence & SQL checks)',
        'Random unlabeled screenshots with no context'
      ],
      hint: 'Select the 3 structured artifacts that prove real engineering rigor.',
      explanation: 'A portfolio combining a Test Plan, Postman/Newman suite, and evidence-backed Jira bug reports sets you apart from 90% of candidates.'
    }
  }
}
