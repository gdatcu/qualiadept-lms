# **Linux pentru Testare: De la Linia de Comandă la CI/CD & Docker** <Badge type="tip" text="Gratuit" />

::: tip 🎁 Curs 100% Gratuit
Toate sesiunile și terminalul virtual Linux interactiv din browser sunt **complet gratuite**, fără cont și fără card. Poți începe studiul imediat.
:::

- 🐧 **Format:** Sesiuni Teoretice & Terminal Interactiv Live în Browser
- 🎯 **Nivel:** Începător / Intermediar (QA Manual, QA Automation, DevOps Starter)
- ⏱️ **Durată:** 6 Sesiuni Complete
- 💻 **Focus:** Practică pe scenarii reale de QA (analiză log-uri, procesare fișiere de test, Bash scripting)

---

## **🎯 Obiectivele Programului**

În ingineria calității software modernă, **peste 90% dintre serverele de backend, mediile de staging, containerele Docker și runnerii de CI/CD rulează pe Linux**. Un inginer QA care depinde exclusiv de o interfață grafică este grav limitat atunci când un microserviciu refuză să pornească sau când un test automată eșuează în pipeline.

Acest curs transformă linia de comandă Linux din „ecran negru intimidant” în **cel mai rapid instrument de diagnosticare, testare și automatizare**.

Fiecare sesiune integrează **terminalul virtual Linux direct în pagina de curs**, permițându-ți să execuți comenzi, să navighezi în sistemul de fișiere și să rezolvi provocări practice fără a fi nevoie să instalezi mașini virtuale sau subsisteme complexe.

---

## **📅 Structura Curriculei (Syllabus)**

### **Modulul 1: Fundamente Linux & Navigarea în Sistemul de Fișiere**

*2 Sesiuni | Orientare, Comenzi de Bază & Inspectarea Fișierelor*

