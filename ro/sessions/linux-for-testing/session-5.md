---
title: "Sesiunea 5: Gestiunea Proceselor, Diagnosticare de Sistem & Rețea"
description: "Gestiunea proceselor (ps, pgrep, kill, top), resurse (df, free), porturi (ss, lsof) și testarea API-urilor cu curl & jq, cu 5 provocări interactive în terminal."
---

<script setup>
// linux-s5-c1
const linux_s5_c1_title = "Provocarea 1: Găsește procesul backend-ului"
const linux_s5_c1_description = "Afișează linia din ps aux a serverului de test (python3 -m app.server), fără linia comenzii grep. Salvează apoi doar PID-ul lui, cu pgrep -f, în /tmp/backend.pid."
const linux_s5_c1_hint = "ps aux | grep app.server | grep -v grep; pgrep -f app.server > /tmp/backend.pid (-f caută în toată linia de comandă)."
const linux_s5_c1_initialCode = `# 1. Linia serverului din ps aux, fără grep-ul tău
# 2. Doar PID-ul -> /tmp/backend.pid
ps aux
`
const linux_s5_c1_solution = `ps aux | grep app.server | grep -v grep
pgrep -f app.server > /tmp/backend.pid
cat /tmp/backend.pid
`
const linux_s5_c1_tests = [{"name": "Linia procesului serverului", "type": "stdout_contains", "expected": "python3 -m app.server --port 8080"}, {"name": "Antetul ps nu mai apare (filtrare corectă)", "type": "stdout_regex", "expected": "^(?![\\s\\S]*%CPU)"}, {"name": "PID-ul 542 e salvat", "type": "file_regex", "expected": "^542\\n$", "expectedPath": "/tmp/backend.pid"}]

// linux-s5-c2
const linux_s5_c2_title = "Provocarea 2: Cine ascultă pe portul 8080?"
const linux_s5_c2_description = "Arată socket-ul de pe portul 8080 cu ss -tlnp (filtrat cu grep) și confirmă procesul cu lsof -i :8080."
const linux_s5_c2_hint = "ss -tlnp | grep 8080 (t=TCP, l=listen, n=numeric, p=proces); lsof -i :8080."
const linux_s5_c2_initialCode = `# 1. ss -tlnp, doar linia portului 8080
# 2. lsof pentru portul 8080
`
const linux_s5_c2_solution = `ss -tlnp | grep 8080
lsof -i :8080
`
const linux_s5_c2_tests = [{"name": "ss arată LISTEN pe 8080", "type": "stdout_regex", "expected": "LISTEN.*:8080"}, {"name": "ss arată procesul python3 cu pid 542", "type": "stdout_contains", "expected": "pid=542"}, {"name": "lsof confirmă TCP *:8080 (LISTEN)", "type": "stdout_contains", "expected": "TCP *:8080 (LISTEN)"}]

// linux-s5-c3
const linux_s5_c3_title = "Provocarea 3: Health check cu cod HTTP și probă salvată"
const linux_s5_c3_description = "Apelează http://localhost:8080/health cu curl în mod silențios: corpul răspunsului merge în /tmp/health.json, iar pe ecran apare doar codul HTTP. Apoi, dacă fișierul conține \"status\": \"UP\", afișează HEALTH_OK."
const linux_s5_c3_hint = "curl -s -o /tmp/health.json -w \"%{http_code}\\n\" http://localhost:8080/health; grep -q '\"status\": \"UP\"' /tmp/health.json && echo HEALTH_OK"
const linux_s5_c3_initialCode = `# 1. curl: -s (silențios), -o fișier (corpul), -w "%{http_code}\\n" (doar codul pe ecran)
# 2. grep -q pe /tmp/health.json && echo HEALTH_OK
curl http://localhost:8080/health
`
const linux_s5_c3_solution = `curl -s -o /tmp/health.json -w "%{http_code}\\n" http://localhost:8080/health
grep -q '"status": "UP"' /tmp/health.json && echo HEALTH_OK
`
const linux_s5_c3_tests = [{"name": "Pe ecran: codul 200 pe prima linie", "type": "stdout_regex", "expected": "^200\\n"}, {"name": "Corpul JSON e salvat", "type": "file_contains", "expected": "\"status\": \"UP\"", "expectedPath": "/tmp/health.json"}, {"name": "HEALTH_OK afișat", "type": "stdout_contains", "expected": "HEALTH_OK"}, {"name": "Corpul NU apare pe ecran", "type": "stdout_regex", "expected": "^(?![\\s\\S]*version)"}]

// linux-s5-c4
const linux_s5_c4_title = "Provocarea 4: Repornește serviciul blocat"
const linux_s5_c4_description = "Serverul de pe 8080 nu mai răspunde corect. Oprește-l cu kill folosind PID-ul găsit cu pgrep, demonstrează că health check-ul pică (afișează DOWN și codul de ieșire al lui curl), pornește-l din nou în fundal cu nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &, așteaptă 1 secundă și verifică noul PID și health check-ul."
const linux_s5_c4_hint = "kill $(pgrep -f app.server); curl -s http://localhost:8080/health || echo \"DOWN rc=$?\"; nohup ... &; sleep 1; pgrep -f app.server; curl -s http://localhost:8080/health"
const linux_s5_c4_initialCode = `# 1. kill pe PID-ul serverului (pgrep -f app.server)
# 2. curl -s pe /health 
# 3. pornește serverul în fundal cu nohup ... &, apoi sleep 1
# 4. afișează noul PID și apelează din nou /health
pgrep -f app.server
`
const linux_s5_c4_solution = `kill $(pgrep -f app.server)
curl -s http://localhost:8080/health || echo "DOWN rc=$?"
nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &
sleep 1
echo "NEW PID: $(pgrep -f app.server)"
curl -s http://localhost:8080/health
`
const linux_s5_c4_tests = [{"name": "Serverul a fost oprit: curl iese cu 7", "type": "stdout_contains", "expected": "DOWN rc=7"}, {"name": "Serverul rulează cu un PID nou", "type": "stdout_regex", "expected": "NEW PID: (?!542)\\d+"}, {"name": "Health check-ul răspunde din nou UP", "type": "stdout_contains", "expected": "\"status\": \"UP\""}]

// linux-s5-c5
const linux_s5_c5_title = "Provocarea 5: 404 sau server oprit? Citește codul de ieșire"
const linux_s5_c5_description = "Cu curl -sf apelează /api/v1/missing și afișează \"missing rc=$?\". Apoi oprește serverul (kill 542), apelează /health la fel și afișează \"down rc=$?\". Explică diferența în comentariu."
const linux_s5_c5_hint = "-f face ca un status HTTP ≥ 400 să dea exit code 22; conexiune refuzată = 7. curl -sf URL; echo \"missing rc=$?\""
const linux_s5_c5_initialCode = `# 1. curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
# 2. kill 542, apoi curl -sf pe /health; echo "down rc=$?"
`
const linux_s5_c5_solution = `curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
kill 542
curl -sf http://localhost:8080/health; echo "down rc=$?"
# 22 = serverul a răspuns, dar cu eroare HTTP (404); 7 = nu există nimeni pe port
`
const linux_s5_c5_tests = [{"name": "404 cu -f dă exit code 22", "type": "stdout_contains", "expected": "missing rc=22"}, {"name": "Server oprit dă exit code 7", "type": "stdout_contains", "expected": "down rc=7"}, {"name": "Portul 8080 e liber după kill", "type": "stdout_regex", "expected": "^(?![\\s\\S]*UP)"}]
</script>

# **Sesiunea 5: Gestiunea Proceselor, Diagnosticare de Sistem & Rețea**

<CourseProgress :total="6" />

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/linux-for-testing/session-5.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/downloads/linux-for-testing/session-5-code-ro.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Descarcă scripturile sesiunii (ZIP)</a>
</div>


Până acum ai învățat să te miști prin sistemul de fișiere (Sesiunea 1), să citești și să filtrezi log-uri (Sesiunile 2 și 3) și să înțelegi cine are voie să facă ce pe o mașină Linux (Sesiunea 4). Toate aceste lucruri priveau **fișiere**. În această sesiune ne uităm la ce **rulează**: procesele, porturile pe care ascultă, resursele pe care le consumă și cererile HTTP prin care vorbesc cu lumea.

Este sesiunea care face diferența dintre un tester care scrie „aplicația nu merge” și unul care scrie „serviciul `orders-api` nu ascultă pe portul 8080 pentru că o instanță veche (PID 4127, pornită acum 3 zile) ține portul ocupat; după `kill -15` și restart, `/health` răspunde 200 în 120 ms”. Primul raport costă o oră de developer. Al doilea se rezolvă în cinci minute.

**La finalul sesiunii vei ști să:**

- găsești orice proces cu `ps aux`, `pgrep` și `top`/`htop` și să înțelegi ce înseamnă fiecare coloană;
- oprești un proces corect, cu `SIGTERM` înainte de `SIGKILL`, și să interpretezi codurile de ieșire 130, 137 și 143;
- pornești procese în fundal (`&`, `jobs`, `nohup`, `timeout`) fără să le pierzi;
- verifici discul, memoria și încărcarea mașinii cu `df -h`, `du -sh`, `free -h` și `uptime`;
- afli cine ascultă pe un port cu `ss -tulpn` (și cu `lsof`/`netstat` pe sistemele mai vechi);
- testezi un API direct din terminal cu `curl` (status, header-e, body, timp) și să extragi câmpuri cu `jq`;
- diagnostichezi complet un backend care refuză conexiunile și să eliberezi portul blocat.

> 💡 Știai că? Toate ieșirile din blocurile de terminal ale acestei sesiuni sunt **reale**. Comenzile au fost rulate pe 5 decembrie 2026 într-un container Linux cu **Bash 5.2.21** (serviciul Wandbox), printr-un script de laborator. Am înlocuit doar calea temporară cu `/home/qa` și utilizatorul containerului cu `qa`, ca să fie ușor de citit. Răspunsurile API-ului hapifyMe au fost obținute live în aceeași zi. Comenzile care cer drepturi de administrator sau unelte absente din container (`lsof`, `netstat`, `systemctl`, `htop`) sunt marcate **verificat static**: sintaxa și ieșirea tipică au fost confruntate cu paginile de manual.

## **Capitolul 1: Mediul e bolnav sau aplicația? Triajul testerului 🩺**

**🧠 Perspectivă**

În Sesiunile 2 și 3 ai învățat să cauți `ERROR` în `/var/log/app.log` și să numeri codurile 500 din log-ul nginx. Log-urile îți spun însă ce s-a întâmplat **deja**. Când un test pică acum, cu „Connection refused”, ai nevoie de altceva: să te uiți la sistemul viu, în timp ce problema se petrece. Acesta este scopul sesiunii de azi: diagnosticul în timp real.

### 1.1 De ce diagnosticul de sistem este treaba testerului

Într-o echipă modernă, testerul este adesea primul om care observă că „ceva nu e în regulă” cu mediul de test: suita de regresie pică brusc în proporție de 80 %, testele de API dau timeout, pipeline-ul de CI se oprește la pasul de smoke. În acel moment există două tentații greșite:

- **„E bug, deschid tichet.”** Developerul pierde o oră ca să descopere că serviciul nici nu rula.
- **„Nu e treaba mea, aștept DevOps.”** Echipa stă blocată o jumătate de zi.

Calea corectă este a treia: **triajul**. În două-trei minute, cu câteva comenzi pe care le vei învăța azi, stabilești dacă problema e în **mediu** (proces oprit, port ocupat, disc plin, rețea) sau în **aplicație** (cod greșit). Abia apoi raportezi, cu dovezi.

Standardul ISTQB numește acest lucru **izolarea defectului**: să separi simptomul de cauză și să oferi dezvoltatorului informația minimă necesară pentru a reproduce problema. Un raport bun conține întotdeauna mediul, pașii, rezultatul așteptat, rezultatul obținut și **dovezile**. Comenzile din această sesiune produc exact dovezile.

### 1.2 Cele patru întrebări ale triajului

![Fig. 1 — Triajul unui test picat: patru întrebări înainte de „e bug!”](/images/sessions/linux-for-testing/lx_s5/fig01_triage.png)

*Fig. 1 — Triajul unui test picat: patru întrebări înainte de „e bug!”:*

- **Procesul rulează?** Dacă serviciul nu există în lista proceselor, nu are rost să-l testezi. Uită-te în log-uri de ce a căzut.
- **Portul ascultă?** Procesul poate rula, dar pe alt port, doar pe `127.0.0.1` sau poate nu a reușit să pornească pentru că altcineva ține portul.
- **Resursele sunt OK?** Un disc plin la 100 % sau o mașină fără RAM fac ca aplicația să se comporte „ciudat”, fără să fie un bug în cod.
- **Rețeaua și API-ul răspund?** DNS, firewall, token expirat, eroare 5xx. Abia aici începe testarea propriu-zisă a aplicației.

Ordinea contează: fiecare întrebare elimină o clasă întreagă de cauze. Dacă primele trei primesc „DA” și API-ul răspunde cu 500, ai un candidat serios la bug. Dacă una dintre primele trei primește „NU”, ai o problemă de mediu și o raportezi ca atare.

#### 💡 Analogia QualiAdept: „Medicul de gardă”

Un medic de gardă nu începe cu un RMN. Întâi verifică semnele vitale: puls, tensiune, temperatură, saturație. Durează două minute și elimină jumătate din diagnosticele posibile. `ps`, `ss`, `df`, `free` și `curl` sunt semnele vitale ale unui server. Le verifici **întotdeauna**, înainte de orice investigație complicată, și le notezi în fișă (raportul de bug).

![Foto 1 — Controlorii de zbor ai Stației Spațiale Internaționale monitorizează sistemele în timp real](/images/sessions/linux-for-testing/photos/lx_s5_missioncontrol.jpg)

*Foto 1 — Controlorii de zbor ai Stației Spațiale Internaționale (Mission Control, Johnson Space Center) monitorizează în timp real sistemele stației, în timpul Expediției 44. Diagnosticul unui sistem viu începe mereu cu indicatorii vitali. Sursa: Bill Stafford / NASA, Wikimedia Commons, domeniu public*

### 1.3 Laboratorul sesiunii

Toată sesiunea lucrăm într-un director `~/qa-lab` care conține două „servicii” mici, scrise special pentru exerciții (le găsești și în arhiva de cod a sesiunii):

- `fake_api.pl` – un backend minuscul care ascultă pe `127.0.0.1:<port>` și răspunde la `GET /health` cu `{"status":"UP","version":"1.4.2"}`. Este scris în Perl pentru că Perl există pe aproape orice Linux, inclusiv în containerul de laborator. Nu trebuie să înțelegi Perl, ci doar să-l pornești și să-l oprești.
- `worker.sh` – un script Bash care simulează un serviciu de lungă durată (de exemplu un runner de teste sau un consumator de coadă). Când primește `SIGTERM`, își „salvează raportul” și se oprește curat.

```bash
#!/usr/bin/env bash
# worker de test: simulează un serviciu care trebuie oprit curat
trap 'echo "[worker] SIGTERM received: flushing report, closing DB connections"; exit 0' TERM
echo "[worker] started, PID=$$"
while true; do sleep 1; done
```

Linia cu `trap` spune: „când primești semnalul `TERM`, rulează aceste comenzi”. Vom reveni la ea în Capitolul 4. `$$` este PID-ul scriptului însuși.

```bash
#!/usr/bin/env perl
# fake-api: un backend minuscul de test (răspunde la orice cerere cu JSON)
use IO::Socket::INET;
my $port = $ARGV[0] || 8080;
my $s = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $port, Listen => 5, ReuseAddr => 1)
  or die "bind: $!\n";
print "fake-api listening on 127.0.0.1:$port (pid $$)\n";
$| = 1;
while (my $c = $s->accept) {
  my $req = <$c>; $req =~ s/\r?\n$//;
  my $body = $req =~ m{/health} ? '{"status":"UP","version":"1.4.2"}' : '{"error":"not found"}';
  my $code = $req =~ m{/health} ? '200 OK' : '404 Not Found';
  print $c "HTTP/1.1 $code\r\nContent-Type: application/json\r\nContent-Length: " . (length($body) + 1) . "\r\nConnection: close\r\n\r\n$body\n";
  close $c;
}
```

