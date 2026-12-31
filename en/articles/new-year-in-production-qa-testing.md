---
title: "New Year in Production: How Do You Test a Release You Can't Postpone?"
description: "A New Year's Eve test plan for testers: 25 hours of midnights, leap seconds, the YYYY week-year trap in the last week of 2026, Samoa's skipped day, a k6 spike test and a test report of date bugs that already shipped."
ogImage: "/images/articles/new-year-in-production-og-en.jpg"
---

# New Year in Production: How Do You Test a Release You Can't Postpone?

*A New Year's Eve article for testers: one release, 25 hours of midnights, and a list of date bugs that already shipped.*

*Published by George Datcu • December 31, 2026 • 19 min read*

---

## The requirement comes from the Product Owner

Every release starts with a requirement. This one has the largest user base of any release in the world:

> **As** humanity,
> **I want** the year to change from 2026 to 2027,
> **so that** calendars, contracts, invoices and fireworks agree.
> **Deadline:** midnight.
> **Note from the PO:** the deadline is set by Earth's rotation and cannot be moved.

A developer reads this and thinks "it's just `year + 1`". A tester reads it and starts a list:

- Midnight where? Whose midnight comes first, and whose comes last?
- What happens if a minute has 61 seconds? Or 59?
- Which year is 1 January? (It's a trick question this year. We'll get to it.)
- What if a country decides to skip a day?
- What happens when everyone presses Send at the same time?

That's the test plan. Let's take it one question at a time.

---

## Step 1: Non-functional requirements (the release window)

The New Year doesn't ship once. It ships one midnight at a time, from east to west.

The first inhabited place to reach midnight is Kiritimati, in Kiribati's Line Islands (UTC+14), at **10:00 UTC on 31 December**. The last inhabited places are American Samoa and Niue (UTC−11), at **11:00 UTC on 1 January**: a 25-hour wave across the inhabited world ([Mappr](https://www.mappr.co/new-years-eve-around-the-world/)). Kiritimati is first only since 1995, when Kiribati moved its eastern islands across the date line so the whole country would share one date ([Wikipedia: Time in Kiribati](https://en.wikipedia.org/wiki/Time_in_Kiribati)).

![Lollipop chart of the UTC time when local midnight arrives in ten places, from Kiritimati at 10:00 UTC on 31 December to American Samoa at 11:00 UTC on 1 January](/images/articles/new-year-midnight-wave-en.svg)

*Figure 1. The 2027 rollout. Bucharest, where this article was written, is in green. Half- and quarter-hour zones such as India (UTC+5:30) and Nepal (UTC+5:45) add waves between the hours.*

| Metric | Value | QA equivalent |
|---|---|---|
| Release window | 25 hours | rollout duration |
| First users | Kiritimati, 10:00 UTC on 31 Dec | canary group |
| Last users | American Samoa and Niue, 11:00 UTC on 1 Jan | final cohort |
| Deploys | one per time zone, plus :30 and :45 zones | staged rollout |
| Rollback plan | none | none |

And now the physics. Solar midnight, the moment the Sun is exactly opposite you, is a line that sweeps around the planet once every 24 hours. At the equator it moves at 40,075 km ÷ 24 h ≈ **464 m/s**, about 1.35 times the speed of sound. Further from the equator the circle is smaller, so the line slows down. At Bucharest's latitude (44.4° N) it moves at 464 × cos 44.4° ≈ **331 m/s**, almost exactly the speed of sound in air at 0 °C. In Bucharest, solar midnight travels at Mach 1.

The New Year doesn't ride that line, though. Civil midnight reaches a whole time zone at once: at 22:00 UTC it lands in Bucharest, Helsinki, Athens, Kyiv and Cairo in the same instant, then waits an hour for the next zone. The physics is continuous; the release ships in hourly batches. Like most deploys.

![Animation: a UTC clock runs from 10:00 on 31 December to 11:00 on 1 January, and eleven places switch from 2026 to 2027 one time zone at a time, with Bucharest in green](/images/articles/new-year-anim-midnight-wave-en.gif)

