---
title: "Anul Nou în producție: cum testezi un release pe care nu-l poți amâna?"
description: "Un plan de test de Revelion pentru testeri: 25 de ore de miezuri ale nopții, secunde intercalare, capcana YYYY din ultima săptămână din 2026, ziua sărită de Samoa, un test de spike cu k6 și un raport cu buguri de dată ajunse deja în producție."
ogImage: "/images/articles/new-year-in-production-og-ro.jpg"
---

# Anul Nou în producție: cum testezi un release pe care nu-l poți amâna?

*Un articol de Revelion pentru testeri: un singur release, 25 de ore de miezuri ale nopții și o listă de buguri de dată care au ajuns deja în producție.*

*Publicat de George Datcu • 31 Decembrie 2026 • 20 min lectură*

---

## Cerința vine de la Product Owner

Orice release începe cu o cerință. Aceasta are cea mai mare bază de utilizatori dintre toate release-urile din lume:

> **Ca** omenire,
> **vreau** ca anul să se schimbe din 2026 în 2027,
> **pentru ca** sistemele de calendar, contractele, facturile și artificiile să fie de acord.
> **Termen:** miezul nopții.
> **Notă de la PO:** termenul e stabilit de rotația Pământului și nu poate fi mutat.

Un developer citește asta și se gândește „e doar `year + 1`”. Un tester o citește și începe o listă:

- Miezul nopții unde? Al cui miez al nopții vine primul și al cui vine ultimul?
- Ce se întâmplă dacă un minut are 61 de secunde? Sau 59?
- În ce an e 1 ianuarie? (Anul ăsta e o întrebare-capcană. Ajungem și acolo.)
- Ce faci dacă o țară decide să sară peste o zi?
- Ce se întâmplă când toată lumea apasă Send în același moment?

Acesta e planul de test. Să luăm întrebările pe rând.

---

## Pasul 1: Cerințele non-funcționale (fereastra de release)

Anul Nou nu se livrează o singură dată. Se livrează câte un miez al nopții pe rând, de la est la vest.

