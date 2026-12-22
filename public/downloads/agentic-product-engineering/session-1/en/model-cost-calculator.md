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