*Animation 1. The same rollout in motion. Nothing happens between the waves, then a whole time zone flips at once.*

---

## Step 2: Physics as the test oracle

A **test oracle** tells you what the correct result is. For the New Year, the oracle is the clock. The problem is that we have two clocks, and they don't agree.

### 2.1 Earth is a flaky clock

UTC is kept by atomic clocks. The day, as the Sun sees it, is kept by Earth's rotation, which is not perfectly regular. When the difference between the two (UT1 − UTC) is predicted to approach 0.9 seconds, the timekeepers insert a **leap second** ([BIPM, CGPM 2022 Resolution 4](https://www.bipm.org/en/cgpm-2022/resolution-4)). Since 1972, every one of them has been added, never removed ([Agnew, Nature 2024](https://www.nature.com/articles/s41586-024-07170-0)).

The last one landed exactly on New Year's Eve: **31 December 2016, 23:59:60**. A minute with 61 seconds. This year's last minute will be a normal one: the IERS confirmed in July that there is no leap second at the end of December 2026 ([IERS Bulletin C 72](https://datacenter.iers.org/data/16/bulletinc-072.txt)).

At Cloudflare, code in its Go DNS server measured how long upstream resolvers took to answer by subtracting two wall-clock readings. During the leap second, time appeared to go backwards, so some durations came out **negative**. Those values later reached `rand.Int63n()`, which panics on a negative argument. At peak, about 0.2% of DNS queries were affected, and the impact was over by 06:45 UTC on 1 January. Cloudflare's own summary of the root cause: the belief that time cannot go backwards ([Cloudflare](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/)).

In QA terms: **"time goes backwards" belongs in your test data.** If your code subtracts two timestamps, test what happens when the second one is earlier.

The industry learned the lesson too. Go 1.9 (August 2017) gave `time.Now()` a monotonic reading, so subtracting two of them stays safe when the wall clock jumps ([Go 1.9 release notes](https://go.dev/doc/go1.9)), and Google's public time service doesn't repeat a second: it smears it over 24 hours ([Google](https://developers.google.com/time/smear)). In Java, the same lesson is `System.nanoTime()` for durations, not `System.currentTimeMillis()`.

The story isn't over. In 2022, the General Conference on Weights and Measures decided that the allowed difference between the two clocks will be increased in or before 2035, which effectively ends leap seconds ([BIPM](https://www.bipm.org/en/cgpm-2022/resolution-4)). Before that, Earth may force a first: its rotation has been speeding up, and a 2024 study in *Nature* says UTC as now defined would need a **negative** leap second by 2029. Melting ice in Greenland and Antarctica is slowing Earth down and has pushed that date back, but not removed it ([Agnew, Nature 2024](https://www.nature.com/articles/s41586-024-07170-0)).

A negative leap second means a minute with **59 seconds**: 23:59:58 is followed by 00:00:00. No production system has ever seen one. That's the definition of an untested edge case.

![Animation: the last minute of 2016 fills up to 61 seconds while a server clock repeats 23:59:59, so a request that took 0.5 seconds measures −0.5 seconds by wall clock; then a 59-second minute in which 23:59:59 is skipped](/images/articles/new-year-anim-leap-seconds-en.gif)

*Animation 2. A positive leap second turns a 0.5-second request into −0.5 seconds on a wall clock. A negative one deletes 23:59:59 altogether.*

### 2.2 Sound, light and the eventually consistent countdown

Stand 1 km from the fireworks. The light reaches you in about 3 microseconds; the bang takes about 3 seconds (sound travels at ~343 m/s at 20 °C and ~331 m/s at 0 °C). So the sky is a few seconds ahead of the soundtrack.

Your TV may be further behind than that. Live streams over HLS are cut into segments, and the HLS specification tells players not to start closer than three segment durations from the live end ([RFC 8216](https://www.rfc-editor.org/info/rfc8216/)). With standard HLS and the 6-second segments Apple recommends ([Apple](https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices)), that is at least 18 seconds of delay before encoding and network are even counted. Low-latency HLS exists precisely to shrink that gap. That's why a neighbour with an antenna can shout "Happy New Year" while your stream still says 23:59:40.

In QA terms: **your countdown is eventually consistent.** Every user sees midnight, just not at the same moment. If your product has a "live" moment (a sale, a draw, a deadline), decide which clock is the source of truth, and test with the others lagging.

### 2.3 The day that never existed

On 29 December 2011, Samoa and Tokelau moved to the other side of the date line to align with their trading partners. At midnight on Thursday 29 December they jumped straight to Saturday **31 December**. Friday 30 December 2011 never happened there ([BBC](https://www.bbc.com/news/world-asia-16351377)).

The time-zone database knows this. Your code knows it only if you ask the right way. In Python, `datetime(2011, 12, 29, 23, 59, tzinfo=ZoneInfo("Pacific/Apia")) + timedelta(minutes=1)` returns `2011-12-30 00:00-10:00`. That's the right instant under a date that never existed in Apia: print it on an invoice and it says 30 December. The real trap comes next. Inside one time zone, Python compares and subtracts by the wall clock, so 31 December 00:00 minus 29 December 23:59 is **one day and one minute**, when one minute passed. Convert to UTC before you add, subtract or compare, and you get `2011-12-31 00:00+14:00` and one minute. Java goes the other way: ask `ZonedDateTime` for 30 December 2011 at 10:00 in `Pacific/Apia` and it doesn't fail. It quietly moves your meeting to 10:00 on 31 December, "later by the length of the gap" ([Java docs](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html)). Both languages pick the same instant, 20:00 UTC. Neither rejects the date. Hand-written offset tables don't know any of it.

![Animation: in Apia, Thursday 29 December 2011 is followed directly by Saturday 31 December; Friday is crossed out, then the results of Python's naive addition and subtraction, Python via UTC, and Java are shown](/images/articles/new-year-anim-samoa-en.gif)

*Animation 4. One skipped day, four results: a date that never existed, a minute measured as a day, the correct answer, and Java's quiet move to 31 December.*

In QA terms: **"every date exists" is an assumption.** Test with the IANA time-zone database, not with offsets someone typed in, and do the arithmetic in UTC.

Which means the PO's note was wrong twice. Midnight isn't set by Earth's rotation, not directly: the seconds come from atomic clocks, Earth only nudges them through leap seconds, and a law decides which offset your country uses. And it can be moved: Samoa moved it by a whole day. A requirement that says "cannot be moved" is worth testing too.

---

## Step 3: The test plan

### 3.1 Acceptance scenarios (Gherkin)

```gherkin
Feature: Year rollover

  Scenario: The last second of the year
    Given the server clock is 2026-12-31 23:59:59 in Europe/Bucharest
    When one second passes
    Then the date shown is 1 January 2027
    And the next invoice number is 2027-0001

  Scenario: A date that does not exist
    Given a user whose time zone is Pacific/Apia
    When they book a meeting for 30 December 2011 at 10:00
    Then the booking is rejected with "This date does not exist in your time zone"

  Scenario: The clock steps backwards
    Given a request whose duration is being measured
    When the system clock is stepped back by one second during the request
    Then the recorded duration is zero or more
```

The third scenario is the Cloudflare bug written as a test. It passes only if the code measures durations with a monotonic clock, not with two wall-clock readings. The second scenario fails by default in both Python and Java. They even agree on the instant. Python labels it 30 December, a date that never existed; Java labels it 31 December. Rejecting it is a decision someone has to write.

### 3.2 Boundary values for dates

Anyone who has been through ISTQB knows that bugs live at the boundaries. For dates, the boundaries are well known, and they keep catching teams anyway:

| Boundary | What broke | Outcome |
|---|---|---|
| 31 Dec 1999 → 1 Jan 2000 | Two-digit years: "00" read as 1900 | Y2K: an estimated $300 billion spent worldwide on fixes, and few major failures ([Britannica](https://www.britannica.com/technology/Y2K-bug)) |
| Day 366 of a leap year | Microsoft's Zune 30GB players froze on 31 December 2008; a clock driver didn't handle the leap year ([CNET](https://www.cnet.com/culture/i-woke-up-this-morning-and-my-zune-was-gone/)) | Recovered on its own on 1 January |
| 1 and 2 January | iPhone one-off alarms didn't ring on 1–2 January 2011; Apple said they would work again from 3 January ([The Guardian](https://www.theguardian.com/technology/2011/jan/03/iphone-glitch-new-year-alarm-calls)) | Many people overslept |
| 23:59:60 | Cloudflare DNS, 1 January 2017 (above) | Over by 06:45 UTC |
| 19 Jan 2038, 03:14:07 UTC | Signed 32-bit `time_t` runs out; one second later it wraps to 13 December 1901 ([Wikipedia: Year 2038 problem](https://en.wikipedia.org/wiki/Year_2038_problem)) | Still ahead |

![Timeline of date bugs and time changes from 1995 to 2038: Kiribati moves the date line, Y2K, Zune, iOS alarms, Samoa skips a day, Twitter's YYYY bug, Cloudflare's leap second, this year's 53-week trap, a possible negative leap second, the end of leap seconds and Y2038](/images/articles/new-year-date-bugs-en.svg)

*Figure 2. Red: bugs that reached production. Blue: calendar or time changes. Green: prepared in time. Grey: still ahead.*

Y2K is the interesting row. It's the best-tested bug in history, and because the testing worked, many people now remember it as a bug that never existed. That's what successful QA looks like from the outside: nothing happened.

### 3.3 The trap that is live this week: YYYY

In Java's date patterns, `yyyy` is the calendar year. `YYYY` is the **week-based year**: the year that the current *week* belongs to. They are the same for most of the year and differ in the days around New Year.

On 29 December 2014, a `YYYY` made Twitter's servers think it was already 2015, and many Android users were logged out for about five hours ([The Guardian](https://www.theguardian.com/technology/2014/dec/29/twitter-2015-date-bug)). Google's Error Prone added a check for it in January 2015 and named that outage as the reason ([Error Prone commit](https://github.com/google/error-prone/commit/5ea72787ddbf4e763858a2b7221c957c0e22c955)).

This year the trap is wider than usual. 1 January 2026 was a Thursday, so 2026 has **53 ISO weeks**, and ISO week 53 runs from Monday 28 December 2026 to Sunday 3 January 2027. Which wrong year you get depends on the week rules of the locale, which Java takes from the Unicode CLDR data ([CLDR weekData](https://github.com/unicode-org/cldr-json/blob/main/cldr-json/cldr-core/supplemental/weekData.json)):

```java
// ISO week rules (Monday start, at least 4 days in week 1), e.g. Locale.GERMANY:
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.GERMANY).format(LocalDate.of(2027, 1, 1)); // "2026-01-01"
// US week rules (Sunday start, week 1 = the week that contains 1 January):
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US).format(LocalDate.of(2026, 12, 28));     // "2027-12-28"
// Monday start, week 1 = the week that contains 1 January, e.g. Romania:
DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.forLanguageTag("ro-RO")).format(LocalDate.of(2026, 12, 31)); // "2027-12-31"
// What was meant:
DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.GERMANY).format(LocalDate.of(2027, 1, 1)); // "2027-01-01"
```

So the same line of code has three different bugs. On a US-locale server, dates from 27 to 31 December 2026 print as 2027. On a Romanian-locale server, 28 to 31 December do. On a German or British one, 1 to 3 January 2027 print as 2026. If you are reading this on 31 December, the first two may already be in your logs.

![Animation: for each day from 26 December 2026 to 5 January 2027, the ISO week number, yyyy, and YYYY under Locale.US, Locale.GERMANY and ro-RO; wrong years are highlighted in red](/images/articles/new-year-anim-yyyy-locales-en.gif)

*Animation 3. Same pattern, three locales: the US gets the year wrong on 5 days, Romania on 4, Germany on 3.*

The test is cheap: format every date from 20 December to 10 January, in every locale your servers run with, and compare `YYYY` against `yyyy`. Better still, add a static check (Error Prone has one) so `YYYY` can't reach `main` without a reason.

### 3.4 Testing midnight without waiting for midnight

You don't need to stay up until 00:00 to test the rollover. Control the clock instead.

In Playwright, install a fake clock before the page loads and pick the time zone per test:

```ts
import { test, expect } from '@playwright/test';

test.use({ timezoneId: 'Pacific/Kiritimati' }); // the first users to see 2027

test('the countdown flips to 2027', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-31T23:59:58+14:00') });
  await page.goto('/countdown');
  await page.clock.runFor(3000);
  await expect(page.getByTestId('year')).toHaveText('2027');
});
```

On the backend, inject a `java.time.Clock` instead of calling `Instant.now()` directly. Then a test can start one second before midnight in Bucharest:

```java
Clock lastSecond = Clock.fixed(Instant.parse("2026-12-31T21:59:59Z"), ZoneId.of("Europe/Bucharest"));
```

A fixed clock never moves. For the second after, use `Clock.offset(lastSecond, Duration.ofSeconds(1))`.

One limit to know: a fake clock moves forward the way you tell it to. It won't invent a leap second or a backward step. For that, write the backward step into the test yourself, as in the third Gherkin scenario.

### 3.5 Load test: the midnight spike

Midnight is also the biggest traffic spike many messaging systems see all year. On New Year's Eve 2016, WhatsApp users sent **63 billion messages** in 24 hours, its busiest day at the time ([Vox](https://www.vox.com/2017/1/7/14196220/whatsapp-new-years-messaging-record-facebook)), and 75 billion a year later ([Android Police](https://www.androidpolice.com/2018/01/04/whatsapp-users-sent-impressive-75-billion-messages-new-years-eve/)). The 2016 figure averages about 730,000 messages a second, and the traffic isn't average: it peaks in the minutes after each local midnight.

Here is the shape of that night as a scaled-down k6 spike test. The VUs are the users sending greetings; the system under test is the messaging API.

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
        { target: 1000, duration: '9m' },  // 23:50–23:59, a normal evening
        { target: 10000, duration: '1m' }, // 23:59, everyone reaches for the phone
        { target: 10000, duration: '2m' }, // 00:00–00:02, "Happy New Year" to everyone
        { target: 1000, duration: '5m' },  // the fireworks win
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
  const res = http.post('https://chat.example/api/messages', JSON.stringify({ text: 'Happy New Year' }), {
    headers: { 'Content-Type': 'application/json' },
  });
  check(res, { 'message accepted': (r) => r.status === 201 });
}
```

How many VUs does k6 need? Little's law: concurrency = arrival rate × time per request. At 10,000 requests a second and about 200 ms each, that's 10,000 × 0.2 = **2,000 VUs** busy at the peak, so the script pre-allocates 2,500, with some headroom. `maxVUs` comes from the threshold, not from the average: an API that answers in just under 500 ms still passes `p(95)<500`, and at that speed k6 needs at least 10,000 × 0.5 = **5,000 VUs**. That's the floor, not the size: Little's law counts the whole iteration, and `http_req_duration` leaves out connecting and the TLS handshake ([k6 metrics reference](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/)), which every new VU pays for in the middle of the spike. So the script allows 6,000. With fewer than 5,000, a passing API fails your test. If `dropped_iterations` isn't zero, find out why before you read anything else: either k6 ran out of VUs (you tested the load generator) or the API got slow enough to keep every VU waiting (you found the bottleneck).

And remember Figure 1: the real night isn't one spike, it's a spike every hour, plus the :30 and :45 zones. Test the biggest wave for *your* users, which you read from your production data, not from a world map.

---

## Step 4: Monitoring in production

The New Year has the best canary release in the world, and it's free. Kiritimati reaches midnight at 10:00 UTC on 31 December: twelve hours before Bucharest, nineteen before New York. If your date code is going to break, it breaks first for users in UTC+14, UTC+13 and Australia, while most of your team is still awake and sober.

So put those regions on the dashboard on 31 December: errors, sign-ins, payment failures, anything that depends on today's date. Then watch each wave as it rolls west. A problem caught at the Auckland wave is a fix before the London wave.

One limit: this canary only covers code that runs on the user's clock, such as apps, browsers and anything that reads the user's time zone. Code that runs on the server's clock (batch jobs, invoice numbering, log rotation, the `YYYY` in the bug report below) changes year at the server's midnight, all at once, and Kiritimati tells you nothing about it. The `YYYY` bugs on US and Romanian locales don't even wait for midnight: they started on 27 and 28 December. For the server side, the canary is a staging environment whose clock you walk from 27 December to 4 January.

---

## Step 5: The bug report

![Playwright-style test run: 7 tests, 4 failed (day 366, the 1 January alarm, YYYY in the last week, the leap second), 2 passed (23:59:59 plus one second, two-digit years) and 1 skipped (32-bit time_t after 2038)](/images/articles/new-year-test-report-en.svg)

*Figure 3. The full suite run. Every failure in it already happened to a real product.*

> **BUG-0101: Invoices issued on 1 January 2027 are dated 2026**
>
> **Severity:** High (finance will find it before you do)
> **Priority:** Urgent (it fixes itself on 4 January, which is not a fix)
> **Environment:** Production (reproduced in staging), application server with `Locale.GERMANY` and time zone `Europe/Bucharest`
>
> **Steps to reproduce:**
> 1. In staging, set the server clock to 2027-01-01 10:00 Europe/Bucharest.
> 2. Issue an invoice.
> 3. Read the invoice date and number.
>
> **Expected result:** `2027-01-01`, number `2027-0001`.
> **Actual result:** `2026-01-01`, number continues the 2026 sequence.
>
> **Root cause:** the date pattern uses `YYYY` (week-based year) instead of `yyyy`. 1 January 2027 belongs to ISO week 53 of 2026.
>
> **Related to:** the Twitter outage of 29 December 2014 (same pattern: it started at 00:00 UTC on Monday 29 December, the moment a Monday-start week year turns 2015).
>
> **Note:** with `ro-RO` instead of `Locale.GERMANY`, the same code would have dated the invoices of 28–31 December 2026 as 2027. Same bug, different week.

---

## The verdict: can you ship the New Year without bugs?

Unlike Santa's delivery night, this release really happens with the physics we know. The atomic clocks are the scheduler, and they have never missed a deadline. Earth only gets a vote through leap seconds. The only part that can fail is our code.

And our code has a history. Every failure in Figure 3 shipped to real users, and none of them was hard to test. They were easy to forget, because the boundary comes round only once a year, and the people who remember last year's bug have often moved on.

So the honest answer is: you can't prove it bug-free, but you can make it boring. Test the boundaries this week, put Kiritimati on your dashboard, and let Y2K be the model. The best date bug is the one nobody remembers because it never reached production.

---

## What we take away, as testers

1. **Clarify "midnight" before you test it.** One deadline became 25 hours of deadlines the moment we asked "whose midnight?".
2. **Time can go backwards**, and one day a minute may have 59 seconds. Put both in your test data, and measure durations with a monotonic clock.
3. **Use the time-zone database, not hand-written offsets.** Countries change their clocks, and some skip whole days. Then do the arithmetic in UTC: the database alone won't stop you from printing a date that never existed, or from measuring one minute as a day.
4. **`YYYY` is not `yyyy`.** Test the days around New Year in every locale you run, and block `YYYY` with a static check.
5. **Control the clock in tests**, instead of waiting for the real midnight.
6. **Load-test the spike, not the average**, and remember there is one spike per time zone.
7. **Use the first time zones as your canary for client-side code**, and a staging clock walked across the year boundary for server-side code. The Pacific gives you about twelve hours of warning before Bucharest, but only for code that runs on the user's clock.

Happy New Year and quiet releases.

---

**Want to practise for real?** On QualiAdept you'll find a free [ISTQB CTFL v4.0 exam simulator](/en/sessions/masterclass-qa-manual/istqb-simulator) with 3,880+ questions, plus courses on [test design](/en/sessions/masterclass-qa-manual/syllabus), [security testing](/en/sessions/security-testing-owasp/syllabus) and [Playwright](/en/sessions/premium/typescript-playwright/syllabus) (some of them PRO), in English and Romanian. 9 of the 11 courses are free. The New Year is included at no extra cost.

*— George Datcu*

---

### Sources

- [How and why the leap second affected Cloudflare DNS – Cloudflare](https://blog.cloudflare.com/how-and-why-the-leap-second-affected-cloudflare-dns/)
- [Resolution 4 of the 27th CGPM (2022), on the future of UTC – BIPM](https://www.bipm.org/en/cgpm-2022/resolution-4)
- [A global timekeeping problem postponed by global warming – Agnew, Nature (2024)](https://www.nature.com/articles/s41586-024-07170-0)
- [Samoa and Tokelau skip a day for dateline change – BBC News](https://www.bbc.com/news/world-asia-16351377)
- [Time in Kiribati – Wikipedia](https://en.wikipedia.org/wiki/Time_in_Kiribati)
- [New Year's Eve around the world: who celebrates first and last – Mappr](https://www.mappr.co/new-years-eve-around-the-world/)
- [RFC 8216: HTTP Live Streaming – RFC Editor](https://www.rfc-editor.org/info/rfc8216/)
- [HLS authoring specification for Apple devices – Apple](https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices)
- [Bulletin C 72: no leap second at the end of December 2026 – IERS](https://datacenter.iers.org/data/16/bulletinc-072.txt)
- [Go 1.9 release notes: transparent monotonic time – The Go Project](https://go.dev/doc/go1.9)
- [Leap smear – Google Public NTP](https://developers.google.com/time/smear)
- [ZonedDateTime – Java SE 21 API documentation](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZonedDateTime.html)
- [weekData.json – Unicode CLDR](https://github.com/unicode-org/cldr-json/blob/main/cldr-json/cldr-core/supplemental/weekData.json)
- [I woke up this morning, and my Zune was gone – CNET](https://www.cnet.com/culture/i-woke-up-this-morning-and-my-zune-was-gone/)
- [Alarm bells for Apple as glitch hits new year wake-up calls – The Guardian](https://www.theguardian.com/technology/2011/jan/03/iphone-glitch-new-year-alarm-calls)
- [Twitter kicks Android app users out for five hours due to 2015 date bug – The Guardian](https://www.theguardian.com/technology/2014/dec/29/twitter-2015-date-bug)
- [Add checker to flag uses of YYYY in date patterns – google/error-prone](https://github.com/google/error-prone/commit/5ea72787ddbf4e763858a2b7221c957c0e22c955)
- [Y2K bug – Britannica](https://www.britannica.com/technology/Y2K-bug)
- [Year 2038 problem – Wikipedia](https://en.wikipedia.org/wiki/Year_2038_problem)
- [Built-in metrics reference – Grafana k6](https://grafana.com/docs/k6/latest/using-k6/metrics/reference/)
- [New Year's Eve was WhatsApp's busiest messaging day ever – Vox](https://www.vox.com/2017/1/7/14196220/whatsapp-new-years-messaging-record-facebook)
- [WhatsApp users sent an impressive 75 billion messages on New Year's Eve – Android Police](https://www.androidpolice.com/2018/01/04/whatsapp-users-sent-impressive-75-billion-messages-new-years-eve/)

<ArticleInteractions />
