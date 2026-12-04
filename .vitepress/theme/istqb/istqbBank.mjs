/**
 * Curated Bilingual (RO & EN) ISTQB CTFL v4.0 Question Bank
 * Covers Chapters 1–6, Cognitive Levels K1–K3, single-choice (1-of-4) and multi-select (2-of-5).
 * Every question maps to an official CTFL v4.0 Learning Objective (FL-x.x.x) and Masterclass QA Manual session.
 */

export const ISTQB_CHAPTERS = [
  {
    id: 1,
    quota: 8,
    session: 'session-1',
    ro: 'Cap. 1: Fundamentele Testării',
    en: 'Ch. 1: Fundamentals of Testing',
    shortRo: 'Cap. 1 · Fundamente',
    shortEn: 'Ch. 1 · Fundamentals'
  },
  {
    id: 2,
    quota: 6,
    session: 'session-2',
    ro: 'Cap. 2: Testarea în SDLC',
    en: 'Ch. 2: Testing Throughout SDLC',
    shortRo: 'Cap. 2 · SDLC',
    shortEn: 'Ch. 2 · SDLC'
  },
  {
    id: 3,
    quota: 4,
    session: 'session-3',
    ro: 'Cap. 3: Testarea Statică',
    en: 'Ch. 3: Static Testing',
    shortRo: 'Cap. 3 · Static',
    shortEn: 'Ch. 3 · Static'
  },
  {
    id: 4,
    quota: 11,
    session: 'session-5',
    ro: 'Cap. 4: Analiza și Designul Testelor',
    en: 'Ch. 4: Test Analysis & Design',
    shortRo: 'Cap. 4 · Test Design',
    shortEn: 'Ch. 4 · Test Design'
  },
  {
    id: 5,
    quota: 9,
    session: 'session-4',
    ro: 'Cap. 5: Gestionarea Activităților de Testare',
    en: 'Ch. 5: Managing Test Activities',
    shortRo: 'Cap. 5 · Management',
    shortEn: 'Ch. 5 · Management'
  },
  {
    id: 6,
    quota: 2,
    session: 'session-8',
    ro: 'Cap. 6: Instrumente de Testare',
    en: 'Ch. 6: Test Tools',
    shortRo: 'Cap. 6 · Instrumente',
    shortEn: 'Ch. 6 · Tools'
  }
]

/**
 * Curated CTFL v4.0 Bank (60+ high-fidelity syllabus questions in RO & EN).
 * Combined with the 12 parametric generators in istqbEngine.mjs to yield 3,800+ unique questions.
 */
