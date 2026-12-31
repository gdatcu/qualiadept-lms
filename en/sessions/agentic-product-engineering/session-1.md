# Session 1: The Reset & Token Economics

<div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 1.5rem 0 0.5rem 0;">
  <a href="/pdfs/sessions/agentic-product-engineering/session-1-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>View Course Material (PDF)</a>
  <a href="/pdfs/sessions/agentic-product-engineering/session-1-cheatsheet-en.pdf" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Cheatsheet (PDF)</a>
  <a href="/downloads/agentic-product-engineering/session-1-code-en.zip" class="download-btn" download><svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm0-10h4V4h6v6h4l-7 7-7-7z"/></svg>Download Source Code (ZIP)</a>
  <a href="https://github.com/gdatcu/qualiadept-agentic-lab" class="download-btn" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.84c.85 0 1.7.11 2.5.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5A10 10 0 0 0 22 12 10 10 0 0 0 12 2z"/></svg>Practice Repo (GitHub)</a>
</div>

::: info 🎯 Learning Objectives
By the end of this session you will be able to:

- identify your AI adoption stage (**Fear → Curiosity → Experimentation → Systematization**) with a scored self-assessment and choose the right next step for you;
- explain, without alarmism, why work is increasingly measured in **verifiable deliverables** and less and less in **logged hours**, and what that concretely means for a QA, a dev and a PM;
- explain what a **token** is, the difference between **input**, **output**, **cached** and **reasoning** tokens, and why the same text in Romanian can cost more tokens than in English;
- compare the three ways of paying for AI: **consumer subscriptions**, **pay-per-token APIs** and **local / open-weights models**, with the advantages and limits of each;
- calculate the **cost per task** from the price per million tokens, including the effect of iterations and of the conversation history;
- choose the right **model tier** for a task with a decision table, instead of using "the best model" for everything;
- apply three habits that reduce token waste: **clean context**, **short sessions** and **reusable prompts**;
- **measure for yourself**, on a shared practice repo, the tokens of a prompt in Romanian and in English, the cost of real tasks, and the difference between a cheap and an expensive model on the same bug;
- complete the **audit of your own workflow** and pick **3 repetitive tasks** to delegate to agents, each with an estimated cost and a way to verify it;
- recognize, in three real incidents, what happens when the cost or the verification of AI output gets out of control, and what an attentive tester would have caught.
:::

**⏱ How long it takes:** about 60 minutes of reading. The collapsible boxes on the site (▸; open in the PDF), with the figure explanations, long examples, pilot details and solutions, add about 25 minutes if you open them. You do the labs separately; their times are in Chapter 8.

::: details 💡 Did you know?
Every code block in this session has a copy button (top-right corner). The same code, plus the working files, is in the "Download Source Code (ZIP)" archive and in the FacturaFlow Lite practice repo.
:::

Many people in QA, development and product management share the same feeling today: they have increasingly capable AI tools at hand, but they don't know exactly what to do with them. Some fear for their jobs, some tried a few times, got a weak answer and concluded that "it doesn't work on our project", and some pay for a subscription they use at half its potential. This session is **Module 1 of the kit** Agentic Product Engineering Kit (2027 Edition). The module doesn't try to convince you that AI solves everything. It does something more modest and more useful: it helps you see where you are now, understand how the way our work is measured is changing, and do the concrete calculation, in dollars and in tokens, for every task you want to delegate to an agent. At the end you will have an audit of your own workflow and your first three candidate tasks, chosen with a clear head, not out of enthusiasm.

::: info 🔑 BYOK: bring your own account
The kit is **model-agnostic**. You use the account you already have: Gemini, Claude, ChatGPT/Codex, Cursor or another one. We don't ask you to buy anything for this module. All the exercises also work with the free plans; you will just hit the usage limits sooner. Where we give prices, we give them so you can do the calculation for **your account**, not as a purchase recommendation.
:::

::: warning 📅 Prices change often
All prices, model names and limits in this module were checked on the providers' official pages on **21 December 2026**. Providers change their offers several times a year, sometimes with promotions that expire on a fixed date. Before you make a budget decision, open the official pricing page (the links are in the calculator and in the course's source list). The formula stays the same; only the numbers you put into it change.
:::

---

## Chapter 1: Where you are now: the 4 stages of AI adoption 🧭

::: info 🧠 Perspective
In testing courses you learned that you can't improve what you don't measure. The same principle applies to the way you work with AI. Before you choose tools, models or subscriptions, it's worth knowing where you start from. It's not an intelligence test and it's not a ranking. It's a map: it shows you which step makes sense now and which step is too early.
:::

### 1.1 The QualiAdept four-stage model

Over the last few years, from learners, from colleagues on teams and from technical interviews, we have noticed that people go through the same four states when they start working with AI. We organized them into a simple model that we use throughout the kit. It is not an industry standard but a working tool: it helps you put a name to your situation and choose the next step.

- **Fear.** AI is perceived as a threat or a risk. Either you don't use it at all, or you use it secretly, without telling the team. The typical reaction: "it will take our jobs" or "it surely produces nonsense, it's not worth it". The problem isn't caution (caution is healthy), but the fact that the decision is made without data.
- **Curiosity.** You've tried it. You ask occasional questions, you ask for an email or an explanation, sometimes you paste an error log. You have no saved prompts, you don't know what it costs you and you haven't measured whether you save time. Results vary a lot from one day to the next.
- **Experimentation.** You deliberately pick real tasks from your work and try them with AI. You compare with how you would have done them manually, note what worked and what didn't, and adjust the prompt. You start to know which models work for what and where you don't trust the result.
- **Systematization.** You have repeatable workflows: versioned prompts or instructions, agents with clear rules, a way of verifying the output, a budget and a metric. Other colleagues can use what you built. AI has become part of the team's process, not a personal trick.

![Fig. 1 — The 4 stages of AI adoption](/images/sessions/agentic-product-engineering/session-1/en/01_stagii_adoptie.png)
<span class="image-caption">**Fig. 1** — The 4 stages of AI adoption and the step that moves you to the next stage:</span>

::: details How to read the figure
- **The columns:** each describes a stage, what it looks like in practice and the question you usually ask yourself there.
- **The arrows at the bottom:** the transition step. From Fear you move to Curiosity through a small, safe experiment; from Curiosity to Experimentation through a deliberately chosen real task; from Experimentation to Systematization through a documented, measured workflow.
- **The target of this session:** it takes you from Fear or Curiosity straight into Experimentation. Systematization comes in the following modules, when we build the agentic harness.
:::

### 1.2 Why we jump straight into Experimentation

Most people stay stuck in Curiosity for months. The reason is simple: Curiosity produces no evidence. If you occasionally ask something and get a good answer, you have an anecdote. If you get a bad answer, you have another anecdote. Neither tells you whether AI helps you **in your work**.

Experimentation means changing the question. You no longer ask "is AI any good?", but "for task X, which I do 5 times a week and which takes me 40 minutes, can an agent produce a first draft that I verify in 10 minutes, at a cost of a few cents?". You can answer that kind of question with yes or no, with numbers. The module exercise is built on exactly this type of question.

::: tip 💡 The QualiAdept Analogy: "From tourist to inspector"
A tourist walks into a new city, looks around, takes a few photos and leaves with an impression. An inspector comes with a list: what to check, how to measure, what counts as acceptable. They leave with a report. In Curiosity you are a tourist in the world of AI. In Experimentation you become an inspector: the same tools, but with a checklist and a result you can show someone else. As a tester, you already have the inspector's reflexes; you're just applying them to a different object.
:::

### 1.3 The self-assessment: where you are, with a score

Answer the 10 statements below honestly. For each one, give yourself between **0** and **3** points: **0** = not true at all, **1** = rarely, **2** = most of the time, **3** = yes, consistently. Write down your score. The same questionnaire is also in the downloadable file `career-audit-template.md` (Chapter 7), so you can redo it in a month and compare.

| # | Statement | Score (0–3) |
|---|---|---|
| 1 | I use an AI assistant at least once a day for a **work** task, not just for personal things. | |
| 2 | I know which plan I have (free, subscription, API) and what usage limits it has. | |
| 3 | I have at least **3 saved prompts or instructions** that I reuse. | |
| 4 | For at least one task I have compared the time "with AI" against the time "without AI". | |
| 5 | I systematically verify AI output (tests, review, sources) before I use it. | |
| 6 | I know which data I am **not** allowed to put into an AI assistant at work. | |
| 7 | I choose the model based on the task (fast and cheap vs. powerful and expensive). | |
| 8 | I have estimated, at least once, the cost of a task in tokens or in money. | |
| 9 | I have an AI workflow that **someone else** on the team has used too. | |
| 10 | I have at least one agent or automation that runs without me writing the prompt from scratch every time. | |

**How to read your score (0–30):**

| Score | Stage | What it means | Recommended next step |
|---|---|---|---|
| 0–7 | **Fear** | You use AI little or not at all, or you use it without clear rules. | A small, safe experiment on public or made-up data: summarizing documentation, explaining an error message. |
| 8–15 | **Curiosity** | You use AI occasionally, without measurement and without saved prompts. | Pick **one** real, repetitive task and measure it before and after (exercise ex-01). |
| 16–23 | **Experimentation** | You test deliberately and have started to know what works. | Document the workflow, calculate the cost, save the prompts as versioned files. |
| 24–30 | **Systematization** | You have repeatable, measured, shared workflows. | Move on to the agentic harness (M3) and quality guardrails (M4). |

![Fig. 2 — The self-assessment score bands](/images/sessions/agentic-product-engineering/session-1/en/06_benzi_scor_autoevaluare.png)
<span class="image-caption">**Fig. 2** — The self-assessment score bands (0–30) and the matching stage:</span>

::: details How to read the figure
- **The axis:** the total score, i.e. the sum of the 10 statements scored 0–3.
- **The bands:** 0–7 Fear, 8–15 Curiosity, 16–23 Experimentation, 24–30 Systematization; the boundaries are the ones in the table above.
- **The step-down rule:** if statement 5 (verification) or 6 (sensitive data) scores 0–1 points, you go down one stage, wherever the total falls.
:::

::: warning 🕵️ The Tester's Eye: the score is not a grade
Statements 5 and 6 matter more than they seem. A high score achieved with 0 on verification (5) or on sensitive data (6) doesn't mean Systematization; it means systematized risk. If you have 0 or 1 on either of them, consider yourself one stage lower, regardless of the total. We cover the rules on confidential data, GDPR and the EU AI Act in detail in **Module 2**.
:::

### 1.4 What you do with the result

Your score doesn't tell you what you're worth as a professional. It only tells you where you are **with this kind of tool**, today. A senior QA with 10 years of experience may well be in Fear, and a junior in Systematization. Domain experience (knowing what a good test, good code or a good requirement means) is exactly what makes the difference in stages 3 and 4: AI produces options, you decide which one is correct.

Keep your score. You'll enter it in the **Profile** section of exercise ex-01 and redo it at the end of the kit.

::: info 🧪 Reflection Exercise
Think about the last time you used an AI assistant for work. What was the task? How long did it take you with AI, including verification? How long do you think it would have taken without it? If you don't know the answer to the second or third question, you are almost certainly in Curiosity. It's a perfectly normal place to start from.
:::

## Chapter 2: From "9-to-5 on Jira tickets" to Product Ownership 🧩

::: info 🧠 Perspective
Many of us grew up professionally in a clear model: you get tickets, you solve them, you log your hours, and at the end of the month the number of hours is the main evidence of your work. This model won't disappear overnight, and it isn't "wrong". But what counts as good evidence of value is changing. This chapter describes the change as realistically as possible, without promising anything and without scaring anyone.
:::

### 2.1 What is actually changing

When part of the execution work can be done by an agent in a few minutes, the logged hour becomes a weaker indicator of value. Not because people work less, but because the same hour can produce very different results depending on how it is used. Two examples:

::: details Examples: the same work, a different way of working
- One tester manually writes 30 test cases for a new module in 6 hours. Another tester generates a first draft with an agent in 20 minutes, then spends 2 hours verifying it, removing duplicates and adding the risk cases the agent didn't see. Both approaches can be good. But if the only measure is the number of hours, the second looks like "less work", even though it may be more valuable.
- One developer closes 8 tickets in a sprint. Another closes 3, but one of them eliminates an entire class of bugs and shortens the pipeline by 10 minutes for the whole team. The ticket count doesn't tell the story.
:::

In short: when execution becomes cheaper, **judgment**, **verification** and **accountability for the result** become the part that matters. In this kit we call this **Product Ownership**: not the formal Product Owner role from Scrum, but the attitude of owning a deliverable end to end.

### 2.2 What stays the same (and why there's no need to panic)

It would be unrealistic to say that the "9-to-5" model is disappearing. Employment contracts, timesheet rules, outsourcing contracts billed by the hour, HR and appraisal processes change slowly. Many companies will keep paying by the hour or by the month, and that's fine. What changes faster is **the conversation inside the team**: at retrospectives, at the annual review, at the interview. The questions "what did you deliver?", "how did you verify it?", "what risk did you reduce?" come up more often than "how many hours did you work?".

For you, this means something practical: even if you are paid by the hour, it's worth describing your work in deliverables. It helps you at appraisal time, at interviews and in negotiations, whatever the form of your contract.

::: warning ⚠️ What we don't promise
We don't promise that by adopting AI you will earn more or work less. We don't know what the market will look like two years from now, and nobody has a sure answer. We only promise what can be verified: by the end of this module you will know exactly which tasks in your work can be delegated, at what cost and with what risk.
:::

### 2.3 What a deliverable is (and what it isn't)

A **deliverable** has four properties. If one is missing, you have an activity, not a deliverable:

1. **It has an owner** (a person who is accountable for it).
2. **It has a definition of "done"** (*Definition of Done*) written before you start.
3. **It can be verified** by someone else, without asking you.
4. **It produces a value** you can name: a risk reduced, time saved, a decision made possible.