Primul loc locuit care ajunge la miezul nopții este Kiritimati, în Insulele Line din Kiribati (UTC+14), la **10:00 UTC pe 31 decembrie**. Ultimele locuri locuite sunt Samoa Americană și Niue (UTC−11), la **11:00 UTC pe 1 ianuarie**: un val de 25 de ore peste lumea locuită ([Mappr](https://www.mappr.co/new-years-eve-around-the-world/)). Kiritimati e primul abia din 1995, când Kiribati și-a mutat insulele estice peste linia de schimbare a datei, ca toată țara să aibă aceeași dată ([Wikipedia: Time in Kiribati](https://en.wikipedia.org/wiki/Time_in_Kiribati)).

![Grafic lollipop cu ora UTC la care sosește miezul nopții local în zece locuri, de la Kiritimati la 10:00 UTC pe 31 decembrie până la Samoa Americană la 11:00 UTC pe 1 ianuarie](/images/articles/new-year-midnight-wave-ro.svg)

*Figura 1. Lansarea lui 2027. București, unde a fost scris acest articol, e marcat cu verde. Fusurile de jumătate și sfert de oră, ca India (UTC+5:30) și Nepal (UTC+5:45), adaugă valuri între ore.*

| Metrică | Valoare | Echivalent QA |
|---|---|---|
| Fereastra de release | 25 de ore | durata rollout-ului |
| Primii utilizatori | Kiritimati, 10:00 UTC pe 31 dec. | grupul canary |
| Ultimii utilizatori | Samoa Americană și Niue, 11:00 UTC pe 1 ian. | ultima cohortă |
| Deploy-uri | câte unul pe fus orar, plus fusurile de :30 și :45 | rollout etapizat |
| Plan de rollback | niciunul | niciunul |

Acum, fizica. Miezul nopții solar, momentul în care Soarele e exact de partea cealaltă a planetei față de tine, e o linie care înconjoară Pământul o dată la 24 de ore. La ecuator se mișcă cu 40.075 km ÷ 24 h ≈ **464 m/s**, de aproximativ 1,35 ori viteza sunetului. Mai departe de ecuator cercul e mai mic, deci linia încetinește. La latitudinea Bucureștiului (44,4° N) se mișcă cu 464 × cos 44,4° ≈ **331 m/s**, aproape exact viteza sunetului în aer la 0 °C. În București, miezul nopții solar merge cu Mach 1.

Doar că Anul Nou nu merge pe linia aceea. Miezul nopții civil ajunge într-un fus orar întreg deodată: la 22:00 UTC aterizează în același moment în București, Helsinki, Atena, Kiev și Cairo, apoi așteaptă o oră până la următorul fus. Fizica e continuă; release-ul se livrează în loturi de câte o oră. Ca majoritatea deploy-urilor.

![Animație: un ceas UTC merge de la 10:00 pe 31 decembrie până la 11:00 pe 1 ianuarie, iar unsprezece locuri trec din 2026 în 2027 câte un fus orar pe rând, cu Bucureștiul în verde](/images/articles/new-year-anim-midnight-wave-ro.gif)

*Animația 1. Aceeași lansare, în mișcare. Între valuri nu se întâmplă nimic, apoi un fus orar întreg trece în 2027 deodată.*

---

## Pasul 2: Fizica pe post de oracol de test

Un **oracol de test** îți spune care e rezultatul corect. Pentru Anul Nou, oracolul e ceasul. Problema e că avem două ceasuri și nu se pun de acord.

### 2.1 Pământul e un ceas flaky

UTC e ținut de ceasuri atomice. Ziua, așa cum o vede Soarele, e ținută de rotația Pământului, care nu e perfect regulată. Când diferența dintre cele două (UT1 − UTC) e estimată să se apropie de 0,9 secunde, cei care țin timpul adaugă o **secundă intercalară** ([BIPM, Rezoluția 4 CGPM 2022](https://www.bipm.org/en/cgpm-2022/resolution-4)). Din 1972 încoace, toate au fost adăugate, niciuna scoasă ([Agnew, Nature 2024](https://www.nature.com/articles/s41586-024-07170-0)).

Ultima a picat fix în noaptea de Revelion: **31 decembrie 2016, 23:59:60**. Un minut cu 61 de secunde. Ultimul minut din anul ăsta va fi unul normal: IERS a confirmat în iulie că la sfârșitul lui decembrie 2026 nu se adaugă nicio secundă intercalară ([IERS Bulletin C 72](https://datacenter.iers.org/data/16/bulletinc-072.txt)).

La Cloudflare, codul serverului DNS scris în Go măsura cât timp le ia resolverelor upstream să răspundă, scăzând două citiri ale ceasului sistemului. În timpul secundei intercalare, timpul a părut să meargă înapoi, așa că unele durate au ieșit **negative**. Valorile acestea au ajuns mai târziu în `rand.Int63n()`, care dă panic la un argument negativ. La vârf, aproximativ 0,2% din interogările DNS au fost afectate, iar impactul s-a încheiat până la 06:45 UTC pe 1 ianuarie. Rezumatul Cloudflare despre cauza principală: convingerea că timpul nu poate merge înapoi ([Cloudflare](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/)).

În termeni de QA: **„timpul merge înapoi” face parte din datele tale de test.** Dacă codul tău scade două timestamp-uri, testează ce se întâmplă când al doilea e mai devreme.

Și industria a învățat lecția. Go 1.9 (august 2017) i-a dat lui `time.Now()` o citire monotonă, așa că diferența dintre două valori rămâne corectă chiar dacă ceasul sistemului sare ([Go 1.9 release notes](https://go.dev/doc/go1.9)), iar serviciul public de timp al Google nu repetă o secundă: o „întinde” pe 24 de ore ([Google](https://developers.google.com/time/smear)). În Java, aceeași lecție înseamnă `System.nanoTime()` pentru durate, nu `System.currentTimeMillis()`.

Povestea nu s-a terminat. În 2022, Conferința Generală de Măsuri și Greutăți a decis ca diferența permisă între cele două ceasuri să fie mărită în 2035 sau mai devreme, ceea ce în practică pune capăt secundelor intercalare ([BIPM](https://www.bipm.org/en/cgpm-2022/resolution-4)). Până atunci, Pământul ne-ar putea forța o premieră: rotația lui s-a accelerat, iar un studiu din 2024 publicat în *Nature* spune că UTC, așa cum e definit acum, ar avea nevoie de o secundă intercalară **negativă** până în 2029. Topirea gheții din Groenlanda și Antarctica încetinește Pământul și a amânat momentul acela, dar nu l-a eliminat ([Agnew, Nature 2024](https://www.nature.com/articles/s41586-024-07170-0)).

O secundă intercalară negativă înseamnă un minut cu **59 de secunde**: după 23:59:58 vine direct 00:00:00. Niciun sistem din producție n-a văzut așa ceva. Asta e definiția unui caz-limită netestat.

![Animație: ultimul minut din 2016 se umple până la 61 de secunde, în timp ce ceasul unui server repetă 23:59:59, așa că un request care a durat 0,5 secunde e măsurat ca −0,5 secunde după ceasul sistemului; apoi un minut de 59 de secunde în care 23:59:59 e sărită](/images/articles/new-year-anim-leap-seconds-ro.gif)

*Animația 2. O secundă intercalară pozitivă transformă un request de 0,5 secunde în −0,5 secunde pe ceasul sistemului. Una negativă șterge cu totul 23:59:59.*

### 2.2 Sunet, lumină și numărătoarea inversă eventual consistentă

Stai la 1 km de artificii. Lumina ajunge la tine în aproximativ 3 microsecunde; bubuitura, în aproximativ 3 secunde (sunetul merge cu ~343 m/s la 20 °C și cu ~331 m/s la 0 °C). Deci cerul e cu câteva secunde înaintea coloanei sonore.

Televizorul tău poate fi și mai în urmă. Transmisiunile live prin HLS sunt tăiate în segmente, iar specificația HLS le spune player-elor să nu pornească mai aproape de trei durate de segment față de capătul live ([RFC 8216](https://www.rfc-editor.org/info/rfc8216/)). Cu HLS standard și segmentele de 6 secunde recomandate de Apple ([Apple](https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices)), asta înseamnă cel puțin 18 secunde de întârziere, înainte să socotim encodarea și rețeaua. Low-latency HLS există tocmai ca să micșoreze diferența asta. De aceea un vecin cu antenă poate striga „La mulți ani” în timp ce pe stream-ul tău e încă 23:59:40.

În termeni de QA: **numărătoarea ta inversă e eventual consistentă.** Fiecare utilizator vede miezul nopții, doar că nu în același moment. Dacă produsul tău are un moment „live” (o reducere, o tragere la sorți, un termen-limită), decide care ceas e sursa de adevăr și testează cu celelalte rămase în urmă.

### 2.3 Ziua care n-a existat

Pe 29 decembrie 2011, Samoa și Tokelau s-au mutat de cealaltă parte a liniei de schimbare a datei, ca să se alinieze cu partenerii comerciali. La miezul nopții de joi, 29 decembrie, au sărit direct la sâmbătă, **31 decembrie**. Vinerea de 30 decembrie 2011 nu a existat acolo ([BBC](https://www.bbc.com/news/world-asia-16351377)).

Baza de date a fusurilor orare știe asta. Codul tău o știe doar dacă întrebi cum trebuie. În Python, `datetime(2011, 12, 29, 23, 59, tzinfo=ZoneInfo("Pacific/Apia")) + timedelta(minutes=1)` întoarce `2011-12-30 00:00-10:00`. E momentul corect, dar cu o dată care n-a existat în Apia: tipărește-l pe o factură și scrie 30 decembrie. Capcana adevărată vine abia acum. În interiorul aceluiași fus orar, Python compară și scade după ceasul local, așa că 31 decembrie 00:00 minus 29 decembrie 23:59 dă **o zi și un minut**, deși a trecut un singur minut. Convertește în UTC înainte să aduni, să scazi sau să compari și obții `2011-12-31 00:00+14:00` și un minut. Java o ia pe partea cealaltă: îi ceri lui `ZonedDateTime` 30 decembrie 2011, ora 10:00, în `Pacific/Apia` și nu dă nicio eroare. Îți mută frumos întâlnirea la 10:00 pe 31 decembrie, „mai târziu cu lungimea golului” ([documentația Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html)). Ambele limbaje aleg același moment, 20:00 UTC. Niciunul nu respinge data. Tabelele de offset-uri scrise de mână nu știu nimic din toate astea.

![Animație: în Apia, joi 29 decembrie 2011 e urmată direct de sâmbătă 31 decembrie; vinerea e tăiată, apoi apar rezultatele adunării și scăderii naive din Python, ale lui Python prin UTC și ale lui Java](/images/articles/new-year-anim-samoa-ro.gif)

*Animația 4. O zi sărită, patru rezultate: o dată care n-a existat, un minut măsurat ca o zi, răspunsul corect și mutarea discretă a lui Java pe 31 decembrie.*

În termeni de QA: **„orice dată există” e o presupunere.** Testează cu baza de date IANA a fusurilor orare, nu cu offset-uri tastate de cineva, și fă calculele în UTC.

Asta înseamnă că nota PO-ului a greșit de două ori. Miezul nopții nu e stabilit de rotația Pământului, cel puțin nu direct: secundele vin de la ceasuri atomice, Pământul doar le corectează prin secundele intercalare, iar o lege decide ce offset folosește țara ta. Și poate fi mutat: Samoa l-a mutat cu o zi întreagă. O cerință care spune „nu poate fi mutat” merită și ea testată.

---

## Pasul 3: Planul de test

### 3.1 Scenariile de acceptanță (Gherkin, în română)

```gherkin
# language: ro
Funcționalitate: Schimbarea anului

  Scenariu: Ultima secundă a anului
    Dat fiind ceasul serverului setat la 2026-12-31 23:59:59 în Europe/Bucharest
    Când trece o secundă
    Atunci data afișată este 1 ianuarie 2027
    Și următorul număr de factură este 2027-0001

  Scenariu: O dată care nu există
    Dat fiind un utilizator cu fusul orar Pacific/Apia
    Când programează o întâlnire pe 30 decembrie 2011 la 10:00
    Atunci programarea este respinsă cu mesajul „Această dată nu există în fusul tău orar”

  Scenariu: Ceasul sare înapoi
    Dat fiind un request a cărui durată se măsoară
    Când ceasul sistemului este dat înapoi cu o secundă în timpul request-ului
    Atunci durata înregistrată este zero sau mai mare
```

Al treilea scenariu e bug-ul Cloudflare scris ca test. Trece doar dacă codul măsoară duratele cu un ceas monoton, nu cu două citiri ale ceasului sistemului. Al doilea scenariu pică implicit și în Python, și în Java. Ba chiar aleg același moment. Python îl etichetează 30 decembrie, o dată care n-a existat; Java îl etichetează 31 decembrie. Respingerea e o decizie pe care trebuie s-o scrie cineva.

### 3.2 Valorile limită pentru date

Oricine a trecut prin ISTQB știe că bugurile stau la limite. Pentru date, limitele sunt bine cunoscute și tot prind echipe în fiecare an:

| Limita | Ce s-a stricat | Rezultat |
|---|---|---|
| 31 dec. 1999 → 1 ian. 2000 | Anii din două cifre: „00” citit ca 1900 | Y2K: aproximativ 300 de miliarde de dolari cheltuiți la nivel mondial pe corecturi și puține eșecuri majore ([Britannica](https://www.britannica.com/technology/Y2K-bug)) |
| Ziua 366 a unui an bisect | Playerele Microsoft Zune 30GB au înghețat pe 31 decembrie 2008; un driver de ceas nu trata corect anul bisect ([CNET](https://www.cnet.com/culture/i-woke-up-this-morning-and-my-zune-was-gone/)) | Și-au revenit singure pe 1 ianuarie |
| 1 și 2 ianuarie | Alarmele unice de pe iPhone n-au sunat pe 1–2 ianuarie 2011; Apple a spus că vor funcționa din nou de pe 3 ianuarie ([The Guardian](https://www.theguardian.com/technology/2011/jan/03/iphone-glitch-new-year-alarm-calls)) | Mulți oameni au dormit peste ora stabilită |
| 23:59:60 | Cloudflare DNS, 1 ianuarie 2017 (mai sus) | Încheiat până la 06:45 UTC |
| 19 ian. 2038, 03:14:07 UTC | `time_t` pe 32 de biți cu semn se termină; o secundă mai târziu sare la 13 decembrie 1901 ([Wikipedia: Year 2038 problem](https://en.wikipedia.org/wiki/Year_2038_problem)) | Încă în viitor |

![Cronologie a bugurilor de dată și a schimbărilor de oră din 1995 până în 2038: Kiribati mută linia de dată, Y2K, Zune, alarmele iOS, Samoa sare peste o zi, bug-ul YYYY de la Twitter, secunda intercalară de la Cloudflare, capcana celor 53 de săptămâni de anul acesta, o posibilă secundă intercalară negativă, sfârșitul secundelor intercalare și Y2038](/images/articles/new-year-date-bugs-ro.svg)

*Figura 2. Roșu: buguri ajunse în producție. Albastru: schimbări de calendar sau de oră. Verde: pregătit la timp. Gri: încă în viitor.*

Y2K e rândul interesant. E cel mai bine testat bug din istorie și, tocmai pentru că testarea a funcționat, mulți și-l amintesc acum ca pe un bug care n-a existat. Așa arată un QA reușit văzut din afară: nu s-a întâmplat nimic.

### 3.3 Capcana activă săptămâna asta: YYYY

În pattern-urile de dată din Java, `yyyy` e anul calendaristic. `YYYY` e **anul săptămânii** (week-based year): anul căruia îi aparține *săptămâna* curentă. Cele două coincid aproape tot anul și diferă în zilele din jurul Anului Nou.

Pe 29 decembrie 2014, un `YYYY` a făcut serverele Twitter să creadă că e deja 2015, iar mulți utilizatori de Android au fost delogați timp de aproximativ cinci ore ([The Guardian](https://www.theguardian.com/technology/2014/dec/29/twitter-2015-date-bug)). Error Prone, de la Google, a adăugat o verificare pentru asta în ianuarie 2015 și a dat incidentul drept motiv ([commit Error Prone](https://github.com/google/error-prone/commit/5ea72787ddbf4e763858a2b7221c957c0e22c955)).

Anul acesta capcana e mai largă decât de obicei. 1 ianuarie 2026 a fost joi, deci 2026 are **53 de săptămâni ISO**, iar săptămâna ISO 53 ține de luni, 28 decembrie 2026, până duminică, 3 ianuarie 2027. Ce an greșit primești depinde de regulile de săptămână ale locale-ului, pe care Java le ia din datele Unicode CLDR ([CLDR weekData](https://github.com/unicode-org/cldr-json/blob/main/cldr-json/cldr-core/supplemental/weekData.json)):

```java
// Reguli ISO (începe luni, minimum 4 zile în săptămâna 1), de ex. Locale.GERMANY:
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.GERMANY).format(LocalDate.of(2027, 1, 1)); // "2026-01-01"
// Reguli SUA (începe duminică, săptămâna 1 = cea care conține 1 ianuarie):
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US).format(LocalDate.of(2026, 12, 28));     // "2027-12-28"
// Începe luni, săptămâna 1 = cea care conține 1 ianuarie, de ex. România:
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.forLanguageTag("ro-RO")).format(LocalDate.of(2026, 12, 31)); // "2027-12-31"
// Ce ai vrut de fapt:
DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.GERMANY).format(LocalDate.of(2027, 1, 1)); // "2027-01-01"
```

Așadar, aceeași linie de cod are trei buguri diferite. Pe un server cu locale SUA, datele de la 27 la 31 decembrie 2026 apar ca 2027. Pe un server cu locale românesc, la fel datele de la 28 la 31 decembrie. Pe unul german sau britanic, datele de la 1 la 3 ianuarie 2027 apar ca 2026. Dacă citești asta pe 31 decembrie, primele două s-ar putea să fie deja în log-urile tale.

![Animație: pentru fiecare zi de la 26 decembrie 2026 la 5 ianuarie 2027, numărul săptămânii ISO, yyyy și YYYY cu Locale.US, Locale.GERMANY și ro-RO; anii greșiți sunt marcați cu roșu](/images/articles/new-year-anim-yyyy-locales-ro.gif)

*Animația 3. Același pattern, trei locale-uri: SUA greșește anul în 5 zile, România în 4, Germania în 3.*

Testul e ieftin: formatează fiecare dată de la 20 decembrie la 10 ianuarie, în fiecare locale cu care rulează serverele tale, și compară `YYYY` cu `yyyy`. Și mai bine, adaugă o verificare statică (Error Prone are una), ca `YYYY` să nu poată ajunge în `main` fără un motiv.

### 3.4 Testezi miezul nopții fără să aștepți miezul nopții

Nu trebuie să stai treaz până la 00:00 ca să testezi trecerea în anul nou. Controlează ceasul.

În Playwright, instalează un ceas fals înainte să se încarce pagina și alege fusul orar pentru fiecare test:

```ts
import { test, expect } from '@playwright/test';

test.use({ timezoneId: 'Pacific/Kiritimati' }); // primii utilizatori care văd 2027

test('numărătoarea inversă trece la 2027', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-31T23:59:58+14:00') });
  await page.goto('/countdown');
  await page.clock.runFor(3000);
  await expect(page.getByTestId('year')).toHaveText('2027');
});
```

Pe backend, injectează un `java.time.Clock` în loc să apelezi direct `Instant.now()`. Atunci un test poate porni cu o secundă înainte de miezul nopții în București:

```java
Clock lastSecond = Clock.fixed(Instant.parse("2026-12-31T21:59:59Z"), ZoneId.of("Europe/Bucharest"));
```

Un ceas fix nu se mișcă niciodată. Pentru secunda de după, folosește `Clock.offset(lastSecond, Duration.ofSeconds(1))`.

O limită de știut: un ceas fals merge înainte exact cum îi spui tu. Nu inventează o secundă intercalară și nici un pas înapoi. Pentru asta, scrie singur pasul înapoi în test, ca în al treilea scenariu Gherkin.

### 3.5 Testul de încărcare: vârful de la miezul nopții

Miezul nopții e și cel mai mare vârf de trafic din tot anul pentru multe sisteme de mesagerie. În noaptea de Revelion din 2016, utilizatorii WhatsApp au trimis **63 de miliarde de mesaje** în 24 de ore, cea mai aglomerată zi de până atunci ([Vox](https://www.vox.com/2017/1/7/14196220/whatsapp-new-years-messaging-record-facebook)), iar un an mai târziu, 75 de miliarde ([Android Police](https://www.androidpolice.com/2018/01/04/whatsapp-users-sent-impressive-75-billion-messages-new-years-eve/)). Cifra din 2016 înseamnă în medie aproximativ 730.000 de mesaje pe secundă, iar traficul nu e mediu: are vârfuri în minutele de după fiecare miez al nopții local.

Iată forma acelei nopți, ca test de spike k6 la scară redusă. VU-urile sunt utilizatorii care trimit urări; sistemul testat e API-ul de mesagerie.

```javascript
// midnight-spike.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    midnight_spike: {
      executor: 'ramping-arrival-rate',
      startRate: 1000,
      timeUnit: '1s',
      preAllocatedVUs: 2500,
      maxVUs: 6000,
      stages: [
        { target: 1000, duration: '9m' },  // 23:50–23:59, o seară obișnuită
        { target: 10000, duration: '1m' }, // 23:59, toată lumea pune mâna pe telefon
        { target: 10000, duration: '2m' }, // 00:00–00:02, „La mulți ani” pentru toată lumea
        { target: 1000, duration: '5m' },  // câștigă artificiile
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    dropped_iterations: ['count==0'],
  },
};

export default function () {
  const res = http.post('https://chat.example/api/messages', JSON.stringify({ text: 'La mulți ani' }), {
    headers: { 'Content-Type': 'application/json' },
  });
  check(res, { 'mesaj acceptat': (r) => r.status === 201 });
}
```

De câte VU-uri are nevoie k6? Legea lui Little: concurența = rata de sosire × timpul per request. La 10.000 de request-uri pe secundă și aproximativ 200 ms fiecare, asta înseamnă 10.000 × 0,2 = **2.000 de VU-uri** ocupate la vârf, așa că scriptul pre-alocă 2.500, cu o marjă. `maxVUs` vine din threshold, nu din medie: un API care răspunde în puțin sub 500 ms tot trece de `p(95)<500`, iar la viteza asta k6 are nevoie de cel puțin 10.000 × 0,5 = **5.000 de VU-uri**. Acesta e minimul, nu dimensiunea: legea lui Little numără toată iterația, iar `http_req_duration` lasă pe dinafară conectarea și handshake-ul TLS ([documentația k6](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/)), pe care fiecare VU nou le plătește chiar în mijlocul vârfului. Așa că scriptul permite 6.000. Cu mai puțin de 5.000, un API care e în regulă îți pică testul. Dacă `dropped_iterations` nu e zero, află de ce înainte să citești orice altceva: fie k6 a rămas fără VU-uri (ai testat generatorul de încărcare), fie API-ul a încetinit destul cât să țină toate VU-urile în așteptare (ai găsit bottleneck-ul).

Și ține minte Figura 1: noaptea reală nu e un singur vârf, ci un vârf pe oră, plus fusurile de :30 și :45. Testează cel mai mare val pentru utilizatorii *tăi*, pe care îl citești din datele tale de producție, nu de pe o hartă a lumii.

---

## Pasul 4: Monitorizarea în producție

Anul Nou are cel mai bun canary release din lume și e gratuit. Kiritimati ajunge la miezul nopții la 10:00 UTC pe 31 decembrie: cu douăsprezece ore înaintea Bucureștiului, cu nouăsprezece înaintea New Yorkului. Dacă codul tău cu date are de gând să se strice, se strică întâi pentru utilizatorii din UTC+14, UTC+13 și Australia, cât cea mai mare parte a echipei e încă trează și treză.

Așa că pune regiunile acestea pe dashboard pe 31 decembrie: erori, autentificări, plăți eșuate, tot ce depinde de data de azi. Apoi urmărește fiecare val pe măsură ce se mută spre vest. O problemă prinsă la valul din Auckland e un fix livrat înainte de valul din Londra.

O limită: canary-ul acesta acoperă doar codul care rulează pe ceasul utilizatorului, cum ar fi aplicațiile, browserele și orice citește fusul orar al utilizatorului. Codul care rulează pe ceasul serverului (job-uri batch, numerotarea facturilor, rotirea log-urilor, `YYYY` din raportul de bug de mai jos) schimbă anul la miezul nopții serverului, tot deodată, iar Kiritimati nu-ți spune nimic despre el. Bugurile `YYYY` pe locale-urile SUA și românesc nici nu așteaptă miezul nopții: au pornit pe 27 și 28 decembrie. Pentru partea de server, canary-ul e un mediu de staging al cărui ceas îl muți pe rând de la 27 decembrie la 4 ianuarie.

---

## Pasul 5: Raportul de bug

![Rulare în stil Playwright: 7 teste, 4 eșuate (ziua 366, alarma de 1 ianuarie, YYYY în ultima săptămână, secunda intercalară), 2 trecute (23:59:59 plus o secundă, anii din două cifre) și 1 sărit (time_t pe 32 de biți după 2038)](/images/articles/new-year-test-report-ro.svg)

*Figura 3. Rularea completă a suitei. Fiecare eșec din ea s-a întâmplat deja unui produs real.*

> **BUG-0101: Facturile emise pe 1 ianuarie 2027 sunt datate 2026**
>
> **Severitate:** High (departamentul financiar o să-l găsească înaintea ta)
> **Prioritate:** Urgent (se repară singur pe 4 ianuarie, ceea ce nu e un fix)
> **Mediu:** Producție (reprodus în staging), server de aplicație cu `Locale.GERMANY` și fusul orar `Europe/Bucharest`
>
> **Pași de reproducere:**
> 1. În staging, setează ceasul serverului la 2027-01-01 10:00 Europe/Bucharest.
> 2. Emite o factură.
> 3. Citește data și numărul facturii.
>
> **Rezultat așteptat:** `2027-01-01`, numărul `2027-0001`.
> **Rezultat obținut:** `2026-01-01`, numărul continuă secvența din 2026.
>
> **Cauza:** pattern-ul de dată folosește `YYYY` (anul săptămânii) în loc de `yyyy`. 1 ianuarie 2027 face parte din săptămâna ISO 53 a lui 2026.
>
> **Legat de:** incidentul Twitter din 29 decembrie 2014 (același pattern: a început la 00:00 UTC, luni, 29 decembrie, exact când anul săptămânii care începe lunea trece în 2015).
>
> **Notă:** cu `ro-RO` în loc de `Locale.GERMANY`, același cod ar fi datat cu 2027 facturile din 28–31 decembrie 2026. Același bug, altă săptămână.

---

## Verdictul: poți livra Anul Nou fără buguri?

Spre deosebire de noaptea de livrări a lui Moș Crăciun, release-ul acesta chiar are loc cu fizica pe care o cunoaștem. Ceasurile atomice sunt scheduler-ul și n-au ratat niciodată un termen. Pământul are drept de vot doar prin secundele intercalare. Singura parte care poate pica e codul nostru.

Iar codul nostru are un istoric. Fiecare eșec din Figura 3 a ajuns la utilizatori reali și niciunul nu era greu de testat. Erau ușor de uitat, pentru că limita revine doar o dată pe an, iar oamenii care își amintesc bug-ul de anul trecut au plecat de multe ori din echipă.

Așa că răspunsul cinstit e: nu poți demonstra că nu are buguri, dar poți face ca totul să fie plictisitor. Testează limitele săptămâna asta, pune Kiritimati pe dashboard și ia Y2K drept model. Cel mai bun bug de dată e cel pe care nu și-l amintește nimeni, pentru că n-a ajuns niciodată în producție.

---

## Ce luăm de aici, ca testeri

1. **Clarifică „miezul nopții” înainte să-l testezi.** Un singur termen a devenit 25 de ore de termene în momentul în care am întrebat „miezul nopții cui?”.
2. **Timpul poate merge înapoi**, iar într-o zi un minut ar putea avea 59 de secunde. Pune ambele cazuri în datele de test și măsoară duratele cu un ceas monoton.
3. **Folosește baza de date a fusurilor orare, nu offset-uri scrise de mână.** Țările își schimbă ceasurile, iar unele sar peste zile întregi. Apoi fă calculele în UTC: baza de date singură nu te oprește să tipărești o dată care n-a existat sau să măsori un minut ca pe o zi.
4. **`YYYY` nu e `yyyy`.** Testează zilele din jurul Anului Nou în fiecare locale pe care îl rulezi, inclusiv `ro-RO`, și blochează `YYYY` cu o verificare statică.
5. **Controlează ceasul în teste**, în loc să aștepți miezul nopții adevărat.
6. **Testează vârful, nu media**, și ține minte că e câte un vârf pentru fiecare fus orar.
7. **Folosește primele fusuri orare drept canary pentru codul de pe client**, iar pentru codul de pe server, un ceas de staging pe care îl treci peste granița dintre ani. Pacificul îți dă cam douăsprezece ore de avertizare înaintea Bucureștiului, dar doar pentru codul care rulează pe ceasul utilizatorului.

La mulți ani și release-uri liniștite.

---

**Vrei să exersezi pe bune?** Pe QualiAdept găsești [Simulatorul ISTQB CTFL v4.0](/ro/sessions/masterclass-qa-manual/istqb-simulator), cu peste 3.880 de întrebări, și cursuri de [test design](/ro/sessions/masterclass-qa-manual/syllabus), [security testing](/ro/sessions/security-testing-owasp/syllabus) și [Playwright](/ro/sessions/premium/typescript-playwright/syllabus) (unele PRO), în română și engleză. 9 din 11 cursuri sunt gratuite. Anul Nou e inclus, fără cost suplimentar.

*— George Datcu*

---

### Surse

- [How and why the leap second affected Cloudflare DNS – Cloudflare](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/)
- [Resolution 4 of the 27th CGPM (2022), on the future of UTC – BIPM](https://www.bipm.org/en/cgpm-2022/resolution-4)
- [A global timekeeping problem postponed by global warming – Agnew, Nature (2024)](https://www.nature.com/articles/s41586-024-07170-0)
- [Bulletin C 72: no leap second at the end of December 2026 – IERS](https://datacenter.iers.org/data/16/bulletinc-072.txt)
- [Go 1.9 release notes: transparent monotonic time – The Go Project](https://go.dev/doc/go1.9)
- [Leap smear – Google Public NTP](https://developers.google.com/time/smear)
- [Samoa and Tokelau skip a day for dateline change – BBC News](https://www.bbc.com/news/world-asia-16351377)
- [ZonedDateTime – Java SE 21 API documentation](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html)
- [Time in Kiribati – Wikipedia](https://en.wikipedia.org/wiki/Time_in_Kiribati)
- [New Year's Eve around the world: who celebrates first and last – Mappr](https://www.mappr.co/new-years-eve-around-the-world/)
- [RFC 8216: HTTP Live Streaming – RFC Editor](https://www.rfc-editor.org/info/rfc8216/)
- [HLS authoring specification for Apple devices – Apple](https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices)
- [I woke up this morning, and my Zune was gone – CNET](https://www.cnet.com/culture/i-woke-up-this-morning-and-my-zune-was-gone/)
- [Alarm bells for Apple as glitch hits new year wake-up calls – The Guardian](https://www.theguardian.com/technology/2011/jan/03/iphone-glitch-new-year-alarm-calls)
- [Twitter kicks Android app users out for five hours due to 2015 date bug – The Guardian](https://www.theguardian.com/technology/2014/dec/29/twitter-2015-date-bug)
- [Add checker to flag uses of YYYY in date patterns – google/error-prone](https://github.com/google/error-prone/commit/5ea72787ddbf4e763858a2b7221c957c0e22c955)
- [weekData.json – Unicode CLDR](https://github.com/unicode-org/cldr-json/blob/main/cldr-json/cldr-core/supplemental/weekData.json)
- [Y2K bug – Britannica](https://www.britannica.com/technology/Y2K-bug)
- [Year 2038 problem – Wikipedia](https://en.wikipedia.org/wiki/Year_2038_problem)
- [Built-in metrics reference – Grafana k6](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/)
- [New Year's Eve was WhatsApp's busiest messaging day ever – Vox](https://www.vox.com/2017/1/7/14196220/whatsapp-new-years-messaging-record-facebook)
- [WhatsApp users sent an impressive 75 billion messages on New Year's Eve – Android Police](https://www.androidpolice.com/2018/01/04/whatsapp-users-sent-impressive-75-billion-messages-new-years-eve/)

<ArticleInteractions />