Observă linia `or die "bind: $!\n"`: dacă portul este deja ocupat, serviciul moare cu mesajul sistemului de operare. Este exact ce se întâmplă cu un server Java, Node sau Python real atunci când portul e ocupat. Vom provoca intenționat această eroare în Capitolul 7.

#### ⌨️ Terminal QualiAdept: pregătește laboratorul

Pe mașina ta (Ubuntu, WSL sau o mașină virtuală) creează directorul și cele două fișiere, apoi fă-le executabile:

```console
qa@ubuntu:~$ mkdir -p ~/qa-lab/logs && cd ~/qa-lab
qa@ubuntu:~/qa-lab$ nano worker.sh        # lipește scriptul de mai sus
qa@ubuntu:~/qa-lab$ nano fake_api.pl      # lipește serverul de mai sus
qa@ubuntu:~/qa-lab$ chmod +x worker.sh fake_api.pl
qa@ubuntu:~/qa-lab$ ls -l
```

- `chmod +x` (Sesiunea 4) dă dreptul de execuție. Fără el, `./worker.sh` răspunde „Permission denied”.
- Dacă nu vrei să scrii fișierele de mână, le găsești gata făcute în arhiva `QA_Linux_Sesiunea_5_Cod_Sursa.zip`, în directorul `scripts/`.

---

#### 🧪 Exercițiu de reflexie

Gândește-te la ultimul test care ți-a picat „din senin” într-un mediu comun (staging, QA). Câte dintre cele patru întrebări ai fi putut verifica singur(ă), fără să ceri ajutor? Ce dovadă ai fi atașat la tichet?

## **Capitolul 2: Procesele: ce rulează de fapt pe mașină ⚙️**

**🧠 Perspectivă**

În Sesiunea 1 ai învățat că în Linux „totul este un fișier”. Partea a doua a acestei idei este că **tot ce rulează este un proces**. Un fișier este o rețetă scrisă pe disc. Un proces este rețeta în timp ce se gătește: are memorie, are un proprietar (utilizatorul din Sesiunea 4), are un părinte și un număr unic, PID-ul.

### 2.1 Program, proces, PID și PPID

Când rulezi `./worker.sh`, kernelul Linux face trei lucruri:

1. **creează un proces nou**, copiind procesul care l-a pornit (shell-ul tău); operația se numește `fork`;
2. **încarcă programul** în procesul nou (operația `exec`);
3. **îi dă un număr unic**, PID (Process ID), și notează cine l-a pornit: PPID (Parent Process ID).

De aici vin câteva consecințe practice pentru tester:

- același program poate rula de mai multe ori simultan, ca procese diferite, cu PID-uri diferite (de exemplu două instanțe ale aceluiași backend, una veche și una nouă);
- un PID **nu este permanent**: după restart, serviciul primește alt PID; nu scrie niciodată PID-uri „fixe” în scripturi;
- fiecare proces rulează **ca un anumit utilizator**, cu permisiunile acestuia (Sesiunea 4); un serviciu pornit de `root` nu poate fi oprit de utilizatorul `qa` fără `sudo`.

### 2.2 `ps aux`: fotografia tuturor proceselor

`ps` (process status) face o „fotografie” a proceselor din acel moment. Varianta pe care o vei folosi în 90 % din cazuri este `ps aux`: `a` = procesele tuturor utilizatorilor, `u` = format orientat pe utilizator (cu %CPU, %MEM), `x` = inclusiv procesele fără terminal (serviciile). Opțiunile sunt în stil BSD, **fără cratimă**.

În laborator am pornit `fake_api.pl` pe portul 8080 și un `sleep 600` în fundal, apoi am rulat trei variante de `ps`:

```console
qa@ubuntu:~/qa-lab$ ps aux
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
qa             1  0.0  0.0   1128   792 ?        SNs  12:34   0:00 /run/podman-init -- /bin/bash lab.sh
qa             2  0.0  0.1   4324  3488 ?        SN   12:34   0:00 /bin/bash lab.sh
qa             8  4.9  0.3  10260  7720 ?        SN   12:34   0:00 perl fake_api.pl 8080
qa             9  0.0  0.0   2696  1600 ?        SN   12:34   0:00 sleep 600
qa            11  0.0  0.1   7888  3996 ?        RN   12:34   0:00 ps aux
qa@ubuntu:~/qa-lab$ ps -ef --forest
UID          PID    PPID  C STIME TTY          TIME CMD
qa             1       0  0 12:34 ?        00:00:00 /run/podman-init -- /bin/bash lab.sh
qa             2       1  0 12:34 ?        00:00:00 /bin/bash lab.sh
qa             8       2  4 12:34 ?        00:00:00  \_ perl fake_api.pl 8080
qa             9       2  0 12:34 ?        00:00:00  \_ sleep 600
qa            12       2  0 12:34 ?        00:00:00  \_ ps -ef --forest
qa@ubuntu:~/qa-lab$ ps -o pid,ppid,user,stat,etime,cmd -C perl
    PID    PPID USER     STAT     ELAPSED CMD
      8       2 qa       SN         00:01 perl fake_api.pl 8080
```

![Fig. 2 — ps aux: cum citești un rând (ieșire reală)](/images/sessions/linux-for-testing/lx_s5/fig02_ps_aux_columns.png)

*Fig. 2 — ps aux: cum citești un rând (ieșire reală):*

- **PID și COMMAND** sunt cele două coloane fără de care nu poți face nimic: ce este procesul și cum îl identifici.
- **%CPU și RSS** arată consumul. RSS este memoria RAM reală, în KiB: 7720 KiB ≈ 7,5 MiB pentru serverul nostru Perl. Un server Java tipic are sute de MiB.
- **STAT** este starea procesului. `S` = doarme (așteaptă o cerere), `R` = rulează chiar acum. `N` înseamnă prioritate redusă (containerul de laborator rulează tot cu `nice`).
- **TTY `?`** înseamnă că procesul nu e legat de un terminal: așa arată serviciile.

Pe un server real, `ps aux` întoarce sute de rânduri. De aceea aproape întotdeauna îl combini cu `grep` (Sesiunea 2) sau folosești direct `pgrep` (secțiunea 2.5).

- **`ps -ef --forest`** folosește stilul System V (cu cratimă). Arată `PPID` și, cu `--forest`, desenează arborele: vezi imediat că `perl` și `sleep` sunt copiii shell-ului cu PID 2.
- **`ps -o pid,ppid,user,stat,etime,cmd -C perl`** îți lasă să alegi exact coloanele, iar `-C perl` filtrează după numele comenzii. Coloana `ELAPSED` (de cât timp rulează procesul) este extrem de utilă: o instanță pornită „acum 3 zile” când deploy-ul a fost acum 10 minute e o instanță veche, uitată.

> 💡 Știai că? Clasicul `ps aux | grep java` afișează și rândul lui `grep java` însuși, pentru că și `grep` e un proces care conține cuvântul „java”. Trucul vechi este `ps aux | grep [j]ava`: expresia regulată `[j]ava` se potrivește cu „java”, dar textul comenzii grep conține „[j]ava”, deci nu se mai găsește pe sine. Varianta modernă și mai curată este `pgrep -af java`.

### 2.3 Arborele proceselor

![Fig. 3 — Arborele proceselor: fiecare proces are un părinte (PPID)](/images/sessions/linux-for-testing/lx_s5/fig03_process_tree.png)

*Fig. 3 — Arborele proceselor: fiecare proces are un părinte (PPID):*

- **PID 1** este primul proces pornit de kernel. Pe un server Ubuntu este `systemd`; în containerul nostru este `podman-init`.
- **Shell-ul (PID 2)** a pornit trei copii: serverul, `sleep` și chiar comanda `ps`.
- **Când părintele moare**, copiii rămași în viață sunt „adoptați” de PID 1. Așa apar procesele orfane care țin porturi ocupate după ce ai închis terminalul.

Pentru tester, arborele răspunde la întrebarea „cine a pornit asta?”. Un `java -jar app.jar` al cărui părinte e un `bash` dintr-o sesiune SSH a unui coleg nu este serviciul oficial, ci o instanță pornită manual, de test.

### 2.4 Coloane la alegere cu `ps -o`

Cele mai utile câmpuri pentru `ps -o` sunt:

| Câmp | Ce arată | De ce îl vrei |
|---|---|---|
| `pid`, `ppid` | ID-ul procesului și al părintelui | identificare, arbore |
| `user` | proprietarul | ai voie să-l oprești? |
| `stat` | starea (R, S, D, T, Z) | e blocat? e zombie? |
| `etime` | timpul scurs de la pornire | e instanța nouă sau una veche? |
| `%cpu`, `%mem`, `rss` | consumul | cine sufocă mașina? |
| `cmd` / `args` | comanda completă, cu argumente | ce port, ce profil, ce fișier de configurare |

Exemple frecvente (verificat static cu `man ps`):

```console
qa@ubuntu:~$ ps -o pid,etime,cmd -p 4127              # un singur proces, după PID
qa@ubuntu:~$ ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head -6   # primii 5 consumatori de CPU
qa@ubuntu:~$ ps -eo pid,rss,cmd --sort=-rss | head -6               # primii 5 consumatori de RAM
```

### 2.5 `pgrep` și `pkill`: caută și acționează după nume

`pgrep` caută procese după nume și întoarce PID-urile. Este mai sigur decât `ps | grep` și se integrează perfect în scripturi.

```console
qa@ubuntu:~/qa-lab$ pgrep perl
8
qa@ubuntu:~/qa-lab$ pgrep -a perl
8 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ pgrep -f fake_api
8
qa@ubuntu:~/qa-lab$ pgrep -af "fake_api.pl 8080"
8 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ pgrep nginx; echo "exit=$?"
exit=1
```

- **`pgrep perl`** caută numele procesului (doar primele 15 caractere ale numelui executabilului) și afișează doar PID-ul.
- **`-a`** adaugă comanda completă, ca să vezi ce ai găsit înainte să acționezi.
- **`-f`** caută în **toată linia de comandă**, inclusiv argumentele. Așa poți deosebi `fake_api.pl 8080` de `fake_api.pl 9090`, deși ambele se numesc `perl`.
- **Codul de ieșire** este 0 dacă a găsit ceva și 1 dacă nu. Ultima linie arată `exit=1` pentru `nginx`, care nu rulează. Vei folosi acest cod în scripturi (`if pgrep -f ...; then`) în Sesiunea 6.

Perechea lui `pgrep` este `pkill`: aceleași opțiuni, dar în loc să afișeze PID-urile, trimite un semnal (implicit `SIGTERM`). Regula de aur: **rulează întâi `pgrep -af` cu exact același model**, verifică lista, abia apoi înlocuiește cu `pkill -f`. Un `pkill -f java` pe un server comun poate opri și Jenkins, și Elasticsearch, și serviciul colegului.

#### 🕵️ Ochiul de Tester: „merge la mine” și cele două instanțe

Un simptom clasic în mediile de test: „uneori testul trece, alteori pică, fără nicio regulă”. Cauza frecventă este că rulează **două instanțe** ale aceluiași serviciu (una veche, una nouă) în spatele unui load balancer, sau două versiuni care se bat pe aceeași coadă de mesaje. `pgrep -af nume-serviciu` cu două rezultate și `ps -o pid,etime,cmd` cu timpi de pornire foarte diferiți sunt dovada pe care o atașezi la tichet. Este un defect de **deploy**, nu de cod, și ajunge la echipa potrivită din prima.

### 2.6 Stările unui proces

![Fig. 4 — Stările unui proces (coloana STAT)](/images/sessions/linux-for-testing/lx_s5/fig04_process_states.png)

*Fig. 4 — Stările unui proces (coloana STAT):*

- **R (running)** – folosește procesorul sau așteaptă la coadă după el.
- **S (sleeping)** – așteaptă un eveniment: o cerere pe rețea, o tastă, un timer. Majoritatea proceselor sănătoase stau aici.
- **D (uninterruptible sleep)** – așteaptă discul sau rețeaua la nivel de kernel și **nu poate fi întrerupt**, nici măcar cu `kill -9`. Multe procese în `D` = disc sau stocare de rețea (NFS) cu probleme.
- **T (stopped)** – oprit temporar cu `SIGSTOP` sau `Ctrl+Z`.
- **Z (zombie)** – procesul s-a terminat, dar părintele nu i-a citit încă codul de ieșire. Nu consumă CPU sau RAM, dar ocupă un loc în tabelă.

Am verificat real trecerea `S → T → S`:

```console
qa@ubuntu:~/qa-lab$ sleep 600 &
qa@ubuntu:~/qa-lab$ ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 SN   sleep 600
qa@ubuntu:~/qa-lab$ kill -STOP $!
qa@ubuntu:~/qa-lab$ ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 TN   sleep 600
qa@ubuntu:~/qa-lab$ kill -CONT $!; ps -o pid,stat,cmd -p $!
    PID STAT CMD
      8 SN   sleep 600
```

`kill -STOP` nu omoară procesul. Îl îngheață (`TN`), iar `kill -CONT` îl dezgheață (`SN`). Este util când vrei să „pui pe pauză” un proces care consumă mult, fără să pierzi ce a lucrat.

> 💡 Știai că? Un zombie nu poate fi „omorât”, pentru că e deja mort. Singura soluție este ca **părintele** să-i citească codul de ieșire (cu `wait`) sau să fie oprit el însuși. Atunci zombie-ul e adoptat de PID 1, care face curățenie. Câțiva zombie nu sunt o problemă. Mii de zombie creați de un serviciu indică un bug real în acel serviciu: nu își așteaptă procesele copil.

#### 🧪 Exercițiu de reflexie

Rulezi `pgrep -f "app.jar"` și primești trei PID-uri. Ce comandă `ps -o` ai rula ca să afli, într-un singur rând per proces, care e instanța nouă, care e cea veche și cine le-a pornit?

## **Capitolul 3: `top` și `htop`: monitorizare în timp real 📈**

**🧠 Perspectivă**

`ps` este o fotografie. Când un test de performanță merge brusc de trei ori mai încet sau când CI-ul „se târăște”, ai nevoie de un film: cine consumă procesorul **acum**, secundă cu secundă. Acesta e rolul lui `top` și al fratelui său mai prietenos, `htop`.

### 3.1 `top`: cele cinci rânduri de sus

`top` pornește în mod interactiv și se reîmprospătează la fiecare 3 secunde. În scripturi și în CI îl folosim în **mod batch**: `-b` (fără interfață) și `-n 1` (o singură iterație). Iată o rulare reală, pe un container de laborator foarte aglomerat:

```console
qa@ubuntu:~/qa-lab$ top -b -n 1 | head -12
top - 12:36:04 up 120 days, 18:41,  0 user,  load average: 12.19, 11.90, 12.85
Tasks:   5 total,   1 running,   4 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.0 us,  8.7 sy, 78.3 ni,  0.0 id,  0.0 wa,  0.0 hi,  0.0 si, 13.0 st 
MiB Mem :   1961.8 total,    253.2 free,    767.6 used,   1133.2 buff/cache     
MiB Swap:   5900.0 total,   5483.6 free,    416.4 used.   1194.2 avail Mem 

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
      1 qa        30  10    1128    796    748 S   0.0   0.0   0:00.00 podman-+
      2 qa        30  10    4324   3292   3024 S   0.0   0.2   0:00.00 bash
      8 qa        30  10   10260   7780   5032 S   0.0   0.4   0:00.05 perl
     10 qa        30  10    8716   5116   3060 R   0.0   0.3   0:00.00 top
     11 qa        30  10    2708   1524   1428 S   0.0   0.1   0:00.00 head
qa@ubuntu:~/qa-lab$ uptime
 12:36:04 up 120 days, 18:41,  0 user,  load average: 12.19, 11.90, 12.85
qa@ubuntu:~/qa-lab$ nproc
2
```

![Fig. 5 — top: ce citești în primele 5 rânduri](/images/sessions/linux-for-testing/lx_s5/fig05_top_reading.png)

