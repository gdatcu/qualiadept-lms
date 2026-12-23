---
title: "Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport"
description: "rulezi o sesiune de test ca procedură în pași, cu reguli de oprire; ții configurația bancului în fișiere separate pe placă (banc_S3-A.json, banc_S3-B.json)"
---

# Sesiunea 29: Practic: montajul condus de firmware, verificat automat, cu raport

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/embedded-hil/session-29.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Vizualizează suportul de curs (PDF)</a>
  <a href="/pdfs/sessions/embedded-hil/session-29-cheatsheet.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/embedded-hil/Modulul_4_ESP32S3.docx" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Modulul 4 complet (Word)</a>
</div>

::: info 🎯 Obiective de Învățare
La finalul acestei sesiuni vei putea să:

- rulezi o **sesiune de test** ca procedură în pași, cu reguli de oprire;
- ții configurația bancului în fișiere separate pe placă (`banc_S3-A.json`, `banc_S3-B.json`);
- testezi montajul **împotriva fișei** (valorile prezise în Sesiunea 23);
- generezi un **raport** din rezultatele pytest (JUnit XML) și îl folosești în decizie;
- construiești **matricea de trasabilitate**: ce cerință verifică fiecare oracol și unde ai goluri;
- compari **două plăci** ca să separi defectul plăcii de defectul montajului;
- aplici o **regulă de decizie** scrisă dinainte și închei sesiunea cu un Lab Note.
:::

::: tip 💾 Codul sesiunii
Proiectele din această sesiune (`teste`) sunt în depozitul de cod al cursului: [folderul pe GitHub](https://github.com/gdatcu/embedded-hil-lab/tree/main/modul-4-esp32-s3/sesiunea-29) sau [arhiva ZIP](https://github.com/gdatcu/embedded-hil-lab/raw/main/arhive/embedded-hil-sesiunea-29.zip). Tot codul cursului: [github.com/gdatcu/embedded-hil-lab](https://github.com/gdatcu/embedded-hil-lab).
:::

Capitolul închide Modulul 4 așa cum [Sesiunea 18](/ro/sessions/embedded-hil/session-18) a închis Modulul 2 și [Sesiunea 23](/ro/sessions/embedded-hil/session-23) Modulul 3: cu o **sesiune de test completă**, scrisă ca procedură. Montajul din [Sesiunea 23](/ro/sessions/embedded-hil/session-23) e acum condus de firmware-ul din [Sesiunea 28](/ro/sessions/embedded-hil/session-28). Rulezi suita automată, dar îi adaugi ce lipsea: o comparație directă cu **fișa montajului** (valorile măsurate cu UT139C), un **raport** pe care îl poate citi altcineva, o **matrice de trasabilitate** care arată ce verifică fiecare oracol și, ca la placa golden din [Sesiunea 18](/ro/sessions/embedded-hil/session-18), **a doua placă**, care dovedește că procedura e reproductibilă.

> **📋 Sursa datelor**
>
> **Confirmat (pytest):** opțiunea **--junitxml** scrie un raport în format JUnit XML; fixture-ul **record_testsuite_property** (scope session) adaugă proprietăți la nivelul suitei în acest raport. **Verificat în acest material, pe date simulate:** testele noi din test_fisa.py trec pe placa simulată cu configurațiile ambelor plăci și pică exact cum trebuie când divizorul simulat e greșit cu −5 %; scriptul raport.py citește un raport JUnit și scrie rezumatul și CSV-ul; compara_placi.py marchează testul cu rezultat diferit. **Ilustrativ:** toate valorile plăcii B, comparația A–B din figură, latențele. **Nevalidat:** nimic nu a rulat încă pe plăcile reale; firmware-ul e cel din [Sesiunea 28](/ro/sessions/embedded-hil/session-28) (se compilează fără erori cu ESP-IDF v6.1.1, verificat automat pe GitHub Actions).

**🆕 Concepte noi:** sesiunea de test ca procedură · referința măsurată în aceeași sesiune · configurația bancului pe placă (un fișier per placă) · testul împotriva fișei, nu împotriva unei constante · raportul de divizor ca mărime care depinde doar de montaj · stabilitatea între cereri · metadatele raportului (cine, ce, când) · raportul JUnit XML · codul de ieșire pentru CI · matricea de trasabilitate și golurile de acoperire · reproductibilitatea între plăci · compararea test cu test · regula de decizie a sesiunii · raportul de test ca Lab Note

> 💡 Știai că? Această sesiune este **Capitolul 4.6** din volumul „Laboratorul Embedded & HIL” și face parte din **ediția beta**: valorile marcate „ilustrativ” sau „de verificat” sunt estimări, înlocuite pe măsură ce montajele sunt măsurate pe banc ([ce înseamnă](/ro/sessions/embedded-hil/syllabus#editie-beta)). Formulele sunt scrise ca text simplu, ca să le poți copia corect.

## Capitolul 1: Sesiunea de test, ca procedură {#capitolul-1}

![Fig. 1 — Sesiunea de test completă, în șase pași, de la banc pregătit la raport](/images/sessions/embedded-hil/m4/fig167_sesiune.png)
<span class="image-caption">**Fig. 1** — Sesiunea de test completă, în șase pași, de la banc pregătit la raport</span>

| Pas | Ce faci | Criteriul de trecere |
|---|---|---|
| **1. Precondiții** | rutina de banc ([Sesiunea 17](/ro/sessions/embedded-hil/session-17)); placa A pe breadboard ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)); J2, J3 închise; fișierul banc_S3-A.json la zi | fișa montajului [Sesiunea 23](/ro/sessions/embedded-hil/session-23) completată pentru placa A |
| **2. Referința** | cu UT139C, **în aceeași sesiune**: V(3V3), V(5V) pe TP2, TP3 eliberat, TP4; le scrii în banc_S3-A.json | valorile sunt în predicțiile din [Sesiunea 23](/ro/sessions/embedded-hil/session-23) |
| **3. Firmware** | compilezi și scrii banc_cmd ([Sesiunea 28](/ro/sessions/embedded-hil/session-28)); monitorul arată READY; închizi monitorul | READY,banc-1.0,…,1 |
| **4. Suita** | pytest cu raport JUnit (secțiunea 4) | regula de decizie (secțiunea 7) |
| **5. Raportul** | raport.py transformă XML-ul în rezumat și CSV | raportul are metadatele complete |
| **6. Placa B** | aceiași pași cu banc_S3-B.json; compara_placi.py | aceleași rezultate test cu test |

::: tip 💡 Analogia QualiAdept: inspecția tehnică periodică a mașinii

La ITP, inspectorul nu „se uită la mașină”. Urmează o listă fixă: frâne pe banc, emisii cu analizorul, lumini, fiecare cu instrumentul și pragul lui. Rezultatul e o fișă semnată, cu numărul mașinii, data și valorile măsurate. Altă stație, cu aceeași listă, trebuie să ajungă la același verdict. Sesiunea de test e ITP-ul plăcii tale.

:::

::: danger ⚠️ Referința se măsoară azi, nu se copiază de ieri

V(5V) depinde de portul USB, de cablu și de ce mai consumă laptopul ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)). O valoare de ieri, de pe alt port, face ca testul ADC să compare placa cu o referință care nu mai e adevărată: un test fals roșu sau, mai rău, fals verde. Pasul 2 se face în aceeași sesiune cu pasul 4, cu placa pe același port.