> * **[Sesiunea 1: Primii Pași în Terminal & Navigarea în Sistemul de Fișiere](/ro/sessions/linux-for-testing/session-1.html)** <SessionBadge :challenges="['linux-s1-q1', 'linux-s1-q2', 'linux-s1-q3', 'linux-s1-c1', 'linux-s1-c2', 'linux-s1-c3', 'linux-s1-c4', 'linux-s1-c5']" lang="ro" />  
>   * De ce Linux în QA: arhitectura serverelor, mediile headless și containerele cloud.  
>   * Anatomia comenzilor Bash: comenzi, opțiuni/flag-uri (`-a`, `-l`, `-h`) și argumente.  
>   * Harta sistemului de fișiere Linux: de ce nu avem `C:\` și unde trăiesc datele (`/var/log`, `/etc`, `/home`, `/tmp`, `/app`).  
>   * Navigare și orientare: `pwd`, `cd`, căi absolute vs. căi relative, `~` și `..`.  
>   * Manipularea fișierelor și directoarelor: `ls`, `mkdir -p`, `touch`, `cp -r`, `mv`, `rm -rf`.  
>   * *Provocări în terminal:* 8 laboratoare interactive (navigare, arhivare log-uri, căi relative și curățare artefacte).
>
> * **[Sesiunea 2: Inspectarea și Filtrarea Log-urilor de Server](/ro/sessions/linux-for-testing/session-2.html)** <SessionBadge :challenges="['linux-s2-q1', 'linux-s2-q2', 'linux-s2-q3', 'linux-s2-c1', 'linux-s2-c2', 'linux-s2-c3', 'linux-s2-c4', 'linux-s2-c5']" lang="ro" />  
>   * Log-urile — prima linie de apărare a testerului când un API sau UI dă eroare.  
>   * Vizualizarea conținutului: `cat`, `less`, `head` și `tail`.  
>   * Monitorizarea în timp real a log-urilor în timpul execuției testelor (`tail -f`).  
>   * Căutare rapidă de erori și excepții cu `grep` (opțiuni esențiale: `-i`, `-n`, `-c`, `-v`, `-E`).  
>   * *Provocări în terminal:* 8 laboratoare interactive (extragere HTTP 500, probe cu număr de linie, analiza finalului rulării).

---

### **Modulul 2: Procesarea Datelor & Automatizare Text în QA**

*2 Sesiuni | Pipeline-uri, Redirecționări & Permisiuni*

> * **[Sesiunea 3: Pipeline-uri (`|`), Redirecționări (`>`, `>>`) & Filtrare Avansată](/ro/sessions/linux-for-testing/session-3.html)** <SessionBadge :challenges="['linux-s3-c1', 'linux-s3-c2', 'linux-s3-c3', 'linux-s3-c4', 'linux-s3-c5', 'linux-s3-c6']" lang="ro" />  
>   * Filosofia Unix: programe mici care fac un singur lucru bine și comunică prin text.  
>   * Fluxurile standard: STDIN (0), STDOUT (1), STDERR (2).  
>   * Redirecționarea ieșirii (`>`, `>>`, `2>`, `2>&1`) pentru salvarea rapoartelor de testare.  
>   * Înlănțuirea comenzilor prin conducte (Pipes `|`): combinarea `grep`, `sort`, `uniq -c`, `tee` și `wc -l`.  
>   * Extragerea de coloane cu `cut`, `awk`, `sed` și `xargs` pentru fișiere CSV/log-uri.  
>   * *Provocări în terminal:* 6 provocări interactive (raport stdout/stderr, distribuția codurilor HTTP, top servicii cu erori, export CSV).
>
> * **[Sesiunea 4: Permisiuni, Utilizatori și Securitate (`chmod`, `chown`)](/ro/sessions/linux-for-testing/session-4.html)** <SessionBadge :challenges="['linux-s4-c1', 'linux-s4-c2', 'linux-s4-c3', 'linux-s4-c4', 'linux-s4-c5']" lang="ro" />  
>   * Modelul de permisiuni Linux: User, Group, Others (`rwx`).  
>   * Notarea simbolică (`u+x`, `go=`) vs. notarea octală (`755`, `644`, `600` pentru chei SSH).  
>   * De ce scriptul tău de test dă `Permission denied` și cum îl faci executabil (`chmod +x`).  
>   * Utilizatorul `root`, comanda `sudo`, `umask` și bune practici de securitate în containere.  
>   * *Provocări în terminal:* 5 provocări interactive (cheie SSH `600`, script executabil, configurație securizată, kit de deploy).

---

### **Modulul 3: Procese, Rețea & Scripting Bash pentru CI/CD**

*2 Sesiuni | Diagnosticare de Sistem & Automatizare E2E*

> * **[Sesiunea 5: Gestiunea Proceselor, Diagnosticare de Sistem & Rețea](/ro/sessions/linux-for-testing/session-5.html)** <SessionBadge :challenges="['linux-s5-c1', 'linux-s5-c2', 'linux-s5-c3', 'linux-s5-c4', 'linux-s5-c5']" lang="ro" />  
>   * Identificarea serviciilor blocate: `ps aux`, `top` și filtrarea după nume cu `pgrep`.  
>   * Oprirea proceselor agățate: semnalele `kill -15` (graceful) vs. `kill -9` (force).  
>   * Verificarea porturilor ocupate și conexiunilor active (`netstat`, `ss`, `lsof -i :8080`).  
>   * Testarea endpoint-urilor direct din consolă cu `curl` și `jq` (headers, coduri HTTP, exit codes 7/22).  
>   * *Provocări în terminal:* 5 provocări interactive (identificare PID, portul 8080, health check, repornire serviciu, coduri de ieșire `curl`).
>
> * **[Sesiunea 6: Bash Scripting pentru QA & Integrare în CI/CD](/ro/sessions/linux-for-testing/session-6.html)** <SessionBadge :challenges="['linux-s6-c1', 'linux-s6-c2', 'linux-s6-c3', 'linux-s6-c4', 'linux-s6-c5', 'linux-s6-c6']" lang="ro" />  
>   * Structura unui script Bash: shebang (`#!/usr/bin/env bash`), `set -euo pipefail`, variabile și parametri (`$1`, `$@`).  
>   * Coduri de ieșire (`exit 0` vs. `exit 1`): cum știe pipeline-ul de CI/CD dacă testele au trecut sau au picat.  
>   * Instrucțiuni condiționale (`if [[ ... ]]`), bucle `for` și funcții pentru rulări repetitive.  
>   * Construirea unui script complet de pre-flight check și integrare în GitHub Actions & Docker.  
>   * *Provocări în terminal:* 6 provocări interactive (coduri de ieșire `grep`, script cu parametri, inventar log-uri, health check CI, pre-flight).

---

## **📦 Resursă Portofoliu: Trusa Finală QA Linux**

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.25rem 0;">
  <a href="/downloads/linux-for-testing/QA_Linux_Trusa_Finala.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă Trusa Finală QA Linux (ZIP)</a>
</div>