*Fig. 5 — top: ce citești în primele 5 rânduri:*

- **Rândul 1:** ora, de cât timp e pornită mașina (`up 120 days`) și **load average** pe 1, 5 și 15 minute.
- **Rândul 2:** câte procese există și în ce stare. Numărul de `zombie` ar trebui să fie 0 sau foarte mic.
- **Rândul 3:** cum e împărțit procesorul: `us` (programe), `sy` (kernel), `ni` (programe cu prioritate redusă), `id` (liber), `wa` (așteptare disc), `st` (timp „furat” de hipervizor, pe mașini virtuale).
- **Rândurile 4 și 5:** memoria și swap-ul. Contează **`avail Mem`**, nu `free`.

### 3.2 Load average: cifra pe care o citești greșit

Load average este numărul **mediu** de procese care rulează sau așteaptă la coadă după procesor (și, pe Linux, cele blocate în `D`). Valoarea are sens **doar raportată la numărul de nuclee**, pe care îl afli cu `nproc`:

| Load average | Pe 2 nuclee | Pe 16 nuclee |
|---|---|---|
| 1,0 | mașina e ocupată 50 % | aproape liberă |
| 2,0 | complet ocupată, fără coadă | 12 % |
| 12,2 (rularea noastră) | **coadă de ~6×**: totul e lent | 76 %, încă OK |

Containerul nostru avea `load average: 12.19` pe doar 2 nuclee: fiecare proces stă la coadă de aproximativ șase ori mai mult decât ar trebui. Un test de performanță rulat pe o asemenea mașină **nu măsoară aplicația, ci coada**. Iar `st` de 13 % arată că hipervizorul „fură” și el din procesor, pentru alte mașini virtuale de pe același server fizic.

#### 🕵️ Ochiul de Tester: testul de performanță pe o mașină sufocată

Înainte de orice test de performanță sau de încărcare, notează în raport `nproc`, `uptime` și primele rânduri din `top -b -n 1`. Dacă load average-ul e deja mare **înainte** să pornești testul, rezultatele nu sunt comparabile cu rularea de ieri. Mulți „regresori de performanță” raportați în Jira sunt de fapt un alt job de CI care rula în paralel pe același agent. Același lucru e valabil pentru testele UI care dau timeout: un browser headless pe o mașină cu load 12 pe 2 nuclee pică din motive care nu au nimic de-a face cu aplicația.

### 3.3 `htop`: aceeași informație, mai lizibil

`htop` nu e instalat implicit pe toate distribuțiile (`sudo apt install htop` pe Ubuntu). Oferă culori, bare pentru fiecare nucleu, căutare și arbore de procese, plus suport pentru mouse.

![Foto 2 — htop rulând pe un server Ubuntu: barele de sus arată încărcarea fiecărui nucleu, memoria și swap-ul](/images/sessions/linux-for-testing/photos/lx_s5_htop.jpg)

*Foto 2 — htop rulând pe un server Ubuntu: barele de sus arată încărcarea fiecărui nucleu, memoria și swap-ul; dedesubt, lista proceselor, sortabilă. Sursa: Per Erik Strandberg (PER9000), Wikimedia Commons, licență CC BY-SA 3.0*

Tastele de care ai nevoie (verificat static cu `man top` și `man htop`):

| Acțiune | `top` | `htop` |
|---|---|---|
| sortare după CPU | `P` | `F6` → CPU% (sau clic pe coloană) |
| sortare după memorie | `M` | `F6` → MEM% |
| căutare proces | `L` | `F3` sau `/` |
| arbore de procese | `V` | `F5` sau `t` |
| filtrare după utilizator | `u` | `u` |
| trimite semnal | `k` | `F9` (apoi alegi semnalul) |
| ieșire | `q` | `q` sau `F10` |

#### ⌨️ Terminal QualiAdept: top fără interfață, pentru dovezi

Vrei o „fotografie” a încărcării pe care s-o atașezi la tichet sau s-o salvezi ca artefact în CI:

```console
qa@ubuntu:~/qa-lab$ top -b -n 1 | head -15 > logs/top_$(date +%H%M).txt
qa@ubuntu:~/qa-lab$ top -b -n 1 -o %MEM | head -12     # sortat după memorie
qa@ubuntu:~/qa-lab$ top -b -n 3 -d 2 | grep "load average"   # 3 măsurători, la 2 secunde
```

- `> logs/...` (Sesiunea 3) salvează ieșirea într-un fișier, cu ora în nume.
- `-o %MEM` schimbă coloana de sortare; `-d 2` schimbă intervalul dintre măsurători.
- În CI, un asemenea fișier salvat la începutul și la sfârșitul rulării explică multe „teste instabile”.

---

## **Capitolul 4: Semnale: cum oprești corect un proces 🛑**

**🧠 Perspectivă**

Până acum am observat procese. Acum învățăm să **acționăm** asupra lor. În Linux nu „închizi” un proces direct. Îi trimiți un **semnal**, un mesaj scurt de la kernel, iar procesul decide (de cele mai multe ori) ce face cu el. Diferența dintre semnalul politicos și cel brutal este diferența dintre un raport de test salvat și unul corupt.

### 4.1 Ce este un semnal

Un semnal este un număr mic (1–64) cu un nume. Comanda care le trimite se numește, istoric și puțin înșelător, `kill`, chiar dacă nu toate semnalele omoară. `kill -l` le listează pe toate:

```console
qa@ubuntu:~/qa-lab$ kill -l 15 9 2 1
TERM
KILL
INT
HUP
qa@ubuntu:~/qa-lab$ kill -l | head -3
 1) SIGHUP	 2) SIGINT	 3) SIGQUIT	 4) SIGILL	 5) SIGTRAP
 6) SIGABRT	 7) SIGBUS	 8) SIGFPE	 9) SIGKILL	10) SIGUSR1
11) SIGSEGV	12) SIGUSR2	13) SIGPIPE	14) SIGALRM	15) SIGTERM
```

Din cele 64 de semnale, un tester folosește în mod curent cinci:

![Fig. 6 — Semnalele pe care le folosește un tester](/images/sessions/linux-for-testing/lx_s5/fig06_signals.png)

*Fig. 6 — Semnalele pe care le folosește un tester:*

- **SIGTERM (15)** este semnalul implicit al lui `kill`. Înseamnă „te rog, oprește-te”. Procesul îl poate prinde și își poate face curățenia.
- **SIGINT (2)** este ce trimite `Ctrl+C` în terminal.
- **SIGHUP (1)** era trimis când „închideai telefonul” (terminalul). Multe servicii (nginx, de exemplu) îl folosesc azi pentru „reîncarcă-ți configurația”.
- **SIGKILL (9)** nu poate fi prins, ignorat sau amânat. Kernelul oprește procesul instantaneu. Este **ultima** soluție.
- **SIGSTOP (19)** îngheață procesul (stare `T`); `SIGCONT` îl repornește.

### 4.2 SIGTERM vs. SIGKILL, rulat real

Scriptul nostru `worker.sh` are un `trap` pentru `TERM`. Îl pornim de două ori și îl oprim o dată cu `kill -15` și o dată cu `kill -9`:

```console
qa@ubuntu:~/qa-lab$ ./worker.sh &
qa@ubuntu:~/qa-lab$ sleep 1; kill -15 $!; wait $!; echo "exit=$?"
[worker] started, PID=8
[worker] SIGTERM received: flushing report, closing DB connections
exit=0
qa@ubuntu:~/qa-lab$ ./worker.sh &
qa@ubuntu:~/qa-lab$ sleep 1; kill -9 $!; wait $!; echo "exit=$?"
[worker] started, PID=11
lab.sh: line 37:    11 Killed                  ./worker.sh
exit=137
```

Diferența se vede imediat:

- **Cu `kill -15`**, worker-ul a apucat să scrie „flushing report, closing DB connections” și a ieșit cu codul pe care l-a ales el: **0**.
- **Cu `kill -9`**, nu a mai scris nimic. Shell-ul raportează doar „Killed”, iar codul de ieșire este **137**.

Imaginează-ți acum că worker-ul este runner-ul tău de teste, care scrie raportul JUnit XML la final. Cu `SIGTERM`, raportul se salvează și CI-ul afișează rezultatele. Cu `SIGKILL`, rămâi cu un fișier XML pe jumătate scris pe care CI-ul nu-l poate citi, iar toată rularea apare ca „eroare”, fără niciun detaliu.

#### 💡 Analogia QualiAdept: „Rugămintea și ștecherul”

`SIGTERM` e ca atunci când îi spui colegului: „Te rog, salvează și închide laptopul, plecăm în 5 minute.” El salvează documentele, închide aplicațiile, apoi închide capacul. `SIGKILL` e ca atunci când tragi ștecherul din priză. Laptopul se oprește garantat și imediat, dar tot ce nu era salvat s-a pierdut, iar la repornire poate cere „verificarea discului”. Tragi ștecherul **doar** când colegul nu răspunde deloc.

### 4.3 Codurile de ieșire: 128 + numărul semnalului

Când un proces moare din cauza unui semnal pe care **nu** l-a prins, shell-ul raportează codul de ieșire **128 + numărul semnalului**. Am verificat real:

```console
qa@ubuntu:~/qa-lab$ sleep 60 & kill -15 $!; wait $!; echo "exit=$?"
exit=143
qa@ubuntu:~/qa-lab$ sleep 60 & kill -2 $!; wait $!; echo "exit=$?"
exit=130
qa@ubuntu:~/qa-lab$ sleep 60 & kill -9 $!; wait $!; echo "exit=$?"
lab.sh: line 35:    10 Killed                  sleep 60
exit=137
```

| Cod de ieșire | Înseamnă | Unde îl vei vedea |
|---|---|---|
| `0` | succes | orice test trecut |
| `1` | eroare generală | test picat, `grep` fără rezultat |
| `124` | oprit de `timeout` | pas de CI care a depășit limita (Capitolul 5) |
| `130` | 128 + 2: `SIGINT` (Ctrl+C) | ai oprit manual suita |
| `137` | 128 + 9: `SIGKILL` | **OOM killer** sau `kill -9`; în Docker/Kubernetes: „OOMKilled” |
| `143` | 128 + 15: `SIGTERM` | oprire cerută de orchestrator (deploy, scale down) |

#### 🕵️ Ochiul de Tester: exit 137 în CI

Un job de CI care pică cu „exit code 137” fără niciun mesaj de eroare în log aproape niciodată nu înseamnă un test picat. De cele mai multe ori, kernelul a rămas fără memorie și **OOM killer**-ul (Out Of Memory) a ales cel mai mare proces, de obicei browserul sau JVM-ul testelor, și l-a oprit cu `SIGKILL`. Dovada e în `dmesg` sau `journalctl -k` (mesajul „Out of memory: Killed process …”, verificat static) ori în statusul containerului („OOMKilled”). Soluția este mai multă memorie pentru runner sau mai puține teste în paralel, nu „rerun până trece”.

### 4.4 `trap`: cum își face un script curățenia

Am văzut deja `trap` în `worker.sh`. Forma generală este:

```bash
trap 'comenzi de rulat' SEMNAL [SEMNAL...]
```

Cele mai folosite forme într-un script de testare (le detaliem în Sesiunea 6):

```bash
trap 'rm -f /tmp/qa_run.lock' EXIT          # la orice ieșire: șterge lock-ul
trap 'echo "Întrerupt de utilizator"; exit 130' INT
trap 'kill "$API_PID" 2>/dev/null' EXIT     # oprește serverul pornit de test, orice s-ar întâmpla
```

`EXIT` nu este un semnal propriu-zis, ci un „pseudo-semnal” al lui Bash: comenzile rulează la orice ieșire a scriptului. Atenție: **nimic** nu rulează la `SIGKILL`, nici măcar `trap ... EXIT`. Încă un motiv pentru care `kill -9` este ultima soluție.

### 4.5 `kill`, `pkill`, `killall`: trei feluri de a ținti

| Comandă | Țintește după | Exemplu | Risc |
|---|---|---|---|
| `kill PID` | PID exact | `kill -15 4127` | mic: lovești exact un proces |
| `kill %1` | numărul jobului din shell | `kill %1` | mic: doar joburile tale |
| `pkill -f model` | regex pe linia de comandă | `pkill -f "app.jar --port 8080"` | mediu: verifică întâi cu `pgrep -af` |
| `killall nume` | numele exact al executabilului | `killall java` | **mare**: toate procesele `java` |

`pkill` și `killall` trimit tot `SIGTERM` implicit; semnalul se schimbă la fel: `pkill -9 -f ...`, `killall -s KILL java`. Pe Solaris și pe alte sisteme Unix vechi, `killall` chiar oprea **toate** procesele mașinii. Pe Linux nu face asta, dar numele rămâne un avertisment bun.

### 4.6 Scara de escaladare

![Fig. 7 — Scara de escaladare: cum oprești un proces fără să strici date](/images/sessions/linux-for-testing/lx_s5/fig07_kill_escalation.png)

*Fig. 7 — Scara de escaladare: cum oprești un proces fără să strici date:*

- **Identifici** procesul cu `pgrep -af` și verifici cu `ps -o pid,etime,cmd` că e cel bun.
- **Ceri politicos** cu `kill -15 PID`.
- **Aștepți** 5–10 secunde. Un server Java sau o bază de date poate avea nevoie de câteva secunde ca să termine cererile în curs.
- **Doar dacă tot rulează**, folosești `kill -9 PID`.
- **Confirmi**: procesul a dispărut (`ps -p PID`), portul e liber (`ss -tlnp`), iar log-ul arată ultimul mesaj.

Varianta scriptată a acestei scări, pe care o vei regăsi în Sesiunea 6, arată așa:

```bash
kill -15 "$PID"
for i in 1 2 3 4 5 6 7 8 9 10; do
  ps -p "$PID" > /dev/null || { echo "oprit curat după ${i}s"; break; }
  sleep 1
done
ps -p "$PID" > /dev/null && { echo "nu răspunde, SIGKILL"; kill -9 "$PID"; }
```

#### 🧪 Exercițiu de reflexie

Un coleg îți spune: „Eu dau mereu `kill -9`, că e sigur.” Dă-i două exemple concrete din munca de QA (rapoarte de test, baze de date de test, fișiere lock, porturi) în care `kill -9` produce o problemă pe care `kill -15` ar fi evitat-o.

## **Capitolul 5: Joburi, fundal și procese care supraviețuiesc ⏳**

**🧠 Perspectivă**

Ca tester pornești mereu lucruri care durează: un server de test, o suită de regresie de 40 de minute, un `tail -f` pe log (Sesiunea 2). Dacă le pornești în prim-plan, terminalul e blocat. Dacă le pornești greșit în fundal, dispar când închizi sesiunea SSH. Capitolul acesta te învață să ții mai multe procese în paralel, sub control.

### 5.1 Prim-plan și fundal: `&`, `jobs`, `fg`, `bg`

O comandă urmată de `&` rulează **în fundal**: shell-ul îți dă imediat promptul înapoi. Shell-ul ține evidența acestor procese ca **joburi**, numerotate `%1`, `%2`, ...

```console
qa@ubuntu:~/qa-lab$ sleep 300 &
qa@ubuntu:~/qa-lab$ sleep 400 &
qa@ubuntu:~/qa-lab$ jobs -l
[1]-     8 Running                 sleep 300 &
[2]+     9 Running                 sleep 400 &
qa@ubuntu:~/qa-lab$ kill %1
qa@ubuntu:~/qa-lab$ sleep 0.2; jobs -l
[2]+     9 Running                 sleep 400 &
qa@ubuntu:~/qa-lab$ kill %2; wait; echo "jobs left: $(jobs | wc -l)"
jobs left: 0
```

- **`jobs -l`** arată joburile cu numărul, PID-ul și starea. `+` marchează jobul „curent” (ultimul), `-` pe cel dinainte.
- **`kill %1`** trimite `SIGTERM` jobului 1, fără să-i știi PID-ul.
- **`wait`** așteaptă terminarea tuturor joburilor din fundal. La final nu a mai rămas niciunul.