:::

## Capitolul 2: Configurația, pe placă {#capitolul-2}

În [Sesiunea 28](/ro/sessions/embedded-hil/session-28) aveai un singur banc.json. Acum ai câte un fișier pentru fiecare placă, iar suita alege fișierul din variabila de mediu **BANC**. Singura modificare din conftest.py e la început:

```text
# fisierul bancului se alege din variabila de mediu BANC (implicit banc_S3-A.json)
BANC_FISIER = os.environ.get("BANC", "banc_S3-A.json")
BANC = json.loads((pathlib.Path(__file__).parent / BANC_FISIER).read_text(encoding="utf-8"))
```

Fișierul plăcii A (valorile tale le înlocuiesc pe cele ilustrative):

```text
{
  "port": "COM5",
  "placa": "S3-A",
  "versiune": "banc-1.0",
  "R1_ohm": 56000,
  "R2_ohm": 47000,
  "TP2_V": 5.05,
  "TP3_V": 3.307,
  "TP4_V": 2.298,
  "u_adc_pin_V": 0.05,
  "adc_sigma_max_mV": 5,
  "latenta_p95_ms": 50
}
```

::: tip 💡 Analogia QualiAdept: fișa fiecărui pacient

Același protocol medical, doi pacienți: fiecare are fișa lui, cu valorile lui. Nu scrii tensiunea pacientului A în fișa pacientului B și nici nu le amesteci într-o singură foaie. Un fișier per placă e o fișă per pacient.

:::

## Capitolul 3: Testele împotriva fișei {#capitolul-3}

Testele din [Sesiunea 28](/ro/sessions/embedded-hil/session-28) verificau contractul și ADC-ul pe pin. test_fisa.py adaugă verificări care leagă direct ce citește placa de ce ai măsurat tu în [Sesiunea 23](/ro/sessions/embedded-hil/session-23). Copiabil, teste/test_fisa.py:

```python
"""Placa, condusa de firmware, comparata cu fisa montajului (3.5), masurata cu UT139C."""
import statistics
import pytest
from conftest import BANC

K = BANC["R2_ohm"] / (BANC["R1_ohm"] + BANC["R2_ohm"])


def u_dcv(v):                                      # UT139C pe DCV, conservator (1.6)
    return 0.007 * abs(v) + 0.003


def adc(placa):
    _, _, mv_pin, mv_in = placa.cere("ADC?").split(",")[1:]
    return int(mv_pin) / 1000, float(mv_in) / 1000


def test_versiunea_e_cea_din_fisa(placa):
    assert placa.cere("VER?") == f"VER,{BANC['versiune']}"


def test_buton_eliberat_vede_unu(placa):
    # in fisa, TP3 eliberat ~ V(3V3): firmware-ul trebuie sa citeasca 1
    assert BANC["TP3_V"] > 0.75 * 3.3, "referinta TP3 sub pragul V_IH: fisa sau montajul e gresit"
    assert placa.cere("BTN?").startswith("BTN,1,")


def test_adc_intrare_compatibil_cu_tp2(placa):
    _, v_in = adc(placa)
    u = BANC["u_adc_pin_V"] / K + 0.011 * BANC["TP2_V"] + u_dcv(BANC["TP2_V"])
    assert abs(v_in - BANC["TP2_V"]) <= u, f"intrare {v_in:.3f} V vs TP2 {BANC['TP2_V']:.3f} V (u = {u:.3f} V)"


def test_raportul_divizorului(placa):
    # k masurat de placa (pin / intrare reala) vs k din rezistori: depinde doar de montaj
    v_pin, _ = adc(placa)
    k_masurat = v_pin / BANC["TP2_V"]
    u = (BANC["u_adc_pin_V"] + K * u_dcv(BANC["TP2_V"])) / BANC["TP2_V"]
    assert abs(k_masurat - K) <= u + 0.011 * K, f"k = {k_masurat:.4f} vs {K:.4f}"


def test_adc_stabil_intre_cereri(placa):
    v = [adc(placa)[0] * 1000 for _ in range(10)]
    s = statistics.pstdev(v)
    print(f"ADC pe pin: medie {statistics.mean(v):.1f} mV, sigma intre cereri {s:.2f} mV")
    assert s <= BANC["adc_sigma_max_mV"]
```

