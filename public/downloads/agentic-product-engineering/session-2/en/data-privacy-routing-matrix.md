# Data Privacy Routing Matrix: which data may go into an AI model, and where

> QualiAdept · Agentic Product Engineering Kit (2027 Edition) · Module 2 · version 1.0 (21 December 2026)
>
> **This is not legal advice.** The matrix is a starting point for an internal discussion between the technical team, the CTO and the Data Protection Officer (DPO). The final decision belongs to your organisation, based on contracts, internal policies and, where appropriate, a legal opinion. The articles cited are from Regulation (EU) 2016/679 (GDPR), official text on EUR-Lex. AI providers’ terms change often: check the official pages on the date you use them.

## 1. How to use the matrix

1. Identify the **type of data** you want to put into a prompt, into a file read by the agent or into a connected tool (MCP, connector, plugin).
2. Choose the **destination**: one of the three columns below.
3. Read the verdict: ✔ **Allowed** · ⚠ **Conditional** (only with a documented legal basis, a contract and the controls in the “Controls” column) · ✖ **Forbidden**.
4. If the verdict is ⚠, check **all** the controls before use. If you cannot tick one of them, treat the row as ✖.
5. Any exception to ✖ is approved in writing by the DPO and recorded in the exceptions register (section 5).

## 2. The three destinations

| Destination | What it means | Example offerings (check current terms) | Minimum preconditions |
|---|---|---|---|
| **A. Frontier cloud with DPA** | A top commercial model, used through an **organisation** account with commercial terms and a data processing agreement (DPA, Art. 28 GDPR) | The providers’ APIs; Team/Business/Enterprise plans; models offered through the company’s cloud platform | DPA signed or incorporated into the terms; business data not used for training (confirmed in the official documentation); retention known and configured; sub-processor list reviewed; transfer mechanism for data leaving the EEA (adequacy decision or standard contractual clauses, Art. 44–46); SSO and access control; usage logging |
| **B. Consumer cloud** | A **personal** account (Free, Plus, Pro, Max etc.), consumer terms | Chat apps and CLIs used with a personal account | There is no DPA between the organisation and the provider. The training setting may be on by default or at the user’s choice; retention can be years. For the employer’s data it is used only if the internal policy explicitly allows it |
| **C. Local / air-gapped** | An open-weights model run on your infrastructure (work laptop, internal server, environment without internet access) | Open-weights models served locally (e.g. via Ollama, LM Studio, vLLM) | The machine is managed by the organisation (disk encryption, EDR, named accounts); the model licence allows the use; outbound traffic blocked or controlled; transcripts and logs have defined retention and access. **Local does not automatically mean GDPR-compliant**: the processing still needs a legal basis and security (Art. 5, 6, 32) |

## 3. The matrix