![Fig. 8 — Prim-plan, fundal și procese care supraviețuiesc terminalului](/images/sessions/linux-for-testing/lx_s5/fig08_jobs.png)

*Fig. 8 — Prim-plan, fundal și procese care supraviețuiesc terminalului:*

- **`Ctrl+Z`** îngheață procesul din prim-plan (stare `T`) și îți dă promptul înapoi.
- **`bg %1`** îl lasă să continue, dar în fundal. **`fg %1`** îl aduce înapoi în prim-plan.
- **`$!`** conține PID-ul ultimului proces pornit în fundal. Îl vei folosi constant în scripturi: `./server & SERVER_PID=$!`.
- **`nohup`, `disown`, `timeout`** sunt uneltele din dreapta: le explicăm mai jos.

Fluxul tipic, interactiv (verificat static, `help jobs`, `help fg` în Bash):

```console
qa@ubuntu:~/qa-lab$ ./run_regression.sh          # oops, durează 40 de minute
^Z
[1]+  Stopped                 ./run_regression.sh
qa@ubuntu:~/qa-lab$ bg %1
[1]+ ./run_regression.sh &
qa@ubuntu:~/qa-lab$ tail -f logs/regression.log   # urmărești progresul; Ctrl+C oprește doar tail
```

### 5.2 `nohup`: supraviețuiește închiderii terminalului

Când închizi terminalul sau cade conexiunea SSH, shell-ul trimite `SIGHUP` joburilor sale, care de obicei se opresc. `nohup` pornește comanda cu `SIGHUP` ignorat. Combinația standard redirecționează și ieșirea într-un fișier (Sesiunea 3):

```console
qa@ubuntu:~/qa-lab$ nohup ./worker.sh > logs/worker.out 2>&1 &
qa@ubuntu:~/qa-lab$ sleep 1; cat logs/worker.out
[worker] started, PID=8
qa@ubuntu:~/qa-lab$ kill -15 $!; sleep 1.5; cat logs/worker.out
[worker] started, PID=8
[worker] SIGTERM received: flushing report, closing DB connections
```

- **`> logs/worker.out 2>&1`** trimite atât stdout, cât și stderr în fișier. Fără redirecționare, `nohup` scrie singur în `nohup.out`.
- **Procesul a rulat liniștit în fundal**, iar la `kill -15` a lăsat ultimul mesaj în log. Asta e o oprire curată.

Alternativa este `disown %1` (sau `disown -h %1`): scoate un job deja pornit din lista shell-ului, ca să nu mai primească `SIGHUP`. Pentru sesiuni lungi pe servere, uneltele profesioniste sunt `tmux` sau `screen` (sesiuni de terminal care rămân vii pe server) și, pentru servicii reale, `systemd` sau Docker.

> 💡 Știai că? Numele „hangup” vine de la terminalele legate prin modem și linie telefonică. Când „închideai telefonul”, legătura cădea și sistemul trimitea `SIGHUP` programelor tale. `nohup` („no hang up”) există din Unix-ul anilor '70 și funcționează identic și astăzi.

### 5.3 `timeout`: nimic nu are voie să ruleze la infinit

Un test blocat (un `curl` fără timeout, un `while` greșit, un browser care așteaptă un dialog) poate ține un agent de CI ocupat ore întregi. `timeout` din coreutils pornește comanda și o oprește după durata dată:

```console
qa@ubuntu:~/qa-lab$ timeout 2 sleep 10; echo "exit=$?"
exit=124
qa@ubuntu:~/qa-lab$ timeout -s KILL 1 sleep 10; echo "exit=$?"
lab.sh: line 39:    16 Killed                  timeout -s KILL 1 sleep 10
exit=137
```

- **`timeout 2 sleep 10`** a trimis `SIGTERM` după 2 secunde. Codul **124** este convenția lui `timeout` pentru „am oprit eu comanda, a depășit timpul”.
- **`timeout -s KILL 1 ...`** trimite direct `SIGKILL`, iar codul devine 137 (128 + 9).
- **Varianta cea mai bună** este `timeout -k 10 300 ./suite.sh`: `SIGTERM` după 5 minute și, dacă nici după alte 10 secunde nu s-a oprit, `SIGKILL`. Este exact scara de escaladare din Capitolul 4, într-o singură comandă (verificat static, `man timeout`).

#### 🕵️ Ochiul de Tester: serverul pornit cu `&` în CI

În GitHub Actions sau GitLab CI, fiecare pas (`run:`) rulează de obicei într-un shell nou. Un `./start_server.sh &` dintr-un pas poate fi oprit odată cu shell-ul pasului, iar testele din pasul următor primesc „Connection refused”. Ce verifici: serverul și testele rulează **în același pas** (sau serverul e pornit ca serviciu ori container separat), există o **așteptare activă** până răspunde `/health` (o buclă de retry, în Sesiunea 6) și un `trap 'kill $SERVER_PID' EXIT` care face curățenie. Un `sleep 10` „ca să aibă timp să pornească” este o sursă clasică de teste instabile.

#### ⌨️ Terminal QualiAdept: trei procese în paralel

Exersează pe mașina ta:

```console
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080 > logs/api.out 2>&1 &
qa@ubuntu:~/qa-lab$ API_PID=$!
qa@ubuntu:~/qa-lab$ ./worker.sh > logs/worker.out 2>&1 &
qa@ubuntu:~/qa-lab$ sleep 300 &
qa@ubuntu:~/qa-lab$ jobs -l
qa@ubuntu:~/qa-lab$ kill -15 "$API_PID" %2 %3
qa@ubuntu:~/qa-lab$ wait; jobs -l; cat logs/worker.out
```

- `kill` acceptă mai multe ținte deodată: un PID și două joburi.
- La final, `jobs -l` nu mai afișează nimic, iar `worker.out` conține mesajul de oprire curată.

---

## **Capitolul 6: Resursele sistemului: disc, memorie, încărcare 💾**

**🧠 Perspectivă**

Un proces sănătos pe o mașină bolnavă se comportă tot ca un proces bolnav. Când discul e plin, baza de date nu mai poate scrie, log-urile se opresc, iar aplicația răspunde cu 500. Când memoria e epuizată, kernelul începe să oprească procese (Capitolul 4, exit 137). Întrebarea a treia a triajului este: „are mașina resursele de care are nevoie?”

### 6.1 `df -h`: cât spațiu are fiecare partiție

`df` (disk free) arată spațiul **la nivel de sistem de fișiere**. `-h` (human-readable) afișează unități ușor de citit (G, M, K), iar un argument (aici `.`) limitează rezultatul la partiția pe care se află acel director:

```console
qa@ubuntu:~/qa-lab$ df -h .
Filesystem      Size  Used Avail Use% Mounted on
overlay          56G   43G   12G  80% /
```

Pe un server real, `df -h` fără argument afișează toate partițiile: `/`, `/boot`, `/var` (des separată, pentru că acolo cresc log-urile și bazele de date), plus sistemele temporare `tmpfs`. Pragurile uzuale de alertă sunt 85 % (avertisment) și 90–95 % (critic). Un disc la 100 % apare în log-urile aplicației ca „No space left on device” (în Java `IOException`, în Python `OSError: [Errno 28]`).

> 💡 Știai că? Un disc poate fi „plin” și când `df -h` arată spațiu liber: când se termină **inode-urile**, adică numărul maxim de fișiere. Se întâmplă când un test generează milioane de fișiere mici (capturi de ecran, fișiere temporare de sesiune). Verifici cu `df -i` (verificat static, `man df`).

### 6.2 `du`: cine a umplut discul

`df` îți spune că discul e plin. `du` (disk usage) îți spune **cine** l-a umplut. În laborator am creat câteva fișiere de log mari, ca după o rulare de teste cu nivelul de log `DEBUG`:

```console
qa@ubuntu:~/qa-lab$ du -sh logs reports
25M	logs
13M	reports
qa@ubuntu:~/qa-lab$ du -h --max-depth=1 . | sort -h
13M	./reports
25M	./logs
37M	.
qa@ubuntu:~/qa-lab$ ls -lhS logs | head -5
total 25M
-rw-r--r-- 1 qa      qa       18M Dec  5 12:40 api-debug.log
-rw-r--r-- 1 qa      qa      6.0M Dec  5 12:40 selenium.log
-rw-r--r-- 1 qa      qa      300K Dec  5 12:40 smoke-full.log
-rw-r--r-- 1 qa      qa        45 Dec  5 12:40 smoke.log
```

![Fig. 9 — df vs du: partiția întreagă vs un director](/images/sessions/linux-for-testing/lx_s5/fig09_df_du.png)

*Fig. 9 — df vs du: partiția întreagă vs un director:*

- **`du -sh logs reports`**: `-s` (summary) dă un singur total per director, `-h` folosește unități lizibile.
- **`du -h --max-depth=1 . | sort -h`**: totalul fiecărui subdirector, sortat crescător cu `sort -h` (care înțelege „M” și „G”), deci cel mai mare apare ultimul.
- **`ls -lhS`** sortează fișierele după mărime, descrescător (`-S`). Vinovatul e imediat vizibil: `api-debug.log`, de 18 MB.

Pe un server de test real, comenzile care găsesc rapid vinovații sunt (verificat static):

```console
qa@ubuntu:~$ sudo du -xh --max-depth=1 / 2>/dev/null | sort -h | tail -5   # cele mai mari directoare de pe /
qa@ubuntu:~$ sudo du -sh /var/log/* | sort -h | tail -5                     # cele mai mari log-uri
qa@ubuntu:~$ find /tmp -type f -size +100M -mtime +7 -ls                    # fișiere > 100 MB, mai vechi de 7 zile
```

`-x` rămâne pe aceeași partiție (nu intră în `/proc` sau în discuri montate), iar `2>/dev/null` ascunde erorile „Permission denied” (Sesiunea 3).

#### 🕵️ Ochiul de Tester: nu șterge log-ul pe care îl scrie cineva

Ai găsit un `api-debug.log` de 40 GB. Tentația este `rm`. Problema: dacă serviciul încă îl are deschis, spațiul **nu se eliberează** (fișierul dispare din director, dar procesul îl ține deschis până la restart), iar `df` arată în continuare discul plin. Soluția corectă pentru un log activ este golirea lui: `: > api-debug.log` sau `truncate -s 0 api-debug.log`. Fișierele șterse, dar încă deschise, le găsești cu `sudo lsof +L1` (verificat static). Iar în raportul de bug notezi cauza reală: „nivelul de log DEBUG activ în staging, fără rotație (logrotate)”.

### 6.3 `free -h`: memoria

```console
qa@ubuntu:~/qa-lab$ free -h
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       840Mi       224Mi       244Ki       1.1Gi       1.1Gi
Swap:          5.8Gi       415Mi       5.4Gi
```

Coloanele care contează:

- **`total`** – toată memoria RAM a mașinii.
- **`used`** – folosită de procese.
- **`buff/cache`** – folosită de kernel pentru a ține în memorie fișiere citite recent. Este eliberată automat când un proces are nevoie de ea.
- **`available`** – **cifra reală** a memoriei disponibile pentru aplicații noi: `free` + partea din `buff/cache` care poate fi eliberată.

Greșeala clasică este să te uiți la `free`. Mașina noastră arată doar 224 MiB liberi, dar `available` este 1,1 GiB. Nu are nicio problemă de memorie: Linux folosește intenționat RAM-ul liber drept cache. Problemele apar când `available` scade spre zero și **`Swap used`** crește repede. Atunci mașina începe să mute memorie pe disc, totul devine de zeci de ori mai lent, iar OOM killer-ul e aproape.

### 6.4 `uptime` și `nproc`: încărcarea, pe scurt

Am văzut în Capitolul 3 că `uptime` arată aceeași linie ca primul rând din `top`, iar `nproc` afișează numărul de nuclee. Ele sunt perfecte pentru un rând de diagnostic într-un script de CI:

```bash
echo "host=$(hostname) cpus=$(nproc) $(uptime | sed 's/.*load/load/')"
echo "disk: $(df -h / | awk 'NR==2 {print $5 " used, " $4 " free"}')"
echo "mem:  $(free -h | awk '/^Mem/ {print $7 " available of " $2}')"
```

Sunt trei rânduri de `awk` și `sed` (Sesiunea 3) care transformă trei comenzi într-un rezumat de o linie, numai bun de pus la începutul oricărui log de rulare.

#### 💡 Analogia QualiAdept: „Portbagajul înainte de vacanță”

`df -h` îți spune cât de plin e portbagajul. `du -sh` deschide fiecare geantă ca să vezi care e cea grea. `free -h` e ca rezervorul mașinii: contează câți kilometri mai poți face (`available`), nu cât de gol arată acul la un moment dat. Și nimeni nu pleacă la drum lung fără să verifice întâi toate trei.

---

#### 🧪 Exercițiu de reflexie

Un test de upload de fișiere pică doar în staging, cu `500 Internal Server Error`. Ce trei comenzi din acest capitol ai rula înainte să deschizi un bug și ce ai căuta în rezultatul fiecăreia?

## **Capitolul 7: Porturi, socket-uri și conexiuni 🔌**

**🧠 Perspectivă**

Procesul rulează, resursele sunt OK. A doua întrebare a triajului a rămas deschisă: **ascultă serviciul acolo unde îl caută testele?** În Masterclass QA Manual ai lucrat cu URL-uri precum `https://apps.qualiadept.eu/hapifyme/api/v1`. Azi coborâm un nivel: la adresa IP, la port și la procesul care stă de pază la acel port.

### 7.1 IP, port, socket

O mașină are una sau mai multe **adrese IP** (de exemplu `10.0.0.15` în rețeaua internă, `127.0.0.1` pentru „eu însumi”). Pe fiecare adresă există 65.535 de **porturi** TCP și tot atâtea UDP. Un serviciu care vrea să primească cereri cere kernelului: „dă-mi portul 8080 pe adresa X”. Combinația **protocol + IP + port + procesul care ascultă** se numește **socket**.

![Fig. 10 — Porturi și socket-uri: adresa + ușa + cine stă la ușă](/images/sessions/linux-for-testing/lx_s5/fig10_ports_sockets.png)

*Fig. 10 — Porturi și socket-uri: adresa + ușa + cine stă la ușă:*

- **IP-ul este adresa clădirii, portul este numărul ușii**, iar procesul este omul care stă la acea ușă și răspunde.
- **Porturi cunoscute:** 22 (SSH), 80 (HTTP), 443 (HTTPS), 5432 (PostgreSQL), 3306 (MySQL), 6379 (Redis), 8080/8443 (servere de aplicații, medii de test), 4444 (Selenium Grid).
- **`0.0.0.0`** înseamnă „ascult pe toate adresele”: oricine din rețea poate intra. **`127.0.0.1`** înseamnă „doar de pe această mașină”.
- **Capcana din partea de jos:** serviciul pornit pe `127.0.0.1` funcționează perfect când îl testezi local, dar testele rulate de pe alt runner primesc „Connection refused”.

![Foto 3 — Spatele unui patch panel de centru de date: fiecare cablu duce la un port](/images/sessions/linux-for-testing/photos/lx_s5_patchpanel.jpg)

*Foto 3 — Spatele unui patch panel Ethernet dintr-un centru de date. Porturile fizice ale switch-urilor sunt altceva decât porturile TCP, dar ideea e aceeași: un număr identifică exact „ușa” prin care intră traficul. Sursa: Kbh3rd, Wikimedia Commons, licență CC BY 4.0*

### 7.2 `ss -tulpn`: cine ascultă și pe ce port

`ss` (socket statistics) este unealta modernă, inclusă în pachetul `iproute2` pe orice Linux actual. Combinația de opțiuni pe care o vei tasta de sute de ori este **`-tulpn`**:

```console
qa@ubuntu:~/qa-lab$ ss -tlnp
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
qa@ubuntu:~/qa-lab$ ss -tulpn | grep -E "State|:8080"
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
tcp   LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
```

![Fig. 11 — ss -tulpn: cine ține portul 8080? (ieșire reală)](/images/sessions/linux-for-testing/lx_s5/fig12_ss_columns.png)

*Fig. 11 — ss -tulpn: cine ține portul 8080? (ieșire reală):*