| Test | Legătura cu fișa | De ce e independent |
|---|---|---|
| test_versiunea_e_cea_din_fisa | firmware-ul de pe placă e cel declarat în fișierul bancului | raportul nu poate atribui rezultatele altui program |
| test_buton_eliberat_vede_unu | TP3 măsurat (≈ 3,3 V) e peste pragul de „1”, iar firmware-ul citește 1 | două instrumente, același nod: UT139C și pinul |
| test_adc_intrare_compatibil_cu_tp2 | tensiunea de intrare calculată de placă față de TP2 măsurat | toleranța din bugetul de eroare ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)) |
| test_raportul_divizorului | k măsurat de placă (pin / TP2) față de k din rezistori | depinde doar de montaj: trebuie să iasă la fel pe ambele plăci |
| test_adc_stabil_intre_cereri | σ între 10 cereri ADC sub pragul din fișier | diagnosticul de zgomot lent din [Sesiunea 27](/ro/sessions/embedded-hil/session-27), devenit aserțiune |

::: info 🧠 De ce testul raportului contează

Tensiunea V(5V) diferă de la placă la placă (port, cablu), dar raportul divizorului depinde doar de cei doi rezistori. Un test pe raport e un test **normalizat** ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)): elimină variabila de mediu și rămâne cu sistemul testat. Pe date simulate, un divizor greșit cu 5 % face testul să pice, iar toleranța lui e de ~4 %. Ce e sub 4 % nu poate fi deosebit de eroarea normală a ADC-ului ([Sesiunea 27](/ro/sessions/embedded-hil/session-27)).

:::

::: tip 💡 Analogia QualiAdept: compari ritmul, nu timpul

Doi alergători pe piste de lungimi diferite nu se compară după timp, ci după ritm ([Sesiunea 23](/ro/sessions/embedded-hil/session-23)). Testul de raport compară „ritmul” divizorului: același pe orice placă, oricât de diferită ar fi tensiunea portului.

:::

## Capitolul 4: Raportul {#capitolul-4}

### 4.1 Rularea cu raport JUnit

Din folderul teste, în PowerShell:

```text
$env:BANC = "banc_S3-A.json"
pytest -v -s --junitxml=raport_S3-A.xml
python raport.py raport_S3-A.xml rezultate_S3-A.csv
```

Opțiunea **--junitxml** scrie un fișier XML în formatul JUnit: același format pe care îl citesc Jenkins, GitLab sau GitHub Actions (și pe care îl cunoști din proiectele Java). Fixture-ul metadate din conftest.py adaugă la începutul raportului **cine, ce și când**:

```python
@pytest.fixture(scope="session", autouse=True)
def metadate(record_testsuite_property, placa):
    """Scrie in raportul JUnit cine, ce si cand: placa, firmware-ul, linia READY, referintele."""
    record_testsuite_property("placa", BANC["placa"])
    record_testsuite_property("fisier_banc", BANC_FISIER)
    record_testsuite_property("ready", placa.ready)
    record_testsuite_property("referinta", f"TP2={BANC['TP2_V']} TP3={BANC['TP3_V']} TP4={BANC['TP4_V']} (UT139C)")
    record_testsuite_property("data", time.strftime("%Y-%m-%d %H:%M"))
```

::: tip 💡 Analogia QualiAdept: buletinul de analize

Un buletin de analize fără numele pacientului, data recoltării și laboratorul e o hârtie cu numere. Aceleași valori, cu antetul complet, sunt un document medical. Metadatele (placa, linia READY, referința UT139C, data) sunt antetul raportului de test.

:::

### 4.2 Rezumatul și CSV-ul

Scriptul raport.py (copiabil) citește XML-ul și scrie un rezumat lizibil și un CSV cu câte o linie pe test. Iese cu **cod 1** dacă a picat vreun test: într-un pipeline CI, un cod de ieșire nenul oprește etapa și o colorează în roșu.