| # | Data type | Examples | A. Frontier cloud with DPA | B. Consumer cloud | C. Local / air-gapped | Legal basis & questions (GDPR) | Required controls |
|---|---|---|---|---|---|---|---|
| 1 | Own source code, no secrets | Internal repo, tests, config without credentials | ✔ Allowed | ⚠ Only if the internal policy allows it; training disabled | ✔ Allowed | As a rule, not personal data. Check intellectual property and the internal policy | Secret scanning beforehand (pre-commit, `gitleaks`); an ignore file for the agent; no `.env` files in the context |
| 2 | A client’s code or documents | Project delivered under NDA, third-party licensed code | ⚠ Only if the contract with the client allows AI sub-processors | ✖ Forbidden | ⚠ If the NDA allows processing on your infrastructure | A contractual obligation, not only GDPR. If the documents contain the client’s personal data, you are probably a processor (Art. 28) and need the controller’s consent for sub-processors (Art. 28(2)) | A written clause in the contract; sub-processor list communicated to the client; separate repo |
| 3 | Synthetic or anonymised data | Generated test seeds, fictitious fixtures | ✔ Allowed | ✔ Allowed | ✔ Allowed | **Truly** anonymous data is no longer personal data (Recital 26). Pseudonymisation is **not** anonymisation | Documented generator; check that nobody can be re-identified (combinations of rare fields) |
| 4 | Pseudonymised personal data | Production export with names replaced, but with IDs, cities, dates of birth | ⚠ Conditional | ✖ Forbidden | ⚠ Conditional, controlled environment | Still personal data (Art. 4(5)). You need a legal basis (Art. 6), a compatible purpose (Art. 5(1)(b)), minimisation (Art. 5(1)(c)) | Only the strictly necessary fields; active DPA; short retention; deletion after the task; entry in the record of processing activities (Art. 30) |
| 5 | Real personal data from production | Customers’ names, e-mails, phone numbers, CNP (national ID number), IBAN, addresses | ⚠ Only as an exception approved by the DPO | ✖ Forbidden | ⚠ Only in an approved environment | A legal basis for this new purpose? Is it compatible with the original purpose? Is an impact assessment needed (DPIA, Art. 35)? A transfer outside the EEA (Art. 44–49)? | Written DPO approval; DPIA where required; minimisation; named access; usage log; verified deletion. **Always prefer row 3** |
| 6 | Special categories of data | Health, biometrics, political opinions, religion, genetic data (Art. 9); data on criminal convictions (Art. 10) | ✖ By default; exceptions only with grounds from Art. 9(2), a DPIA and DPO approval | ✖ Forbidden | ⚠ Only with a DPIA and restricted access | Processing is prohibited as a rule (Art. 9(1)); the exceptions are limited (Art. 9(2)) | DPIA mandatory in practice; encryption; minimal access; they do not leave the approved environment |
| 7 | Secrets | API keys, passwords, tokens, private keys, connection strings, `.env` files | ✖ Forbidden | ✖ Forbidden | ✖ Forbidden | Not (only) a GDPR problem: a leaked key can open access to all the data above. Exposure can become a security incident (Art. 32–34) | Secret manager; environment variables injected only at runtime, not in the prompt; automated scanning; **immediate rotation** if a key has ended up in a prompt, log or transcript |
| 8 | Production logs | Application logs, stack traces, request bodies | ⚠ Only after redaction | ✖ Forbidden | ⚠ Only after redaction | Logs often contain IP addresses, e-mails, session tokens (personal data + secrets) | Automated redaction (PII and secrets) before sending; only the relevant fragment, not the whole file |
| 9 | Confidential internal documents | Strategy, finance, contracts, roadmap | ⚠ According to the internal classification | ✖ Forbidden | ✔ Allowed, according to the classification | If the document contains personal data (e.g. named salaries), rows 4–6 apply | Document classification; labels; role-based access |
| 10 | Untrusted external content | Public issues, web pages, dependency READMEs, incoming e-mails | ⚠ Treated as **data**, not as instructions | ⚠ The same | ⚠ The same | Main risk: indirect prompt injection (OWASP, Prompt Injection) and exfiltration | A separate session without access to secrets and private data; manual approval of actions; network allowlist |

## 4. Questions to ask the provider (checklist for column A)

- [ ] Is there a DPA (Art. 28)? Is it signed or automatically incorporated into the commercial terms?
- [ ] Does the official documentation state explicitly that the data from our plan is **not** used for training? Date of the page:
- [ ] What is the default retention (prompts, responses, abuse logs)? Can we get zero data retention (ZDR) or reduce it?
- [ ] Where is the data processed and stored (region)? What transfer mechanism is used (an adequacy decision, for example the EU-US Data Privacy Framework, or standard contractual clauses)?
- [ ] What is the list of sub-processors and how are we notified of changes?
- [ ] Are there administration controls: SSO, roles, disabling features, audit log?
- [ ] What happens to data sent through feedback (thumbs up/down, “/feedback”)? Does it have a different retention?
- [ ] Local tools (CLIs): what do they store on disk (transcripts, cache) and for how long?

## 5. Exceptions register

| Date | Requester | Data type (row) | Destination | Purpose | Legal basis | Controls applied | Approved by (DPO) | Expires on |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

## 6. Responsibilities and review

- **Technical owner** (CTO / Head of Engineering): maintains the list of approved tools and their settings.
- **DPO**: approves exceptions, decides on DPIAs, liaises with ANSPDCP (the Romanian supervisory authority) if an incident occurs.
- **Every engineer**: applies the matrix, does not bypass the controls, reports any leak immediately (a key pasted into a chat, an export sent by mistake).
- **Review**: every 3 months or whenever a provider’s terms change.

## 7. Official sources (check the current version)

- Regulation (EU) 2016/679 (GDPR): https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Regulation (EU) 2024/1689 (AI Act), consolidated version: https://eur-lex.europa.eu/eli/reg/2024/1689
- Law no. 190/2018 (measures implementing the GDPR in Romania) and ANSPDCP: https://www.dataprotection.ro/
- EDPB, Opinion 28/2024 on AI models: https://www.edpb.europa.eu/news/edpb-opinion-on-ai-models-gdpr-principles-support-responsible-ai_en