- **`-t` / `-u`**: socket-uri TCP / UDP. **`-l`**: doar cele în starea `LISTEN` (care așteaptă conexiuni). **`-p`**: procesul și PID-ul. **`-n`**: numere în loc de nume (`8080`, nu `http-alt`), ceea ce e și mai rapid.
- **`Local Address:Port`** = `127.0.0.1:8080`: serviciul ascultă doar local.
- **`users:(("perl",pid=8,fd=3))`**: procesul `perl`, cu PID 8, ține portul prin descriptorul de fișier 3.
- **Fără `sudo`**, coloana `Process` apare doar pentru procesele tale. Pentru serviciile pornite de `root` sau de alt utilizator ai nevoie de `sudo ss -tulpn`.

Alte combinații utile (verificat static, `man ss`):

```console
qa@ubuntu:~$ ss -tn state established '( dport = :5432 )'   # conexiunile active spre PostgreSQL
qa@ubuntu:~$ ss -s                                          # sumar: câte conexiuni TCP, în ce stări
qa@ubuntu:~$ sudo ss -tlnp 'sport = :8080'                  # doar portul 8080
```

### 7.3 `netstat` și `lsof`: uneltele clasice

Vei găsi `netstat` în tutoriale vechi, pe servere CentOS 6/7 și în documentația multor produse. Face parte din pachetul `net-tools`, considerat învechit și neinstalat implicit pe Ubuntu modern (`sudo apt install net-tools`). Opțiunile sunt aproape identice:

```console
qa@ubuntu:~$ sudo netstat -tulpn | grep :8080
tcp        0      0 127.0.0.1:8080          0.0.0.0:*               LISTEN      4127/java
```

`lsof` (list open files) pornește de la ideea din Sesiunea 1 („totul e un fișier”, inclusiv socket-urile) și răspunde la aceeași întrebare din alt unghi:

```console
qa@ubuntu:~$ sudo lsof -i :8080
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
java    4127 app    45u  IPv6  81234      0t0  TCP *:http-alt (LISTEN)
qa@ubuntu:~$ sudo lsof -t -i :8080      # doar PID-ul, numai bun pentru scripturi
4127
```

Ambele blocuri sunt **verificate static** (formatul coloanelor din `man netstat` și `man lsof`; PID-ul și utilizatorul sunt ilustrative), pentru că `netstat` și `lsof` nu există în containerul de laborator. Tocmai de aceea merită reținut `ss`: este prezent aproape peste tot, inclusiv în containerele minimale.

| Întrebare | Modern | Clasic |
|---|---|---|
| Cine ascultă pe porturi? | `ss -tulpn` | `netstat -tulpn` |
| Cine ține portul 8080? | `ss -tlnp 'sport = :8080'` | `lsof -i :8080` |
| Doar PID-ul procesului de pe 8080 | `ss -tlnp` + extragere | `lsof -t -i :8080` sau `fuser 8080/tcp` |
| Conexiuni active spre DB | `ss -tn state established` | `netstat -tn \| grep ESTABLISHED` |

### 7.4 „Address already in use”: portul ocupat

Ce se întâmplă dacă pornești a doua instanță a aceluiași serviciu pe același port? Am încercat real, cu `fake_api.pl` deja pornit pe 8080:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080; echo "exit=$?"
bind: Address already in use
exit=98
```

Kernelul refuză operația `bind` cu eroarea `EADDRINUSE`, care are numărul **98** pe Linux. Serverul nostru Perl a ieșit chiar cu acest cod. Un server Java afișează în același caz `java.net.BindException: Address already in use`, Node.js `Error: listen EADDRINUSE: address already in use :::8080`, iar Python `OSError: [Errno 98] Address already in use`. Sunt patru limbaje și aceeași cauză: **altcineva ține deja ușa**.

Am pornit apoi o instanță pe alt port, 9090, care merge fără probleme, și am verificat că acum ascultă două socket-uri:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 9090 & sleep 1; ss -tln
fake-api listening on 127.0.0.1:9090 (pid 14)
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*          
LISTEN 0      5          127.0.0.1:9090      0.0.0.0:*          
```

### 7.5 Testarea unui port fără `curl`: `/dev/tcp`

Pe containerele minimale (imagini Docker „slim”, runner-e de CI) adesea nu există nici `curl`, nici `telnet`, nici `nc`. Bash are însă un truc încorporat: fișierul special `/dev/tcp/HOST/PORT`. Deschiderea lui deschide o conexiune TCP reală:

```console
qa@ubuntu:~/qa-lab$ exec 3<>/dev/tcp/127.0.0.1/8080 && printf "GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n" >&3 && cat <&3
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
qa@ubuntu:~/qa-lab$ echo > /dev/tcp/127.0.0.1/7070; echo "exit=$?"
lab.sh: connect: Connection refused
lab.sh: line 42: /dev/tcp/127.0.0.1/7070: Connection refused
exit=1
```

- **Pe portul 8080**, `exec 3<>/dev/tcp/...` a deschis conexiunea pe descriptorul 3. Am scris în ea o cerere HTTP de mână, iar `cat <&3` a afișat răspunsul complet: status, header-e, body.
- **Pe portul 7070**, unde nu ascultă nimeni, conexiunea a fost refuzată imediat (`Connection refused`, exit 1).

`/dev/tcp` nu este un fișier adevărat: îl interpretează doar Bash (nu `sh`, nu `dash`). Varianta cea mai scurtă pentru un test de port este:

```bash
if (echo > /dev/tcp/127.0.0.1/8080) 2>/dev/null; then echo "8080 deschis"; else echo "8080 închis"; fi
```

### 7.6 Refused, timeout sau 200

![Fig. 12 — Refused, timeout sau 200: trei simptome, trei cauze](/images/sessions/linux-for-testing/lx_s5/fig11_refused_timeout.png)

*Fig. 12 — Refused, timeout sau 200: trei simptome, trei cauze:*

- **Connection refused** vine **instantaneu**. Mașina există și răspunde, dar pe acel port nu ascultă nimeni (serviciu oprit, port greșit sau serviciu legat doar de `127.0.0.1`). Verifici cu `ss -tlnp` și `pgrep`.
- **Timeout** înseamnă că nu vine niciun răspuns. De obicei un firewall aruncă pachetele, host-ul e căzut sau ruta e greșită. Verifici cu `ping` și cu `curl --max-time`.
- **Un cod HTTP** (200, 401, 500) înseamnă că rețeaua și TCP funcționează, iar serverul HTTP a răspuns. Abia de aici testezi aplicația propriu-zisă.

Această distincție îți spune **cui** trimiți tichetul: „refused” → echipa care face deploy-ul serviciului; „timeout” → rețea / infrastructură; „500” → developerii aplicației.

### 7.7 `ping`, DNS și `/etc/hosts`

`ping` trimite pachete ICMP „echo request” și măsoară cât durează răspunsul. Răspunde la întrebarea „mașina există și e accesibilă în rețea?”:

```console
qa@ubuntu:~$ ping -c 3 api.internal.local
PING api.internal.local (10.0.0.15) 56(84) bytes of data.
64 bytes from api.internal.local (10.0.0.15): icmp_seq=1 ttl=64 time=0.412 ms
64 bytes from api.internal.local (10.0.0.15): icmp_seq=2 ttl=64 time=0.389 ms
64 bytes from api.internal.local (10.0.0.15): icmp_seq=3 ttl=64 time=0.401 ms

--- api.internal.local ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2031ms
rtt min/avg/max/mdev = 0.389/0.400/0.412/0.009 ms
```

Blocul este **verificat static**: formatul provine din `man ping` (iputils), iar timpii sunt ilustrativi. Containerul de laborator nu are voie să trimită pachete ICMP. Fără `-c 3`, `ping` rulează la nesfârșit pe Linux și îl oprești cu `Ctrl+C`.

Două capcane importante:

- **Multe servere și firewall-uri blochează ICMP.** Un `ping` fără răspuns **nu** dovedește că serviciul e căzut. Un `curl` reușit pe portul 443 este o dovadă mai bună.
- **Prima linie îți arată în ce IP s-a rezolvat numele.** Dacă `api.internal.local` se rezolvă în alt IP decât te așteptai, problema e de DNS sau de `/etc/hosts` (în seed-ul LMS, `10.0.0.15 api.internal.local`). Verifici rezolvarea fără să trimiți pachete cu `getent hosts api.internal.local` (verificat static).

![Foto 4 — Mike Muuss (1958–2000), autorul programului ping](/images/sessions/linux-for-testing/photos/lx_s5_muuss.jpg)

*Foto 4 — Mike Muuss (1958–2000), cercetător la US Army Ballistic Research Laboratory, a scris programul `ping` într-o singură noapte, în decembrie 1983, ca să depaneze o problemă de rețea. Numele vine de la sunetul sonarului. Sursa: Lee Butler, Wikimedia Commons, licență CC0*

#### 🕵️ Ochiul de Tester: „merge pe localhost, nu merge în CI”

Developerul pornește serviciul pe laptop, rulează testele și totul e verde. În CI, același serviciu rulează într-un container, iar testele, în alt container, primesc „Connection refused”. Cauza frecventă: serviciul ascultă pe `127.0.0.1` (implicit la serverele de dezvoltare din multe framework-uri, de exemplu Flask sau Vite), iar „localhost” din containerul de teste nu este același cu „localhost” din containerul serviciului. Dovada vine dintr-o singură linie: `ss -tlnp` în containerul serviciului arată `127.0.0.1:8080` în loc de `0.0.0.0:8080`. Configurarea corectă este `--host 0.0.0.0` (sau echivalentul), plus un test de pornire care verifică exact acest lucru.

#### ⌨️ Terminal QualiAdept: harta porturilor tale

Pe mașina ta, pornește două instanțe ale serverului de laborator și fă-le harta:

```console
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080 > logs/a.out 2>&1 &
qa@ubuntu:~/qa-lab$ ./fake_api.pl 9090 > logs/b.out 2>&1 &
qa@ubuntu:~/qa-lab$ ss -tlnp | grep perl
qa@ubuntu:~/qa-lab$ ./fake_api.pl 8080; echo "exit=$?"     # a treia instanță: ce cod primești?
qa@ubuntu:~/qa-lab$ (echo > /dev/tcp/127.0.0.1/7070) 2>/dev/null || echo "7070 închis"
qa@ubuntu:~/qa-lab$ kill %1 %2
```

- A treia instanță trebuie să moară cu `bind: Address already in use` și `exit=98`.
- După `kill %1 %2`, `ss -tlnp | grep perl` nu mai afișează nimic.

---

## **Capitolul 8: curl și jq: testarea API-ului din terminal 🌐**

**🧠 Perspectivă**

În Masterclass QA Manual ai testat API-uri cu Postman, iar în Python for Testing cu `requests`. Pe un server de test, într-un container de CI sau într-o sesiune SSH la 2 noaptea nu ai nici Postman, nici un IDE. Ai însă aproape întotdeauna `curl`. Este cea mai răspândită unealtă HTTP din lume: rulează pe Linux, macOS și Windows 10+, în routere, mașini, console de jocuri și chiar în elicopterul Ingenuity de pe Marte.

### 8.1 Primul GET

Lucrăm cu API-ul de antrenament **hapifyMe** (`https://apps.qualiadept.eu/hapifyme/api/v1`), pe care l-ai folosit deja în cursurile de API. Ca să nu repetăm adresa lungă, o punem într-o variabilă (Sesiunea 6 detaliază variabilele):

```console
qa@ubuntu:~$ API=https://apps.qualiadept.eu/hapifyme/api/v1
qa@ubuntu:~$ curl $API/health
{"success":true,"status":200,"data":{"status":"healthy","service":"hapifyMe REST API v1","database":"connected","latency_ms":0.06,"php_version":"8.1.34","timestamp":"2026-12-05T14:32:36+02:00"}}
```

Răspunsul este cel **real**, obținut pe 5 decembrie 2026 la 14:32. Fără nicio opțiune, `curl` face un `GET` și afișează doar **body-ul** răspunsului. Nu vezi codul de stare și nici header-ele. Pentru un tester, asta e prea puțin, așa că primul lucru pe care îl înveți sunt opțiunile.

![Foto 5 — Daniel Stenberg, autorul și întreținătorul principal al curl din 1998](/images/sessions/linux-for-testing/photos/lx_s5_stenberg.jpg)

*Foto 5 — Daniel Stenberg, programatorul suedez care a creat curl în 1998 și îl întreține de peste 25 de ani. Biblioteca libcurl rulează astăzi pe peste 20 de miliarde de dispozitive. Sursa: Daniel Stenberg, Wikimedia Commons, licență CC BY-SA 3.0*

### 8.2 Opțiunile unui tester

![Fig. 13 — Anatomia unei comenzi curl de tester (hapifyMe, răspuns real)](/images/sessions/linux-for-testing/lx_s5/fig13_curl_anatomy.png)

*Fig. 13 — Anatomia unei comenzi curl de tester (hapifyMe, răspuns real):*

- **`-s`** (silent) ascunde bara de progres, care altfel apare în stderr când rezultatul merge într-un fișier sau într-un pipe.
- **`-o fișier`** salvează body-ul într-un fișier. Cu `-o /dev/null` îl arunci, când te interesează doar codul.
- **`-w '%{http_code}\n'`** (write-out) afișează, după transfer, variabile despre răspuns: codul HTTP, timpul, mărimea.
- **`-X POST`** alege metoda. **`-H`** adaugă un header. **`-d`** trimite un body (și implică `POST`).

| Opțiune | Ce face | Exemplu |
|---|---|---|
| `-i` | include header-ele răspunsului în ieșire | `curl -i $API/health` |
| `-I` | trimite `HEAD`: doar header-ele | `curl -I https://example.com` |
| `-v` | tot dialogul: DNS, TLS, cererea, răspunsul | depanare |
| `-s` / `-S` | silențios / dar afișează erorile | `curl -sS ...` în scripturi |
| `-o FIȘIER` | body-ul în fișier | `-o body.json` |
| `-w FORMAT` | informații după transfer | `-w '%{http_code} %{time_total}\n'` |
| `-X METODĂ` | metoda HTTP | `-X DELETE` |
| `-H 'Nume: valoare'` | header | `-H "Authorization: Bearer $TOKEN"` |
| `-d DATE` / `-d @fișier` | body (implicit `POST`) | `-d @login.json` |
| `-L` | urmează redirecturile 3xx | pagini care redirecționează |
| `--max-time N` | renunță după N secunde | orice test automat |
| `-f` / `--fail` | exit 22 la HTTP ≥ 400 | scripturi de CI |
| `--retry N` | reîncearcă la erori temporare | health check la pornire |
| `-k` | **ignoră certificatul TLS** | **doar** în laborator (vezi Capitolul 11) |

### 8.3 Header-ele răspunsului: `-i`

Cu `-i`, `curl` afișează linia de status și header-ele, apoi body-ul. Iată exact ce trimite serverul nostru de laborator (aceleași octeți pe care i-am citit real cu `/dev/tcp` în Capitolul 7):

```console
qa@ubuntu:~/qa-lab$ curl -i http://127.0.0.1:8080/health
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
```

Ce verifici în header-e, ca tester:

- **linia de status:** versiunea HTTP și codul (`200 OK`);
- **`Content-Type`:** un API JSON trebuie să întoarcă `application/json`. hapifyMe întoarce `application/json; charset=utf-8`. Un `text/html` la o eroare înseamnă de obicei că a răspuns serverul web sau un proxy, nu aplicația;
- **header-e de cache și securitate:** hapifyMe trimite `Cache-Control: no-store, no-cache, must-revalidate`, corect pentru un API cu date personale;
- **`Content-Length`:** se potrivește cu body-ul? Un răspuns trunchiat e un defect real.

### 8.4 Doar codul de stare: `-s -o /dev/null -w`

Cea mai folosită combinație din scripturile de testare este cea care afișează **doar codul HTTP**:

```console
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/health
200
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/auth/me
401
qa@ubuntu:~$ curl -s -o /dev/null -w '%{http_code}\n' $API/nu-exista
404
```