```python
"""Transforma raportul JUnit al pytest intr-un rezumat lizibil si un CSV pe placa."""
import csv, sys
import xml.etree.ElementTree as ET


def citeste(fisier):
    rad = ET.parse(fisier).getroot()
    suita = rad if rad.tag == "testsuite" else rad.find("testsuite")
    prop = {p.get("name"): p.get("value") for p in suita.iter("property")}
    teste = []
    for tc in suita.iter("testcase"):
        if tc.find("failure") is not None or tc.find("error") is not None:
            stare = "PICAT"
            nod = tc.find("failure") if tc.find("failure") is not None else tc.find("error")
            detaliu = (nod.get("message") or "").splitlines()[0][:90]
        elif tc.find("skipped") is not None:
            stare, detaliu = "SARIT", (tc.find("skipped").get("message") or "")[:90]
        else:
            stare, detaliu = "TRECUT", ""
        teste.append({"test": tc.get("name"), "stare": stare, "timp_s": tc.get("time"), "detaliu": detaliu})
    return prop, teste


def scrie(prop, teste, csv_iesire):
    print(f"Placa {prop.get('placa')} | {prop.get('ready')} | {prop.get('data')}")
    print(f"Referinta: {prop.get('referinta')}")
    for t in teste:
        print(f"  {t['stare']:<7} {t['test']:<45} {t['detaliu']}")
    n = {s: sum(t['stare'] == s for t in teste) for s in ("TRECUT", "PICAT", "SARIT")}
    print(f"Total: {len(teste)} | trecute {n['TRECUT']} | picate {n['PICAT']} | sarite {n['SARIT']}")
    with open(csv_iesire, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["placa", "test", "stare", "timp_s", "detaliu"])
        w.writeheader()
        for t in teste:
            w.writerow({"placa": prop.get("placa"), **t})
    return n


if __name__ == "__main__":
    prop, teste = citeste(sys.argv[1])                       # de ex. raport_S3-A.xml
    n = scrie(prop, teste, sys.argv[2] if len(sys.argv) > 2 else "rezultate.csv")
    sys.exit(1 if n["PICAT"] else 0)                         # util in CI: cod de iesire nenul
```

*Verificat pe un raport sintetic: pentru placa A, 3 trecute, 0 picate, 1 sărit (testul manual); pentru placa B, testul de raport picat cu mesajul „k = 0,4321 vs 0,4563”, iar comparația marchează exact acel test.*

## Capitolul 5: Trasabilitatea: ce verifică fiecare oracol {#capitolul-5}

![Fig. 2 — Matricea de trasabilitate: mărimile din fișă (rânduri) și oracolele care le verifică (coloane)](/images/sessions/embedded-hil/m4/fig168_trasabilitate.png)
<span class="image-caption">**Fig. 2** — Matricea de trasabilitate: mărimile din fișă (rânduri) și oracolele care le verifică (coloane)</span>

O **matrice de trasabilitate** pune pe rânduri ce trebuie verificat (aici: mărimile din fișa montajului) și pe coloane cine verifică (UT139C, testele). Fiecare celulă spune dacă și cum e acoperit un rând. Valoarea ei nu e în celulele verzi, ci în cele **goale** și în cele **roșii**:

- **I_LED** e verificat doar de UT139C, la [Sesiunea 23](/ro/sessions/embedded-hil/session-23) și [Sesiunea 25](/ro/sessions/embedded-hil/session-25): nicio verificare automată;
- **LED pe GPIO5** e verificat automat doar de un oracol auto-raportat (LED?), care a trecut și când ai șters gpio_set_level ([Sesiunea 28](/ro/sessions/embedded-hil/session-28), pasul 6): gol de acoperire real, închis în Modulul 7 de analizorul logic;
- **TP3 apăsat** se verifică doar cu omul în buclă.

::: tip 💡 Analogia QualiAdept: planul de pază al unei clădiri

Pe planul clădirii marchezi fiecare ușă și camera care o supraveghează. Ușile cu două camere sunt bine păzite. Ușa fără nicio cameră e cea pe unde intră hoțul, chiar dacă toate celelalte au câte trei. Matricea de trasabilitate e planul de pază al testelor.

:::

::: info 🧠 Un gol cunoscut e o informație, nu o rușine

Raportul care spune „LED-ul pe GPIO5 nu e verificat independent până la Modulul 7” e mai valoros decât unul care tace. Golurile documentate se pot planifica; golurile necunoscute apar ca defecte în producție. Matricea merge în raport, lângă rezultate.

:::

## Capitolul 6: A doua placă: reproductibilitatea {#capitolul-6}

![Fig. 3 — Placa A și placa B: mărimile care depind de placă diferă, cele care depind doar de montaj coincid (valori ilustrative)](/images/sessions/embedded-hil/m4/fig169_a_vs_b.png)
<span class="image-caption">**Fig. 3** — Placa A și placa B: mărimile care depind de placă diferă, cele care depind doar de montaj coincid (valori ilustrative)</span>

Scoți placa A, pui placa B în aceleași găuri ([Sesiunea 18](/ro/sessions/embedded-hil/session-18), [Sesiunea 23](/ro/sessions/embedded-hil/session-23)), refaci pașii 2–5 cu banc_S3-B.json și compari test cu test:

```python
$env:BANC = "banc_S3-B.json"
pytest -v -s --junitxml=raport_S3-B.xml
python raport.py raport_S3-B.xml rezultate_S3-B.csv
python compara_placi.py rezultate_S3-A.csv rezultate_S3-B.csv
"""Compara rezultatele a doua placi, test cu test (reproductibilitatea procedurii)."""
import csv, sys


def incarca(f):
    with open(f, encoding="utf-8") as fh:
        return {r["test"]: r for r in csv.DictReader(fh)}


def compara(a, b):
    diferente = 0
    for test in sorted(set(a) | set(b)):
        sa = a.get(test, {}).get("stare", "LIPSA")
        sb = b.get(test, {}).get("stare", "LIPSA")
        marcaj = "" if sa == sb else "  <-- DIFERIT"
        diferente += sa != sb
        print(f"{test:<45} {sa:<7} {sb:<7}{marcaj}")
    print(f"teste cu rezultat diferit: {diferente}")
    return diferente


if __name__ == "__main__":
    sys.exit(1 if compara(incarca(sys.argv[1]), incarca(sys.argv[2])) else 0)
```