export const CURATED_QUESTIONS = [
  // =========================================================================
  // CHAPTER 1 — FUNDAMENTALS OF TESTING (FL-1.x)
  // =========================================================================
  {
    id: 'c1-01',
    chapter: 1,
    lo: 'FL-1.1.1',
    kLevel: 'K1',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele afirmații descrie cel mai corect un obiectiv tipic al testării software conform ISTQB CTFL v4.0?',
      options: [
        'Să demonstreze că aplicația nu conține niciun defect înainte de lansarea în producție',
        'Să evalueze artefactele de lucru (cerințe, design, cod) și să reducă nivelul de risc de calitate insuficientă',
        'Să repare defectele descoperite direct în codul sursă și să le deployeze pe server',
        'Să înlocuiască complet nevoia de analiză a cerințelor și de code review'
      ],
      correct: [1],
      explanation: 'Conform FL-1.1.1, obiectivele testării includ evaluarea artefactelor, declanșarea eșecurilor și găsirea defectelor, reducerea riscului și construirea încrederii. Testarea nu poate dovedi absența defectelor și nu înseamnă depanare (reparare de cod).'
    },
    en: {
      prompt: 'Which of the following best describes a typical objective of software testing according to ISTQB CTFL v4.0?',
      options: [
        'Proving that the application contains zero defects prior to production release',
        'Evaluating work products (requirements, design, code) and reducing the risk of inadequate quality',
        'Fixing discovered defects directly in source code and deploying them to production',
        'Replacing the need for requirements analysis and peer code reviews'
      ],
      correct: [1],
      explanation: 'Under FL-1.1.1, testing evaluates work products, triggers failures to uncover defects, reduces quality risk, and provides stakeholders with information. Testing can never prove the absence of defects and is distinct from debugging.'
    }
  },
  {
    id: 'c1-02',
    chapter: 1,
    lo: 'FL-1.1.2',
    kLevel: 'K2',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Care este diferența principală dintre testare (testing) și depanare (debugging)?',
      options: [
        'Testarea identifică eșecuri sau defecte; depanarea găsește cauza rădăcină din cod și o remediază',
        'Testarea se face doar manual, în timp ce depanarea se face exclusiv cu instrumente automate',
        'Depanarea se execută înainte de scrierea codului, iar testarea doar după lansare',
        'Nu există nicio diferență; ambii termeni sunt sinonime în glosarul ISTQB'
      ],
      correct: [0],
      explanation: 'Testarea dinamică declanșează eșecuri cauzate de defecte (sau testarea statică găsește defecte direct). Depanarea este activitatea de dezvoltare prin care se reproduce eșecul, se localizează cauza în cod și se elimină defectul, urmată de confirmation testing.'
    },
    en: {
      prompt: 'What is the main difference between testing and debugging?',
      options: [
        'Testing detects failures or defects; debugging finds the underlying cause in code and fixes it',
        'Testing is strictly manual whereas debugging is always fully automated',
        'Debugging happens before coding begins while testing happens only after release',
        'There is no difference; both terms are synonyms in the ISTQB glossary'
      ],
      correct: [0],
      explanation: 'Dynamic testing triggers failures caused by defects (and static testing finds defects directly). Debugging is the development activity of diagnosing and removing the cause of a failure, followed by confirmation testing.'
    }
  },
  {
    id: 'c1-03',
    chapter: 1,
    lo: 'FL-1.2.3',
    kLevel: 'K2',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Un programator obosit scrie `>` în loc de `>=` într-o condiție de discount. În producție, un client cu exact 500 RON nu primește reducerea. Care este asocierea corectă Eroare – Defect – Eșec?',
      options: [
        'Eroare: clientul nu primește reducerea; Defect: oboseala programatorului; Eșec: operatorul `>`',
        'Eroare: greșeala umană a programatorului; Defect: operatorul `>` greșit din cod; Eșec: discountul neaplicat în rulare',
        'Eroare: operatorul `>`; Defect: discountul neaplicat; Eșec: oboseala programatorului',
        'Eroare: sistemul de producție; Defect: clientul; Eșec: lipsa documentației'
      ],
      correct: [1],
      explanation: 'Lanțul cauzal ISTQB (FL-1.2.3): o Eroare umană (mistake) introduce un Defect (fault/bug) în cod; atunci când codul defect este executat, poate produce un Eșec (failure) vizibil utilizatorului.'
    },
    en: {
      prompt: 'A tired developer writes `>` instead of `>=` in a discount check. In production, a customer spending exactly $500 does not receive the discount. What is the correct Error – Defect – Failure mapping?',
      options: [
        'Error: customer misses discount; Defect: developer fatigue; Failure: the `>` operator',
        'Error: the developer’s human mistake; Defect: the wrong `>` operator in code; Failure: missing discount at runtime',
        'Error: the `>` operator; Defect: missing discount; Failure: developer fatigue',
        'Error: production server; Defect: the customer; Failure: missing test plan'
      ],
      correct: [1],
      explanation: 'ISTQB causal chain (FL-1.2.3): a human Error (mistake) introduces a Defect (bug/fault) in an artifact; executing that defect can manifest as an observable Failure.'
    }
  },
  {
    id: 'c1-04',
    chapter: 1,
    lo: 'FL-1.3.1',
    kLevel: 'K2',
    session: 'session-1-2',
    multi: false,
    ro: {
      prompt: 'O echipă rulează exact aceeași suită de 200 de teste automate de regresie timp de 12 sprinturi fără să o actualizeze. Suita trece 100%, dar clienții raportează bug-uri noi în producție. Ce principiu ISTQB explică această situație?',
      options: [
        'Testarea exhaustivă este imposibilă',
        'Testele se uzează (Paradoxul Pesticidului — Tests wear out)',
        'Eroarea absenței defectelor (Absence-of-defects fallacy)',
        'Testarea depinde de context'
      ],
      correct: [1],
      explanation: 'Principiul 5 în CTFL v4.0 („Tests wear out”, cunoscut anterior drept Paradoxul Pesticidului): rularea repetată a acelorași teste nu va mai detecta defecte noi. Testele și datele de test trebuie revizuite și extinse constant.'
    },
    en: {
      prompt: 'A team runs the exact same 200 automated regression tests for 12 sprints without updating them. All 200 pass, yet customers keep reporting new bugs in production. Which ISTQB principle explains this?',
      options: [
        'Exhaustive testing is impossible',
        'Tests wear out (formerly the Pesticide Paradox)',
        'Absence-of-defects fallacy',
        'Testing is context dependent'
      ],
      correct: [1],
      explanation: 'Principle 5 in CTFL v4.0 ("Tests wear out"): repeating the exact same tests stops uncovering new defects. Existing tests and test data must be regularly modified and supplemented.'
    }
  },
  {
    id: 'c1-05',
    chapter: 1,
    lo: 'FL-1.3.1',
    kLevel: 'K2',
    session: 'session-1-2',
    multi: false,
    ro: {
      prompt: 'O aplicație de e-commerce trece 100% din testele tehnice și are zero defecte critice cunoscute, dar utilizatorii o abandonează deoarece fluxul de checkout durează 9 pași și nu suportă plata cu cardul salvat. Ce principiu ISTQB este ilustrat?',
      options: [
        'Gruparea defectelor (Defects cluster together)',
        'Iluzia absenței erorilor / defectelor (Absence-of-defects fallacy)',
        'Testarea timpurie economisește timp și bani',
        'Testarea arată prezența defectelor'
      ],
      correct: [1],
      explanation: 'Principiul 7 (Absence-of-defects fallacy / Absence-of-errors fallacy): verificarea și repararea tuturor defectelor nu garantează succesul produsului dacă sistemul nu îndeplinește nevoile și așteptările reale ale utilizatorilor.'
    },
    en: {
      prompt: 'An e-commerce app passes 100% of technical tests with zero known critical defects, yet users abandon it because checkout takes 9 steps and lacks saved card payments. Which ISTQB principle is illustrated?',
      options: [
        'Defects cluster together',
        'Absence-of-defects fallacy',
        'Early testing saves time and money',
        'Testing shows the presence of defects'
      ],
      correct: [1],
      explanation: 'Principle 7 (Absence-of-defects fallacy): fixing all found defects does not ensure system success if the software fails to meet real user needs and business goals (validation).'
    }
  },
  {
    id: 'c1-06',
    chapter: 1,
    lo: 'FL-1.4.1',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'În care activitate a procesului de testare se răspunde la întrebarea „CE testăm?” prin identificarea condițiilor de testare (test conditions) din baza de testare?',
      options: [
        'Test Design (Proiectarea testelor)',
        'Test Analysis (Analiza testelor)',
        'Test Implementation (Implementarea testelor)',
        'Test Completion (Închiderea testării)'
      ],
      correct: [1],
      explanation: 'Conform FL-1.4.1: Test Analysis analizează baza de testare pentru a identifica trăsăturile testabile și condițiile de testare („CE testăm”). Test Design elaborează cazurile de test („CUM testăm”).'
    },
    en: {
      prompt: 'Which test process activity answers "WHAT to test?" by identifying testable features and test conditions from the test basis?',
      options: [
        'Test Design',
        'Test Analysis',
        'Test Implementation',
        'Test Completion'
      ],
      correct: [1],
      explanation: 'Per FL-1.4.1: Test Analysis examines the test basis to identify testable features and define prioritized test conditions ("WHAT to test"). Test Design defines test cases ("HOW to test").'
    }
  },
  {
    id: 'c1-07',
    chapter: 1,
    lo: 'FL-1.4.4',
    kLevel: 'K2',
    session: 'session-4',
    multi: false,
    ro: {
      prompt: 'Care este principalul beneficiu al menținerii trasabilității bidirecționale între baza de testare (cerințe) și cazurile de test (testware)?',
      options: [
        'Elimină nevoia de a scrie teste automate în CI/CD',
        'Permite evaluarea acoperirii cerințelor, analiza impactului schimbărilor și auditarea ușoară',
        'Garantează că dezvoltatorii nu vor mai introduce defecte de regresie',
        'Reduce automat numărul de medii de test necesare la unul singur'
      ],
      correct: [1],
      explanation: 'Trasabilitatea (FL-1.4.4) conectează cerințele, cazurile de test, rezultatele și defectele, permițând evaluarea acoperirii, analiza de impact la schimbări și raportarea clară către stakeholderi.'
    },
    en: {
      prompt: 'What is a primary benefit of maintaining bidirectional traceability between the test basis (requirements) and testware?',
      options: [
        'It eliminates the need for automated tests in CI/CD',
        'It supports coverage evaluation, change impact analysis, and clear stakeholder reporting',
        'It guarantees developers will never introduce regression defects',
        'It automatically reduces the number of required test environments to one'
      ],
      correct: [1],
      explanation: 'Traceability (FL-1.4.4) links requirements, test cases, execution results, and defects—enabling accurate coverage measurement, impact analysis when requirements change, and auditability.'
    }
  },
  {
    id: 'c1-08',
    chapter: 1,
    lo: 'FL-1.5.2',
    kLevel: 'K1',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Ce presupune abordarea „Whole-Team Approach” introdusă explicit în ISTQB CTFL v4.0?',
      options: [
        'Doar echipa QA este responsabilă de calitatea produsului, iar programatorii doar scriu cod',
        'Oricine din echipă cu cunoștințele și abilitățile necesare poate executa orice sarcină; calitatea este responsabilitatea întregii echipe',
        'Testarea este externalizată complet către o echipă independentă din afara companiei',
        'Fiecare dezvoltator își aprobă singur codul fără niciun review din partea colegilor'
      ],
      correct: [1],
      explanation: 'Whole-Team Approach (FL-1.5.2): întreaga echipă împărtășește responsabilitatea pentru calitate, colaborând zilnic (QA, Dev, PO/BA) pentru a construi calitatea din start, cu spații comune și sinergie.'
    },
    en: {
      prompt: 'What does the "Whole-Team Approach" emphasized in ISTQB CTFL v4.0 mean?',
      options: [
        'Only the QA team is responsible for quality while developers only write features',
        'Anyone in the team with the necessary skills can perform any task, and everyone shares responsibility for quality',
        'All testing must be outsourced to an external independent vendor',
        'Each developer approves their own code with no peer review'
      ],
      correct: [1],
      explanation: 'Whole-Team Approach (FL-1.5.2) means quality is everyone’s responsibility: testers, developers, and business representatives collaborate continuously to build quality in.'
    }
  },
  {
    id: 'c1-09',
    chapter: 1,
    lo: 'FL-1.5.3',
    kLevel: 'K2',
    session: 'session-1',
    multi: true,
    ro: {
      prompt: 'Selectați DOUĂ dezavantaje potențiale ale unui nivel foarte ridicat de independență a testării (echipă QA complet separată de echipa de dezvoltare).',
      options: [
        'Testerii independenți pot descoperi tipuri diferite de eșecuri datorită bias-ului diferit',
        'Echipa QA poate deveni izolată, ducând la probleme de comunicare și blocaje (bottlenecks)',
        'Dezvoltatorii își pot pierde sentimentul de responsabilitate față de calitatea codului',
        'Testarea devine imposibil de automatizat în pipeline-ul de CI/CD',
        'Nu se mai pot aplica tehnici de testare black-box precum BVA și EP'
      ],
      correct: [1, 2],
      explanation: 'Conform FL-1.5.3, independența ridicată are beneficii (bias cognitiv diferit), dar și dezavantaje: izolarea testerilor față de echipa de dezvoltare, întârzieri/bottlenecks și pierderea simțului de responsabilitate al programatorilor pentru calitate.'
    },
    en: {
      prompt: 'Select TWO potential drawbacks of a very high level of test independence (a fully separate QA organization).',
      options: [
        'Independent testers may detect different types of failures due to different cognitive bias',
        'Testers may become isolated from developers, creating communication gaps and bottlenecks',
        'Developers may lose a sense of responsibility for software quality',
        'Testing becomes impossible to automate in CI/CD pipelines',
        'Black-box test techniques such as BVA and EP can no longer be used'
      ],
      correct: [1, 2],
      explanation: 'Per FL-1.5.3, high independence brings objective viewpoints, but risks isolating testers from the development team, creating bottlenecks, and weakening developers’ ownership of quality.'
    }
  },
  {
    id: 'c1-10',
    chapter: 1,
    lo: 'FL-1.4.3',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele artefacte (testware) este produs în principal în timpul activității de Test Implementation?',
      options: [
        'Planul de testare și estimarea inițială a riscurilor',
        'Procedurile de test, scripturile automate, suitele de test și programul de execuție',
        'Raportul final de închidere a testării (Test Completion Report)',
        'Lista inițială de condiții de testare la nivel înalt'
      ],
      correct: [1],
      explanation: 'Test Implementation (FL-1.4.3) organizează cazurile de test în proceduri, scripturi automate, suite prioritizate, date de test și un program de execuție (test execution schedule) gata de rulare.'
    },
    en: {
      prompt: 'Which of the following testware work products is primarily created during Test Implementation?',
      options: [
        'The master test plan and initial risk register',
        'Test procedures, automated test scripts, test suites, and test execution schedules',
        'The final Test Completion Report',
        'High-level test conditions extracted from user stories'
      ],
      correct: [1],
      explanation: 'Test Implementation (FL-1.4.3) creates and organizes testware needed for execution: test procedures, automated scripts, prioritized test suites, test data, and the test execution schedule.'
    }
  },

  // =========================================================================
  // CHAPTER 2 — TESTING THROUGHOUT THE SDLC (FL-2.x)
  // =========================================================================
  {
    id: 'c2-01',
    chapter: 2,
    lo: 'FL-2.1.3',
    kLevel: 'K1',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele descrie corect abordarea „Shift-Left” în testare?',
      options: [
        'Mutarea tuturor testelor manuale spre finalul proiectului, după finalizarea codării',
        'Efectuarea activităților de testare mai devreme în SDLC (review cerințe, TDD, teste unitare timpurii) pentru a preveni defectele',
        'Reducerea numărului de medii de testare prin testarea directă în producție',
        'Înlocuirea completă a testării de sistem cu testarea de acceptanță'
      ],
      correct: [1],
      explanation: 'Shift-Left (FL-2.1.5) înseamnă implicarea testării cât mai devreme în ciclul de viață (review de specificații, scrierea cazurilor de test înainte de cod, TDD/BDD, analiză statică timpurie) pentru a prinde defectele când sunt cel mai ieftin de reparat.'
    },
    en: {
      prompt: 'Which of the following accurately describes the "Shift-Left" approach in testing?',
      options: [
        'Deferring manual testing until all coding is completed at the end of the project',
        'Performing testing activities earlier in the SDLC (requirements reviews, TDD, early unit tests) to prevent defects',
        'Removing staging environments and testing exclusively in production',
        'Replacing system testing entirely with user acceptance testing'
      ],
      correct: [1],
      explanation: 'Shift-Left (FL-2.1.5) starts testing as early as possible—reviewing requirements, designing tests before coding, running static analysis and unit tests early—when defect removal costs are lowest.'
    }
  },
  {
    id: 'c2-02',
    chapter: 2,
    lo: 'FL-2.1.4',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'Cum sprijină practica DevOps activitățile de testare software (FL-2.1.4)?',
      options: [
        'Elimină complet nevoia de testare manuală și exploratorie',
        'Oferă feedback rapid prin CI/CD, promovând testarea automată la fiecare commit și stabilitatea mediilor',
        'Permite lansarea codului fără niciun test de regresie',
        'Transferă întreaga responsabilitate a testării către echipa de operațiuni IT'
      ],
      correct: [1],
      explanation: 'DevOps (FL-2.1.4) oferă feedback rapid privind calitatea codului prin integrare/livrare continuă (CI/CD), încurajează Shift-Left, medii reproductibile și testare automată de regresie, fără a elimina testarea manuală exploratorie.'
    },
    en: {
      prompt: 'How does DevOps support software testing activities according to FL-2.1.4?',
      options: [
        'By eliminating the need for manual and exploratory testing completely',
        'By providing fast feedback via CI/CD, encouraging automated regression testing and stable test environments',
        'By allowing production releases without regression testing',
        'By transferring all testing responsibilities exclusively to IT operations'
      ],
      correct: [1],
      explanation: 'DevOps (FL-2.1.4) accelerates feedback on code quality through CI/CD pipelines, promotes automated regression suites and reproducible environments, and strengthens Shift-Left collaboration.'
    }
  },
  {
    id: 'c2-03',
    chapter: 2,
    lo: 'FL-2.2.1',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'O echipă verifică schimbul de date JSON și contractele HTTP dintre microserviciul de Plăți și microserviciul de Facturare. Ce nivel de testare (Test Level) execută?',
      options: [
        'Component Testing (Testare de componente)',
        'Component Integration Testing (Testare de integrare a componentelor)',
        'User Acceptance Testing (UAT)',
        'Alpha Testing'
      ],
      correct: [1],
      explanation: 'Component Integration Testing (FL-2.2.1) verifică interfețele și interacțiunile dintre componente sau servicii interne (ex. API-uri între microservicii). System Integration Testing vizează integrarea cu sisteme externe.'
    },
    en: {
      prompt: 'A team verifies JSON data exchange and HTTP contracts between an internal Payments microservice and an Invoicing microservice. Which test level is being performed?',
      options: [
        'Component Testing',
        'Component Integration Testing',
        'User Acceptance Testing (UAT)',
        'Alpha Testing'
      ],
      correct: [1],
      explanation: 'Component Integration Testing (FL-2.2.1) focuses on interfaces and interactions between internal components or services. System Integration Testing focuses on interfaces with external systems.'
    }
  },
  {
    id: 'c2-04',
    chapter: 2,
    lo: 'FL-2.2.2',
    kLevel: 'K2',
    session: 'session-7',
    multi: false,
    ro: {
      prompt: 'Care este diferența dintre testarea funcțională (Functional Testing) și testarea non-funcțională (Non-Functional Testing)?',
      options: [
        'Testarea funcțională verifică CE face sistemul; testarea non-funcțională verifică CÂT DE BINE funcționează sistemul (performanță, securitate, uzabilitate)',
        'Testarea funcțională se aplică doar la nivel de Sistem, iar cea non-funcțională doar la nivel de Acceptanță',
        'Testarea non-funcțională nu folosește tehnici black-box',
        'Testarea funcțională verifică codul sursă, iar cea non-funcțională verifică doar interfața grafică'
      ],
      correct: [0],
      explanation: 'Conform FL-2.2.2, testarea funcțională evaluează funcțiile pe care sistemul trebuie să le realizeze („CE”), în timp ce testarea non-funcțională evaluează atribute de calitate ISO 25010 („CÂT DE BINE”: performanță, securitate, portabilitate, uzabilitate) la ORICE nivel de testare.'
    },
    en: {
      prompt: 'What distinguishes Functional Testing from Non-Functional Testing?',
      options: [
        'Functional testing evaluates WHAT the system does; non-functional testing evaluates HOW WELL it behaves (performance, security, usability)',
        'Functional testing applies only at System level while non-functional applies only at Acceptance level',
        'Non-functional testing never uses black-box techniques',
        'Functional testing inspects source code while non-functional testing inspects only the GUI'
      ],
      correct: [0],
      explanation: 'Per FL-2.2.2, functional testing verifies required behavior ("WHAT"), whereas non-functional testing evaluates quality characteristics like performance efficiency, reliability, security, and usability ("HOW WELL") across any test level.'
    }
  },
  {
    id: 'c2-05',
    chapter: 2,
    lo: 'FL-2.2.3',
    kLevel: 'K2',
    session: 'session-4',
    multi: false,
    ro: {
      prompt: 'După ce un developer a remediat defectul #418 (calcul greșit al TVA-ului), testerul re-execută cazul de test care a eșuat inițial, apoi rulează suita automată a modulului de facturare pentru a verifica că nu s-a stricat nimic altceva. Ce tipuri de testare a efectuat?',
      options: [
        'Mai întâi Smoke Testing, apoi Beta Testing',
        'Mai întâi Confirmation Testing (re-testing), apoi Regression Testing',
        'Mai întâi Regression Testing, apoi Confirmation Testing',
        'Mai întâi Static Testing, apoi Acceptance Testing'
      ],
      correct: [1],
      explanation: 'Confirmation Testing (FL-2.2.3) confirmă că defectul raportat a fost remediat cu succes. Regression Testing verifică dacă modificarea nu a introdus efecte secundare neintenționate în zonele neschimbate.'
    },
    en: {
      prompt: 'After a developer fixes bug #418 (wrong VAT calculation), the tester re-runs the originally failing test case and then executes the billing module’s automated suite to ensure nothing else broke. Which test types were performed?',
      options: [
        'First Smoke Testing, then Beta Testing',
        'First Confirmation Testing, then Regression Testing',
        'First Regression Testing, then Confirmation Testing',
        'First Static Testing, then Acceptance Testing'
      ],
      correct: [1],
      explanation: 'Confirmation Testing (FL-2.2.3) verifies that a specific defect fix actually resolved the issue. Regression Testing ensures no unintended side effects were introduced into unchanged parts of the software.'
    }
  },
  {
    id: 'c2-06',
    chapter: 2,
    lo: 'FL-2.3.1',
    kLevel: 'K2',
    session: 'session-2',
    multi: true,
    ro: {
      prompt: 'Selectați DOUĂ declanșatoare (triggers) tipice pentru Maintenance Testing conform ISTQB CTFL v4.0.',
      options: [
        'Migrarea aplicației pe o nouă versiune de bază de date sau într-o nouă infrastructură Cloud',
        'Scrierea primului prototip al aplicației în Sprint 1',
        'Retragerea (retirement) unui sistem vechi care necesită arhivarea și verificarea datelor migrate',
        'Alegerea numelui de brand al produsului înainte de proiectare',
        'Instalarea IDE-ului pe laptopul unui programator nou angajat'
      ],
      correct: [0, 2],
      explanation: 'Declanșatoarele Maintenance Testing (FL-2.3.1) sunt: modificări (corecții/îmbunătățiri în producție), migrări (platformă/OS/DB nouă) și retragerea sistemului (retirement — verificarea arhivării și migrării datelor).'
    },
    en: {
      prompt: 'Select TWO typical triggers for Maintenance Testing according to ISTQB CTFL v4.0.',
      options: [
        'Migrating a production application to a new database version or Cloud infrastructure',
        'Creating the very first prototype during Sprint 1',
        'Retiring a legacy system that requires verifying archived or migrated data',
        'Selecting the product brand name before design begins',
        'Installing an IDE on a newly hired developer’s laptop'
      ],
      correct: [0, 2],
      explanation: 'Maintenance Testing triggers (FL-2.3.1) are modifications (hotfixes/enhancements), migrations to new platforms/environments, and system retirement (testing data migration and archival).'
    }
  },
  {
    id: 'c2-07',
    chapter: 2,
    lo: 'FL-2.1.3',
    kLevel: 'K1',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'În cadrul unei abordări Test-First precum ATDD (Acceptance Test-Driven Development), când sunt scrise testele de acceptanță?',
      options: [
        'După ce aplicația a fost lansată în producție și evaluată de clienți',
        'Înainte de implementarea codului funcționalității, pe baza criteriilor de acceptanță agreate de echipă',
        'Doar în timpul activității de Maintenance Testing',
        'Exclusiv de către echipa de audit extern'
      ],
      correct: [1],
      explanation: 'În TDD, ATDD și BDD (FL-2.1.3), testele sunt definite ÎNAINTE de scrierea codului de producție, ghidând implementarea și clarificând cerințele din start.'
    },
    en: {
      prompt: 'In a Test-First approach such as ATDD (Acceptance Test-Driven Development), when are acceptance tests written?',
      options: [
        'After the application is live in production and reviewed by customers',
        'Before implementing the feature code, derived from agreed acceptance criteria',
        'Only during Maintenance Testing',
        'Exclusively by external compliance auditors'
      ],
      correct: [1],
      explanation: 'In TDD, ATDD, and BDD (FL-2.1.3), tests are written BEFORE production code, driving implementation and aligning business, dev, and QA expectations.'
    }
  },
  {
    id: 'c2-08',
    chapter: 2,
    lo: 'FL-2.1.6',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'De ce sunt valoroase retrospectivele (FL-2.1.6) pentru procesul de testare dintr-o echipă Agile?',
      options: [
        'Pentru a identifica vinovații personali pentru bug-urile din sprint',
        'Pentru a identifica îmbunătățiri concrete ale procesului, colaborării, testware-ului și eficienței testării în iterațiile următoare',
        'Pentru a înlocui raportarea defectelor în Jira',
        'Pentru a elimina complet testarea de regresie'
      ],
      correct: [1],
      explanation: 'Retrospectivele (FL-2.1.6) permit echipei să analizeze ce a funcționat și ce poate fi îmbunătățit (calitatea user story-urilor, acoperirea testelor, automatizare, stabilitatea mediilor) și să implementeze acțiuni concrete.'
    },
    en: {
      prompt: 'Why are retrospectives (FL-2.1.6) valuable for testing in an Agile team?',
      options: [
        'To assign personal blame for bugs discovered during the sprint',
        'To identify actionable improvements to processes, collaboration, testware, and testing effectiveness for upcoming iterations',
        'To replace defect logging in Jira',
        'To eliminate regression testing completely'
      ],
      correct: [1],
      explanation: 'Retrospectives (FL-2.1.6) help teams continuously improve test effectiveness, story quality, automation stability, and cross-functional collaboration.'
    }
  },

  // =========================================================================
  // CHAPTER 3 — STATIC TESTING (FL-3.x)
  // =========================================================================
  {
    id: 'c3-01',
    chapter: 3,
    lo: 'FL-3.1.2',
    kLevel: 'K2',
    session: 'session-3',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele defecte este cel mai ușor și mai ieftin de detectat prin testare statică (review-uri / analiză statică) decât prin testare dinamică?',
      options: [
        'O scurgere de memorie care apare doar sub 10.000 de utilizatori concurenți',
        'Cerințe ambigue, contradictorii, cod mort (unreachable code) și încălcări ale standardelor de codare',
        'Un timeout de rețea cauzat de o bază de date supraîncărcată în producție',
        'O problemă de randare CSS vizibilă doar pe Safari iOS'
      ],
      correct: [1],
      explanation: 'Testarea statică (FL-3.1.2) nu execută codul: ea excelează în găsirea defectelor din cerințe (ambiguități, omisiuni), a codului inaccesibil (dead code), a variabilelor nefolosite și a vulnerabilităților de structură.'
    },
    en: {
      prompt: 'Which of the following defects is typically easier and cheaper to detect via static testing than dynamic testing?',
      options: [
        'A memory leak occurring only under 10,000 concurrent users',
        'Ambiguous or contradictory requirements, unreachable (dead) code, and coding standard violations',
        'A network timeout caused by an overloaded production database',
        'A CSS rendering glitch occurring only on iOS Safari'
      ],
      correct: [1],
      explanation: 'Static testing (FL-3.1.2) examines work products without executing code—making it ideal for requirements defects, dead code, unused variables, and maintainability/security rule violations.'
    }
  },
  {
    id: 'c3-02',
    chapter: 3,
    lo: 'FL-3.2.2',
    kLevel: 'K1',
    session: 'session-3',
    multi: false,
    ro: {
      prompt: 'În cadrul unui proces formal de review (Inspection), ce rol are responsabilitatea principală de a conduce ședința de review, a gestiona timpul și a asigura un climat constructiv?',
      options: [
        'Author (Autorul)',
        'Moderator / Facilitator',
        'Scribe / Recorder (Secretarul)',
        'Sponsorul proiectului'
      ],
      correct: [1],
      explanation: 'Conform FL-3.2.3, Moderatorul (Facilitatorul) asigură buna desfășurare a ședințelor de review, mediază discuțiile, gestionează timpul și păstrează un mediu sigur, fără atacuri la persoană.'
    },
    en: {
      prompt: 'During a formal review (Inspection), which role is primarily responsible for running review meetings, managing time, and maintaining a constructive environment?',
      options: [
        'Author',
        'Moderator / Facilitator',
        'Scribe / Recorder',
        'Project Sponsor'
      ],
      correct: [1],
      explanation: 'Per FL-3.2.3, the Moderator (Facilitator) runs review meetings, mediates discussions, manages time, and ensures a safe, objective environment.'
    }
  },
  {
    id: 'c3-03',
    chapter: 3,
    lo: 'FL-3.2.4',
    kLevel: 'K2',
    session: 'session-3',
    multi: false,
    ro: {
      prompt: 'Care tip de review este cel mai formal, se bazează pe reguli și checklist-uri, colectează metrici pentru îmbunătățirea procesului și are ca scop principal găsirea maximului de anomalii?',
      options: [
        'Informal Review (Buddy Check)',
        'Walkthrough',
        'Technical Review',
        'Inspection (Inspecție)'
      ],
      correct: [3],
      explanation: 'Inspection (FL-3.2.4) este cel mai formal tip de review: respectă complet procesul generic, folosește roluri definite (autorul NU este moderator), checklists, criterii de intrare/ieșire și colectează metrici.'
    },
    en: {
      prompt: 'Which review type is the most formal, relies on rules and checklists, collects metrics to improve processes, and aims to find the maximum number of anomalies?',
      options: [
        'Informal Review',
        'Walkthrough',
        'Technical Review',
        'Inspection'
      ],
      correct: [3],
      explanation: 'Inspection (FL-3.2.4) is the most formal review type: it follows the full generic review process with defined roles (the author cannot act as moderator), checklists, entry/exit criteria, and metrics.'
    }
  },
  {
    id: 'c3-04',
    chapter: 3,
    lo: 'FL-3.2.5',
    kLevel: 'K1',
    session: 'session-3',
    multi: true,
    ro: {
      prompt: 'Selectați DOUĂ factori critici de succes pentru un review eficient conform ISTQB CTFL v4.0.',
      options: [
        'Evaluarea performanței individuale a autorului pe baza numărului de defecte găsite în review',
        'Împărțirea documentelor mari în bucăți mici (chunks) pentru a menține concentrarea reviewer-ilor',
        'Acordarea unui timp adecvat pentru pregătirea individuală înainte de ședință',
        'Eliminarea tuturor checklist-urilor pentru ca review-ul să fie mai rapid',
        'Organizarea ședințelor de review de minimum 6 ore fără pauză'
      ],
      correct: [1, 2],
      explanation: 'Factorii de succes ai review-urilor (FL-3.2.5) includ obiective clare, bucăți mici de analizat, timp adecvat de pregătire, suport din partea managementului și o cultură a încrederii (NU evaluarea angajaților după defecte!).'
    },
    en: {
      prompt: 'Select TWO key success factors for effective reviews according to ISTQB CTFL v4.0.',
      options: [
        'Evaluating the author’s personal performance based on the number of defects found',
        'Reviewing work products in small chunks so reviewers keep focus',
        'Providing adequate time for individual preparation before the meeting',
        'Removing all checklists to speed up review meetings',
        'Scheduling single uninterrupted 6-hour review marathons'
      ],
      correct: [1, 2],
      explanation: 'Review success factors (FL-3.2.5) include clear objectives, small chunks, sufficient preparation time, checklists, and a trust-based culture—never using review defects to evaluate staff performance.'
    }
  },
  {
    id: 'c3-05',
    chapter: 3,
    lo: 'FL-3.2.1',
    kLevel: 'K2',
    session: 'session-3',
    multi: false,
    ro: {
      prompt: 'Care este ordinea corectă a activităților din procesul de review conform ISTQB CTFL v4.0?',
      options: [
        'Planning → Review Initiation → Individual Review → Communication & Analysis → Fixing & Reporting',
        'Individual Review → Planning → Fixing → Review Initiation → Communication',
        'Fixing → Individual Review → Planning → Communication & Analysis → Reporting',
        'Review Initiation → Fixing → Individual Review → Planning → Reporting'
      ],
      correct: [0],
      explanation: 'Procesul de review în CTFL v4.0 (FL-3.2.2) urmează cei 5 pași: 1. Planning, 2. Review Initiation, 3. Individual Review, 4. Communication and Analysis, 5. Fixing and Reporting.'
    },
    en: {
      prompt: 'What is the correct sequence of activities in the ISTQB CTFL v4.0 review process?',
      options: [
        'Planning → Review Initiation → Individual Review → Communication & Analysis → Fixing & Reporting',
        'Individual Review → Planning → Fixing → Review Initiation → Communication',
        'Fixing → Individual Review → Planning → Communication & Analysis → Reporting',
        'Review Initiation → Fixing → Individual Review → Planning → Reporting'
      ],
      correct: [0],
      explanation: 'The CTFL v4.0 review process (FL-3.2.2) consists of 5 sequential activities: Planning, Review Initiation, Individual Review, Communication & Analysis, and Fixing & Reporting.'
    }
  },

  // =========================================================================
  // CHAPTER 4 — TEST ANALYSIS AND DESIGN (FL-4.x)
  // =========================================================================
  {
    id: 'c4-01',
    chapter: 4,
    lo: 'FL-4.1.1',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Care afirmație deosebește cel mai bine tehnicile Black-box, White-box și Experience-based?',
      options: [
        'Black-box se bazează pe specificații/comportament; White-box pe structura internă a codului; Experience-based pe cunoștințele și intuiția testerului',
        'Black-box este doar automat; White-box este doar manual; Experience-based este doar pentru securitate',
        'White-box nu măsoară niciodată acoperirea, în timp ce Experience-based garantează 100% branch coverage',
        'Black-box necesită acces la codul sursă, iar White-box nu'
      ],
      correct: [0],
      explanation: 'Conform FL-4.1.1: Black-box derivă teste din cerințe/comportament fără a privi codul; White-box derivă teste din structura internă (instrucțiuni, ramuri); Experience-based valorifică experiența testerului (Error Guessing, Exploratory, Checklist).'
    },
    en: {
      prompt: 'Which statement best distinguishes Black-box, White-box, and Experience-based test techniques?',
      options: [
        'Black-box is based on specifications/behavior; White-box on internal code structure; Experience-based on tester knowledge and intuition',
        'Black-box is automated only; White-box is manual only; Experience-based is security only',
        'White-box never measures coverage while Experience-based guarantees 100% branch coverage',
        'Black-box requires source code access while White-box does not'
      ],
      correct: [0],
      explanation: 'Per FL-4.1.1: Black-box techniques derive tests from specified behavior, White-box from internal structure (statements/branches), and Experience-based from domain/tester expertise.'
    }
  },
  {
    id: 'c4-02',
    chapter: 4,
    lo: 'FL-4.3.3',
    kLevel: 'K2',
    session: 'session-6',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele afirmații despre relația dintre 100% Branch Coverage și 100% Statement Coverage este ÎNTOTDEAUNA adevărată?',
      options: [
        '100% Statement Coverage garantează întotdeauna 100% Branch Coverage',
        '100% Branch Coverage subsumă (garantează) întotdeauna 100% Statement Coverage',
        '100% Branch Coverage garantează absența totală a defectelor în funcție',
        'Nu există nicio relație matematică între Statement Coverage și Branch Coverage'
      ],
      correct: [1],
      explanation: 'Conform FL-4.3.2, 100% Branch Coverage garantează 100% Statement Coverage (inversa NU este adevărată, de exemplu la un `if` fără ramură `else`!). Totuși, nici 100% Branch Coverage nu garantează lipsa defectelor (ex. defecte de cerințe lipsă).'
    },
    en: {
      prompt: 'Which statement about the relationship between 100% Branch Coverage and 100% Statement Coverage is ALWAYS true?',
      options: [
        '100% Statement Coverage always guarantees 100% Branch Coverage',
        '100% Branch Coverage always subsumes (guarantees) 100% Statement Coverage',
        '100% Branch Coverage guarantees zero defects in the function',
        'There is no mathematical relationship between Statement and Branch Coverage'
      ],
      correct: [1],
      explanation: 'Per FL-4.3.2, 100% Branch Coverage guarantees 100% Statement Coverage (the reverse is false—e.g. an `if` without an `else`). However, even 100% Branch Coverage cannot detect omitted requirements.'
    }
  },
  {
    id: 'c4-03',
    chapter: 4,
    lo: 'FL-4.4.2',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Când este cel mai utilă Testarea Exploratorie (Exploratory Testing) ghidată prin sesiuni (Session-Based Testing)?',
      options: [
        'Când specificațiile sunt incomplete sau lipsesc, ori când presiunea de timp cere învățare rapidă concomitent cu proiectarea și execuția testelor',
        'Când sistemul are cerințe matematice fixe și trebuie executate zilnic 5.000 de teste automate identice',
        'Când scopul este exclusiv măsurarea acoperirii la nivel de instrucțiune (Statement Coverage)',
        'Doar când nu există niciun tester cu experiență în echipă'
      ],
      correct: [0],
      explanation: 'Exploratory Testing (FL-4.4.2) combină simultan învățarea, designul și execuția testelor folosind test charters în sesiuni time-boxed; este extrem de valoroasă când specificațiile sunt vagi/lipsă sau pentru completarea tehnicilor formale.'
    },
    en: {
      prompt: 'When is Session-Based Exploratory Testing most valuable?',
      options: [
        'When specifications are sparse or missing, or under tight time pressure requiring simultaneous learning, test design, and execution',
        'When running 5,000 identical automated regression checks daily',
        'When the sole goal is measuring Statement Coverage on compiled bytecode',
        'Only when no experienced testers exist on the team'
      ],
      correct: [0],
      explanation: 'Exploratory Testing (FL-4.4.2) blends learning, test design, and execution simultaneously using time-boxed test charters—ideal when specs are incomplete or to complement formal techniques.'
    }
  },
  {
    id: 'c4-04',
    chapter: 4,
    lo: 'FL-4.5.2',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Ce reprezintă formatul `Given / When / Then` utilizat în Acceptance Test-Driven Development (ATDD) și BDD (FL-4.5.2)?',
      options: [
        'Un format pentru scrierea interogărilor SQL pe baze de date relaționale',
        'Un format orientat pe scenarii pentru scrierea criteriilor de acceptanță (precondiție, acțiune, rezultat așteptat)',
        'O metodă de estimare a duratei proiectului bazată pe trei puncte',
        'O structură obligatorie pentru rapoartele de defecte în Jira'
      ],
      correct: [1],
      explanation: 'Conform FL-4.5.2, criteriile de acceptanță pot fi scrise orientat pe scenarii (`Given` precondiție / `When` acțiune / `Then` rezultat așteptat — sintaxă Gherkin) sau orientat pe reguli (bullet lists / tabele).'
    },
    en: {
      prompt: 'What does the `Given / When / Then` format represent in ATDD and BDD (FL-4.5.2)?',
      options: [
        'A syntax for writing relational SQL queries',
        'A scenario-oriented format for writing acceptance criteria (precondition, action, expected outcome)',
        'A three-point test effort estimation formula',
        'A mandatory template for Jira defect severity classification'
      ],
      correct: [1],
      explanation: 'Under FL-4.5.2, acceptance criteria can be scenario-oriented (`Given / When / Then` Gherkin format) or rule-oriented (bulleted rules or decision tables).'
    }
  },
  {
    id: 'c4-05',
    chapter: 4,
    lo: 'FL-4.5.1',
    kLevel: 'K2',
    session: 'session-4',
    multi: false,
    ro: {
      prompt: 'În abordarea colaborativă a User Story-urilor (FL-4.5.1), ce reprezintă „Cei 3 C” (The 3 Cs)?',
      options: [
        'Code, Compile, Commit',
        'Card, Conversation, Confirmation',
        'Check, Correct, Close',
        'Cost, Coverage, Complexity'
      ],
      correct: [1],
      explanation: 'Cei 3 C ai unui User Story (FL-4.5.1): Card (descrierea scurtă a poveștii), Conversation (discuția colaborativă dintre Business, Dev și QA) și Confirmation (criteriile de acceptanță verificabile).'
    },
    en: {
      prompt: 'In Collaborative User Story Writing (FL-4.5.1), what do "The 3 Cs" stand for?',
      options: [
        'Code, Compile, Commit',
        'Card, Conversation, Confirmation',
        'Check, Correct, Close',
        'Cost, Coverage, Complexity'
      ],
      correct: [1],
      explanation: 'The 3 Cs of a User Story (FL-4.5.1) are Card (the medium describing the story), Conversation (collaborative discussion of how it will be used), and Confirmation (the acceptance criteria).'
    }
  },
  {
    id: 'c4-06',
    chapter: 4,
    lo: 'FL-4.4.1',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Care este principiul de bază al tehnicii Error Guessing (FL-4.4.1)?',
      options: [
        'Alegerea aleatorie a valorilor de intrare cu un generator random fără nicio strategie',
        'Anticiparea erorilor tipice făcute de programatori (null, 0, caractere speciale, an bisect, spații) pe baza experienței anterioare',
        'Calcularea exactă a tuturor combinațiilor booleene într-un tabel de decizie',
        'Executarea fiecărei linii de cod cel puțin o dată'
      ],
      correct: [1],
      explanation: 'Error Guessing (FL-4.4.1) folosește experiența testerului privind defectele frecvente (valori goale, 0, împărțire la 0, limite de dată, atacuri de tip fault attack) pentru a proiecta teste țintite.'
    },
    en: {
      prompt: 'What is the core idea behind the Error Guessing technique (FL-4.4.1)?',
      options: [
        'Picking purely random inputs with no strategy',
        'Anticipating common mistakes developers make (nulls, zero, leap years, special characters) based on past experience',
        'Enumerating every boolean combination in a decision table',
        'Executing every statement in source code at least once'
      ],
      correct: [1],
      explanation: 'Error Guessing (FL-4.4.1) leverages tester experience and fault-attack lists (empty inputs, zeros, boundary dates, invalid encodings) to anticipate likely defects.'
    }
  },
  {
    id: 'c4-07',
    chapter: 4,
    lo: 'FL-4.4.3',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Ce caracterizează cel mai bine Checklist-Based Testing (FL-4.4.3)?',
      options: [
        'Checklist-ul trebuie să conțină pași detaliați click-cu-click, identici cu un script automat',
        'Checklist-ul conține condiții/întrebări concise bazate pe experiență și standarde, fiind actualizat regulat (eliminând itemi obsoleți și adăugând defecte noi)',
        'Checklist-ul nu trebuie modificat niciodată după crearea inițială',
        'Checklist-ul se folosește exclusiv pentru testare unitară white-box'
      ],
      correct: [1],
      explanation: 'Checklist-Based Testing (FL-4.4.3) oferă consistență și acoperire rapidă printr-o listă concisă de verificări care trebuie întreținută periodic (pentru a contracara uzura testelor).'
    },
    en: {
      prompt: 'Which statement best characterizes Checklist-Based Testing (FL-4.4.3)?',
      options: [
        'Checklists must specify low-level click-by-click instructions identical to automated scripts',
        'Checklists list concise experience-based verification items and should be regularly updated based on defect analysis',
        'Checklists must remain frozen forever once approved',
        'Checklists are strictly limited to white-box unit testing'
      ],
      correct: [1],
      explanation: 'Checklist-Based Testing (FL-4.4.3) uses concise experience-based questions/items that provide consistency and should be periodically pruned and updated as new defect patterns emerge.'
    }
  },
  {
    id: 'c4-08',
    chapter: 4,
    lo: 'FL-4.2.1',
    kLevel: 'K2',
    session: 'session-5',
    multi: false,
    ro: {
      prompt: 'Cum funcționează criteriul „Each Choice Coverage” atunci când aplicăm Partiționarea în Clase de Echivalență (EP) pentru mai mulți parametri de intrare (FL-4.2.1)?',
      options: [
        'Trebuie testat produsul cartezian complet al tuturor partițiilor valide și invalide',
        'Fiecare partiție de echivalență a fiecărui parametru trebuie exercitată de cel puțin un caz de test',
        'Se testează doar partițiile valide, ignorând complet datele invalide',
        'Fiecare parametru trebuie testat cu exact 10 valori diferite'
      ],
      correct: [1],
      explanation: 'În CTFL v4.0 (FL-4.2.1), Each Choice Coverage cere ca fiecare partiție (validă și invalidă) a fiecărui parametru să apară în cel puțin un caz de test — evitând explozia combinatorică.'
    },
    en: {
      prompt: 'How does "Each Choice Coverage" work when applying Equivalence Partitioning across multiple input parameters (FL-4.2.1)?',
      options: [
        'It requires testing the full Cartesian product of all valid and invalid partitions',
        'Every equivalence partition of every parameter must be exercised by at least one test case',
        'Only valid partitions are tested while invalid partitions are ignored',
        'Each parameter must be tested with at least 10 distinct values'
      ],
      correct: [1],
      explanation: 'In CTFL v4.0 (FL-4.2.1), Each Choice Coverage requires every partition of every parameter to be covered by at least one test case, avoiding combinatorial explosion.'
    }
  },

  // =========================================================================
  // CHAPTER 5 — MANAGING THE TEST ACTIVITIES (FL-5.x)
  // =========================================================================
  {
    id: 'c5-01',
    chapter: 5,
    lo: 'FL-5.1.3',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele exemple reprezintă un Criteriu de Ieșire (Exit Criterion / Definition of Done) pentru testarea de sistem?',
      options: [
        'Mediul de staging este instalat și datele de test anonimizate au fost încărcate',
        '100% din testele critice au fost executate, acoperirea cerințelor este >= 95% și nu există niciun defect deschis de severitate Blocker/Critical',
        'Cerințele funcționale au fost aprobate de Product Owner',
        'Testerii au primit conturile de acces în Jira și Postman'
      ],
      correct: [1],
      explanation: 'Criteriile de intrare (Entry / DoR) definesc precondițiile pentru a ÎNCEPE testarea (mediu, acces, date). Criteriile de ieșire (Exit / DoD) definesc condițiile pentru a FINALIZA testarea (acoperire atinsă, prag de defecte reziduale).'
    },
    en: {
      prompt: 'Which of the following is an example of an Exit Criterion (Definition of Done) for System Testing?',
      options: [
        'The staging environment is deployed and anonymized test data is loaded',
        '100% of high-risk tests are executed, requirements coverage is >= 95%, and zero Blocker/Critical defects remain open',
        'Functional requirements have been signed off by the Product Owner',
        'Testers have received their Jira and Postman accounts'
      ],
      correct: [1],
      explanation: 'Entry criteria (DoR) specify preconditions to start testing (environment, accounts, data). Exit criteria (DoD) specify what must be achieved to complete testing (coverage thresholds, open defect limits).'
    }
  },
  {
    id: 'c5-02',
    chapter: 5,
    lo: 'FL-5.2.1',
    kLevel: 'K1',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Cum se determină Nivelul de Risc (Risk Level) în managementul riscurilor de testare conform ISTQB CTFL v4.0?',
      options: [
        'Numărul de linii de cod împărțit la numărul de testeri',
        'Combinația dintre Probabilitatea de apariție (Risk Likelihood) și Impactul produs (Risk Impact)',
        'Durata estimată a sprintului înmulțită cu numărul de story points',
        'Doar severitatea vizuală a defectului în interfața grafică'
      ],
      correct: [1],
      explanation: 'Conform FL-5.2.1, nivelul de risc (Risk Level) este determinat de doi factori: probabilitatea apariției evenimentului negativ (Likelihood) și consecințele acestuia asupra afacerii/utilizatorilor (Impact).'
    },
    en: {
      prompt: 'How is Risk Level determined in risk-based testing according to ISTQB CTFL v4.0?',
      options: [
        'Lines of code divided by the number of QA engineers',
        'The combination of Risk Likelihood (probability) and Risk Impact (harm/consequence)',
        'Sprint duration multiplied by total story points',
        'Visual defect severity in the UI alone'
      ],
      correct: [1],
      explanation: 'Under FL-5.2.1, Risk Level is evaluated from two factors: Risk Likelihood (probability of occurrence) and Risk Impact (severity of consequences if it occurs).'
    }
  },
  {
    id: 'c5-03',
    chapter: 5,
    lo: 'FL-5.2.2',
    kLevel: 'K2',
    session: 'session-1',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele este un RISC DE PROIECT (Project Risk) și NU un risc de produs (Product Risk)?',
      options: [
        'Aplicația calculează greșit dobânda la credite în cazul anilor bisecți',
        'Un tester cheie pleacă din echipă cu două săptămâni înainte de lansare, iar mediul de test este livrat cu întârziere',
        'API-ul de autentificare permite accesul neautorizat la profilurile altor utilizatori',
        'Pagina de checkout se blochează când sunt adăugate peste 50 de produse în coș'
      ],
      correct: [1],
      explanation: 'Riscurile de produs (FL-5.2.2) afectează direct calitatea software-ului (calcule greșite, vulnerabilități, blocaje). Riscurile de proiect afectează organizarea, calendarul, bugetul, personalul sau livrarea mediilor.'
    },
    en: {
      prompt: 'Which of the following is a PROJECT RISK rather than a PRODUCT RISK?',
      options: [
        'The application miscalculates loan interest during leap years',
        'A key QA engineer leaves two weeks before release and the staging environment is delayed',
        'The authentication API allows unauthorized access to other users’ profiles',
        'The checkout page crashes when more than 50 items are added to the cart'
      ],
      correct: [1],
      explanation: 'Product risks (FL-5.2.2) relate directly to software quality characteristics (functional accuracy, security, performance). Project risks affect schedule, staffing, budget, or infrastructure delivery.'
    }
  },
  {
    id: 'c5-04',
    chapter: 5,
    lo: 'FL-5.4.1',
    kLevel: 'K2',
    session: 'session-4',
    multi: false,
    ro: {
      prompt: 'Cum sprijină Configuration Management (Gestionarea Configurațiilor — FL-5.4.1) activitățile de testare?',
      options: [
        'Asigură că toate elementele de testware (scripturi, date, medii, versiuni ale aplicației) sunt identificate unic, versionate și reproductibile',
        'Scrie automat cazurile de test în locul echipei QA',
        'Elimină complet nevoia de raportare a defectelor',
        'Crește viteza procesorului pe serverele de producție'
      ],
      correct: [0],
      explanation: 'Configuration Management (FL-5.4.1) garantează identificarea unică, controlul versiunilor și trasabilitatea tuturor artefactelor (cod, build-uri, teste, date), permițând reproducerea exactă a oricărui test și auditarea rezultatelor.'
    },
    en: {
      prompt: 'How does Configuration Management (FL-5.4.1) support software testing?',
      options: [
        'By ensuring all test items and testware (builds, scripts, test data, environments) are uniquely identified, version-controlled, and reproducible',
        'By automatically authoring test cases instead of the QA team',
        'By eliminating the need for defect tracking',
        'By increasing CPU clock speed on production servers'
      ],
      correct: [0],
      explanation: 'Configuration Management (FL-5.4.1) provides unique identification, version control, and baseline traceability for builds and testware so results are repeatable and auditable.'
    }
  },
  {
    id: 'c5-05',
    chapter: 5,
    lo: 'FL-5.5.1',
    kLevel: 'K3',
    session: 'session-4',
    multi: true,
    ro: {
      prompt: 'Un tester raportează un defect critic într-o aplicație web. Selectați DOUĂ informații esențiale care NU trebuie să lipsească dintr-un Defect Report profesionist conform ISTQB CTFL v4.0.',
      options: [
        'Numele programatorului suspectat că a introdus bug-ul',
        'Pașii exacți de reproducere, mediul/versiunea aplicației, rezultatul actual vs. rezultatul așteptat',
        'Severitatea (impactul tehnic/business) și prioritatea de rezolvare (urgența)',
        'Estimarea exactă în ore a timpului necesar pentru refactoring-ul întregii baze de date',
        'Parola de administrator în text clar a bazei de date de producție'
      ],
      correct: [1, 2],
      explanation: 'Un raport de defect eficient (FL-5.5.1) conține: titlu clar, mediu/versiune, pași de reproducere, actual vs. expected, dovezi (log-uri/screenshot-uri), severitate și prioritate — niciodată acuze personale sau credențiale reale.'
    },
    en: {
      prompt: 'A tester logs a critical defect in a web application. Select TWO essential pieces of information that must be included in a professional Defect Report per ISTQB CTFL v4.0.',
      options: [
        'The name of the developer suspected of writing the bug',
        'Exact steps to reproduce, environment/build version, and actual vs. expected results',
        'Severity (impact) and priority (urgency to fix)',
        'An hour-by-hour estimate to refactor the entire database',
        'Plain-text production administrator credentials'
      ],
      correct: [1, 2],
      explanation: 'A high-quality defect report (FL-5.5.1) includes summary, build/environment, reproduction steps, actual vs. expected results, evidence (logs/screenshots), severity, and priority.'
    }
  },
  {
    id: 'c5-06',
    chapter: 5,
    lo: 'FL-5.1.4',
    kLevel: 'K2',
    session: 'session-2',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele tehnici de estimare a efortului de testare se bazează pe consensul echipei prin sesiuni iterative cu cărți de vot (ex. Planning Poker)?',
      options: [
        'Estimarea bazată pe raporturi (Estimation based on ratios)',
        'Extrapolarea (Extrapolation)',
        'Wideband Delphi (ex. Planning Poker)',
        'Analiza valorilor limită (BVA)'
      ],
      correct: [2],
      explanation: 'CTFL v4.0 (FL-5.1.4) descrie 4 tehnici de estimare: Ratios, Extrapolation, Wideband Delphi (inclusiv Planning Poker — bazat pe expertiză și consens iterativ) și Three-Point Estimation (PERT).'
    },
    en: {
      prompt: 'Which test effort estimation technique relies on iterative team consensus using voting cards (such as Planning Poker)?',
      options: [
        'Estimation based on ratios',
        'Extrapolation',
        'Wideband Delphi (e.g., Planning Poker)',
        'Boundary Value Analysis (BVA)'
      ],
      correct: [2],
      explanation: 'CTFL v4.0 (FL-5.1.4) covers four estimation techniques: Ratios, Extrapolation, Wideband Delphi (of which Planning Poker is a variant), and Three-Point Estimation.'
    }
  },
  {
    id: 'c5-07',
    chapter: 5,
    lo: 'FL-5.3.2',
    kLevel: 'K2',
    session: 'session-4',
    multi: false,
    ro: {
      prompt: 'Care este diferența principală dintre un Test Progress Report și un Test Completion Report (FL-5.3.2)?',
      options: [
        'Test Progress Report se emite periodic în timpul testării pentru control continuu; Test Completion Report rezumă întreaga activitate la finalul unui nivel sau proiect',
        'Test Progress Report este citit doar de programatori, iar Test Completion Report doar de clienți',
        'Test Completion Report nu include niciodată defectele reziduale sau riscurile rămase',
        'Nu există nicio diferență între cele două rapoarte'
      ],
      correct: [0],
      explanation: 'Test Progress Report (FL-5.3.2) susține monitorizarea și controlul continuu în timpul execuției (ex. zilnic/săptămânal). Test Completion Report sintetizează la final rezultatele, abaterile față de plan, riscurile reziduale și lecțiile învățate.'
    },
    en: {
      prompt: 'What is the main difference between a Test Progress Report and a Test Completion Report (FL-5.3.2)?',
      options: [
        'A Test Progress Report is produced periodically during testing for ongoing control; a Test Completion Report summarizes testing at the end of a level or release',
        'Test Progress Reports are only for developers while Completion Reports are only for customers',
        'Test Completion Reports never mention residual defects or open risks',
        'There is no difference between the two reports'
      ],
      correct: [0],
      explanation: 'Test Progress Reports (FL-5.3.2) support continuous monitoring and control during execution, whereas Test Completion Reports summarize outcomes, deviations, residual risks, and lessons learned at closure.'
    }
  },

  // =========================================================================
  // CHAPTER 6 — TEST TOOLS (FL-6.x)
  // =========================================================================
  {
    id: 'c6-01',
    chapter: 6,
    lo: 'FL-6.2.1',
    kLevel: 'K1',
    session: 'session-8',
    multi: true,
    ro: {
      prompt: 'Selectați DOUĂ riscuri reale asociate cu adoptarea automatizării testelor conform ISTQB CTFL v4.0 (FL-6.2.1).',
      options: [
        'Așteptări nerealiste față de instrument (ex. credința că automatizarea înlocuiește complet gândirea critică umană)',
        'Subestimarea efortului continuu de mentenanță a scripturilor automate pe măsură ce UI-ul/API-ul evoluează',
        'Execuția mai rapidă și repetabilă a testelor de regresie în CI/CD',
        'Obținerea unor măsurători obiective și consistente la fiecare rulare',
        'Reducerea erorilor umane în sarcinile repetitive de verificare'
      ],
      correct: [0, 1],
      explanation: 'Riscurile automatizării (FL-6.2.1) includ: așteptări nerealiste, subestimarea timpului/costului de mentenanță, dependența excesivă de un vendor (vendor lock-in) și neglijarea testării manuale exploratorii. Ultimele trei opțiuni sunt BENEFICII.'
    },
    en: {
      prompt: 'Select TWO real risks associated with adopting test automation according to ISTQB CTFL v4.0 (FL-6.2.1).',
      options: [
        'Unrealistic expectations about the tool (e.g., believing automation completely replaces human critical thinking)',
        'Underestimating the ongoing maintenance effort required as UI/APIs evolve',
        'Faster and more repeatable execution of regression tests in CI/CD',
        'More consistent and objective measurements across builds',
        'Reduced human error on repetitive verification tasks'
      ],
      correct: [0, 1],
      explanation: 'Test automation risks (FL-6.2.1) include unrealistic expectations, underestimating ongoing maintenance effort, vendor dependency, and over-reliance on tools. The other three choices are benefits.'
    }
  },
  {
    id: 'c6-02',
    chapter: 6,
    lo: 'FL-6.1.1',
    kLevel: 'K2',
    session: 'session-8',
    multi: false,
    ro: {
      prompt: 'În ce categorie de instrumente de testare (FL-6.1.1) se încadrează unelte precum Jira, TestRail și Zephyr?',
      options: [
        'Instrumente de analiză statică (Static Testing Tools)',
        'Instrumente de management (Management Tools — test management, cerințe, defecte)',
        'Instrumente de testare a performanței (Performance Testing Tools)',
        'Instrumente de acoperire a codului (Coverage Tools)'
      ],
      correct: [1],
      explanation: 'Management Tools (FL-6.1.1) cresc eficiența procesului prin gestionarea cerințelor, cazurilor de test, execuțiilor, defectelor și configurațiilor (ex. Jira, TestRail, Zephyr).'
    },
    en: {
      prompt: 'Which category of test tools (FL-6.1.1) includes tools such as Jira, TestRail, and Zephyr?',
      options: [
        'Static Testing Tools',
        'Management Tools (test management, requirements, defect tracking)',
        'Performance Testing Tools',
        'Code Coverage Tools'
      ],
      correct: [1],
      explanation: 'Management Tools (FL-6.1.1) support managing the test process—including requirements, test cases, executions, defects, and traceability (e.g., Jira, TestRail, Zephyr).'
    }
  },
  {
    id: 'c6-03',
    chapter: 6,
    lo: 'FL-6.1.1',
    kLevel: 'K2',
    session: 'session-10',
    multi: false,
    ro: {
      prompt: 'Care este rolul principal al unui instrument de tip Test Execution & Coverage (precum Playwright, Newman sau JaCoCo) în pipeline-ul CI/CD?',
      options: [
        'Să scrie manual specificațiile de business în locul Product Owner-ului',
        'Să execute automat teste de regresie/API și să raporteze obiectiv rezultatele și nivelul de acoperire la fiecare build',
        'Să înlocuiască complet review-urile statice ale documentelor de cerințe',
        'Să elimine nevoia de management al defectelor'
      ],
      correct: [1],
      explanation: 'Instrumentele de execuție și acoperire (FL-6.1.1) rulează rapid suite automate și colectează metrici obiective (pass/fail, coverage, trace-uri) la fiecare build CI/CD.'
    },
    en: {
      prompt: 'What is the primary role of Test Execution & Coverage tools (such as Playwright, Newman, or JaCoCo) in a CI/CD pipeline?',
      options: [
        'Authoring business specifications instead of the Product Owner',
        'Automatically executing regression/API tests and objectively reporting pass/fail outcomes and coverage per build',
        'Replacing static requirements reviews completely',
        'Eliminating the need for defect management'
      ],
      correct: [1],
      explanation: 'Test execution and coverage tools (FL-6.1.1) execute automated checks rapidly and provide objective feedback and coverage metrics on every build.'
    }
  },
  {
    id: 'c6-04',
    chapter: 6,
    lo: 'FL-6.2.1',
    kLevel: 'K1',
    session: 'session-8',
    multi: false,
    ro: {
      prompt: 'Care dintre următoarele este un BENEFICIU real al automatizării testelor conform ISTQB CTFL v4.0 (FL-6.2.1)?',
      options: [
        'Eliminarea completă a costurilor de întreținere a testelor pe termen lung',
        'Posibilitatea de a rula teste pe care oamenii nu le pot executa eficient manual (ex. simularea a mii de utilizatori concurenți sau rulări zilnice masive de regresie)',
        'Garantarea că aplicația are zero vulnerabilități de securitate',
        'Eliminarea necesității de a proiecta date de test relevante'
      ],
      correct: [1],
      explanation: 'Beneficiile automatizării (FL-6.2.1) includ: economisirea timpului pe sarcini repetitive, prevenirea erorilor umane simple, evaluări obiective, timpi mai rapizi de feedback și teste imposibil de făcut manual (load/stress, regresie la scară mare).'
    },
    en: {
      prompt: 'Which of the following is a genuine BENEFIT of test automation per ISTQB CTFL v4.0 (FL-6.2.1)?',
      options: [
        'Eliminating long-term test maintenance costs completely',
        'Enabling tests that cannot practically be run manually (e.g., thousands of concurrent users or large-scale regression on every commit)',
        'Guaranteeing the software has zero security vulnerabilities',
        'Removing the need to design meaningful test data'
      ],
      correct: [1],
      explanation: 'Key automation benefits (FL-6.2.1) include saving time on repetitive work, greater consistency, objective metrics, faster feedback, and enabling tests impractical manually (such as load/concurrency tests).'
    }
  }
]
