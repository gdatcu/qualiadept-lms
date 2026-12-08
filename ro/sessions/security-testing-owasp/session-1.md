---
title: "Sesiunea 1: Threat Modeling și Cartografierea Suprafeței de Atac pentru QA"
description: "Învață threat modeling STRIDE-lite pentru QA, analiza granițelor de încredere (Trust Boundaries), construirea unei Matrici a Suprafeței de Atac pentru aplicații SaaS și integrarea securității în sprint."
---

# Sesiunea 1: Threat Modeling și Cartografierea Suprafeței de Atac pentru QA

::: info 🧠 Modulul 1 · Fundamente de Securitate
Înainte de a trimite prima cerere de test, un inginer QA senior identifică **unde se termină încrederea și unde începe input-ul extern**. Acest obicei separă încercările la nimereală de **Security Testing-ul Aplicat**.
:::

---

## 1. De ce Testele Funcționale Verzi Nu Mai Garantează un Release Sigur

Cu asistenții AI generând endpoint-uri, interogări ORM și componente frontend în câteva minute, echipele livrează mai mult cod pe sprint ca oricând. Însă suitele funcționale — chiar și cu 95% pass rate — verifică exclusiv **comportamentul intenționat**:

- Creează `POST /api/v1/reports` un raport pentru `Org Alpha`? **PASS.**
- Încarcă `GET /api/v1/reports/:id` fișierul PDF? **PASS.**
- Verifică **vreun test funcțional** că un utilizator din `Org Beta` nu poate citi raportul `Org Alpha` sau că un avatar `.svg` nu rulează JavaScript? **De obicei, nu.**

Security testing-ul în QA nu înlocuiește pentest-ul anual; rolul lui este să **prindă defectele OWASP Top 10 cu impact major direct în sprint**, când remedierea durează minute, nu săptămâni după un incident în producție.

---

## 2. Granițe de Încredere (Trust Boundaries): Unde Apar Bug-urile

Pe parcursul cursului folosim **FinPulse** — un portal SaaS B2B multi-tenant de analiză financiară (`Browser → API Gateway → Serviciu Node/Java → PostgreSQL/MongoDB`) — ca model practic de lucru.

De fiecare dată când datele traversează o **Graniță de Încredere (Trust Boundary)** (dintr-o zonă necontrolată într-una controlată), backend-ul **trebuie** să re-autentifice, să re-autorizeze și să re-valideze:

```text
[ Client Necontrolat: Browser / Mobile / curl / Webhook ]
                        │
     ════════ GRANIȚĂ DE ÎNCREDERE ════════
                        ▼
[ API Gateway & Servicii Backend ] ──► [ Bază de Date / Cloud Metadata / Storage ]
```

Orice traversează această graniță — parametri URL, body JSON, header-e HTTP, cookie-uri, fișiere încărcate sau JWT-uri — poate fi modificat cu DevTools în 5 secunde.

<InteractiveChallenge id="sec-s1-1" />

---

## 3. STRIDE-Lite în Ședințele de Refinement QA

În refinement, alocă 10 minute metodei **STRIDE-lite** pe un user story nou pentru a deriva **Abuse Cases** alături de criteriile de acceptanță:

| Literă | Categorie Amenințare | Întrebare Practică de QA |
| :--- | :--- | :--- |
| **S** | **Spoofing** | Pot să mă dau drept alt utilizator sau să refolosesc un token după Sign Out? |
| **T** | **Tampering** | Pot modifica câmpuri JSON (`role`, `tenantId`, `amount`) sau injecta SQL/JS? |
| **R** | **Repudiation** | Sunt logate acțiunile critice de admin și încercările eșuate de login? |
| **I** | **Information Disclosure** | Expun erorile stack trace-uri, date PII sau resursele altui tenant? |
| **D** | **Denial of Service** | Pot trimite sute de cereri de login fără limită sau un fișier de 5 GB? |
| **E** | **Elevation of Privilege** | Poate un `viewer` să apeleze un endpoint `admin` direct din `curl`/Postman? |

---

## 4. Construirea Matricei Suprafeței de Atac (Attack Surface Matrix)

Înainte de a testa un release candidate, listează fiecare **punct de intrare** într-o matrice compactă:

| Punct de Intrare | Canal Input | Necesită Auth? | Verificări OWASP Prioritare |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/login` | JSON body | Nu | Brute-force (`429`), User Enumeration, NoSQLi/SQLi |
| `GET /api/v1/reports/:id` | Path param + JWT | Da (`analyst`) | BOLA cross-tenant (A01), `401` după Sign Out (A07) |
| `PATCH /api/v1/profile` | JSON body | Da (`member`) | Mass Assignment (`role`, `tenantId`), Stored XSS |
| `POST /api/v1/upload` | `multipart/form-data` | Da | SVG XSS, MIME spoofing, Path Traversal (`../../`) |
| `POST /api/v1/webhooks/test` | Câmp JSON `url` | Da (`admin`) | SSRF spre `127.0.0.1` / `169.254.169.254` (A10) |

<InteractiveChallenge id="sec-s1-2" />

---

## 5. Reguli de Etică și Mediu Sigur de Practică

- **Regula 1:** Testează exclusiv medii pe care le deții sau pentru care ai acord explicit în scris (Docker local, staging dedicat).
- **Regula 2:** Folosește payload-uri non-distructive de detecție (niciodată `DROP TABLE` sau flood-uri DoS pe staging partajat).
- **Regula 3:** Păstrează mereu **3 conturi de test** pregătite (`tenantA_user`, `tenantB_user`, `admin_user`) — le vei folosi pe tot parcursul cursului.

<InteractiveChallenge id="sec-s1-3" />

---

## Rezumat & Pasul Următor

Acum ai o metodă reproductibilă de a transforma orice user story într-o **Matrice a Suprafeței de Atac** și **Abuse Cases STRIDE-lite**. În **Sesiunea 2**, deschidem DevTools și `curl` pentru **HTTP Forensics, Auditul Header-elor de Securitate și Configurarea Mediilor (OWASP A05)**.