Ce aștepți: **aceleași verdicte** pe toate testele, chiar dacă V(3V3), V(5V) și latența diferă puțin între plăci. Un test care trece pe A și pică pe B indică fie o diferență reală între plăci (de exemplu calibrarea ADC lipsă pe una dintre ele, linia READY o spune), fie un test prea sensibil la mediu.

::: tip 💡 Analogia QualiAdept: rețeta gătită în altă bucătărie

O rețetă bună iese la fel în bucătăria ta și în a vecinului, deși cuptoarele sunt diferite. Dacă iese bine doar la tine, nu ai o rețetă, ai un noroc legat de cuptorul tău. A doua placă e bucătăria vecinului.

:::

## Capitolul 7: Regula de decizie a sesiunii {#capitolul-7}

Ca în [Sesiunea 12](/ro/sessions/embedded-hil/session-12), [Sesiunea 18](/ro/sessions/embedded-hil/session-18) și [Sesiunea 23](/ro/sessions/embedded-hil/session-23), regula se scrie **înainte** de rulare:

| Rezultat | Condiție | Acțiune |
|---|---|---|
| **CONFORM** | toate testele automate trec pe ambele plăci, testul manual trece, verdictele A și B coincid | raportul se arhivează în git, lângă firmware și fișierele bancului; plăcile sunt „bancul de referință” |
| **NECONFORM** | un test pică cu o diferență clar peste toleranță, sau pică pe o singură placă | oprești; cauți întâi în montaj (fișa [Sesiunea 23](/ro/sessions/embedded-hil/session-23)), apoi în configurație (fișierul bancului), apoi în firmware |
| **NECONCLUDENT** | un test pică la limită, sau trece la o rulare și pică la următoarea | repeți de 3 ori; dacă e instabil, îl marchezi și investighezi (zgomot, prag de latență, referință veche) |

::: danger ⚠️ Capcană

Un test instabil nu se „rezolvă” relansând suita până trece și nici lărgind toleranța fără motiv. Se tratează ca în [Sesiunea 19](/ro/sessions/embedded-hil/session-19) (contactul intermitent): reproduci condiția, găsești cauza, iar până atunci testul e marcat și raportat ca instabil.

:::

## Capitolul 8: Raportul ca Lab Note {#capitolul-8}

Ce pui într-un raport de sesiune, ca să fie un Lab Note QualiAdept complet:

| Secțiune | Conținut |
|---|---|
| Identitate | plăcile (etichete, inscripția modulului, [Sesiunea 24](/ro/sessions/embedded-hil/session-24)), versiunea firmware și commit-ul git, versiunea ESP-IDF, data |
| Referința | UT139C (precizia folosită, [Sesiunea 12](/ro/sessions/embedded-hil/session-12)), valorile măsurate în sesiune, fișierele banc_*.json |
| Rezultate | rezumatul raport.py pentru A și B, comparația test cu test |
| Trasabilitate | matricea, cu golurile explicite |
| Abateri | tot ce a diferit de procedură (un rezistor înlocuit, un port schimbat, un test relansat) și motivul |
| Concluzia | verdictul după regula din secțiunea 7 |

::: tip 💡 Analogia QualiAdept: jurnalul de bord

Pilotul nu notează doar „zbor reușit”. Notează avionul, ruta, combustibilul, vremea, orice incident. Peste un an, altcineva poate reconstitui exact zborul. Raportul sesiunii e jurnalul de bord al bancului.

:::

## Capitolul 9: Pe banc {#capitolul-9}

> **🔧 Pe banc: sesiunea completă**
>
> | Pas | Ce faci | Predicție | Ce notezi |
> |---|---|---|---|
> | 1 | pip install pytest; copiezi test_fisa.py, raport.py, compara_placi.py, conftest.py nou și cele două fișiere banc_*.json în folderul teste | — | versiunea pytest |
> | 2 | referința A cu UT139C, scrisă în banc_S3-A.json | valori în predicțiile [Sesiunea 23](/ro/sessions/embedded-hil/session-23) | cele patru valori |
> | 3 | pytest --simulat (cu ambele fișiere de bancă) | tot verde, testul manual sărit | rezultatul |
> | 4 | sesiunea pe placa A, cu --junitxml și raport.py | tot verde | rezumatul; σ ADC; p95 |
> | 5 | sesiunea pe placa B, comparația | aceleași verdicte | diferențele, dacă există |
> | 6 | mutant de montaj: înlocuiești R2 de 47 kΩ cu unul de 39 kΩ (USB jos), fără să schimbi fișierul | pică test_raportul_divizorului și test_adc_intrare | mesajele; apoi refaci montajul |
> | 7 | referință veche: în banc_S3-A.json pui TP2 cu 0,3 V mai mare | pică test_adc_intrare_compatibil_cu_tp2 | mesajul: raportul arată referința folosită |
> | 8 | completezi matricea de trasabilitate și raportul | — | golurile |

::: info 🧠 Pasul 6 față de pasul 6 din Sesiunea 28

În [Sesiunea 28](/ro/sessions/embedded-hil/session-28), un defect de firmware (gpio_set_level șters) a trecut neobservat, pentru că oracolul era auto-raportat. Aici, un defect de montaj (rezistorul greșit) e prins, pentru că oracolul e UT139C, un instrument independent de placă. Diferența dintre cele două nu e calitatea codului de test, ci independența oracolului.

:::

## Capitolul 10: Unghiul QA {#capitolul-10}

#### 🕵️ Ochiul de Tester