Toate trei sunt coduri reale, primite live. Valoarea se poate pune direct într-o variabilă și compara (Sesiunea 6):

```bash
CODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$API/health")
if [ "$CODE" = "200" ]; then echo "PASS health"; else echo "FAIL health: $CODE"; fi
```

Alte variabile utile pentru `-w` (verificat static, `man curl`): `%{time_total}` (durata totală, în secunde), `%{time_connect}` (cât a durat conexiunea TCP), `%{time_starttransfer}` (până la primul octet al răspunsului, adică TTFB), `%{size_download}` (mărimea body-ului) și `%{remote_ip}`. În măsurătorile noastre live, `/health` a răspuns în aproximativ 0,9 secunde la prima cerere (conexiune TLS nouă), iar cererile următoare în 0,1–0,2 secunde.

### 8.5 POST cu JSON: `-X`, `-H`, `-d`

Login-ul hapifyMe cere un `POST` pe `/auth/login`, cu un body JSON. Iată o încercare cu credențiale greșite, cu răspunsul real:

```console
qa@ubuntu:~$ curl -s -X POST "$API/auth/login" \
>   -H 'Content-Type: application/json' \
>   -d '{"email":"nu.exista@qualiadept.eu","password":"gresit123"}' \
>   -w '\nHTTP %{http_code}\n'
{"success":false,"status":401,"message":"Invalid credentials"}
HTTP 401
```

- **`\` la final de rând** continuă comanda pe rândul următor (`>` este promptul de continuare al shell-ului).
- **Ghilimelele simple** în jurul JSON-ului sunt obligatorii: în ghilimele duble, shell-ul ar încerca să interpreteze `$`, `!` și ghilimelele interioare.
- **Fără `-H 'Content-Type: application/json'`**, `curl -d` trimite `application/x-www-form-urlencoded`, iar multe API-uri răspund cu 400 sau 415.
- **Observă mesajul generic** „Invalid credentials”: serverul nu spune dacă e greșit e-mailul sau parola. Este o practică de securitate corectă, pe care o verifici explicit.

Pentru body-uri mai mari, ține JSON-ul într-un fișier și trimite-l cu `-d @fișier`:

```console
qa@ubuntu:~/qa-lab$ cat data/register.json
{"first_name":"QA","last_name":"Linux","email":"qa.lx.s5.1796473974540@qualiadept.eu","password":"Linux2026!"}
qa@ubuntu:~/qa-lab$ curl -s -X POST "$API/auth/register" -H 'Content-Type: application/json' -d @data/register.json
{"success":true,"status":201,"data":{"token":"eyJ…(trunchiat)","token_type":"Bearer","expires_in":2592000,"user":{"id":341,"username":"qa_linux","first_name":"QA","last_name":"Linux","email":"qa.lx.s5.1796473974540@qualiadept.eu","profile_pic":"assets/images/profile_pics/defaults/head_sun_flower.png","num_posts":0,"num_likes":0}}}
```

Răspunsul este real (`201 Created`). Am creat un cont de test cu un e-mail unic, generat din timpul curent, apoi l-am închis la finalul demonstrației, prin `POST /users/close-account`, care a răspuns cu `200` și `"Account closed successfully"`. Token-ul este trunchiat intenționat: un token valid este o parolă temporară și nu se publică niciodată (vezi Capitolul 11).

### 8.6 Autentificare cu Bearer token

Endpoint-urile protejate cer header-ul `Authorization: Bearer <token>`. Am verificat live cele trei situații posibile:

| Cerere | Cod | Mesaj real |
|---|---|---|
| `GET /auth/me` fără header | `401` | `Unauthorized: Missing Bearer token in Authorization header` |
| `GET /auth/me` cu un token inventat | `401` | `Unauthorized: Invalid or expired token` |
| `GET /auth/me` cu token-ul primit la login | `200` | `data.user` cu `id`, `username`, `email`, `friends_count`… |

```bash
TOKEN=$(curl -s -X POST "$API/auth/login" -H 'Content-Type: application/json' \
          -d @data/login.json | jq -r '.data.token')
curl -s "$API/auth/me" -H "Authorization: Bearer $TOKEN"
```

Aici ghilimelele sunt **duble**, intenționat: vrem ca shell-ul să înlocuiască `$TOKEN` cu valoarea lui. Cu ghilimele simple, serverul ar primi textul literal `$TOKEN` și ar răspunde `401 Invalid or expired token`. Este o greșeală pe care o fac aproape toți începătorii.

### 8.7 `jq`: din JSON în câmpul de care ai nevoie

Un răspuns JSON pe un singur rând e greu de citit, iar `grep` pe JSON e fragil. `jq` este un procesor JSON pentru linia de comandă (`sudo apt install jq`). Primește JSON la intrare și aplică un **filtru**.

![Fig. 14 — jq: din JSON brut în exact câmpul de care ai nevoie](/images/sessions/linux-for-testing/lx_s5/fig14_jq.png)

*Fig. 14 — jq: din JSON brut în exact câmpul de care ai nevoie:*

- **`.`** este filtrul identitate: afișează tot JSON-ul, formatat și indentat.
- **`.data.status`** coboară în obiect, câmp cu câmp.
- **`-r`** (raw) scoate ghilimelele din jurul textului, ca să-l poți folosi într-o variabilă.
- **`-e`** setează codul de ieșire după rezultat: 1 dacă ultimul rezultat e `false` sau `null`. Este perfect pentru aserțiuni în scripturi.

Pe răspunsul real de la `/health`:

```console
qa@ubuntu:~$ curl -s $API/health | jq .
{
  "success": true,
  "status": 200,
  "data": {
    "status": "healthy",
    "service": "hapifyMe REST API v1",
    "database": "connected",
    "latency_ms": 0.06,
    "php_version": "8.1.34",
    "timestamp": "2026-12-05T14:32:36+02:00"
  }
}
qa@ubuntu:~$ curl -s $API/health | jq -r '.data.status'
healthy
qa@ubuntu:~$ curl -s $API/health | jq '.data | keys'
[
  "database",
  "latency_ms",
  "php_version",
  "service",
  "status",
  "timestamp"
]
qa@ubuntu:~$ curl -s $API/auth/me | jq -r '.message'
Unauthorized: Missing Bearer token in Authorization header
qa@ubuntu:~$ curl -s $API/auth/me | jq -e '.success'; echo "exit=$?"
false
exit=1
```

Ieșirile `jq` sunt **calculate pe răspunsurile reale** salvate în timpul sesiunii, după regulile din manualul jq 1.7 (verificat static; `jq` nu există în containerul de laborator). Observă că `keys` întoarce cheile **sortate alfabetic**, nu în ordinea din răspuns.

Filtre `jq` pe care le vei folosi des:

| Filtru | Ce face | Exemplu de rezultat |
|---|---|---|
| `.data.user.email` | un câmp, în adâncime | `"qa.lx.s5…@qualiadept.eu"` |
| `.data.items[0]` | primul element dintr-o listă | un obiect |
| `.data.items \| length` | câte elemente are lista | `20` |
| `.data.items[] \| .id` | câmpul `id` din fiecare element | `101`, `100`, … |
| `select(.status == "PENDING")` | filtrează elementele | doar comenzile în așteptare |
| `{status, msg: .message}` | construiește un obiect nou | `{"status":401,"msg":"…"}` |
| `.data.user \| "\(.id) \(.username)"` | text cu interpolare | `341 qa_linux` |

#### 🕵️ Ochiul de Tester: `grep` pe JSON te minte

Ai putea verifica sănătatea cu `curl -s $API/health | grep healthy`. Pare că merge, dar trece și pentru `{"status":"unhealthy"}`, pentru că „unhealthy” conține „healthy”. Ar trece chiar și pentru o pagină HTML de eroare care conține cuvântul „healthy” undeva. `jq -e '.data.status == "healthy"'` verifică **câmpul corect** și **valoarea exactă** și întoarce un cod de ieșire pe care îl poate folosi direct pipeline-ul. Regula: `grep` pentru log-uri (text), `jq` pentru JSON (structură).

#### ⌨️ Terminal QualiAdept: un mini smoke test cu curl

Scriptul de mai jos (în arhivă, `scripts/api_smoke.sh`) verifică trei endpoint-uri hapifyMe și afișează PASS sau FAIL. Rulează-l pe mașina ta, care are acces la internet:

```bash
#!/usr/bin/env bash
set -euo pipefail
API="${API:-https://apps.qualiadept.eu/hapifyme/api/v1}"
check() {   # check METODĂ CALE COD_AȘTEPTAT
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 -X "$1" "$API$2")
  if [ "$code" = "$3" ]; then echo "PASS $1 $2 -> $code"; else echo "FAIL $1 $2 -> $code (expected $3)"; return 1; fi
}
check GET /health 200
check GET /auth/me 401
check GET /nu-exista 404
```

- Cu răspunsurile reale din 5 decembrie, ieșirea este trei rânduri `PASS`.
- Funcția `check` și `set -euo pipefail` sunt subiectul Sesiunii 6. Aici observă doar ideea: **codul HTTP devine o aserțiune**.

---

## **Capitolul 9: Studiu de caz: backend-ul refuză conexiunile 🕵️**

**🧠 Perspectivă**

Am învățat comenzile una câte una. Acum le legăm într-o investigație completă, exact în ordinea triajului din Capitolul 1. Scenariul este unul dintre cele mai frecvente din mediile de test și este provocarea centrală a acestei sesiuni.

### 9.1 Scenariul

Luni, ora 09:10. Pipeline-ul de noapte a făcut deploy pe mediul de QA cu versiunea nouă a backend-ului `orders-api`. Suita de smoke pică în totalitate:

```text
FAILED tests/smoke/test_orders.py::test_health - requests.exceptions.ConnectionError:
HTTPConnectionPool(host='127.0.0.1', port=8080): Max retries exceeded with url: /health
(Caused by NewConnectionError('Failed to establish a new connection: [Errno 111] Connection refused'))
```

`Errno 111` este `ECONNREFUSED`: pe acel port nu ascultă nimeni. Colegul de DevOps e în concediu. Ai acces SSH la mașină și 15 minute până la stand-up.

### 9.2 Investigația, rulată real

În laborator, `fake_api.pl` joacă rolul backend-ului. O instanță **veche** a rămas pornită pe 8080, iar deploy-ul încearcă să pornească instanța nouă:

```console
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080; echo "exit=$?"
bind: Address already in use
exit=98
qa@ubuntu:~/qa-lab$ ss -tlnp | grep ":8080"
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=8,fd=3))
qa@ubuntu:~/qa-lab$ PID=$(pgrep -f "fake_api.pl 8080"); echo "PID=$PID"
PID=8
qa@ubuntu:~/qa-lab$ ps -o pid,ppid,etime,cmd -p "$PID"
    PID    PPID     ELAPSED CMD
      8       2       00:01 perl fake_api.pl 8080
qa@ubuntu:~/qa-lab$ kill -15 "$PID"; sleep 1; ps -p "$PID" > /dev/null || echo "process $PID stopped"
process 8 stopped
qa@ubuntu:~/qa-lab$ ss -tln | grep ":8080" || echo "port 8080 is free"
port 8080 is free
qa@ubuntu:~/qa-lab$ perl fake_api.pl 8080 > logs/api.out 2>&1 & sleep 1; cat logs/api.out
fake-api listening on 127.0.0.1:8080 (pid 19)
qa@ubuntu:~/qa-lab$ exec 3<>/dev/tcp/127.0.0.1/8080; printf "GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n" >&3; cat <&3
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 34
Connection: close

{"status":"UP","version":"1.4.2"}
```

![Fig. 15 — Studiu de caz: backend-ul refuză conexiunile – pașii reali](/images/sessions/linux-for-testing/lx_s5/fig15_case_study.png)

*Fig. 15 — Studiu de caz: backend-ul refuză conexiunile – pașii reali:*

- **Pasul 1:** instanța nouă nu pornește (`bind: Address already in use`, exit 98). În log-ul de deploy, aceasta e linia pe care o cauți.
- **Pașii 2–4:** `ss` arată **cine** ține portul (PID 8), `pgrep -f` confirmă că este tot `fake_api.pl 8080`, iar `ps -o etime` arată de cât timp rulează.
- **Pasul 5:** oprire **curată**, cu `SIGTERM`. Nu a fost nevoie de `kill -9`.
- **Pașii 6–7:** portul e liber, instanța nouă pornește, iar `/health` răspunde `200 OK`.

> 💡 Știai că? Pe un server real, „instanța veche” e adesea un proces pornit manual de cineva, pentru o depanare rapidă (`java -jar app.jar &` într-o sesiune SSH), care a rămas în viață după ce sesiunea s-a închis (adoptat de PID 1, Capitolul 2). `ps -o pid,ppid,user,etime,cmd -p PID` îți arată cine l-a pornit și când. `PPID 1` plus un utilizator uman în loc de `app` sau `root` este semnătura clasică.

### 9.3 Varianta „serviciu de sistem”

În producție și în mediile de QA serioase, backend-ul nu e pornit cu `&`, ci ca **serviciu systemd** sau ca **container Docker**. Pașii de diagnostic sunt aceiași, dar comenzile de control diferă (verificat static, `man systemctl`, `docker ps --help`):

```console
qa@ubuntu:~$ systemctl status orders-api            # rulează? de când? ultimele linii de log
qa@ubuntu:~$ journalctl -u orders-api -n 50 --no-pager   # log-ul serviciului
qa@ubuntu:~$ sudo systemctl restart orders-api      # trimite SIGTERM, apoi pornește din nou
qa@ubuntu:~$ docker ps --format '{{.Names}}\t{{.Ports}}' | grep 8080   # ce container publică 8080?
qa@ubuntu:~$ docker logs --tail 50 orders-api
```

Regula de bun-simț: **un serviciu gestionat de systemd sau Docker se oprește prin systemd sau Docker**, nu cu `kill`. Altfel, managerul îl repornește imediat (de exemplu cu `Restart=always`) și ai impresia că `kill` „nu merge”.

### 9.4 Raportul pe care îl scrii

Ce ai aflat în 5 minute devine un raport de incident scurt, cu dovezi:

```text
Titlu: [QA env] orders-api nu pornește după deploy: portul 8080 ocupat de o instanță veche

Mediu: qa-01, deploy #482 (luni 09:02)
Simptom: smoke 0/12, "Connection refused" pe 127.0.0.1:8080
Dovezi:
  - deploy.log: "bind: Address already in use" (exit 98)
  - ss -tlnp: 127.0.0.1:8080 LISTEN users:(("java",pid=4127,fd=45))
  - ps -o pid,ppid,user,etime,cmd -p 4127: PPID 1, user dan.dev, ELAPSED 3-01:12:40, java -jar orders-api-1.3.9.jar