| Activity (hours) | Deliverable (verifiable result) |
|---|---|
| "I tested the payments module all day." | "Risk report for release 4.2: 3 blocking defects, 2 risks accepted by the PO, checkout regression suite green in CI." |
| "I worked on automation." | "12 new Playwright tests for the returns flow, running in CI in under 4 minutes and blocking the merge on failure." |
| "I wrote user stories." | "5 onboarding stories, each with testable acceptance criteria, validated in refinement with QA and dev." |
| "I did code review." | "Review of PR #318: identified a race condition, proposed a regression test, PR approved after the fix." |

![Fig. 3 — The same work described in hours and in deliverables](/images/sessions/agentic-product-engineering/session-1/en/02_ore_vs_livrabile.png)
<span class="image-caption">**Fig. 3** — The same work described in hours and in deliverables:</span>

::: details How to read the figure
- **Left:** the work is described through **time**, so it is hard to verify and hard to compare.
- **Right:** the same work, described through **the four properties** of a deliverable: owner, Definition of Done, verification, value.
- **The middle area:** this is where AI agents come in, in execution. The owner, the DoD and the verification stay with the human.
- **The takeaway:** the more execution you delegate, the clearer you need to be at both ends: what you ask for and how you verify.
:::

### 2.4 What it concretely means for a QA, a dev and a PM