- **Procedura e livrabilul, nu rularea.** O sesiune reușită o dată e o întâmplare; procedura scrisă, cu referința, regula de decizie și raportul, poate fi repetată de oricine. E diferența dintre „am testat” și un plan de test executabil.
- **Datele de test au termen de valabilitate.** Referința UT139C e valabilă pentru sesiunea în care a fost măsurată. La fel datele de test dintr-un mediu partajat: dacă nu le refaci, testele compară sistemul cu o realitate veche (pasul 7).
- **Testele normalizate rezistă la mediu.** Raportul divizorului e la fel pe orice placă și pe orice port; tensiunea absolută nu. Un test care verifică un raport sau o proprietate, nu o valoare absolută, e mai puțin instabil când se schimbă mediul.
- **Trasabilitatea arată ce nu testezi.** Matricea cerințe × teste (aici fișă × oracole) e un instrument ISTQB clasic. Valoarea ei e să facă vizibile golurile, ca LED-ul verificat doar prin auto-raportare.
- **Raport standard, cod de ieșire corect.** JUnit XML și codul de ieșire nenul fac ca bancul să se poată lega de orice CI fără cod nou. Metadatele în raport fac rezultatul atribuibil și reproductibil.
- **Reproductibilitatea pe a doua unitate.** Același rezultat pe două plăci arată că procedura testează montajul, nu particularitățile unei plăci. În software: aceeași suită pe două medii (local și CI), sau pe două browsere, ca să separi defectele produsului de cele ale mediului.

## Capitolul 11: Recapitulare și verificare 🎯 {#capitolul-11}

### 11.1 Recapitulare