Acțiune: kill -15 4127 (oprire curată în 2 s), restart serviciu -> /health 200 în 118 ms, smoke 12/12
Cauză probabilă: instanță pornită manual vineri pentru depanare, rămasă activă
Propunere: deploy-ul să verifice portul înainte de start și să eșueze explicit; interzicerea pornirilor manuale pe qa-01
```

Observă ce **nu** conține raportul: „aplicația nu merge”, „poate e rețeaua”, „am dat kill -9 la tot ce era java”. Conține fapte, comenzi, ieșiri și o propunere de prevenție. Exemplul (PID 4127, utilizatorul `dan.dev`) este ilustrativ.

#### 🕵️ Ochiul de Tester: prevenția face parte din test

Un tester bun nu se oprește la „am rezolvat”. Se întreabă: **ce test ar fi prins asta automat?** Aici, un pas de *pre-flight* în pipeline (Sesiunea 6) care verifică înainte de start că portul e liber și, după start, că `/health` răspunde 200 cu versiunea **nouă** (`"version":"1.4.2"`, nu `1.3.9`). Al doilea control prinde și cazul cel mai perfid: instanța veche răspunde 200, testele trec, dar testează **versiunea greșită**.

---

## **Capitolul 10: Matricea de Decizie QualiAdept 🧭**

**🧠 Perspectivă**

Fiecare sesiune a cursului se încheie cu o matrice: simptomul pe care îl vezi, prima comandă pe care o rulezi, ce cauți în ieșire și cui îi trimiți problema. Este „fișa de gardă” pe care o poți printa și lipi lângă monitor.

### 10.1 De la simptom la comandă

| Simptom în test | Prima comandă | Ce cauți | Concluzie / cui raportezi |
|---|---|---|---|
| `Connection refused` | `ss -tulpn \| grep :PORT` | există `LISTEN` pe port? | nimic → serviciul e oprit: `pgrep`, log-uri, deploy |
| `Address already in use` la pornire | `ss -tlnp 'sport = :PORT'` | PID-ul care ține portul | instanță veche → `kill -15`, apoi analiza cauzei |
| merge local, nu din alt container | `ss -tlnp` | `127.0.0.1:PORT` vs `0.0.0.0:PORT` | configurare greșită a host-ului → dev/DevOps |
| timeout | `ping -c 3 HOST`, `curl --max-time 5 -v` | DNS, ruta, firewall | rețea / infrastructură |
| `curl` primește 5xx | `curl -s -i URL`, log-ul aplicației | stack trace, `ERROR` | bug în aplicație → developeri |
| `401` / `403` neașteptat | `curl -s URL -H "Authorization: Bearer $TOKEN" \| jq -r .message` | token lipsă / expirat / greșit | datele de test sau defect de autorizare |
| totul e lent | `uptime`, `nproc`, `top -b -n 1` | load ≫ nuclee, `wa`, `st` | mașină supraîncărcată → nu raporta performanța |
| `No space left on device` | `df -h`, apoi `du -h --max-depth=1 \| sort -h` | partiția la 100 %, directorul vinovat | log-uri, artefacte → curățenie + rotație |
| exit 137 / „Killed” în CI | `dmesg \| grep -i "out of memory"` (sudo), `free -h` | OOM killer | memorie insuficientă pe runner |
| exit 124 | durata pasului | `timeout` a oprit comanda | test blocat sau limită prea mică |
| testul trece, dar pe altă versiune | `curl -s URL/health \| jq -r .version` | versiunea care răspunde | deploy eșuat, instanță veche activă |
| procesul nu se oprește la `kill` | `ps -o pid,stat,cmd -p PID` | `D` (I/O) sau repornire automată | stocare blocată / serviciu systemd |

### 10.2 Cele cinci reguli de aur

1. **Triajul înainte de tichet.** Proces → port → resurse → rețea/API. Durează două minute.
2. **`SIGTERM` înainte de `SIGKILL`.** Întotdeauna. Aștepți câteva secunde, apoi confirmi.
3. **Nu omorî ce nu e al tău.** `pgrep -af` înainte de orice `pkill`. Pe un server comun, verifici utilizatorul și PPID-ul.
4. **`jq` pentru JSON, `grep` pentru text.** Aserțiunile pe JSON se fac pe câmpuri, nu pe subșiruri.
5. **Orice comandă de rețea are un timeout.** `curl --max-time`, `timeout`. Un test care poate aștepta la infinit va aștepta, cândva, la infinit.

---

## **Capitolul 11: 🛡️ The Tester's Eye & AI Guardrails**

**🧠 Perspectivă**

Asistenții AI (ChatGPT, Copilot, Claude, Gemini) sunt excelenți la a-ți reaminti o opțiune `ss` sau un filtru `jq`. Sunt însă și foarte siguri pe ei când îți propun comenzi care, rulate pe un server comun, fac mai mult rău decât problema inițială. Diagnosticul de sistem este exact zona în care o comandă greșită costă cel mai mult: lucrezi pe mașini vii, cu procese ale altor oameni.

### 11.1 Comenzi „rapide” sugerate frecvent de AI

| Ce propune AI-ul | De ce e periculos | Ce faci în schimb |
|---|---|---|
| `sudo kill -9 $(sudo lsof -t -i :8080)` | omoară orice ține portul, fără să știi ce e; fără curățenie | `ss -tlnp`, `ps -o pid,user,etime,cmd`, apoi `kill -15` |
| `sudo fuser -k 8080/tcp` | la fel, trimite `SIGKILL` implicit | identifici întâi procesul |
| `pkill -f java` / `killall node` | oprește **toate** procesele Java/Node: Jenkins, Elasticsearch, IDE-ul colegului | `pgrep -af "orders-api.*8080"`, apoi țintit |
| `kill -9 -1` | trimite `SIGKILL` tuturor proceselor tale; ca root, practic tuturor | niciodată |
| `curl -k https://...` „ca să meargă” | dezactivează verificarea TLS: ascunde certificate expirate sau un atac MITM | raportezi certificatul; `-k` doar în laborator, documentat |
| `curl -s https://site/install.sh \| sudo bash` | rulează cod nevăzut, ca root | descarci, citești, apoi rulezi |
| `sudo rm -rf /var/log/*` „ca să eliberezi spațiu” | pierzi dovezile; procesele țin fișierele deschise, deci spațiul nu se eliberează | `du` + `truncate -s 0` pe fișierul vinovat, rotație |
| `echo 3 \| sudo tee /proc/sys/vm/drop_caches` „ca să eliberezi RAM” | golește cache-ul util; `available` arăta oricum memoria reală | citești `available`, nu `free` |
| `chmod 777` pe un socket sau pe un director de log | deschide accesul tuturor (Sesiunea 4) | permisiunile minime necesare |

### 11.2 Ce **nu** lipești niciodată într-un chat AI

- **Ieșirea lui `curl -v`**: conține header-ul `Authorization: Bearer ...`, deci token-ul tău valid.
- **Token-uri, chei API, parole** din fișiere `.env` sau din `config.json`.
- **`ps aux` complet** de pe un server de producție: liniile de comandă conțin adesea parole (`--db-password=...`), URL-uri interne, nume de clienți.
- **Log-uri cu date personale** (e-mailuri, telefoane, IP-uri ale clienților), fără anonimizare (Sesiunea 2).

Anonimizează înainte: `sed -E 's/(Bearer )[A-Za-z0-9._-]+/\1<REDACTED>/'` (Sesiunea 3) și înlocuiește host-urile interne cu `host-intern`.

### 11.3 Checklist înainte să rulezi o comandă sugerată de AI

1. **Înțeleg fiecare opțiune?** Dacă nu, `man comanda` sau `comanda --help`. Nu rulezi ce nu poți explica unui coleg.
2. **Pe ce mașină sunt?** Uită-te la `hostname` și la prompt. `qa-01` nu e `prod-db-01`.
3. **Ce afectează?** Doar procesul meu sau și pe ale altora? Un PID, sau toate procesele care se potrivesc unui model?
4. **E reversibil?** `kill -15` + restart e reversibil. `kill -9` pe o bază de date în mijlocul unei scrieri sau `rm` pe log-uri nu sunt.
5. **Rulez întâi varianta „doar uită-te”.** `pgrep -af` înainte de `pkill`, `ls` înainte de `rm`, `curl -I` înainte de `curl -X DELETE`.
6. **Am lăsat o urmă?** Notează comanda și rezultatul în tichet. Diagnosticul fără urmă nu poate fi verificat.

#### 🕵️ Ochiul de Tester: AI-ul nu vede mașina ta

Un model AI nu știe ce rulează pe serverul tău, cine mai lucrează pe el și ce înseamnă PID-ul 4127. Îți dă răspunsul **statistic probabil** pentru întrebarea pusă, nu răspunsul **corect** pentru situația ta. Folosește-l ca pe un coleg care știe multe comenzi pe de rost, dar n-a văzut niciodată serverul: îi ceri sintaxa, iar decizia o iei tu, pe baza propriilor dovezi (`ss`, `ps`, log-uri).

---

## **Capitolul 12: 💻 Provocări Interactive în Terminal**

**🧠 Perspectivă**

Ai văzut toate comenzile rulate pe un Bash real. Acum e rândul tău. Provocările de mai jos sunt aceleași ca pe pagina sesiunii din LMS-ul QualiAdept (`lms.qualiadept.eu`), unde le rezolvi direct în browser, în terminalul virtual `<LinuxTerminal>`, iar LMS-ul verifică automat rezultatul.

### Provocarea 1: Găsește procesul backend-ului

**Scenariu:** Testele E2E dau timeout. Primul pas de triaj: rulează serviciul? Cu ce PID? PID-ul îl vei folosi la pașii următori (log-uri, kill).

**Dificultate:** ușor · **Concepte:** ps aux · grep -v grep · pgrep -f · >  
**Material:** Sesiunea 5 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s5-c1"
  :title="linux_s5_c1_title"
  :description="linux_s5_c1_description"
  :initial-code="linux_s5_c1_initialCode"
  :test-cases="linux_s5_c1_tests"
  :solution="linux_s5_c1_solution"
  :hint="linux_s5_c1_hint"
/>

---

### Provocarea 2: Cine ascultă pe portul 8080?

**Scenariu:** Testele raportează „Connection refused” pe 8080. Verifici dacă portul e deschis și ce proces îl ține – înainte să deschizi un bug.

**Dificultate:** ușor · **Concepte:** ss -tlnp · lsof -i · porturi / ports  
**Material:** Sesiunea 5 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s5-c2"
  :title="linux_s5_c2_title"
  :description="linux_s5_c2_description"
  :initial-code="linux_s5_c2_initialCode"
  :test-cases="linux_s5_c2_tests"
  :solution="linux_s5_c2_solution"
  :hint="linux_s5_c2_hint"
/>

---

### Provocarea 3: Health check cu cod HTTP și probă salvată

**Scenariu:** Pasul de „wait-for-it” din pipeline: testele pornesc doar când serviciul răspunde 200 și raportează UP.

**Dificultate:** mediu · **Concepte:** curl -s -o -w · %{http_code} · grep -q · &&  
**Material:** Sesiunea 5 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s5-c3"
  :title="linux_s5_c3_title"
  :description="linux_s5_c3_description"
  :initial-code="linux_s5_c3_initialCode"
  :test-cases="linux_s5_c3_tests"
  :solution="linux_s5_c3_solution"
  :hint="linux_s5_c3_hint"
/>

---

### Provocarea 4: Repornește serviciul blocat

**Scenariu:** Mediul de staging e „înțepenit” după un test de încărcare. Repornirea controlată e o procedură standard înainte de re-rularea suitei.

**Dificultate:** avansat · **Concepte:** kill · curl exit 7 · nohup … & · pgrep -f  
**Material:** Sesiunea 5 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s5-c4"
  :title="linux_s5_c4_title"
  :description="linux_s5_c4_description"
  :initial-code="linux_s5_c4_initialCode"
  :test-cases="linux_s5_c4_tests"
  :solution="linux_s5_c4_solution"
  :hint="linux_s5_c4_hint"
/>

---

### Provocarea 5: 404 sau server oprit? Citește codul de ieșire

**Scenariu:** Scriptul de CI trebuie să distingă „endpoint greșit” (bug de test sau de rutare) de „serviciu căzut” (problemă de mediu) – sunt tichete diferite.

**Dificultate:** avansat · **Concepte:** curl -f · exit code 22 vs 7 · $? · triaj / triage  
**Material:** Sesiunea 5 – capitolul „💻 Provocări Interactive în Terminal”

<LinuxTerminal
  challenge-id="linux-s5-c5"
  :title="linux_s5_c5_title"
  :description="linux_s5_c5_description"
  :initial-code="linux_s5_c5_initialCode"
  :test-cases="linux_s5_c5_tests"
  :solution="linux_s5_c5_solution"
  :hint="linux_s5_c5_hint"
/>

## **Capitolul 13: Recapitulare: cheat-sheet & Misiune practică 🎯**

**🧠 Perspectivă**

Ai parcurs tot drumul triajului: proces, port, resurse, rețea, API. Recapitularea de mai jos este „fișa de buzunar” a sesiunii, iar misiunea practică le adună pe toate într-un singur script pe care îl vei refolosi.

### 13.1 Cheat-sheet: comenzile sesiunii

| Comandă | Ce face | Exemplu tipic |
|---|---|---|
| `ps aux` | toate procesele, cu CPU/RAM | `ps aux \| grep [j]ava` |
| `ps -ef --forest` | arborele proceselor, cu PPID | cine a pornit procesul |
| `ps -o pid,etime,cmd -p PID` | coloane la alegere | de cât timp rulează |
| `pgrep -af model` | caută după linia de comandă | `pgrep -af "app.jar"` |
| `pkill -f model` | trimite semnal după model | după `pgrep -af` |
| `top -b -n 1` / `htop` | încărcarea în timp real | `top -b -n 1 \| head -15` |
| `uptime`, `nproc` | load average, nuclee | load raportat la nuclee |
| `kill -15 PID` | oprire curată (`SIGTERM`) | prima alegere |
| `kill -9 PID` | oprire forțată (`SIGKILL`) | ultima soluție |
| `kill -l` | lista semnalelor | `kill -l 15` → `TERM` |
| `cmd &`, `$!`, `jobs -l`, `fg`, `bg`, `wait` | joburi în fundal | `./server & PID=$!` |
| `nohup cmd > log 2>&1 &` | supraviețuiește închiderii terminalului | servere de laborator |
| `timeout -k 10 300 cmd` | limită de timp (exit 124) | orice pas de CI |
| `df -h` / `df -i` | spațiul / inode-urile partițiilor | discul plin? |
| `du -sh DIR` / `du -h --max-depth=1 \| sort -h` | cine ocupă spațiul | log-uri, artefacte |
| `free -h` | memoria; citește `available` | RAM epuizat? |
| `ss -tulpn` | porturi în LISTEN + proces | cine ține 8080? |
| `netstat -tulpn`, `lsof -i :PORT` | aceleași informații, unelte clasice | servere vechi |
| `echo > /dev/tcp/HOST/PORT` | test de port, doar în Bash | containere fără curl |
| `ping -c 3 HOST`, `getent hosts HOST` | accesibilitate, rezolvare DNS | timeout? |
| `curl -s -o /dev/null -w '%{http_code}'` | doar codul HTTP | aserțiuni în scripturi |
| `curl -i` / `-v` | header-e / tot dialogul | depanare |
| `curl -X POST -H ... -d @f.json` | POST cu JSON | login, creare resursă |
| `jq -r '.data.status'` | extrage un câmp JSON | `jq -e` pentru aserțiuni |

### 13.2 Codurile de ieșire de reținut

| Cod | Sursă | Interpretare |
|---|---|---|
| `0` | orice comandă | succes |
| `1` | `grep`, `pgrep`, teste | „nu am găsit” / test picat |
| `7` | `curl` | nu s-a putut conecta (connection refused) |
| `22` | `curl -f` | serverul a răspuns, dar cu HTTP ≥ 400 |
| `98` | `bind` (EADDRINUSE) | portul e deja ocupat |
| `124` | `timeout` | comanda a depășit limita |
| `130` | `SIGINT` | Ctrl+C |
| `137` | `SIGKILL` | `kill -9` sau OOM killer |
| `143` | `SIGTERM` | oprire cerută din exterior |

### 13.3 Misiune practică: scriptul de triaj `diag_report.sh`

Scrie un script `diag_report.sh` care automatizează cele patru întrebări ale triajului pentru un serviciu și produce un raport text pe care îl poți atașa direct la un tichet.

**Cerințe:**

1. Primește trei argumente opționale: modelul procesului (implicit `fake_api.pl`), portul (implicit `8080`) și fișierul raportului (implicit `logs/diag_<data>_<ora>.txt`).
2. Raportul începe cu data, numele mașinii, numărul de nuclee și load average-ul.
3. **Secțiunea 1:** procesele care se potrivesc modelului (sau „not running”).
4. **Secțiunea 2:** dacă ascultă ceva pe port și ce proces (sau „nothing listens on PORT”).
5. **Secțiunea 3:** discul (procent folosit, spațiu liber) și memoria (`available` din total).
6. **Secțiunea 4:** prima linie a răspunsului la `GET /health` pe `127.0.0.1:PORT` (sau „connection refused”). Folosește `/dev/tcp`, ca scriptul să meargă și fără `curl`.
7. Un rând final de verdict: `process=OK|FAIL port=OK|FAIL http=OK|FAIL`.
8. Codul de ieșire al scriptului: **0** doar dacă toate trei sunt OK, altfel **1**.
9. Testează-l în două scenarii: cu `fake_api.pl 8080` pornit și după ce îl oprești.