**For a QA.** The part that gets automated fastest is producing the first draft: test cases from requirements, test data, Gherkin scenarios, log summaries, the first draft of a bug report. The part that grows in value: risk analysis (what is worth testing and what isn't), verifying the agents' output, designing tests that catch real problems, and the release decision. A QA who can say "I verified 40 generated cases, removed 12 irrelevant ones and added 5 risk cases" has a better argument than "I wrote 33 cases".

::: details For a dev and for a PM
**For a dev.** Coding agents quickly write functions, unit tests, simple migrations and repetitive code. What remains hard: architecture, trade-offs, understanding the business context, careful review of the generated code (which looks correct and passes tests written for the same behavior). The dev increasingly becomes the one who **specifies** and **validates**, not just the one who types.

**For a PM.** Agents can quickly produce story drafts, feedback syntheses, competitor analyses, prototypes. The risk is producing a lot and deciding badly. The PM's value moves toward **clear hypotheses**, **outcome metrics** and **decisions** they can argue for. A backlog of 200 generated stories is not a deliverable; a hypothesis validated with a metric is.
:::

::: tip 💡 The QualiAdept Analogy: "The site manager, not the one with the shovel"
On a modern construction site, an excavator digs in an hour what ten people dig in a day. Nobody measures the site manager's value by how many shovelfuls they lifted any more. They measure it by the foundation poured at the right level, inspected, on time. AI agents are the excavator. You remain the one who knows where to dig, how deep, and how to verify that the foundation is good. If the excavator digs in the wrong place, the responsibility is still yours.
:::

::: info 🧪 Reflection Exercise
Take the last three activities from your timesheet (or from yesterday's daily) and rewrite them as deliverables, with the four properties. Where you can't fill in "how it is verified", you have found a place where your work is invisible to others. We'll use the same technique in section 2 of exercise ex-01.
:::

## Chapter 3: What a token is and why it matters 🔤

::: info 🧠 Perspective
To talk about the cost of AI, you need the unit of measurement. Language models don't read words and don't count characters: they process **tokens**. Subscriptions measure their limits in something close to tokens, APIs bill in tokens, and a model's context window is measured in tokens too. Whoever understands tokens understands the bill.
:::

### 3.1 The definition, in short

A **token** is a piece of text the model works with: it can be a whole word, part of a word, a punctuation mark or even a space followed by a word. Your text is split into tokens by a **tokenizer**, and each model family has its own tokenizer. The OpenAI documentation states explicitly that the number of tokens is not the same as the number of words, and that the same text can produce a different number of tokens depending on the model, the encoding and the language.

For **English** text, OpenAI gives a few quick estimates (at the time of writing):

- 1 token ≈ 4 characters;
- 1 token ≈ ¾ of a word;
- 100 tokens ≈ 75 words.

These are approximations, not rules. OpenAI itself stresses that other languages have different ratios between characters, words and tokens.

::: details 📜 Historical fact
The method that many modern tokenizers rely on, **Byte Pair Encoding (BPE)**, started out as a data compression algorithm, described by Philip Gage in 1994: the most frequent pairs of symbols are replaced, step by step, with a new symbol. In 2015–2016, Rico Sennrich, Barry Haddow and Alexandra Birch adapted it for neural machine translation, to split rare words into **subwords**. That is why a word that is frequent in the training data becomes a single token, while a rare one (or one from a less represented language) breaks into several pieces.
:::

![Photo 1 — Claude E. Shannon, the father of information theory](/images/sessions/agentic-product-engineering/session-1/photos/foto1_claude_shannon.jpg)
<span class="image-caption">**Photo 1** — Claude E. Shannon, the mathematician who in 1948 published "A Mathematical Theory of Communication", the paper that laid the foundations of information theory and of measuring information in bits. The idea that a text can be "counted" in discrete units, on which tokens and AI bills rely today, starts here. Source: Konrad Jacobs, Erlangen (© MFO), Wikimedia Commons, license CC BY-SA 2.0 de.</span>

### 3.2 Romanian vs. English: stated with caution

Popular tokenizers were built mainly on English text, so a text in another language is usually split into **more** tokens for the same content. For Romanian we did not find, at the time of writing, an official measurement published by the providers. We do, however, have a close reference point: a study published on arXiv in September 2026 measured seven tokenizers of models widely used in 2026 and found that **French**, a Romance language like Romanian, needs **31% to 58% more tokens** than English for the same content.

What we can say with caution:

- a prompt in Romanian very likely consumes **more tokens** than its English translation;
- the exact difference **depends on the model** and on the type of text (diacritics, technical terms, code and JSON tokenize differently);
- the only correct number for your account is the one **measured** with the tokenizer of the model you use.

::: details Our measured reference (Lab 1.1)
**A reference point we measured.** On the 5 prompts from Lab 1.1 (`labs/m1/prompts.ro.md` versus `prompts.en.md`), on 22 December 2026, OpenAI's tokenizer for the GPT-6.x models counted **1,027** tokens in Romanian versus **816** in English (**+26%**), and the Gemini API **1,058** versus **866** (**+22%**). On OpenAI's older tokenizer (GPT-4) the difference was **+39%**, while the "characters / 4" estimate showed almost a tie (855 versus 858). It is a single measurement, on about 1,000 tokens: it shows the order of magnitude, it doesn't replace the number you measure on your own model.
:::

In practice: there's no need to write everything in English. For short conversations, the difference is a few cents or less. For long instructions reused hundreds of times (rule files for agents, system prompts, templates), it's worth measuring both versions and choosing in an informed way.

::: tip 💡 Measure, don't guess
OpenAI offers an online Tokenizer and the `tiktoken` library, plus an input-token counting endpoint for the Responses API which, according to the documentation, is not billed. Anthropic offers the `count_tokens` endpoint, which counts the tokens of a message (with system prompt, tools, images) before you send it. Put the same text in Romanian and in English, write down both numbers and calculate the percentage difference. You'll use your own number in the calculator. You make exactly this measurement, step by step, in **Lab 1.1** (Chapter 8).
:::

```bash
# Anthropic: count the tokens of a message before you send it (requires an API key)
curl https://api.anthropic.com/v1/messages/count_tokens \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -H "anthropic-version: 2026-10-21" \
  -d '{
    "model": "claude-sonnet-5-5",
    "messages": [{"role": "user", "content": "Generate test cases for the login form."}]
  }'
# Response of the form: { "input_tokens": <number> }
```

```powershell
# Windows PowerShell: the same request, with Invoke-RestMethod (the key is read from the environment variable)
$body = @{
  model    = "claude-sonnet-5-5"
  messages = @(@{ role = "user"; content = "Generate test cases for the login form." })
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -Uri "https://api.anthropic.com/v1/messages/count_tokens" `
  -Headers @{ "x-api-key" = $env:ANTHROPIC_API_KEY; "anthropic-version" = "2026-10-21" } `
  -ContentType "application/json; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
```

::: warning 🕵️ The Tester's Eye: new tokenizer, new count
The Anthropic documentation notes that Claude models starting with generation 4.7 use a newer tokenizer that produces **roughly 30% more tokens** for the same text than earlier models (the exact difference depends on the content). The conclusion for you: if you change the model, **recount** the tokens. Don't reuse an estimate made on another model, not even one from the same family.
:::

### 3.3 Four types of tokens on the bill

When you read a pricing page, you will come across at least four categories. They're worth knowing from day one:

| Type | What it is | Why it matters |
|---|---|---|
| **Input** (*prompt tokens*) | Everything you send to the model: the instructions, the files, the conversation history, the tool descriptions. | With agents, the input grows at every step, because the history is resent. |
| **Output** (*completion tokens*) | What the model generates. | It's usually **several times more expensive** than input (on current Claude models, 5 times). |
| **Cached input** | Input reused through *prompt caching* (the same beginning of a prompt, sent again within a short interval). | It can be much cheaper than normal input; the rules (duration, the cost of writing to the cache) differ from provider to provider. |
| **Reasoning** (reasoning tokens) | The tokens a reasoning model uses internally before the visible answer. | You don't see them as text, but according to the OpenAI documentation they are **billed as output**. A short answer can cost a lot. |

![Fig. 4 — The path of a call and the four types of tokens](/images/sessions/agentic-product-engineering/session-1/en/08_fluxul_tokenilor.png)
<span class="image-caption">**Fig. 4** — The path of a call and the four types of tokens on the bill:</span>

::: details How to read the figure
- **Input:** everything that goes to the model: the system instructions, the tool descriptions, the history, the files and your new message.
- **Cached input:** the part at the beginning of the prompt that stays identical between calls (instructions, tools) can be read from the cache, at a much lower rate, where the provider offers this.
- **Reasoning and output:** the model's internal "thinking" doesn't appear as text, but it is billed as output, just like the visible answer.
- **The agentic loop:** at the next step, the output and the new message go into the history, so the input grows (exactly the effect in Fig. 5).
:::

::: warning 🕵️ The Tester's Eye: the tokens you don't see
Most surprises on the bill come from invisible tokens: an agent's tool descriptions and system instructions (which can reach a few thousand tokens on every call) and reasoning tokens. When you compare two tools or two models, don't compare only "what I wrote" and "what it answered". Ask for the numbers from the tool's usage display or from the provider's console, and look separately at input, cached, output and reasoning.
:::

### 3.4 The context window and the history effect

The **context window** is the maximum number of tokens the model can work with in a single request: instructions, history, files and the answer together. A few reference points checked on 21 December 2026:

::: details Context windows at the time of writing
- The ChatGPT pricing page shows, for reasoning models, a total window of **256K** tokens on Go and Plus and **400K** on Pro; for the "Instant" model, between **27K** (Free) and **128K** (Pro). The page notes that the space available for your input is smaller than the total window, because part of it is taken by system instructions, memory and reasoning.
- In the OpenAI API, requests with more than **272,000** input tokens move to the higher "Long" rates.
- In the Anthropic API, Haiku 5.5 has one rate for prompts of up to **100K** tokens and another rate, 5 times higher, above that threshold.
- Ollama, the popular tool for local models, uses a default context window of **4,096** tokens, which you can increase through configuration.
:::

The most important thing to remember, though, is **the history effect**. In a conversation or an agentic session, with every new message the model receives **everything** said so far again (or a large part of it). That means the tenth message in a session costs much more than the first, even if you wrote a single sentence.

::: tip 💡 The QualiAdept Analogy: "The taxi that always starts over"
Imagine a taxi that, for every new stop you tell it, first goes back to the starting point and redoes the whole route so far, with the meter running. The first ride is cheap. The tenth costs as much as the nine before it, plus the new stretch. That's exactly how you pay for the history in a long conversation: every new message "redrives the route" through everything said so far. A summary and a new session mean getting out of the taxi and taking another one from the last stop.
:::

![Fig. 5 — How the input grows in a long session](/images/sessions/agentic-product-engineering/session-1/en/03_crestere_context_sesiune.png)
<span class="image-caption">**Fig. 5** — How the input grows in a long session (worked example):</span>

::: details How to read the figure
- **The scenario:** a base context of **8,000** tokens (instructions and files); at each step you write about **400** tokens and the model answers with about **800**.
- **The long session (blue bars):** the input starts at **8,400** tokens at the first step and reaches **21,600** at step 12, more than 2.5 times as much for the same sentence written by you. Total for the session: **180,000** input tokens.
- **Two short sessions (green bars):** after step 6 you ask for a summary of about 1,000 tokens and start a new session from it. Total: **142,800** input tokens, about **21%** less, for the same work.
- **The takeaway:** short sessions aren't just cheaper. A cleaner context usually also means more accurate answers. We come back to this in Chapter 6.
:::

::: info 🧪 Reflection Exercise
Take a three-paragraph work email you wrote recently (or a bug description). Count the characters roughly and divide by 4: that's the "English" estimate. Now think about the prompt you send most often to an AI assistant: which part of it is **always the same** (role, rules, format) and which part **changes** every time? How much of the total could, in theory, be read from the cache?
:::

## Chapter 4: The real economics: three ways to pay for AI 💶

::: info 🧠 Perspective
There are three main ways to get to an AI model: a monthly **subscription** (ChatGPT, Claude, Gemini, Cursor and others), a pay-per-token **API** (usually through the company account) and a **local model** run on your own hardware. There is no "best" option. There is the right option for a given volume, a given type of data and a given budget. This chapter gives you the numbers and the formula so you can decide for yourself.
:::

### 4.1 Consumer subscriptions: fixed price, elastic limits

Subscriptions are the simplest way to start: you pay a fixed amount per month and get access to the app, usually also to coding tools (Claude Code, Codex, Antigravity, Cursor). The plans below were checked on the official pages on **21 December 2026**. Some pages show prices in euros for visitors from the EU, others in dollars; we kept the currency shown. Prices may not include VAT.

::: details The plans table (prices shown on 21.12.2026)
| Provider | Plan | Price shown (21.12.2026) | What a technical user should remember |
|---|---|---|---|
| **OpenAI (ChatGPT)** | Free / Go / Plus / Pro | Free €0 · Go €8/month · Plus €23/month · Pro from €103/month | Go may include ads. Plus brings the reasoning models and extended access to Codex. Pro has three usage levels and includes monthly API credits (according to the page, between €103 and €510, subject to eligibility conditions). |
| **Anthropic (Claude)** | Free / Pro / Max / Ultra | Pro $20/month (or $200/year) · Max $100/month · Ultra $200/month | Limits reset over a 5-hour window, and paid plans also have weekly limits. Claude Code is included in all paid plans and draws from the **same** usage pool as the chat. |
| **Anthropic (Claude)** | Team / Enterprise | Team Standard $25/seat/month (monthly) · Enterprise $20/seat/month + usage at API rates, minimum 20 seats | For teams: central administration, SSO, and the page states that by default content is not used for training. |
| **Google (Gemini)** | AI Plus / AI Pro / AI Ultra | Plus €4.99/month · Pro €21.99/month · Ultra from €99.99/month (€219.99 for the tier with limits 20 times higher than Pro) | Limits in the Gemini app refresh every 5 hours, up to a weekly limit. Pro and Ultra include extended limits in Google Antigravity and AI Studio. |
| **Cursor** | Free / Plus / Premium / Super / Ultra | $0 · $8 · $30 · $100 · $200 per month | The offer changed in autumn 2026; the official page showed these five tiers at the time of checking. Check which models and what volume each one includes before you choose. |
:::

Three things the pricing pages say explicitly and that are worth knowing:

1. **Limits are not a fixed number of messages.** Anthropic states that there is no fixed number of messages and that the limit depends on the length of the conversations, the chosen model and the features used. Google says the same about the compute-based limits in the Gemini app. A long session, with large files and a powerful model, uses up the limit much faster.
2. **The chat and the coding tool can share the same pool.** With Claude, work in the terminal (Claude Code) and conversations in the app draw from the same limit. If you run a coding agent all morning, you may find you have no limit left for chat in the afternoon.
3. **When you hit the limit, you have three options:** wait for the reset, move to a higher plan or, where available, pay for extra usage at API rates.

::: warning ⚠️ Personal subscriptions and company data
A cheap subscription doesn't mean you're allowed to put the client's code or data into it. Many individual plans have different data-use rules than team and enterprise plans; for example, the ChatGPT page mentions in the privacy section for individual plans that content may be used to train models (with settings you can change). Before you use a personal account on a real project, check the company policy. The details, including GDPR and the EU AI Act, are in **Module 2**.
:::

### 4.2 The API: you pay exactly for what you use

Through the API you pay **per token**, separately for input and output, with no subscription. It's the way companies integrate AI into products, CI pipelines or internal agents. The advantage: the cost is transparent and proportional to usage. The disadvantage: without configured limits, a runaway agent can generate an unpleasant bill.

The standard rates below are in **USD per 1 million tokens** (MTok), checked on the official pages on **21 December 2026**:

| Provider | Model | Input / MTok | Output / MTok | Notes |
|---|---|---|---|---|
| Anthropic | Haiku 5.5 | $0.10 | $0.50 | For prompts ≤ 100K tokens; above the threshold: $0.50 / $2.50 |
| Anthropic | Sonnet 5.5 | $2 | $10 | General model for code and agents |
| Anthropic | Opus 5.5 | $4 | $20 | Presented as the everyday model for agentic coding |
| Anthropic | Fable 5.2 | $8 | $40 | The top model, for long-running agents |
| OpenAI | gpt-6-luna | $0.10 | $0.50 | "Short" rate (≤ 272K input tokens) |
| OpenAI | gpt-6.1-terra | $1 | $5 | "Short" rate |
| OpenAI | gpt-6.2-sol | $2 | $10 | "Short" rate |
| OpenAI | gpt-6.3-astra | $8 | $40 | Flagship, "Short" rate |

![Fig. 6 — Standard price per 1M tokens by model tier](/images/sessions/agentic-product-engineering/session-1/en/09_pret_per_mtok_modele.png)
<span class="image-caption">**Fig. 6** — Standard price per 1 million tokens, by model tier (rates checked on 21.12.2026):</span>

::: details How to read the figure
- **The blue and orange bars:** the price of input and of output for each model in the table above; the scale is logarithmic, so the 10-cent models are visible too.
- **The output / input ratio:** for all the models in the table, output is **5 times** more expensive than input.
- **The gap between tiers:** from tier 1 ($0.10 / $0.50) to the top of tier 3 ($8 / $40) the price grows **80 times**, on both components.
:::

::: details Discounts for certain ways of working
Both providers offer significant discounts for certain ways of working, at the time of writing:

- **Batch** (asynchronous processing, the results come later): Anthropic announces a **50%** discount; in OpenAI's Batch table, the rates are half of Standard.
- **Prompt caching** (reusing the same beginning of a prompt): for example, for Sonnet 5.5, Anthropic shows **$0.10/MTok** for cache reads, compared with $2 for normal input, and writing to the cache has its own rate. At OpenAI, cached input for gpt-6.2-sol is also **$0.10/MTok**.
:::

::: warning 🕵️ The Tester's Eye: thresholds and caps are edge cases
A good tester looks for behavior at the boundary, and AI bills have many boundaries: the 100K-token threshold on Haiku 5.5, the 272K threshold for OpenAI's "Long" rates, the 5-hour and weekly limits on subscriptions. A task that crosses a threshold with a single document can multiply its price without you changing anything in the prompt. And a **budget alert** is not the same thing as a **spending limit**: the alert notifies you (sometimes with a delay), the limit stops the consumption. The Bonus Chapter shows what can happen when the two are confused.
:::

::: details Gemini API: prices and the free tier
For the **Gemini API**, Google publishes its rates on `ai.google.dev`, with a free tier (with limits, and on condition that the data may be used to improve the products) and a paid tier. At the time of writing, the page also included rates with a change date (some change from 1 January 2027), so we didn't include them in the example below. Use the calculator with the numbers from the day you do the calculation.
:::

### 4.3 The cost-per-task formula

The formula is the same with any provider:

```text
cost per call  = (input_tokens  × input_price  / 1,000,000)
               + (output_tokens × output_price / 1,000,000)

cost per task  = the sum of the costs of all the calls in the task
                 (with agents: each step is a call, and the input grows with the history)

monthly cost   = cost per task × how many times you run the task per month
```

Two practical rules:

- **Reasoning tokens count as output.** If the model "thinks" for 3,000 tokens before giving you an answer of 2,500, you pay for 5,500 output tokens.
- **Iterations add up.** If a task needs on average 3 rounds of corrections, the real cost is at least 3 times the cost of one call, and usually more, because the history grows.

![Fig. 7 — Anatomy of the cost per task](/images/sessions/agentic-product-engineering/session-1/en/04_formula_cost_task.png)
<span class="image-caption">**Fig. 7** — Anatomy of the cost per task:</span>

::: details How to read the figure
- **Steps 1–2:** you estimate the **input** tokens (instructions + files + history) and the **output** tokens (visible answer + reasoning), then multiply each by its price per million tokens and add them up.
- **Step 3:** you multiply by the number of **iterations** (calls) in the task and by the number of **runs per month**.
- **Step 4:** you compare the result with the alternative: your own time, the subscription, a smaller model.
- **The takeaway:** the biggest cost differences don't come from the choice of provider, but from the **model tier** and the **size of the context**.
:::

### 4.4 Worked example: test cases from a user story

Let's take a typical QA task: starting from a user story with its acceptance criteria, the agent generates a list of test cases in table format.

- **Input:** the story (about 800 tokens), the acceptance criteria (about 1,200), your format instructions and the team's rules (about 2,000), plus an example of a well-written test case (about 2,000). Total: **~6,000 input tokens**.
- **Output:** a table with 20–25 test cases: **~2,500 output tokens**.

We apply the formula with the rates from 4.2:

| Model | Calculation | Cost per call |
|---|---|---|
| Haiku 5.5 / gpt-6-luna ($0.10 / $0.50) | 6,000 × 0.10 / 1M + 2,500 × 0.50 / 1M = 0.0006 + 0.00125 | **$0.00185** |
| gpt-6.1-terra ($1 / $5) | 0.006 + 0.0125 | **$0.0185** |
| Sonnet 5.5 / gpt-6.2-sol ($2 / $10) | 0.012 + 0.025 | **$0.037** |
| Opus 5.5 ($4 / $20) | 0.024 + 0.050 | **$0.074** |
| Fable 5.2 / gpt-6.3-astra ($8 / $40) | 0.048 + 0.100 | **$0.148** |

A few observations you can only make with the numbers in front of you:

- The difference between the cheapest and the most expensive tier is **80 times** for the same task. For 200 runs a month, that means about **$0.37** versus about **$29.60**.
- If you use a reasoning model that consumes another **3,000** thinking tokens, the cost on Sonnet 5.5 rises from $0.037 to **$0.067** (6,000 × 2 / 1M + 5,500 × 10 / 1M), almost double, even though the visible answer is the same.
- If you don't need the result immediately (for example, you generate the cases for 200 backlog stories overnight), **Batch** cuts the cost on Sonnet 5.5 from about $7.40 to about **$3.70**.
- If you send a large document to Haiku 5.5 (for example, 150,000 input tokens and 2,000 output), you cross the 100K threshold and pay the higher rate: 150,000 × 0.50 / 1M + 2,000 × 2.50 / 1M = **$0.08**. Thresholds matter.

The example above is a single call. In practice, you rarely get the right result on the first try: you ask for a correction, the model answers again, and every round resends the whole history. If in each round you write about 300 tokens of correction and the model answers with another 2,500, the cost on Sonnet 5.5 grows from **$0.037** (1 call) to **$0.128** (3 iterations) and **$0.62** (10 iterations), not to $0.111 and $0.37, which is what you would get by simply multiplying by the number of calls.

![Fig. 8 — Cost per task as a function of the number of iterations](/images/sessions/agentic-product-engineering/session-1/en/10_cost_vs_iteratii.png)
<span class="image-caption">**Fig. 8** — Cost per task as a function of the number of iterations (worked example):</span>

::: details How to read the figure
- **The solid lines:** the total cost of the task from 4.4 at five price levels, from 1 to 10 iterations, with the history resent at every step.
- **The dotted line:** what it would cost on Sonnet 5.5 if you only multiplied the cost of the first call by the number of iterations; the gap to the solid blue line is the cost of the history.
- **The formula used:** input_total = n × B + (p + o) × n × (n − 1) / 2, with B = 6,000, p = 300, o = 2,500; output_total = n × o. It is the variant of the Lab 1.2 formula in which your first message is included in B.
- **The takeaway:** a prompt that works on the first try (with clear rules and format, see 6.3) saves more than any change of provider.
:::

::: tip 💡 The comparison with a subscription
A $20-a-month subscription would cover, at API rates, about **540** runs of this task on Sonnet 5.5 ($20 / $0.037). The comparison is only indicative: subscriptions don't have a fixed number of messages, and the limit depends on how long the sessions are. But it gives you an order of magnitude: for one person working interactively, a subscription is usually enough; for a pipeline that runs automatically hundreds or thousands of times, the API with a carefully chosen model is usually more predictable.
:::

### 4.5 Local and open-weights models: when they make sense

An **open-weights** model is a model whose weights (the files with the parameters) can be downloaded and run on your own hardware, with tools such as Ollama. You don't pay per token, but you pay differently: hardware, electricity, setup time and, usually, lower quality than the top cloud models.

**When it makes sense:**

- the data **must not leave** the company network or your laptop (internal policy, client contract);
- the task is **simple and repetitive** (classification, field extraction, reformatting, short summaries) and runs a very large number of times;
- you want to **experiment offline** or learn how a model works without paying per call.

::: details How much hardware you need and what it costs
**How much hardware you need.** A useful rule of thumb for memory: a model with **N billion parameters** quantized to **b bits** needs about **N × b / 8 GB** just for the weights, plus memory for the context. For example, a 70-billion-parameter model at 4 bits needs about 35 GB for the weights; in the Ollama documentation, the example model `llama3:70b` takes **42 GB** when loaded. An 8-billion model at 4 bits needs about 4 GB for the weights and runs on many modern laptops. Ollama shows you whether the model fit into the graphics card (GPU) or spilled partly onto the processor (CPU), in which case it becomes much slower:

```bash
ollama ps   # the PROCESSOR column: "100% GPU" is ideal; a percentage on CPU means slower running
```

**What it costs.** We don't give you a hardware price, because it depends on what you already have and on the market on the day you buy. The right calculation for you:

```text
local monthly cost ≈ (hardware price / months of use)
                   + (power in kW × running hours per month × your electricity rate, per kWh)
                   + (your setup and maintenance hours × the cost of your hour)
```
:::

![Photo 2 — Server racks in a data center](/images/sessions/agentic-product-engineering/session-1/photos/foto2_servere_wikimedia.jpg)
<span class="image-caption">**Photo 2** — Wikimedia Foundation servers, photographed in July 2012. When you use a cloud model, you pay per token for a fraction of machines like these; when you run a local model, your laptop or server becomes the "data center", along with the cost of hardware, electricity and maintenance. Source: Victor Grigas, Wikimedia Commons, license CC BY-SA 3.0.</span>

**The limitations you need to know:**

- the models that fit on a laptop are usually **weaker** at complex reasoning and at code than the top cloud models;
- the default context window can be small (Ollama starts by default with **4,096** tokens), and increasing it requires more memory;
- you are responsible for updates, for the security of the machine and for the model's license (open-weights licenses differ, and some restrict commercial use; read them).

### 4.6 Summary of the three options

| Criterion | Consumer subscription | Per-token API | Local model |
|---|---|---|---|
| Cost | Fixed per month | Proportional to usage | Hardware + electricity + your time |
| Predictability | High on cost, low on limits | High if you set budget limits | High on cost, variable on performance |
| Maximum quality available | High | High (you choose any model) | Medium, depends on hardware |
| Data | Depends on plan and settings (see M2) | Contractual rules of the account | Stays with you |
| Suited for | Interactive work, one person | Pipelines, agents, high volume | Sensitive data, simple tasks, high volume |

::: info 🧪 Reflection Exercise
A colleague runs a task **50 times a month** with about **10,000** input tokens and **1,500** output tokens. Calculate the monthly cost on Haiku 5.5 and on Sonnet 5.5, with the rates from 4.2. Then answer: in what situation would a $20-a-month subscription make sense for them, and in what situation an API account with a spending limit? What information are you missing to decide?
:::

## Chapter 5: The right model for the task 🎯

::: info 🧠 Perspective
In testing you don't run the full end-to-end suite on every commit; you have fast unit tests, integration tests and a few expensive end-to-end tests, each in its place. It's the same with AI models. The most powerful model isn't the best one for everything; it's the best one for the tasks that actually need it.
:::

### 5.1 Three model tiers

So that we don't depend on names that change every few months, in the kit we talk about **tiers**:

- **Tier 1: fast and cheap.** Examples at the time of writing: Haiku 5.5, gpt-6-luna. Good for clear tasks with a fixed format: reformatting, extraction, classification, short summaries, simple translations.
- **Tier 2: general.** Examples: Sonnet 5.5, gpt-6.2-sol, gpt-6.1-terra. Good for most daily work: test cases, ordinary code, reviews, documentation, log analysis.
- **Tier 3: frontier.** Examples: Opus 5.5, Fable 5.2, gpt-6.3-astra. For complex reasoning, architecture, hard-to-reproduce bugs, long agentic tasks, high-risk decisions.

::: tip 💡 The QualiAdept Analogy: "A toolbox, not a single hammer"
A good electrician doesn't use the same tool for everything: a precision screwdriver for a socket, a multimeter for an intermittent fault, a laboratory measuring instrument only when they have to certify an installation. They could use the expensive instrument everywhere, but they would lose time and money without gaining anything. The model tiers are your toolbox: tier 1 is the screwdriver, tier 2 is the everyday multimeter, tier 3 is the lab instrument you take out only when the stakes demand it.
:::

### 5.2 The decision table

| Task | Recommended tier | Why |
|---|---|---|
| Renaming 300 tests according to a convention (`snake_case`) | **1** | Clear rule, fixed format, automatically verifiable. A bigger model adds nothing. |
| Extracting fields from a log or from a bug email | **1** | Predictable structure; you run it many times, so the cost per call matters. |
| Summarizing a long Slack/Teams thread for the daily | **1–2** | Tier 1 is usually enough; move to 2 if the thread contains subtle technical decisions. |
| Test cases from a user story with acceptance criteria | **2** | Requires understanding the domain and the edge cases, but not very long reasoning. |
| Writing a Playwright test based on a described flow | **2** | Ordinary code, with known patterns; verifiable by running it. |
| Code review on a medium-sized PR | **2** | A good balance between quality and cost; escalate to 3 only for critical areas. |
| Root-cause analysis of an intermittent bug (race condition, flaky test) | **3** | Multi-step reasoning, multiple hypotheses, large context. |
| Architecture proposal for a new module or a migration | **3** | Decisions with a long-term impact; the cost of a mistake is much higher than the cost of tokens. |
| An agent working autonomously for an hour on a complex task | **3**, with a budget | The quality of each step matters; set a cost limit before you start. |

![Fig. 9 — The task → model tier matrix](/images/sessions/agentic-product-engineering/session-1/en/05_matrice_task_model.png)
<span class="image-caption">**Fig. 9** — The task → model tier matrix:</span>

::: details How to read the figure
- **The axes:** horizontally, the **complexity** of the task (from fixed format to open-ended reasoning); vertically, the **volume** (how many times a month you run the task).
- **Top left (simple, high volume):** the territory of **tier 1** and, sometimes, of a **local model**.
- **Bottom right (complex, rare):** the place for **tier 3**: you pay a lot per call, but rarely. **Top right (complex and frequent)** is the most expensive zone: that's where it's worth **splitting the task**, with the simple part on tier 1–2 and only the hard decision on tier 3.
- **The takeaway:** choosing the model is an engineering decision, not a matter of taste. You make it based on complexity, volume and the cost of a mistake.
:::

### 5.3 Three routing rules

1. **Start low.** Try the task on the lowest tier that seems plausible. Move up a tier only if the result doesn't pass your verification.
2. **Escalate with a reason.** Write down why you moved up ("tier 2 misses the concurrency cases"). The reason becomes a rule for next time.
3. **The cost of a mistake beats the cost of tokens.** For an architecture decision, the difference between $0.04 and $0.15 is irrelevant. For a reformatting run 10,000 times, it's everything.

![Fig. 10 — The decision tree for the model tier](/images/sessions/agentic-product-engineering/session-1/en/11_arbore_decizie_nivel.png)
<span class="image-caption">**Fig. 10** — The decision tree: which model tier you choose for a task:</span>

::: details How to read the figure
- **The first question is about the data, not the model:** if the data must not leave the network, the choice moves toward a local model or an approved enterprise plan (details in Module 2).
- **Clear rule, fixed format, automatically verifiable:** tier 1.
- **Multi-step reasoning, a long autonomous agent or a very expensive mistake:** tier 3, with a budget limit set in advance. Everything else: tier 2.
- **The loop at the bottom:** if the result doesn't pass verification, you move up a single tier and write down the reason (the rules in 5.3).
:::

::: warning 🕵️ The Tester's Eye: verification can't be delegated
Whatever the model tier, the output must be verified by someone who understands the domain. A more powerful model makes mistakes less often, but its mistakes are often more convincing. In **Module 4** we build automatic guardrails (PR risk classification, adversarial review). Until then, the rule is simple: if you can't say how you verify the result, don't delegate the task.
:::

![Photo 3 — The Harvard Mark II logbook page with the first real "bug"](/images/sessions/agentic-product-engineering/session-1/photos/foto3_primul_bug_1947.jpg)
<span class="image-caption">**Photo 3** — The page from the operating logbook of the Harvard Mark II computer from 9 September 1947, with the moth found between the contacts of relay no. 70 and the note "First actual case of bug being found". The operators weren't satisfied with just removing the moth: they documented it, with time and place. Verification and the written trail have been the tester's craft ever since. Source: U.S. Naval History and Heritage Command (Naval Surface Warfare Center, Dahlgren), Wikimedia Commons, public domain.</span>

::: info 🧪 Reflection Exercise
Pick three tasks from your week: a mechanical one (reformatting, renaming, extraction), an everyday one (test cases, review, documentation) and a high-stakes one (root-cause analysis, architecture decision). Run each one through the tree in Fig. 10. For which of them was the answer different from the model you use now? And for each one: how would you verify the result, concretely, in 5 minutes?
:::

## Chapter 6: How to avoid wasting tokens ♻️

::: info 🧠 Perspective
Most large bills and most limits hit too early don't come from hard tasks, but from habits: the same conversation kept open for a week, the whole repository pasted in "just in case", the same prompt rewritten from scratch every day. The good news: habits are easier to change than budgets.
:::

### 6.1 Clean context

The model uses everything you give it, including what is irrelevant. A context loaded with useless files costs more **and** can lower the quality of the answer, because the important information gets lost among the rest.

- Give the model **only the files relevant** to the task, not the whole project.
- For logs, send the **fragment** around the error, not the 50 MB file.
- Ask for **diffs** or only the modified function, not the whole file rewritten.
- Remove from the instructions whatever is no longer valid. An agent rules file grows over time; review it periodically.

::: warning 🕵️ The Tester's Eye: "better give it everything, so it has context"
A bloated context isn't just more expensive; it's also harder to test. If the agent received 40 files and got it wrong, you can no longer easily say **why** it got it wrong: because of an old file, a contradictory rule or the noise? With a minimal context, an error can be reproduced and isolated just like an ordinary bug: you change one thing and run again. Module 2 also shows why information in the middle of a very long context tends to be used less well.
:::

### 6.2 Short sessions

As you saw in Fig. 5, every step in a long session pays for the whole history. The practical rule: **one task, one session**. When the session gets long or you change the subject:

1. ask for a **summary** of the decisions and of the current state (a few hundred tokens);
2. open a **new session**;
3. start from the summary, not from the whole history.

Many agentic tools have dedicated commands for this (clearing the context, compacting the conversation). You'll use them in detail in M2 and M3; for now it's enough to know that they exist and why.

### 6.3 Reusable prompts

A good prompt, saved as a file, has three advantages: you don't rewrite it, you can improve it over time and colleagues can use it. Moreover, if the beginning of the prompt is always the same, you can benefit from **prompt caching** where the provider offers it. A minimal template for repetitive tasks:

```markdown
# Prompt: test cases from a user story (v1.3)

## Role
You are a senior QA engineer. You write clear, verifiable test cases with no duplicates.

## Rules
- One test case covers a single behavior.
- Include at least 2 negative cases and 1 edge case for each criterion.
- Don't invent fields or rules that don't appear in the story; if information is missing, write it under "Questions".

## Output format
Markdown table: ID | Title | Preconditions | Steps | Expected result | Type (positive/negative/edge)
At the end: the section "Questions for the PO" (maximum 5).

## Input
- User story: {{STORY}}
- Acceptance criteria: {{AC}}
```

Notice what this template does for your cost: the fixed part (the role, the rules, the format) is the same on every run, and the variable part (the story) is at the end. The "Questions" section reduces the number of iterations, because the model doesn't guess what it doesn't know.

![Fig. 11 — Anatomy of a reusable prompt](/images/sessions/agentic-product-engineering/session-1/en/12_anatomia_prompt.png)
<span class="image-caption">**Fig. 11** — Anatomy of a reusable prompt (the template above):</span>

::: details How to read the figure
- **The title with a version:** the prompt is an artifact, like a test script; you version it in Git and know which variant produced a result.
- **Role, Rules, Output format:** the fixed prefix, identical on every run; the rules are verifiable ("at least 2 negative cases"), not vague wishes.
- **Input at the end:** the variable part (the story, the criteria) sits at the end, so it doesn't "break" the prefix that can be read from the cache.
:::

::: details 💡 Did you know?
Prompt caching has a short lifetime. At Anthropic, for example, reading from the cache for Sonnet 5.5 costs **$0.10/MTok** instead of $2, and the standard cache expires after about **5 minutes** without use (check the current rules on the pricing page). Watch how the time is counted: the 5 minutes start at the **beginning** of the request that writes or reads the cache, not at the end of the response. If a long response takes 4 minutes, the next request has to go out within about a minute to still find the cache. Each use restarts the clock at no extra cost, and for longer breaks there is also a 1-hour option, with a more expensive write. So the advantage shows up with frequent runs, one after another, with the same beginning of the prompt, not with a prompt used once a day.
:::

### 6.4 The anti-waste checklist

| Habit | Typical waste | What you do instead |
|---|---|---|
| The same conversation for days on end | History resent with every message | One task, one session; a summary when the subject changes |
| "I'll give it the whole project, so it has context" | Tens of thousands of irrelevant tokens | Only the necessary files; a short map of the project |
| "Rewrite the whole file" | Paid output for unchanged code | Ask for a diff or only the modified function |
| A frontier model for everything | A cost 10–80 times higher than needed | The decision table from Chapter 5 |
| A new prompt every time | Inconsistent results, extra iterations | Versioned templates, saved as files |
| Urgent runs for tasks that can wait | Standard rate instead of a discounted rate | Batch for large volumes that aren't urgent |
| No budget limit on the API | Surprise bills from an agent stuck in a loop | Spending limits and alerts in the provider's console |

::: tip 💡 The QualiAdept Analogy: "The morning briefing, not the all-day meeting"
A good team doesn't hold a meeting that lasts all day, in which everyone repeats everything said since the morning. It holds a short briefing, with a clear summary, and everyone goes off to do their job. When something new comes up, it holds another short briefing. Sessions with an agent work the same way: summary, task, result, new session.
:::

::: info 🧪 Reflection Exercise
Open the longest conversation with an AI assistant you've had this week. How many messages does it have? Where did the subject change? Write, in 5 lines, the summary you would have asked for halfway through, so you could start a new session. Then identify a prompt you rewrite often and turn it into a template with the four sections in Fig. 11.
:::

## Chapter 7: The module's artifacts 📦

::: info 🧠 Perspective
You can tell a good course by what you're left holding after you close it. The artifacts below are the session's working tools: the questionnaire, the cost calculator and the exercise template. They are simple Markdown and CSV files, meant to be copied, adapted and versioned in your team, not just read once.
:::

All the artifacts below are simple Markdown files that you can open in any editor, version in Git and adapt to your team. You'll also find them in full here, in the sections that expand on click.

- <a href="/downloads/agentic-product-engineering/session-1/en/career-audit-template.md" download>Download <code>career-audit-template.md</code></a>: the self-assessment on the 4 stages, the activity inventory and the 30-day plan.
- <a href="/downloads/agentic-product-engineering/session-1/en/model-cost-calculator.md" download>Download <code>model-cost-calculator.md</code></a>: the decision table, the cost formula, the dated reference rates and the completed example.
- <a href="/downloads/agentic-product-engineering/session-1/en/model-cost-calculator.csv" download>Download <code>model-cost-calculator.csv</code></a>: the same example in table format, for Excel or Google Sheets.
- <a href="/downloads/agentic-product-engineering/session-1/en/ex-01-audit-template.md" download>Download <code>ex-01-audit-template.md</code></a>: the answer template for the module exercise.

::: details career-audit-template.md (full content)
```markdown
# Career Audit — Agentic Product Engineering Kit (2027 Edition) · M1

Date: YYYY-MM-DD
Role: (QA / Dev / PM / other)
Seniority: (junior / mid / senior / lead)

## 1. Self-assessment: the 4 stages of AI adoption
Score each statement 0 (not at all), 1 (rarely), 2 (most of the time), 3 (consistently).

| # | Statement | Score |
|---|---|---|
| 1 | I use an AI assistant at least once a day for a work task. | |
| 2 | I know which plan I have and what usage limits it has. | |
| 3 | I have at least 3 saved prompts/instructions that I reuse. | |
| 4 | For at least one task I have compared the time with AI vs. without AI. | |
| 5 | I systematically verify AI output before I use it. | |
| 6 | I know which data I am NOT allowed to put into an AI assistant at work. | |
| 7 | I choose the model based on the task. | |
| 8 | I have estimated, at least once, the cost of a task in tokens/money. | |
| 9 | I have an AI workflow that someone else on the team uses too. | |
| 10 | I have at least one agent/automation that doesn't need a prompt from scratch. | |

Total: __ / 30
Stage: 0–7 Fear · 8–15 Curiosity · 16–23 Experimentation · 24–30 Systematization
Rule: if statement 5 or 6 scores 0–1 points, go down one stage.

## 2. From hours to deliverables
Rewrite 3 recent activities as deliverables.

| Activity (how you log it) | Deliverable | Owner | Definition of Done | How it is verified | Value |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |

## 3. The week's inventory
| Activity | Frequency / week | Minutes / occurrence | Total min / week | Type (repetitive / judgment / creative) |
|---|---|---|---|---|
| | | | | |

## 4. Skills that grow in value
Tick where you are strong and where you want to grow:
- [ ] Risk analysis (what is worth verifying)
- [ ] Clear specification (DoD, acceptance criteria)
- [ ] Verifying AI output (tests, review, sources)
- [ ] Choosing the model and estimating the cost
- [ ] Communicating results as deliverables

## 5. 30-day plan
- Week 1: (one delegated task, measured)
- Week 2: (prompt saved as a file, versioned)
- Week 3: (cost calculated and compared with the subscription)
- Week 4: (redo the self-assessment; new score: __ / 30)
```
:::

::: details model-cost-calculator.md (full content)
```markdown
# Model Cost Calculator — Agentic Product Engineering Kit (2027 Edition) · M1

Rates checked on: 2026-12-21. Check the official pages before any decision:
- Anthropic: https://claude.com/pricing
- OpenAI: https://developers.openai.com/api/docs/pricing
- Google Gemini API: https://ai.google.dev/gemini-api/docs/pricing

## 1. Formula
cost_call    = tokens_in × price_in / 1_000_000 + tokens_out × price_out / 1_000_000
cost_task    = Σ cost_call (all the calls/iterations of the task)
cost_monthly = cost_task × runs_per_month
Notes:
- Reasoning tokens are billed as output.
- With agents, the input grows at every step (the history is resent).
- Batch: 50% discount (Anthropic, OpenAI) for tasks that can wait.
- Watch the thresholds: Haiku 5.5 > 100K input tokens; OpenAI "Long" > 272K input tokens.

## 2. Reference rates (USD / 1M tokens, standard, 2026-12-21)
| Tier | Model | Input | Output |
|---|---|---|---|
| 1 | Anthropic Haiku 5.5 (≤100K) | 0.10 | 0.50 |
| 1 | OpenAI gpt-6-luna (Short) | 0.10 | 0.50 |
| 2 | OpenAI gpt-6.1-terra (Short) | 1.00 | 5.00 |
| 2 | Anthropic Sonnet 5.5 | 2.00 | 10.00 |
| 2 | OpenAI gpt-6.2-sol (Short) | 2.00 | 10.00 |
| 3 | Anthropic Opus 5.5 | 4.00 | 20.00 |
| 3 | Anthropic Fable 5.2 | 8.00 | 40.00 |
| 3 | OpenAI gpt-6.3-astra (Short) | 8.00 | 40.00 |

## 3. Decision table (task → tier → why)
| Task | Tier | Why |
|---|---|---|
| Reformatting / renaming by a rule | 1 | Fixed format, automatically verifiable |
| Extracting fields from a log/email | 1 | Predictable structure, high volume |
| Thread summary for the daily | 1–2 | Escalate only if there are subtle technical decisions |
| Test cases from a user story | 2 | Domain + edge cases |
| Playwright test from a described flow | 2 | Code with known patterns, verifiable by running it |
| Code review of a medium PR | 2 | Escalate to 3 for critical areas |
| Root cause of an intermittent bug | 3 | Multi-step reasoning |
| Architecture / migration | 3 | Cost of a mistake >> cost of tokens |
| Autonomous agent on a long task | 3 + budget | Set the cost limit beforehand |

Rules: start low · escalate with a written reason · the cost of a mistake beats the cost of tokens.

## 4. Completed example: test cases from a user story
Input: ~6,000 tokens (story 800 + AC 1,200 + rules 2,000 + example 2,000)
Output: ~2,500 tokens

| Model | Cost / call | 200 runs / month |
|---|---|---|
| Haiku 5.5 / gpt-6-luna | $0.00185 | $0.37 |
| gpt-6.1-terra | $0.0185 | $3.70 |
| Sonnet 5.5 / gpt-6.2-sol | $0.037 | $7.40 |
| Sonnet 5.5 in Batch (-50%) | $0.0185 | $3.70 |
| Opus 5.5 | $0.074 | $14.80 |
| Fable 5.2 / gpt-6.3-astra | $0.148 | $29.60 |

With reasoning (+3,000 output tokens) on Sonnet 5.5: 6,000×2/1M + 5,500×10/1M = $0.067
Subscription equivalent: $20 / $0.037 ≈ 540 runs (indicative; subscriptions have no fixed number of messages).

## 5. Long session vs. short sessions (Sonnet 5.5)
Base context 8,000 tokens; per step: 400 tokens written by you, 800 output.
- 1 session × 12 steps: input 180,000, output 9,600 → $0.456
- 2 sessions × 6 steps (1,000-token summary): input 142,800, output 9,600 → $0.3816
Input savings: ~21%.

## 6. Local model (fill in with your own numbers)
weights_memory_GB ≈ billions_of_parameters × quantization_bits / 8   (+ memory for the context)
local_monthly_cost ≈ hardware_price / months_of_use + kW × hours_per_month × rate_per_kWh + maintenance_hours × cost_per_hour

## 7. Your calculation
| Task | Model | Tokens in | Tokens out | Iterations | Runs/month | Cost/task | Cost/month |
|---|---|---|---|---|---|---|---|
| | | | | | | | |
```
:::

## Chapter 8: Hands-on labs 🧪

::: info 🧠 Perspective
So far you have worked with formulas, tables and worked examples. The labs below make you **measure for yourself**, on a small project shared by all learners: how many tokens a prompt has in Romanian compared with English, what three real coding tasks cost, and what you concretely get when you give the same task to a cheap model and to an expensive one. The project is fictional and safe, so you can make mistakes without worry. The numbers you get here are yours, on your account, and you'll use them in the module exercise (Chapter 9).
:::

| Lab | What you measure | Time |
|---|---|---|
| **Lab 1.1** | The tokens of the same text in Romanian and in English | ~30 min |
| **Lab 1.2** | The estimated cost of 3 real tasks on 2–3 models | ~30 min |
| **Lab 1.3** | The same bug fixed by two models: tests, tokens, time, diff | ~45 min |
| **Lab 1.4** | Your token log, 5 days | homework |

### 8.1 Prepare the practice repo

All the labs in the free modules (and, later, in the PRO modules) use the same public repository: **[qualiadept-agentic-lab](https://github.com/gdatcu/qualiadept-agentic-lab)**, with the **FacturaFlow Lite** application, a mini invoicing API written in TypeScript for a fictional company. The application runs directly with Node, with no build step and no npm dependencies, so you don't need to install any npm packages and you can also work offline.

1. **Make your own copy.** On the repo page, click **Use this template → Create a new repository** (we recommend a **private** repo, because in Lab 1.4 you will write down details about your work), then clone it. Alternatively, clone the original repo directly:

   ```bash
   # option 1: your copy, created from the template
   git clone https://github.com/<your-account>/<your-repo-name>.git
   cd <your-repo-name>
   # option 2: the original repo directly
   git clone https://github.com/gdatcu/qualiadept-agentic-lab.git
   cd qualiadept-agentic-lab
   ```

2. **Check Node.** You need **Node 24 LTS** (it runs TypeScript directly, through *type stripping*).

   ```bash
   node --version   # must start with v24
   ```

3. **Run the tests.** The suite must be **green** before any lab.

   ```bash
   npm test
   ```

   The `test` script in `package.json` runs the test runner built into Node on all the test files; the equivalent command, if you want to run it directly, is:

   ```bash
   node --test "tests/**/*.test.ts"
   ```

   In the summary at the end you will see `tests 28`, `fail 0` and **`todo 4`**. The 4 `todo` tests are in `tests/bugs.test.ts` and describe four intentionally planted bugs (BUG-1…BUG-4). Each one has, as the second argument of `test(...)`, an option of the form `{ todo: 'BUG-1: …' }`, with the symptom written in Romanian: the test runs and fails, but the runner reports it as `todo`, not as a failure, so the suite stays green. When you fix a bug, you delete the option and the test becomes an ordinary one, which must pass. You fix BUG-1 in Lab 1.3; BUG-4 comes in M3-Lite, and BUG-2 and BUG-3 in the following modules.

4. **Choose your tool (BYOK).** Any tool and any model will do: Claude Code, Codex, Gemini CLI, Cursor, an ordinary chat into which you paste the files, or a local model through Ollama. For local models, remember from 4.5 that Ollama starts by default with a context window of 4,096 tokens, too small for working on several files; increase it in the configuration.

5. **For each lab, start from a clean `main`.** Before you let an agent work, check:

   ```bash
   git switch main
   git status   # expected: "nothing to commit, working tree clean"
   ```

::: warning 🧯 Agents work in a disposable copy
- Run agents **only in the practice copy**, never in a work repo. If something goes haywire, delete the folder and clone again.
- All the data in the repo (customers, invoices, `@example.com` emails, phone numbers) and all the "secrets" (for example those with the `QA_LAB_FAKE_` prefix, which you hunt down in Module 2) are **fake**. Never add real data or real keys to the repo.
- Your API key, if you use one, lives **only in an environment variable** in the terminal, not in a file in the repo.
- Approve manually the commands the agent wants to run, especially in the first labs. You want to see what it does, not just the result.
:::

### 8.2 Lab 1.1: Measure your tokens (RO vs. EN)

**⏱ Time:** ~30 min · **🎯 Goal:** find out, with numbers you measured yourself, how many percent more (or fewer) tokens the same 5 work prompts consume in Romanian compared with English, on the model you use.

In 3.2 we said that, for Romanian, there is no official measurement published by the providers at the time of writing. This lab is where you make your own measurement.

**Steps**

1. Open `labs/m1/prompts.ro.md` and `labs/m1/prompts.en.md`. Each has 5 real work prompts (`## P1` … `## P5`), and the English version is a faithful translation of the Romanian one. Skim them so you know what you are measuring.
2. Run the **offline estimate** (it needs no key and sends nothing over the internet):

   ```bash
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   ```

   For each file, the script prints a table with one line per section (`(intro)`, then `P1` … `P5`, i.e. each `## ` heading) and a `TOTAL` line. The columns are `chars`, `words`, `~tok (chars/4)`, `~tok (words*1.3)` and `exact`. At the end, the `# Summary` table puts the two files one under the other. Watch out for the `x1.00` suffix next to the file name: it's the ratio relative to the **first** file in the command (here, the Romanian one), so it isn't the RO vs. EN difference you're looking for. Write down in your table the two estimates from the `TOTAL` lines and calculate the difference yourself in step 4.

   ```text
   file / section  chars  words  ~tok (chars/4)  ~tok (words*1.3)  exact
   --------------  -----  -----  --------------  ----------------  -----
   (intro)           ...    ...             ...               ...      -
   P1                ...    ...             ...               ...      -
   ...
   TOTAL             ...    ...             ...               ...      -
   ```

::: details Optional: the exact count with your own key (BYOK)
3. **Optional, exact count (BYOK).** If you have an Anthropic or Gemini key, the script asks the provider's API for the exact number of tokens (`count_tokens` at Anthropic, `countTokens` at Gemini). You put the key only in the current terminal session and choose the model with the `TOKEN_MODEL` variable (take the exact ID from the provider's documentation):

   ```bash
   # bash / zsh / Git Bash (the key doesn't stay in the command history)
   read -s ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY   # or GEMINI_API_KEY
   export TOKEN_MODEL="<model-id>"
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   unset ANTHROPIC_API_KEY
   ```

   ```powershell
   # Windows PowerShell
   $env:ANTHROPIC_API_KEY = Read-Host "API key"           # or GEMINI_API_KEY
   $env:TOKEN_MODEL = "<model-id>"
   npm run tokens -- labs/m1/prompts.ro.md labs/m1/prompts.en.md
   Remove-Item Env:ANTHROPIC_API_KEY
   ```

   The exact number appears in the `exact` column of the `TOTAL` lines and in `# Summary`, in the form `1234 (anthropic)` or `1234 (gemini)`; the per-section lines stay at `-`, because the script requests the exact count only for the whole file. If you set both keys, the Anthropic one is used. The script has no default model: if you forget `TOKEN_MODEL`, the column shows `set TOKEN_MODEL`, and if the API rejects the request you see `error` and an `Exact count failed for …` message. The script neither saves nor prints the key. Check in the provider's documentation whether token counting is free on your account and what limits it has. If you don't have a key, you can use OpenAI's online Tokenizer (see 3.2): paste the contents of the two files one after the other and write down the numbers.
4. **Calculate the difference**, with English as the baseline:

   ```text
   difference (%) = (tokens_RO − tokens_EN) / tokens_EN × 100
   ```
:::

::: details Optional: exact figures per prompt
5. **Optional, per prompt.** You already have the offline estimates for `P1` … `P5` in the script's table. For exact numbers per prompt, paste the sections one by one into the online tokenizer, or copy a prompt into a temporary file and run `npm run tokens` on it. Note which prompt has the largest difference. Prompts with a lot of code, file names and technical terms in English tend to differ less than those with flowing text, but check against your own numbers.
6. **Answer the open question** (3–5 sentences, in your notes file): *What did you measure for Romanian, on which model and on what date? Where do you think the difference comes from? If you had an agent instructions file used 200 times a month, would you write it in Romanian or in English, and what do you gain or lose in each case (cost, clarity for colleagues, ease of review)?*
:::

**Expected result.** We don't give you a "correct" number: precisely because there is no official measurement for Romanian, your number is the result. Based on the reference point for French in 3.2, we expect the Romanian version to come out **higher** in the exact count, but the size of the difference depends on the model. Also notice something important: the two offline estimates are rules designed for English. They reflect only the length of the text, not the way the tokenizer cuts Romanian words. On these files you will very likely see that the "characters / 4" estimate barely tells the two languages apart, and that "words × 1.3" even makes Romanian look "cheaper", because it has fewer but longer words. That is exactly why the exact count matters.

![Fig. 12 — The offline RO vs. EN estimates on the Lab 1.1 sections](/images/sessions/agentic-product-engineering/session-1/en/07_ro_vs_en_estimari_offline.png)
<span class="image-caption">**Fig. 12** — What the script's offline estimates show on the two files in the repo:</span>

::: details How to read the figure
- **Left, "characters / 4":** on the sections `(intro)`, `P1` … `P5`, the two languages come out almost even (total 855 vs. 858, i.e. −0.3%).
- **Right, "words × 1.3":** Romanian even looks "cheaper" (675 vs. 736, −8.3%), because it has fewer but longer words.
- **What it doesn't show:** the way the tokenizer cuts Romanian words. For that you need the `exact` column or the online tokenizer; the chart is the reason the lab asks you for an exact number.
:::

::: tip ✅ Check yourself
- [ ] I ran `npm run tokens` on both files and wrote down the two offline estimates.
- [ ] I have at least one **exact** number (API or online tokenizer), with the model name and the date.
- [ ] I calculated the difference with English as the baseline (I divide by the EN tokens, not by the RO ones).
- [ ] I can explain why the "characters / 4" estimate is not a measurement for Romanian.
- [ ] I answered the open question, including the RO/EN decision for a frequently reused instructions file.
- [ ] The API key (if I used one) doesn't appear in any file in the repo (`git status` is clean).
:::

**Your results table**

| Method | `prompts.ro.md` | `prompts.en.md` | RO vs. EN difference (%) |
|---|---|---|---|
| Characters / 4 estimate | | | |
| Words × 1.3 estimate | | | |
| Exact (model: ______, date: ______) | | | |

### 8.3 Lab 1.2: The cost of 3 real tasks

**⏱ Time:** ~30 min · **🎯 Goal:** estimate the input and output tokens for three real tasks on FacturaFlow Lite, calculate the cost on 2–3 models and choose the model tier for each, with a written reason.

You need `labs/m1/cost-tasks.md` from the repo and the lesson's calculator, <a href="/downloads/agentic-product-engineering/session-1/en/model-cost-calculator.csv" download><code>model-cost-calculator.csv</code></a> (or the <a href="/downloads/agentic-product-engineering/session-1/en/model-cost-calculator.md" download><code>model-cost-calculator.md</code></a> version). In this lab you **don't** run any agent yet: you only estimate, like an engineer who draws up a quote before the job.

**Steps**

1. Read `labs/m1/cost-tasks.md` (the file in the repo is in Romanian; the three tasks are summarized here). It contains three tasks: **T1** fix BUG-1, **T2** write tests for `dueDate`, **T3** document the API in `README.md`.
2. **Choose the minimal context** for each task (the "clean context" principle from 6.1). The `cost-tasks.md` file proposes it for each task: for T1, `src/money.ts`, `tests/money.test.ts` and `tests/bugs.test.ts`; for T2 (the function `dueDate(issueISO, days)`), `src/invoices.ts`, `tests/invoices.test.ts` and `data/invoices.json`, for examples; for T3, `src/server.ts`, `README.md` and `docs/ARCHITECTURE.md`. You can add or remove files, but write down why.
3. **Measure the context** with the script from Lab 1.1:

   ```bash
   npm run tokens -- src/money.ts tests/money.test.ts tests/bugs.test.ts
   npm run tokens -- src/invoices.ts tests/invoices.test.ts data/invoices.json
   npm run tokens -- src/server.ts README.md docs/ARCHITECTURE.md
   ```

   Code files have no `## ` headings, so for them you'll only see the `(intro)` and `TOTAL` lines. Add up the `~tok (chars/4)` values from the `TOTAL` lines (or from `# Summary`). If you set the key in Lab 1.1, use the `exact` column.

4. **Add the instructions.** On top of the files come your prompt and the tool's system instructions (with agentic tools these can be a few thousand tokens). If your tool shows the usage of a session, use its number; if not, write down an explicit assumption. The sum is the **base context (B)** per call.
5. **Estimate the iterations and the output.** How many steps do you think the agent needs (read, modify, run the tests, correct)? How much output does it produce at each step (a small diff, a test file, a README section)? For the total input, use the same calculation model as in Fig. 5, where each step resends the history:

   ```text
   n = number of steps, B = base context, p = tokens you write per step, o = output per step
   input_total  = n × B + p × n × (n + 1) / 2 + o × n × (n − 1) / 2
   output_total = n × o          (+ reasoning tokens, if the model uses them)
   ```

   Quick check: with B = 8,000, p = 400, o = 800 and n = 12 you get exactly the 180,000 tokens in Fig. 5.
6. **Calculate the cost** on 2–3 models: add to the CSV one row per task × model combination, with the rates from 4.2 or, better, with those from the day you do the lab (write down the date in the `rates_verified_on` column).
7. **Choose the tier** for each task, with the decision table from 5.2 and the "start low" rule. Write down the reason in one sentence.

**Expected result.** Three complete rows, with the formula visible. The orders of magnitude should be **fractions of a cent** on tier 1 models and **a few cents up to a few tens of cents** on tiers 2–3, for each task. If you get a cost of dollars per task, check the division by 1,000,000 and the number of steps. You will most likely notice that T2 (tests for a function with calendar dates) requires more judgment than T1 and T3, so one tier higher.

::: tip ✅ Check yourself
- [ ] For each task I listed the files in the context and measured their tokens with `npm run tokens`.
- [ ] I wrote down the assumptions explicitly: the instruction tokens, the number of steps, the output per step.
- [ ] The total input takes the history into account (it isn't just `n × B`).
- [ ] I calculated the cost on at least 2 models, with dated rates.
- [ ] I chose a tier for each task and wrote down the reason.
- [ ] The result is plausible (fractions of a cent up to tens of cents, not dollars).
:::

**Your results table**

| Task | Files in context | B (tokens/call) | Steps (n) | Total input | Total output | Cost model A: ___ | Cost model B: ___ | Cost model C: ___ | Chosen tier + reason |
|---|---|---|---|---|---|---|---|---|---|
| T1 BUG-1 | | | | | | | | | |
| T2 `dueDate` tests | | | | | | | | | |
| T3 README API | | | | | | | | | |

### 8.4 Lab 1.3: The same task, two models

**⏱ Time:** ~45 min · **🎯 Goal:** fix BUG-1 twice, once with a tier 1 model (or a free or local model) and once with a tier 3 model, on separate branches, and compare with data: green tests, tokens, time and the quality of the diff.

This is the practical test of the "start low" rule from 5.3. You start both attempts from **exactly the same point**, with **exactly the same prompt**, so that you compare the models, not luck.

![Fig. 13 — The branch structure in Lab 1.3](/images/sessions/agentic-product-engineering/session-1/en/13_lab13_branchuri.png)
<span class="image-caption">**Fig. 13** — Lab 1.3: same starting point, same prompt, two models:</span>

::: details How to read the figure
- **`lab-1-3-baseline`:** the only common point, with the BUG-1 test enabled (`fail 1`, `todo 3`).
- **`lab-1-3-tier1` and `lab-1-3-tier3`:** one branch and one new session for each model; neither starts from the other.
- **The comparison:** the diff between the two fixes on `src/`, plus tokens, time, cost, corrections and the quality of the diff.
- **The golden rule:** if the agent touched `tests/`, the attempt has failed, even if the tests are green.
:::

**Steps**

1. **Prepare the common starting point.** Start from a clean `main` and create a base branch:

   ```bash
   git switch main
   git status                         # no changes
   git switch -c lab-1-3-baseline
   ```

2. **Enable the BUG-1 test.** In `tests/bugs.test.ts`, the test is called `BUG-1: applyVat rounds VAT to the nearest ban` and checks the function `applyVat(netCents, ratePct)` in `src/money.ts`. Delete the second argument, the `{ todo: '…' }` option, and leave the rest of the line unchanged. The other three tests stay `todo`.

   ```ts
   // before
   test('BUG-1: applyVat rounds VAT to the nearest ban', { todo: 'BUG-1: la unele sume TVA-ul iese cu 1 ban mai mic' }, () => {
   // after
   test('BUG-1: applyVat rounds VAT to the nearest ban', () => {
   ```

   (The `todo` text in the repo is in Romanian; it means "BUG-1: for some amounts the VAT comes out 1 ban too low". A *ban* is a hundredth of a Romanian leu.)

   Run the suite: now you must see **one red test**. That's the Definition of Done: the test passes, and the others stay green. If you want to run only the bugs file, use the second line in the block below.

   ```bash
   npm test                           # expected: fail 1 (BUG-1), todo 3
   node --test tests/bugs.test.ts     # optional: run only the bugs file
   git commit -am "test: enable the BUG-1 test"
   ```

3. **Attempt 1, tier 1 / free / local model.** Create the branch, open a **new session** in your tool, choose the model and write down the start time.

   ```bash
   git switch -c lab-1-3-tier1
   ```

   Give the agent the prompt below, identical for both attempts:

   ```text
   In this repository, the BUG-1 test in tests/bugs.test.ts fails.
   Fix the cause in src/money.ts so that `npm test` is completely green.
   Rules: don't modify the files in tests/; make the minimal change needed;
   run `npm test` before you say you're done.
   At the end, explain the cause of the bug to me in at most 3 sentences.
   ```

4. **Verify and save attempt 1.** Write down the end time, the number of corrections you had to ask for and, if the tool shows them, the input and output tokens (otherwise write "unknown" and estimate with the method from Lab 1.2).

   ```bash
   npm test                           # expected: fail 0, todo 3
   git diff --stat lab-1-3-baseline   # which files did the agent touch?
   git diff lab-1-3-baseline          # read the diff line by line
   git add -A && git commit -m "fix: BUG-1 (tier 1 model)"
   ```

5. **Attempt 2, tier 3 model.** Go back to the common point and repeat steps 3–4 with a tier 3 model, again in a new session:

   ```bash
   git switch lab-1-3-baseline
   git switch -c lab-1-3-tier3
   # same prompt, new session, different model
   npm test
   git diff --stat lab-1-3-baseline
   git add -A && git commit -m "fix: BUG-1 (tier 3 model)"
   ```

6. **Compare the two fixes** directly with each other:

   ```bash
   git diff lab-1-3-tier1 lab-1-3-tier3 -- src/
   ```

7. **Calculate the cost** of each attempt with <a href="/downloads/agentic-product-engineering/session-1/en/model-cost-calculator.csv" download><code>model-cost-calculator.csv</code></a>, fill in the table and decide: which branch would you merge, and why? Would the expensive model have been worth it?

::: details ☁️ If you work with a cloud agent (for example Antigravity)

We ran Lab 1.3 in Antigravity, in the web interface (22.12.2026). Three things differ from a tool that runs on your laptop:
- **Every conversation starts from a fresh clone** of the repo, and branches don't carry over from one conversation to the next. You do steps 1–2 and the attempt in the **same** conversation: one for the tier 1 model, another for the tier 3 model. For step 6 you save each attempt's diff (`git diff lab-1-3-baseline`) and compare them yourself.
- **The interface shows no token counts**, only the working time ("Worked for N s"). Under tokens you write "unknown" and estimate with the method from Lab 1.2.
- **"Request Review" mode didn't ask for approval** for `git`, `npm test` or edits: the commands ran directly in the cloud sandbox. Check the mode in every new conversation (in the pilot it kept switching back to "Turbo"). You check the "don't modify `tests/`" rule yourself, at the end, with `git diff --stat`.

In the pilot, both models we tried (Gemini Neon and Claude Opus 5.5, Medium effort) fixed BUG-1 with the same one-line change in `src/money.ts`, without touching `tests/` and without a single correction.
:::

**Expected result.** BUG-1 is a small, well-delimited bug, with a red test that says exactly what must happen. Under such conditions, tier 1 models also often manage to fix it, at a much lower cost. The differences usually show up in the details: how small the diff is, whether the agent respected the "don't modify the tests" rule, how clearly it explains the cause and how many corrections you asked for. Any result is valid if it's measured: if the cheap model failed, you have a written reason to move up a tier for this type of task.

::: tip ✅ Check yourself
- [ ] Both attempts started from `lab-1-3-baseline`, with the same prompt, each in a new session.
- [ ] On each branch I ran `npm test` and wrote down the result (green, or how many red tests).
- [ ] I checked with `git diff --stat` that the agent did **not** modify files in `tests/`. If it did, the attempt counts as failed, even if the tests are green.
- [ ] I read the diff and can explain the cause of the bug in my own words.
- [ ] I have tokens (measured or estimated), time and cost for each attempt.
- [ ] I have a written decision: which branch I would merge and which model tier I would use next time for a similar bug.
:::

**Your results table**

| Criterion | Tier 1 / free / local (model: ___) | Tier 3 (model: ___) |
|---|---|---|
| `npm test` green? (or how many red tests) | | |
| Did it touch only `src/money.ts`? | | |
| `git diff --stat` (files, lines +/−) | | |
| Input / output tokens (or "unknown") | | |
| Estimated cost (calculator) | | |
| Time to green (min) | | |
| Corrections I asked for | | |
| Diff quality (1–5) + reason | | |
| Would I merge it? | | |

### 8.5 Lab 1.4: The token log (5 days)

**⏱ Time:** homework, ~5 min a day, 5 working days · **🎯 Goal:** find out how much you actually consume, in tokens and in money, on your real tasks, so that you can replace the estimates in ex-01 with observed numbers.

**Steps**

1. Open `labs/m1/token-log.csv`. It already has the header (in Romanian, as in the repo; keep it as is: `data` = date, `unealta` = tool, `tokeni_in` / `tokeni_out` = input / output tokens, `cost_estimat` = estimated cost, `rezultat` = result, `observatii` = notes):

   ```csv
   data,unealta,model,task,tokeni_in,tokeni_out,cost_estimat,rezultat,observatii
   ```

2. **Every working day, add at least 2 rows** for tasks in which you used AI. Describe the task **generically**, without client names, code or project data. Example:

   ```csv
   2027-01-11,Claude Code,Sonnet 5.5,test cases from a user story (generic),6200,2400,0.036,ok,asked for a clarification about roles
   ```

3. **Where you get the tokens.** From the tool's usage display, from the provider's console (for the API) or, if you have no other source, by estimating with `npm run tokens` on the prompt text saved temporarily in a file. Note in `observatii` whether the number is measured or estimated.
4. **Calculate `cost_estimat`** with the formula from 4.3 (decimal point, so the CSV stays valid). On a subscription, the calculation shows you what it would have cost at API rates and how much of the limit you used, not the amount on the bill.
5. In `rezultat`, use one of the values `ok`, `partial`, `esec` (failure).
6. **After day 5**, open the file in Excel or Google Sheets (in Excel with non-English regional settings, use Data → From Text/CSV and choose the comma separator) and calculate: the total tokens and cost, the average cost per task, the 3 most expensive tasks and the percentage of `ok` results.
7. Write down **one change** you will make next week (for example, "a new session for each task" or "tier 1 for log summaries").

::: warning 🔒 The log describes your real work
Even if the descriptions are generic, the log says what you do at work. Keep it in a **private** repo or only locally (don't push it to a public repo) and never put entire prompts, client names or work code snippets in it.
:::

**Expected result.** At least 10 rows in 5 days and a clear picture of where the tokens go. For many learners, the most expensive entries aren't the hard tasks but the long sessions, open from morning till evening (the history effect in Fig. 5).

::: tip ✅ Check yourself
- [ ] I have at least 10 rows, from at least 5 different days, with no confidential data.
- [ ] Each row has a model, tokens (measured or estimated, marked in `observatii`) and a cost calculated with the formula.
- [ ] I have the total, the average per task and the top 3 most expensive entries.
- [ ] I wrote down one concrete change for next week.
- [ ] The log isn't in a public repo.
:::

**Your results table**

| Day | No. of entries | Input tokens | Output tokens | Estimated cost ($) | Most expensive entry |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| **Total** | | | | | |

### 8.6 How the labs connect to the module exercise

The labs train you on a shared, fictional project; exercise ex-01 applies the same method to **your real week**. Don't copy T1–T3 from Lab 1.2 as tasks in ex-01: there you choose tasks from your own work. Use what you measured instead:

- **Lab 1.1 → ex-01, section 3:** if your prompts are in Romanian, estimate the tokens with the RO/EN difference you measured, not with the rule for English.
- **Lab 1.2 → the "Estimated cost per run" field:** the same method (minimal context, steps, history), applied to your tasks.
- **Lab 1.3 → the "Model tier — reason" field:** your direct experience of what a cheap model achieves on a well-delimited task.
- **Lab 1.4 → sections 4 and 5:** the monthly budget starts from the observed consumption, and the first experiment can target the most expensive entry in the log.

## Chapter 9: The module exercise (ex-01): auditing your own workflow 🛠️

::: info 🧠 Perspective
The labs trained you on a shared, fictional project. The exercise moves the same method onto your real working week: what you do, how long it takes, what can be delegated, at what cost and how you verify it. The result isn't a grade, but your first plan for working with agents, built on numbers, not impressions.
:::

### 9.1 The assignment

You build an audit of your own working week and choose **3 repetitive tasks** to delegate to AI agents. For each task, you establish what goes in, what must come out, which model tier you use, what one run costs and how you verify the result. The deliverable is a single file: `ex-01-audit.md`.

::: info 🔗 The labs prepare you for ex-01
If you went through Chapter 8, you already have the method and part of the numbers: the RO/EN difference measured in Lab 1.1, the estimation method from Lab 1.2, the experience with two model tiers from Lab 1.3 and the real consumption from the Lab 1.4 log. Use them here, on your real tasks (details in 8.6). The FacturaFlow Lite tasks don't replace the 3 tasks in ex-01: those must come from your working week.
:::

::: danger ⚖️ No real client data
In the exercise file you do **not** put client names, emails, personal data, proprietary code or fragments of internal documents. You describe the tasks in general terms ("I generate test cases for a payments module"), not with the project's data. If you want to test a prompt, use made-up or public data.
:::

### 9.2 The steps

1. **Do the self-assessment** from Chapter 1 and write down your score and stage.
2. **Inventory a typical week**: at least **10 activities**, with frequency, duration and type (repetitive / judgment / creative). You can start from your calendar, your timesheet or your ticket history.
3. **Mark the candidates**: the repetitive activities, with clear input and output, that take you the most total time per week.
4. **Choose the top 3** and fill in the 7 mandatory fields for each (see the template).
5. **Calculate the cost per run** with the formula from Chapter 4, using the rates from the day you do the exercise, and the monthly cost. If you did Lab 1.2 and Lab 1.4, start from the method and the numbers there.
6. **Compare** the monthly cost with the plan you already have (subscription or API).
7. **Plan the first experiment**: which task you run in the next 7 days and by what criterion you decide whether it succeeded.

### 9.3 The answer template

Download <a href="/downloads/agentic-product-engineering/session-1/en/ex-01-audit-template.md" download><code>ex-01-audit-template.md</code></a>, save it as `ex-01-audit.md` and fill it in. The section titles and the field names must be kept exactly, because the automatic check looks for them.

::: details ex-01-audit-template.md (full content)
```markdown
# ex-01 — Audit of your own workflow

## 1. Profile
- Role: 
- AI stage: (Fear / Curiosity / Experimentation / Systematization)
- Self-assessment score: __/30
- AI plan / access: (e.g. Claude Pro subscription, company API account, local Ollama)

## 2. The week's inventory
| Activity | Frequency/week | Minutes/occurrence | Total min/week | Type |
|---|---|---|---|---|
| | | | | |
(minimum 10 rows; Type = repetitive / judgment / creative)

## 3. Top 3 tasks to delegate

### Task 1: <short name>
- Input: 
- Expected output: 
- Model tier: (1 / 2 / 3) — <specific model> — reason: 
- Estimated cost per run: <tokens_in> × <price_in>/1M + <tokens_out> × <price_out>/1M = $<value>
- Current vs. estimated time: <min> → <min> (including verification)
- Verification: 
- Sensitive data: (No / Yes — measure: ...)

### Task 2: <short name>
(the same 7 fields)

### Task 3: <short name>
(the same 7 fields)

## 4. Monthly budget
- Estimated runs per month (all 3 tasks): 
- Estimated monthly cost: $
- Comparison with the current plan: 
- Date I checked the rates: YYYY-MM-DD

## 5. First experiment
- Chosen task: 
- When I run it: 
- Success criterion (measurable): 
- What I do if it fails: 
```
:::

### 9.4 Definition of Done

The exercise is **done** when all the conditions below are true:

- [ ] The file is named `ex-01-audit.md` and contains the **5 sections** with the exact titles from the template (`## 1. Profile` … `## 5. First experiment`).
- [ ] Section 1 has a **stage** from the four and a **score** between 0 and 30, consistent with the bands in Chapter 1.
- [ ] Section 2 has a table with **at least 10 activities**, each with its type filled in.
- [ ] Section 3 has exactly **3 tasks**, each with **all 7 fields** filled in.
- [ ] Each task has a **cost per run** written as a formula with numbers and a result in dollars (or in the billing currency).
- [ ] Each task has a **model tier** (1, 2 or 3) and a reason.
- [ ] Each task has a concrete **verification method** (not "I check the result", but "I run the generated tests in CI and compare against checklist X").
- [ ] Section 4 contains the **date** on which you checked the rates.
- [ ] Section 5 has a **measurable success criterion** (a number, a threshold, a verifiable condition).
- [ ] The file **contains no personal or confidential data** (emails, client names, API keys, internal URLs).

### 9.5 How it is checked

The exercise is checked in two steps. First, an **automatic check** of the structure: the section titles, the number of rows in the inventory, the presence of the 7 fields for each task, the existence of a cost formula with numbers and of a date, the absence of sensitive-data patterns (email addresses, `sk-…`-style keys). Then a **human check** of the quality: whether the chosen tasks are really repetitive, whether the model tier is justified and whether the proposed verification would catch a wrong output.

::: details 💡 An example of a well-completed task

- **Input:** user story + acceptance criteria (about 2,000 tokens) and the prompt template from 6.3 (about 4,000).
- **Expected output:** a table with 20–25 test cases, typed positive/negative/edge, plus questions for the PO.
- **Model tier:** 2 — Sonnet 5.5 — reason: it needs edge cases, not just reformatting.
- **Estimated cost per run:** 6,000 × 2/1M + 2,500 × 10/1M = $0.037.
- **Current vs. estimated time:** 60 min → 20 min (including verification).
- **Verification:** I compare against the module's risk checklist; I remove duplicates; I check that each criterion has at least 2 negative cases.
- **Sensitive data:** Yes — measure: I replace the client's name and the real data with fictional values before sending.
:::

## Chapter 10: Interactive challenges 🎮

::: info 🧠 Perspective
Ten short challenges, one for each important idea of the session: stages, cost calculation, the order of the steps, anti-waste habits, choosing the model, local models, deliverables, reasoning tokens, the RO/EN difference and the fair comparison between two models. Solve them without looking back at the text; wherever you get it wrong, you have found the section worth rereading.
:::

### 10.1 Which adoption stage is your colleague in?

<InteractiveChallenge id="ape-s1-1" />

### 10.2 Calculate the cost of an API call

<InteractiveChallenge id="ape-s1-2" />

### 10.3 The correct order of the cost-per-task calculation

<InteractiveChallenge id="ape-s1-3" />

### 10.4 Which habits reduce token waste?

<InteractiveChallenge id="ape-s1-4" />

### 10.5 Find the wrong row in the decision table

<InteractiveChallenge id="ape-s1-5" />

### 10.6 When does a local model make sense?

<InteractiveChallenge id="ape-s1-6" />

### 10.7 Activity or deliverable?

<InteractiveChallenge id="ape-s1-7" />

### 10.8 How are reasoning tokens billed?

<InteractiveChallenge id="ape-s1-8" />

### 10.9 How much longer is the prompt in Romanian?

<InteractiveChallenge id="ape-s1-9" />

### 10.10 The fair comparison between two models

<InteractiveChallenge id="ape-s1-10" />

## Chapter 11: Recap, Conclusions and the Practical Mission 🎯

::: info 🧠 Perspective
In this session you laid the foundations on which the whole kit rests: you know where you start from, how to describe work in deliverables and what each task you want to delegate costs, in tokens and in money. Before Module 2, lock in the main ideas. Every row in the table has a link to the section where the concept is explained in detail.
:::

### 11.1 Summary: the key concepts

| Concept | What to remember | The classic trap | Details |
|---|---|---|---|
| The stages of AI adoption | Fear → Curiosity → Experimentation → Systematization; a map, not a grade | thinking you're in Systematization with 0 on verification or sensitive data | [§1.1](#_1-1-the-qualiadept-four-stage-model) |
| The self-assessment | 10 statements × 0–3 points; bands 0–7 / 8–15 / 16–23 / 24–30 | ignoring the step-down rule (statements 5 and 6) | [§1.3](#_1-3-the-self-assessment-where-you-are-with-a-score) |
| Deliverable vs. activity | owner, Definition of Done, verifiable by someone else, value | reporting hours ("I tested all day") instead of results | [§2.3](#_2-3-what-a-deliverable-is-and-what-it-isn-t) |
| Product Ownership | execution gets delegated; judgment, verification and accountability stay with you | believing that "the agent generated it" means "it's done" | [§2.4](#_2-4-what-it-concretely-means-for-a-qa-a-dev-and-a-pm) |
| The token | a piece of text produced by the tokenizer; ≈ 4 characters only in English | counting words or characters and calling them tokens | [§3.1](#_3-1-the-definition-in-short) |
| Romanian vs. English | usually more tokens in Romanian; the correct number is measured | using the "characters / 4" estimate as a measurement | [§3.2](#_3-2-romanian-vs-english-stated-with-caution) |
| The 4 types of tokens | input, output, cached, reasoning; reasoning is paid as output | forgetting the invisible tokens (tools, system, thinking) | [§3.3](#_3-3-four-types-of-tokens-on-the-bill) |
| The history effect | every new message resends everything said so far | sessions kept open for days on end | [§3.4](#_3-4-the-context-window-and-the-history-effect) |
| Subscriptions | fixed price, elastic limits (5 hours + weekly), shared chat + code pool | believing there is a fixed number of messages | [§4.1](#_4-1-consumer-subscriptions-fixed-price-elastic-limits) |
| The per-token API | prices per 1M tokens, Batch −50%, cache much cheaper | working without a spending limit | [§4.2](#_4-2-the-api-you-pay-exactly-for-what-you-use) |
| The cost formula | in × price_in / 1M + out × price_out / 1M, then × iterations × runs | forgetting the division by 1,000,000 or the iterations | [§4.3](#_4-3-the-cost-per-task-formula) |
| Local models | make sense for data that doesn't leave the network and simple tasks at high volume | small default context (4,096 in Ollama) and underestimated hardware | [§4.5](#_4-5-local-and-open-weights-models-when-they-make-sense) |
| The model tier | 1 fast and cheap, 2 general, 3 frontier; you choose by complexity, volume, risk | "the best model" for everything | [§5.2](#_5-2-the-decision-table) |
| The routing rules | start low, escalate with a reason, the cost of a mistake beats the cost of tokens | moving up a tier without writing down why | [§5.3](#_5-3-three-routing-rules) |
| Clean context | only the relevant files, log fragments, diffs | "I'll give it the whole project, so it has context" | [§6.1](#_6-1-clean-context) |
| Short sessions | one task, one session; a summary when the subject changes | continuing the same conversation for another task | [§6.2](#_6-2-short-sessions) |
| Reusable prompts | versioned template: role, rules, format, input at the end | a prompt rewritten from scratch every time | [§6.3](#_6-3-reusable-prompts) |
| Measuring RO/EN | the percentage is calculated with English as the baseline | dividing by the RO tokens (percentage too small) | [§8.2](#_8-2-lab-1-1-measure-your-tokens-ro-vs-en) |

### 11.2 Cheatsheet

You can download the complete one-page cheatsheet as a PDF from the button at the top. The essentials, in short:

- **Cost per call** = tokens_in × price_in / 1,000,000 + tokens_out × price_out / 1,000,000; reasoning counts as output.
- **Cost per task** = the sum of the calls; with agents, the input grows with the history (Fig. 8).
- **Monthly cost** = cost per task × runs per month; compare it with the subscription and with your own time.
- **Tiers:** 1 for fixed format and high volume, 2 for everyday work, 3 only for long reasoning or high stakes, with a budget.
- **Routing rules:** start low, escalate with a written reason, the cost of a mistake beats the cost of tokens.
- **Anti-waste:** minimal context, one task per session, versioned templates, Batch for what can wait, spending limits on the API.
- **RO vs. EN:** measure with your model's tokenizer; the percentage difference is calculated with English as the baseline.
- **Data:** nothing confidential in a personal account; the complete rules come in Module 2.

### 11.3 The practical mission

1. **Run Labs 1.1–1.3** on your copy of the `qualiadept-agentic-lab` repo and write down the numbers (model + date) in the tables in Chapter 8.
2. **Start the token log (Lab 1.4)** tomorrow: at least 2 rows a day, for 5 working days.
3. **Fill in `ex-01-audit.md`** following the template in 9.3 and check it against the Definition of Done in 9.4.
4. **Turn the prompt you rewrite most often** into a versioned template, with the four sections in Fig. 11.
5. **Follow the 30-day plan** in Fig. 14 and redo the self-assessment at the end; write the new score next to the old one.

![Fig. 14 — The 30-day plan after Module 1](/images/sessions/agentic-product-engineering/session-1/en/14_plan_30_zile.png)
<span class="image-caption">**Fig. 14** — The 30-day plan after Module 1:</span>

::: details How to read the figure
- **Day 0:** the ex-01 audit, the score and the 3 candidate tasks; you start the token log.
- **Weeks 1–3:** one delegated and measured task, the prompt saved as a versioned file, the cost calculated and compared with your plan.
- **Week 4:** you redo the self-assessment; the score difference shows whether you have really moved into Experimentation.
:::

### 11.4 The final checklist

- [ ] I know my **AI adoption stage** and my score, and I know which step moves me to the next stage.
- [ ] I can explain the difference between a **logged activity** and a **deliverable** (owner, DoD, verification, value).
- [ ] I know what Product Ownership concretely means for my role (QA, dev or PM).
- [ ] I can explain what a **token** is and name the four types on the bill: input, output, cached, reasoning.
- [ ] I know that a text in Romanian probably consumes **more tokens** than in English and that the correct number is **measured**, not guessed.
- [ ] I understand why the **history** of a long session increases the cost of every new message.
- [ ] I can compare the **subscription**, the **API** and the **local model** by cost, predictability, quality and data.
- [ ] I can calculate the **cost per task** with the formula and take into account iterations, reasoning, thresholds and Batch.
- [ ] I choose the **model tier** with the decision table: I start low and escalate with a reason.
- [ ] I apply the three anti-waste habits: **clean context**, **short sessions**, **reusable prompts**.
- [ ] I prepared the practice repo (`npm test` green), went through **Labs 1.1–1.3** and started the **token log** from Lab 1.4.
- [ ] I filled in `ex-01-audit.md` and chose **3 tasks** to delegate, each with a cost and a verification.

## Bonus Chapter: Three real incidents about costs and responsibilities that got out of control 📰

::: info 🧠 Perspective
The formulas in this session look simple on paper. The incidents below show what happens when one of their pieces is missing: a spending limit, a human check, or taking responsibility for what an automated system says. None of them was caused by a model that was "too weak". All were caused by a process with no safety net, exactly the area where an attentive tester makes the difference.
:::

### B.1 The almost $72,000 bill from a forgotten test (March 2020)

::: details What happened (the full story and the sources)
In March 2020, a small team at the startup Milkie Way was internally testing an automatic content-collection service on Google Cloud Run, with a Firebase database. For the test they created a new project, with a **$7 budget alert**, and the Firebase project was on the free plan. The code sent requests to other instances of the same service but had no clear stop condition, and the service kept the default settings, which allowed up to **1,000 instances** in parallel.

The result, described by the founder in December 2020: within a few hours, the test made about **116 billion reads** and **33 million writes** to the database. On Friday, 27 March 2020, the team received three emails within a few minutes: the Firebase project had been automatically moved to a paid plan, the budget had been exceeded, and the card payment (the card had a $100 limit) had been declined. In the billing console, the amount grew from about 5,000 to just under **$72,000** in about two hours, and all the company's projects linked to the same card were suspended. Billing data arrived with a delay of about a day, so the alert had no way of stopping anything in time.

After about ten days of discussions, Google waived the bill as a one-time gesture. The team postponed its product launch by a few months and redesigned its architecture.
:::

**The lesson for the tester:** a budget **alert** is not a spending **limit**. For any automation that consumes paid resources (including an AI agent that can get stuck in a loop), test with explicit, small limits: a maximum number of steps or instances, a cost cap set in the provider's console, an automatic stop. A good test case for an agent is precisely "what happens if it doesn't stop?".

### B.2 The A$440,000 report with invented references (2025)

::: details What happened (the full story and the sources)
In December 2024, Australia's Department of Employment and Workplace Relations (DEWR) commissioned Deloitte Australia to carry out an independent review of the system that automatically applied penalties in welfare programs. The contract was worth about **A$440,000**. The report was published on 4 July 2025.

In August 2025, a researcher at the University of Sydney, Dr Christopher Rudge, pointed out that the report contained references to works that didn't exist and an invented quotation from a court ruling, and the Australian Financial Review published the errors. In the revised version, Deloitte added in an appendix that part of the work had used a tool chain based on a language model (Azure OpenAI GPT-4o), licensed by the department. Deloitte didn't say that AI had produced the errors and maintained that the report's recommendations remained valid; the department confirmed that the recommendations had not changed.

Deloitte refunded the final installment of the contract: almost **A$98,000**, according to the Australian Financial Review.
:::

**The lesson for the tester:** the cost of the tokens was certainly negligible compared with the cost of the error. Any deliverable produced with the help of AI that contains verifiable claims (references, quotations, figures, links) needs systematic verification: every source opened and read, not just "it looks plausible". This is exactly the rule from 5.3: the cost of a mistake beats the cost of tokens.

### B.3 The Air Canada chatbot and the policy nobody had (decision of 14 February 2024)

::: details What happened (the full story and the sources)
In November 2022, after his grandmother's death, Jake Moffatt asked the chatbot on the Air Canada website about reduced bereavement fares. The chatbot told him he could buy the ticket at full price and claim the difference within 90 days. Moffatt bought the tickets, then claimed the difference, and the company refused, citing another page of the website, which said the discount didn't apply retroactively.

Before British Columbia's Civil Resolution Tribunal, Air Canada argued, among other things, that the chatbot was a separate legal entity responsible for its own actions. The tribunal rejected the argument: the chatbot is part of the company's website, and the company is responsible for all the information on its website. The decision (Moffatt v. Air Canada, 2024 BCCRT 149) found negligent misrepresentation and ordered the company to pay **C$650.88** in damages, plus interest and fees, a total of **C$812.02**.

The amount is small. The precedent isn't: it was one of the first public decisions to state clearly that a company is responsible for what its AI assistant says.
:::

**The lesson for the tester:** a customer-facing AI assistant must be tested like any other feature, with test cases derived from the company's real policies: questions to which the correct answer is "no", exceptions, deadlines, sensitive situations. If the bot can invent a rule, the company can be forced to honor it.

## Appendix: Solutions and hints 🔑

::: info 🧠 Perspective
The reflection exercises don't have a single correct answer; below you'll find the reference points against which you can check your reasoning. For the labs you get hints, not solutions: your numbers, measured on your account, are the result. You find the answers to the interactive challenges directly in the challenges.
:::

### A.1 The reflection exercise in Chapter 1 (the last time you used AI)

::: details Show the solution
A good answer has three numbers: the time with AI **including verification**, the estimated time without AI and the number of corrections you asked for. If you have none of them, that's not a problem: it's a sign that you're in Curiosity and that ex-01 (and the log in Lab 1.4) will give you exactly these numbers. If you have the time with AI but without verification, add it: most of the time, verification changes the conclusion.
:::

### A.2 The reflection exercise in Chapter 2 (activities → deliverables)

::: details Show the solution
Check each rewrite with the four questions: who is accountable, what "done" means, who can verify it without asking you, and what value it has. Example: "I worked on regression" becomes "The checkout regression suite runs in CI on every PR, in under 6 minutes, with 0 flaky tests in the last 2 weeks; owner: me". If you can't fill in the verification part, you've found invisible work: write it down in section 2 of the `career-audit-template.md` template.
:::

### A.3 The reflection exercise in Chapter 3 (characters, tokens, fixed prefix)

::: details Show the solution
A three-paragraph email usually has between 1,000 and 1,500 characters, i.e. about 250–375 tokens by the "characters / 4" rule, which is designed for English; in Romanian, the exact count usually comes out higher (3.2). For the second part, look at the example in 4.4: of the 6,000 input tokens, the team's rules (2,000) and the example of a good case (2,000) are identical on every run, so about **two thirds** of the input could be read from the cache, if you run often and keep the fixed part at the beginning (6.3).
:::

### A.4 The reflection exercise in Chapter 4 (subscription or API)

::: details Show the solution
Per call: Haiku 5.5 = 10,000 × 0.10 / 1M + 1,500 × 0.50 / 1M = 0.001 + 0.00075 = **$0.00175**; Sonnet 5.5 = 10,000 × 2 / 1M + 1,500 × 10 / 1M = 0.02 + 0.015 = **$0.035**. Per month (50 runs): **$0.0875** on Haiku 5.5 and **$1.75** on Sonnet 5.5, for a single call per run. The $20 subscription makes sense if they work interactively, with many other tasks besides this one; the API with a spending limit makes sense if the task runs automatically, in a pipeline. What you're missing: the number of iterations per run, whether the data is allowed to go to the provider (Module 2), and what else the colleague uses on the same account.
:::

### A.5 The reflection exercise in Chapter 5 (three tasks through the tree)

::: details Show the solution
The reference point: the mechanical task should come out at tier 1, the everyday one at tier 2, and the high-stakes one at tier 3, with a budget. If you got the same tier for all three, check the question "clear rule, fixed format, automatically verifiable?": that's usually where a task that can go down a tier is hiding. The 5-minute verification must be concrete: "I run the tests", "I compare against the risk checklist", "I open every link", not "I take a look".
:::

### A.6 The reflection exercise in Chapter 6 (the long session and the template)

::: details Show the solution
A good summary for a new session contains: the goal of the task, the decisions already made, the relevant files, what remains to be done and the constraints ("don't modify the tests"). If your summary is longer than 15–20 lines, it probably contains history, not state. For the template, check the order: role, rules, output format and only at the end the variable input (Fig. 11).
:::

### A.7 Hints for the labs

::: details Show the hints
- **Lab 1.1:** the percentage is calculated with English as the baseline: (RO − EN) / EN × 100. Write the model and the date next to every exact number; without them, the number can't be compared with your colleagues' numbers.
- **Lab 1.2:** if you get a cost of dollars per task, check the division by 1,000,000 and the number of steps. Don't forget the tool's system instructions in the base context B.
- **Lab 1.3:** start both attempts from `lab-1-3-baseline`, in new sessions, with the same prompt. Before you read the diff, check the list of touched files: if anything from `tests/` shows up, the attempt has failed.
- **Lab 1.4:** use a decimal point in the CSV (`0.036`, not `0,036`) and mark in `observatii` whether the tokens are measured or estimated.
:::

## What's next ➡️

You now know where you are, how work is measured in a team that uses agents and what each task you want to delegate costs, in tokens and in money. You also have your first three candidate tasks. The next natural question is: **what happens to the information you give the model?** In **Session 2 (Module 2): The "Psychology" of LLMs, Context & Enterprise Security** we look at how a model "thinks", why it forgets or invents, how you build its context so that it answers correctly, and which GDPR and EU AI Act rules you must follow when you work with real data. Keep the `ex-01-audit.md` file at hand: we'll use it as a starting point. Keep your copy of the `qualiadept-agentic-lab` repo too: the labs in Module 2 continue on the same project, FacturaFlow Lite.