| Concept | Analogia | Regula | Unde |
|---|---|---|---|
| Sesiunea de test | ITP-ul mașinii | șase pași, criterii scrise înainte | [Capitolul 1](#capitolul-1) |
| Referința în aceeași sesiune | — | V(5V) se măsoară azi, pe același port | [Capitolul 1](#capitolul-1) |
| Fișier de banc pe placă | fișa fiecărui pacient | BANC=banc_S3-A.json / banc_S3-B.json | [Capitolul 3](#capitolul-3) |
| Testul împotriva fișei | două instrumente, același nod | UT139C ca oracol independent | [Capitolul 3](#capitolul-3) |
| Testul de raport | ritmul, nu timpul | depinde doar de montaj | [Capitolul 4](#capitolul-4) |
| Metadatele, JUnit XML | buletinul de analize | cine, ce, când în raport; --junitxml | [Capitolul 4](#capitolul-4) |
| Codul de ieșire | — | nenul la eșec: CI-ul se oprește | [Capitolul 4](#capitolul-4) |
| Trasabilitatea | planul de pază | golurile, nu bifele, sunt informația | [Capitolul 5](#capitolul-5) |
| A doua placă | rețeta în altă bucătărie | aceleași verdicte test cu test | [Capitolul 6](#capitolul-6) |
| Regula de decizie | — | conform / neconform / neconcludent, scrisă înainte | [Capitolul 7](#capitolul-7) |
| Raportul | jurnalul de bord | identitate, referință, rezultate, trasabilitate, abateri | [Capitolul 4](#capitolul-4) |

### 11.2 Verifică-te

Încearcă întâi singur, pe hârtie. Răspunsurile sunt în [Anexă](#anexa); fiecare întrebare are linkul ei.

1\. De ce referința UT139C se măsoară în aceeași sesiune cu suita? [→ răspuns](#raspuns-1)

2\. Ce avantaj are un fișier de configurație per placă față de unul singur? [→ răspuns](#raspuns-2)

3\. De ce test_raportul_divizorului ar trebui să dea același rezultat pe ambele plăci, deși V(5V) diferă? [→ răspuns](#raspuns-3)

4\. Un divizor greșit cu 2 % trece testul de raport. E o greșeală a testului? [→ răspuns](#raspuns-4)

5\. Ce adaugă fixture-ul metadate în raport și de ce? [→ răspuns](#raspuns-5)

6\. De ce raport.py iese cu cod 1 când a picat un test? [→ răspuns](#raspuns-6)

7\. În matricea de trasabilitate, rândul „LED pe GPIO5” are doar o celulă auto-raportată. Ce înseamnă? [→ răspuns](#raspuns-7)

8\. Un test trece pe placa A și pică pe placa B. Ce verifici, în ordine? [→ răspuns](#raspuns-8)

9\. Un test pică o dată din trei rulări. Ce verdict dai și ce faci? [→ răspuns](#raspuns-9)

10\. De ce înlocuirea lui R2 e prinsă de suită, iar ștergerea lui gpio_set_level nu? [→ răspuns](#raspuns-10)

11\. Ce secțiuni are un raport de sesiune complet? [→ răspuns](#raspuns-11)

### 11.3 Ce urmează

Cu această sesiune se încheie Modulul 4. Tabelul de mai jos strânge tot modulul pe o pagină:

![Fig. 4 — Modulul 4 pe o singură pagină: capitolele și oracolul principal al fiecăruia](/images/sessions/embedded-hil/m4/fig170_modul4.png)
<span class="image-caption">**Fig. 4** — Modulul 4 pe o singură pagină: capitolele și oracolul principal al fiecăruia</span>

| Capitol | Ideea esențială | De ținut minte la banc |
|---|---|---|
| **[Sesiunea 24](/ro/sessions/embedded-hil/session-24)** Cip, modul, placă | trei niveluri, fiecare cu limitele lui | GPIO35–37 ocupați (N16R8); pinii de configurare 0, 3, 45, 46; ADC1 pe GPIO1–10; RC pe EN; auto-reset prin DTR/RTS |
| **[Sesiunea 25](/ro/sessions/embedded-hil/session-25)** Uneltele | de la text la octeți în flash; FreeRTOS | ESP-IDF v6.1 prin EIM; sdkconfig în git; tick-ul decide precizia lui vTaskDelay; 8N1 la 115 200 |
| **[Sesiunea 26](/ro/sessions/embedded-hil/session-26)** GPIO | intrarea cu stare definită; vibrația; întreruperi | gpio_config complet; filtru prin numărare PRAG · T; ISR scurtă; testul mutant PRAG = 1 |
| **[Sesiunea 27](/ro/sessions/embedded-hil/session-27)** ADC | cod, zgomot, calibrare, buget de eroare | ADC_ATTEN_DB_12; mediere σ/√N; calibrarea din fabrică + două puncte; „compatibil”, nu „egal” |
| **[Sesiunea 28](/ro/sessions/embedded-hil/session-28)** Protocol și teste | contract cerere–răspuns; pytest + pyserial | o linie, un răspuns, un timeout; fixture-uri session/function; FakePlaca; oracolul auto-raportat |
| **[Sesiunea 29](/ro/sessions/embedded-hil/session-29)** Practic | sesiunea completă, cu raport și placa B | referința în aceeași sesiune; teste normalizate; JUnit XML; trasabilitate; reproductibilitate |

Bancul are acum o placă testată automat, cu un oracol independent pentru ADC (UT139C) și un gol cunoscut pentru pinii digitali. **Modulul 5 — Convertorul de nivel** pornește de la o întrebare practică: cum vorbește placa de 3,3 V cu un circuit de 5 V fără să-și strice pinii ([Sesiunea 23](/ro/sessions/embedded-hil/session-23), alimentarea inversă), cu cele două convertoare de nivel din inventar, analizate ca până acum: ce e înăuntru, unde greșesc și cum le testezi.

Urmează Modulul 5, convertorul de nivel: în [Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET](/ro/sessions/embedded-hil/session-30) vezi de ce placa de 3,3 V nu vorbește direct cu un circuit de 5 V și cum face un singur tranzistor conversia în ambele sensuri.

## Capitolul Bonus: Raportul pe care nu l-a citit nimeni 🕰️ {#capitolul-bonus}

::: info 🧠 Perspectivă
Sesiunea se încheie cu un raport și o decizie. Un raport bun e inutil dacă nu e citit, iar o decizie bună are nevoie de date complete. Primul incident e despre o instalare făcută pe șapte servere din opt, al doilea despre o decizie de zbor sprijinită pe succesele trecute.
:::

### B.1 Knight Capital: codul nou a ajuns pe șapte servere din opt (1 august 2012)

Knight Capital era unul dintre cei mai mari intermediari de pe bursa americană. Pe 1 august 2012, sistemul automat de rutare a ordinelor (SMARS), primind 212 ordine mici de la clienți, a trimis pe piață **milioane de ordine** în aproximativ 45 de minute: peste 4 milioane de tranzacții în 154 de acțiuni. Knight a pierdut **peste 460 de milioane de dolari**.

Ordinul SEC descrie cauza: codul nou trebuia instalat pe toate cele **opt servere** SMARS, dar un tehnician **nu l-a copiat pe unul dintre ele**. Nu a existat o a doua persoană care să verifice instalarea și nici o procedură scrisă care să o ceară. Codul nou refolosea un indicator (flag) care pe vechiul cod activa o funcție abandonată din 2003, „Power Peg”, rămasă pe servere. Pe al optulea server, indicatorul a pornit codul vechi.

Înainte de deschiderea bursei, sistemul trimisese deja **97 de e-mailuri automate** care menționau eroarea „Power Peg disabled”, dar mesajele nu erau proiectate ca alarme și nu le citea nimeni. În timpul incidentului, echipa a dezinstalat codul nou de pe cele șapte servere corecte, ceea ce a agravat situația.

**Legătura cu sesiunea:** compararea plăcilor A și B și versiunea raportată de fiecare (`VER?`, Capitolele 2 și 6) și raportul care oprește sesiunea cu cod de ieșire 1 (Capitolul 4).

**Lecția pentru tester:** După o instalare, verifică pe **fiecare** dispozitiv ce versiune rulează efectiv, nu ce ai trimis. Iar un avertisment automat care nu oprește nimic și nu e citit de nimeni nu e un control: raportul tău trebuie să ducă la o decizie.

*Surse:* [U.S. Securities and Exchange Commission, „In the Matter of Knight Capital Americas LLC”, Release No. 70694 (16 octombrie 2013)](https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf)

### B.2 Columbia: „a mers și data trecută” (2002–2003)

Pe 1 februarie 2003, naveta Columbia s-a dezintegrat la revenirea în atmosferă; au murit cei șapte astronauți. O bucată de spumă izolatoare desprinsă de pe rezervorul extern la lansare lovise bordul de atac al aripii stângi.

Comisia de investigație (CAIB) arată că pierderea de spumă de pe aceeași zonă a rezervorului se mai produsese de cel puțin șase ori, ultima dată pe STS-112, cu trei luni înainte. La analiza de pregătire a zborului STS-113, argumentul pentru continuarea zborurilor s-a bazat pe **succesele anterioare**, fără analiză inginerească, iar două dintre afirmațiile din prezentare erau **incorecte** (designul se schimbase).

O estimare prezentată atunci dădea **99 % probabilitate** ca spuma să nu se mai desprindă. Comisia arată că eșantionul fusese **restrâns** la zborurile de după ultima pierdere cunoscută, excluzând pierderi anterioare, și nu ținea cont de zborurile fără imagini. Socotind toate zborurile, pierderea de spumă din acea zonă apărea la aproximativ **10 %** dintre misiuni.

**Legătura cu sesiunea:** regula de decizie scrisă dinainte (Capitolul 7) și raportul care păstrează toate rulările, inclusiv cele picate (Capitolul 4). Un rezultat nu devine acceptabil pentru că s-a repetat fără consecințe.

**Lecția pentru tester:** Un eșantion ales după rezultatul dorit nu e o dovadă. În Lab Note, păstrează toate rulările și scrie explicit ce lipsește (plăci netestate, rulări fără date). „A mers și data trecută” nu e un criteriu de acceptare.

*Surse:* [Columbia Accident Investigation Board, „Report, Volume I”, capitolul 6: Decision Making at NASA (august 2003)](https://www.globalsecurity.org/space/library/report/2003/caib-report_vol1_chapter6.pdf); [NASA, „Columbia Accident Investigation Board Report: Executive Summary”](https://www.nasa.gov/wp-content/uploads/2024/03/sept4-caib-report-executive-summary.pdf)

## Anexă: Răspunsurile de la „Verifică-te” 🔑 {#anexa}

::: info 🧠 Perspectivă
Răspunsurile de mai jos arată un drum de rezolvare, nu singurul. Dacă ai ajuns la același rezultat pe altă cale, compară-le: de multe ori a doua cale e o verificare bună pentru prima.
:::

### A.1 Întrebarea 1 {#raspuns-1}

*De ce referința UT139C se măsoară în aceeași sesiune cu suita?*

V(5V) și tensiunile derivate depind de port, cablu și consumul laptopului. O referință veche compară placa cu valori care nu mai sunt adevărate.

### A.2 Întrebarea 2 {#raspuns-2}

*Ce avantaj are un fișier de configurație per placă față de unul singur?*

Fiecare placă își are valorile ei de referință; nu le amesteci, iar raportul poate spune exact ce fișier a folosit.

### A.3 Întrebarea 3 {#raspuns-3}

*De ce test_raportul_divizorului ar trebui să dea același rezultat pe ambele plăci, deși V(5V) diferă?*

Raportul k depinde doar de rezistori (montaj), nu de tensiunea portului: e o mărime normalizată.

### A.4 Întrebarea 4 {#raspuns-4}

*Un divizor greșit cu 2 % trece testul de raport. E o greșeală a testului?*

Nu: toleranța testului e de ~4 %, impusă de eroarea ADC-ului (±50 mV la pin) și a referinței. Sub ea, defectul nu poate fi deosebit de eroarea normală.

### A.5 Întrebarea 5 {#raspuns-5}

*Ce adaugă fixture-ul metadate în raport și de ce?*

Placa, fișierul bancului, linia READY, referința UT139C și data: fără ele, rezultatele nu pot fi atribuite unei plăci, unui firmware și unei sesiuni.

### A.6 Întrebarea 6 {#raspuns-6}

*De ce raport.py iese cu cod 1 când a picat un test?*

Ca un pipeline CI să oprească etapa și s-o marcheze roșie automat.

### A.7 Întrebarea 7 {#raspuns-7}

*În matricea de trasabilitate, rândul „LED pe GPIO5” are doar o celulă auto-raportată. Ce înseamnă?*

Un gol de acoperire: nicio verificare independentă a pinului. Un defect care lasă pinul nemișcat, dar starea internă corectă, trece neobservat ([Sesiunea 28](/ro/sessions/embedded-hil/session-28)) până la analizorul logic (Modulul 7).

### A.8 Întrebarea 8 {#raspuns-8}

*Un test trece pe placa A și pică pe placa B. Ce verifici, în ordine?*

Linia READY (calibrarea ADC, versiunea), fișierul bancului B (referința la zi), montajul plăcii B în aceleași găuri, apoi dacă testul e prea sensibil la mediu.

### A.9 Întrebarea 9 {#raspuns-9}

*Un test pică o dată din trei rulări. Ce verdict dai și ce faci?*

Neconcludent: îl marchezi ca instabil și cauți cauza (zgomot, prag, referință), nu relansezi până trece și nu lărgești toleranța fără motiv.

### A.10 Întrebarea 10 {#raspuns-10}

*De ce înlocuirea lui R2 e prinsă de suită, iar ștergerea lui gpio_set_level nu?*

Pentru R2, oracolul e UT139C, independent de placă. Pentru LED, oracolul e placa însăși (LED?), care raportează starea internă, nu tensiunea pinului.

### A.11 Întrebarea 11 {#raspuns-11}

*Ce secțiuni are un raport de sesiune complet?*

Identitate (plăci, firmware, commit, ESP-IDF, data), referința, rezultatele A și B și comparația, trasabilitatea cu golurile, abaterile de la procedură și concluzia după regula de decizie.

---

- ⬅️ [Sesiunea 28: Comunicarea serială și primul test automat: pytest + pyserial](/ro/sessions/embedded-hil/session-28)
- ➡️ **Sesiunea următoare:** [Sesiunea 30: Problema nivelurilor și convertorul bidirecțional cu MOSFET](/ro/sessions/embedded-hil/session-30)