**Criterii de reușită:** în scenariul „UP”, verdictul este `process=OK port=OK http=OK` și `exit=0`. În scenariul „DOWN”, verdictul este `process=FAIL port=FAIL http=FAIL` și `exit=1`. Ai grijă la secțiunea 1: ce găsește `pgrep -af fake_api.pl` când e rulat **din interiorul** unui script care a primit `fake_api.pl` ca argument?

Soluția model, rulată real în ambele scenarii, este în Anexă.

## **Capitolul Bonus: Trei incidente în care diagnosticul a contat 📜**

**🧠 Perspectivă**

Comenzile din această sesiune par mărunte: un `ps`, un `ss`, un `kill`. Istoria industriei arată însă că exact aceste întrebări („ce rulează?”, „cine vorbește cu cine?”, „ce vedem când instrumentele de monitorizare sunt chiar ele afectate?”) au decis cât a durat o criză. Iată trei incidente reale, de la începuturile Internetului până azi.

### B.1 Viermele Morris (2 noiembrie 1988): procesele care nu se mai opreau

În seara zilei de 2 noiembrie 1988, Robert Tappan Morris, student la Cornell, a lansat un program care se copia singur de la o mașină Unix la alta, folosind vulnerabilități din `sendmail`, `fingerd` și parole slabe. Programul trebuia să verifice dacă mașina era deja infectată, dar, ca să nu poată fi oprit ușor, se reinstala oricum într-o parte din cazuri. Rezultatul: aceeași mașină ajungea să ruleze zeci de copii ale viermelui, până când procesorul și memoria erau complet epuizate și sistemul nu mai răspundea.

Potrivit FBI, în 24 de ore au fost afectate aproximativ 6.000 dintre cele circa 60.000 de computere conectate atunci la Internet. Administratorii de la Berkeley, MIT și alte universități au lucrat zile întregi, cu instrumentele de bază ale vremii (`ps`, analiza proceselor și a conexiunilor de rețea), ca să înțeleagă ce rulează și cum se răspândește. Morris a devenit prima persoană condamnată în SUA în baza Computer Fraud and Abuse Act.

![Foto 6 — Dischetă cu codul sursă al viermelui Morris, expusă la Museum of Science din Boston](/images/sessions/linux-for-testing/photos/lx_s5_morris.jpg)

*Foto 6 — Dischetă cu codul sursă al viermelui Morris (1988), expusă la Museum of Science din Boston. Sursa: Go Card USA from Boston, Wikimedia Commons, licență CC BY-SA 2.0*

**Lecția pentru tester:** un număr anormal de procese identice (`pgrep -c nume`), un load average care crește fără motiv și o mașină care „merge din ce în ce mai greu” sunt simptome, nu cauze. Primul pas e întotdeauna să afli **ce** rulează și **câte** copii are. Același principiu e valabil pentru un test care pornește din greșeală câte un browser nou la fiecare reîncercare.

### B.2 Roblox (28–31 octombrie 2021): 73 de ore de diagnostic sub presiune

Pe 28 octombrie 2021, platforma Roblox, cu aproape 50 de milioane de utilizatori activi zilnic, a căzut complet și a rămas indisponibilă aproximativ 73 de ore. În analiza publicată ulterior („Roblox Return to Service”), echipa a explicat că problema pornise în clusterul **Consul**, sistemul intern care le spunea serviciilor unde se află celelalte servicii. Sub o încărcare mare, o funcționalitate nouă de *streaming* din Consul, combinată cu o problemă patologică de performanță în baza de date BoltDB folosită intern, a făcut clusterul tot mai lent, până la blocare.

Diagnosticul a durat atât de mult pentru că simptomele indicau pe rând alte cauze: inițial s-a suspectat hardware-ul, apoi încărcarea. Mai mult, instrumentele de monitorizare ale Roblox depindeau ele însele de sistemul căzut. Inginerii au fost nevoiți să coboare la nivelul comenzilor de bază, pe mașini individuale, ca să măsoare consumul de CPU, latența și comportamentul proceselor Consul.

**Lecția pentru tester:** când „totul” pare stricat, întoarce-te la semnalele vitale ale unei singure mașini (`top`, `ss`, latența unei cereri cu `curl -w '%{time_total}'`) și compară-le cu o mașină sănătoasă. Și verifică dacă uneltele tale de observare (dashboard-uri, health check-uri) nu depind chiar de componenta bolnavă.

### B.3 GitHub (21–22 octombrie 2018): 43 de secunde, 24 de ore

Pe 21 octombrie 2018, în timpul unei lucrări de mentenanță de rutină, a fost înlocuit un echipament optic defect, iar legătura de rețea dintre nodul de rețea (network hub) al GitHub de pe Coasta de Est a SUA și centrul de date principal, tot de pe Coasta de Est, s-a întrerupt pentru **43 de secunde**. În acest interval, sistemul automat de failover pentru bazele de date MySQL (Orchestrator) a promovat servere din Coasta de Vest drept noile servere principale. Când conexiunea a revenit, existau scrieri în ambele centre de date care nu erau replicate în celălalt.

Potrivit analizei post-incident publicate de GitHub, echipa a ales să protejeze integritatea datelor utilizatorilor în locul revenirii rapide: a oprit intenționat unele funcționalități și a restaurat și reconciliat datele cu grijă. Rezultatul: **24 de ore și 11 minute** de servicii degradate (webhook-uri întârziate, pagini cu date neactualizate), pornind de la o întrerupere de rețea de mai puțin de un minut.

**Lecția pentru tester:** o problemă de rețea foarte scurtă poate avea efecte foarte lungi. Diferența dintre „timeout”, „connection refused” și „răspuns cu date vechi” (Capitolul 7) contează. La fel de important este ca testele tale să verifice și **ce versiune și ce date** primești, nu doar că primești `200`.

## **Anexa: Soluții**

### A.1 Răspunsuri la exercițiile de reflexie

**Capitolul 1 (triajul):** de obicei poți verifica singur(ă) toate cele patru întrebări, dacă ai acces SSH în modul doar-citire: `pgrep -af`, `ss -tlnp`, `df -h` / `free -h` / `uptime`, `curl -s -o /dev/null -w '%{http_code}'`. Dovezile de atașat: ieșirile acestor comenzi, cu ora la care au fost rulate, plus rândul de eroare din test.

**Capitolul 2 (trei PID-uri):** `ps -o pid,ppid,user,lstart,etime,cmd -p "$(pgrep -d, -f app.jar)"`. `pgrep -d,` separă PID-urile prin virgulă, exact cum le cere `ps -p`. `lstart` arată data și ora exactă a pornirii, `etime` durata, iar `user` și `ppid` cine și din ce proces l-a pornit.

**Capitolul 4 (de ce nu `kill -9`):** (1) runner-ul de teste nu mai apucă să scrie raportul JUnit/Allure, deci rularea apare ca eroare, fără detalii; (2) o bază de date de test (PostgreSQL, H2 pe disc) oprită brutal poate rămâne cu fișiere inconsistente și intră în recovery la pornire; (3) fișierele `.lock` și PID-file-urile nu se șterg, deci următoarea pornire refuză cu „already running”; (4) conexiunile nu se închid curat, iar portul poate rămâne o vreme în `TIME_WAIT`; (5) `trap ... EXIT` nu rulează, deci serverele pornite de test rămân orfane.

**Capitolul 6 (upload care pică în staging):** `df -h` (partiția pe care se scriu upload-urile, adesea `/var` sau `/tmp`, e la 100 %?), `df -i` (s-au terminat inode-urile?), `du -h --max-depth=1 /var | sort -h` (cine a umplut-o). Opțional `free -h`, dacă fișierele mari sunt procesate în memorie.

### A.2 Misiunea practică: `diag_report.sh`

Prima versiune pe care am scris-o părea corectă. Rulată real cu serviciul pornit, a dat totuși un rezultat ciudat în secțiunea 1:

```console
qa@ubuntu:~/qa-lab$ ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:05:38 ===
host=70e48c444b49 cpus=2 load average: 15.27, 16.26, 15.76
--- 1. process (fake_api.pl)
10 perl fake_api.pl 8080
12 bash ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt
--- 2. port 8080
LISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:(("perl",pid=10,fd=3))
--- 3. resources
disk 80% used, 11G free
mem  952Mi available of 1.9Gi
--- 4. HTTP GET /health
HTTP/1.1 200 OK
=== verdict: process=OK port=OK http=OK
exit=0
```

Pe lângă `perl fake_api.pl 8080`, `pgrep -af fake_api.pl` a găsit și **scriptul însuși** (`bash ./diag_report.sh fake_api.pl 8080 ...`), pentru că argumentele lui conțin exact textul căutat. Mai grav, în scenariul „DOWN” verdictul a fost `process=OK`, deși serviciul era oprit:

```console
qa@ubuntu:~/qa-lab$ pkill -f "fake_api.pl 8080"; sleep 1; ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:05:40 ===
host=70e48c444b49 cpus=2 load average: 15.27, 16.26, 15.76
--- 1. process (fake_api.pl)
35 bash ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt
--- 2. port 8080
nothing listens on 8080
--- 3. resources
disk 80% used, 11G free
mem  955Mi available of 1.9Gi
--- 4. HTTP GET /health
connection refused
=== verdict: process=OK port=FAIL http=FAIL
exit=1
```

Este un **fals pozitiv** clasic: un health check care se „vede” pe sine raportează un serviciu oprit ca fiind în viață. Corectura exclude din rezultate liniile care conțin numele scriptului (`$(basename "$0")`). Iată versiunea finală (în arhivă: `solutions/diag_report.sh`):

```bash
#!/usr/bin/env bash
# diag_report.sh - raport de triaj: proces, port, resurse, HTTP /health
# folosire: ./diag_report.sh [model_proces] [port] [fișier_raport]
set -euo pipefail
NAME="${1:-fake_api.pl}"
PORT="${2:-8080}"
OUT="${3:-logs/diag_$(date +%Y%m%d_%H%M%S).txt}"
PROC=FAIL; PORTST=FAIL; HTTP=FAIL
{
  echo "=== QA diagnostic report: $(date '+%Y-%m-%d %H:%M:%S') ==="
  echo "host=$(hostname) cpus=$(nproc) $(uptime | sed 's/.*load/load/')"
  echo "--- 1. process ($NAME)"
  # v2: excludem scriptul însuși (argumentele lui conțin acelasi text!)
  MATCHES=$(pgrep -af -- "$NAME" | grep -v -- "$(basename "$0")" || true)
  if [[ -n "$MATCHES" ]]; then echo "$MATCHES"; PROC=OK; else echo "not running"; fi
  echo "--- 2. port $PORT"
  if ss -tln | grep ":$PORT " > /dev/null; then
    ss -tlnp | grep ":$PORT "; PORTST=OK
  else
    echo "nothing listens on $PORT"
  fi
  echo "--- 3. resources"
  df -h . | awk 'NR==2 {print "disk " $5 " used, " $4 " free"}'
  free -h | awk '/^Mem/ {print "mem  " $7 " available of " $2}'
  echo "--- 4. HTTP GET /health"
  if (echo > "/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; then
    exec 3<>"/dev/tcp/127.0.0.1/$PORT"
    printf 'GET /health HTTP/1.1\r\nHost: localhost\r\n\r\n' >&3
    STATUS=$(head -n 1 <&3 | tr -d '\r'); exec 3<&-
    echo "$STATUS"
    [[ "$STATUS" == *" 200 "* ]] && HTTP=OK
  else
    echo "connection refused"
  fi
  echo "=== verdict: process=$PROC port=$PORTST http=$HTTP"
} > "$OUT" 2>&1
cat "$OUT"
[[ "$PROC$PORTST$HTTP" == "OKOKOK" ]]
```

Rulată real în ambele scenarii:

```console
qa@ubuntu:~/qa-lab$ ./diag_report.sh fake_api.pl 8080 logs/diag_up.txt > /dev/null; echo "exit=$?"; tail -n 2 logs/diag_up.txt
exit=0
HTTP/1.1 200 OK
=== verdict: process=OK port=OK http=OK
qa@ubuntu:~/qa-lab$ pkill -f "fake_api.pl 8080"; sleep 1; ./diag_report.sh fake_api.pl 8080 logs/diag_down.txt; echo "exit=$?"
=== QA diagnostic report: 2026-12-05 13:06:36 ===
host=e1de6d226468 cpus=2 load average: 16.10, 16.41, 15.85
--- 1. process (fake_api.pl)
not running
--- 2. port 8080
nothing listens on 8080
--- 3. resources
disk 80% used, 11G free
mem  1.1Gi available of 1.9Gi
--- 4. HTTP GET /health
connection refused
=== verdict: process=FAIL port=FAIL http=FAIL
exit=1
```

Detalii de reținut din soluție:

- **`set -euo pipefail`** oprește scriptul la prima eroare neașteptată. De aceea testele care au voie să „pice” sunt puse în `if`, iar `pgrep ... | grep -v ...` are `|| true` (Sesiunea 6).
- **`grep ":$PORT " > /dev/null` în loc de `grep -q`**: cu `pipefail`, `grep -q` se poate opri înainte ca `ss` să termine de scris, iar `ss` poate primi `SIGPIPE` (exit 141). Pipeline-ul ar „pica” atunci aleatoriu. Revenim la acest detaliu în Sesiunea 6.
- **`(echo > /dev/tcp/...) 2>/dev/null`** testează portul într-un subshell, fără să oprească scriptul dacă portul e închis.
- **Ultima linie, `[[ ... == "OKOKOK" ]]`**, decide codul de ieșire al scriptului: 0 sau 1. Un pipeline de CI poate folosi direct acest cod.

### A.3 Soluțiile provocărilor interactive

**Provocarea 1: Găsește procesul backend-ului** (`linux-s5-c1`)

```bash
ps aux | grep app.server | grep -v grep
pgrep -f app.server > /tmp/backend.pid
cat /tmp/backend.pid
```

Ieșirea în terminalul LMS:

```text
qa-tester    542  0.1  0.5 892300 45210 ?        Ssl  09:15   0:05 python3 -m app.server --port 8080
542
```

**Provocarea 2: Cine ascultă pe portul 8080?** (`linux-s5-c2`)

```bash
ss -tlnp | grep 8080
lsof -i :8080
```

Ieșirea în terminalul LMS:

```text
tcp   LISTEN 0      128          0.0.0.0:8080      0.0.0.0:*     users:(("python3",pid=542,fd=5))
COMMAND  PID      USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
python3   542 qa-tester  5u  IPv4  31337      0t0  TCP *:8080 (LISTEN)
```

**Provocarea 3: Health check cu cod HTTP și probă salvată** (`linux-s5-c3`)

```bash
curl -s -o /tmp/health.json -w "%{http_code}\n" http://localhost:8080/health
grep -q '"status": "UP"' /tmp/health.json && echo HEALTH_OK
```

Ieșirea în terminalul LMS:

```text
200
HEALTH_OK
```

**Provocarea 4: Repornește serviciul blocat** (`linux-s5-c4`)

```bash
kill $(pgrep -f app.server)
curl -s http://localhost:8080/health || echo "DOWN rc=$?"
nohup python3 -m app.server --port 8080 > /tmp/server.log 2>&1 &
sleep 1
echo "NEW PID: $(pgrep -f app.server)"
curl -s http://localhost:8080/health
```

Ieșirea în terminalul LMS:

```text
DOWN rc=7
NEW PID: 2048
{"status": "UP", "version": "1.4.2"}
```

**Provocarea 5: 404 sau server oprit? Citește codul de ieșire** (`linux-s5-c5`)

```bash
curl -sf http://localhost:8080/api/v1/missing; echo "missing rc=$?"
kill 542
curl -sf http://localhost:8080/health; echo "down rc=$?"
# 22 = serverul a răspuns, dar cu eroare HTTP (404); 7 = nu există nimeni pe port
```

Ieșirea în terminalul LMS:

```text
missing rc=22
down rc=7
```

